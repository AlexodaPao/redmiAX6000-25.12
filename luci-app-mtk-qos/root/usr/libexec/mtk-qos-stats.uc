'use strict';
// MTK QoS background statistics sampler.
// Reads HNAT all_entry at a low frequency (default 5s), maintains cumulative
// per-queue byte totals and per-queue / WAN rates, and caches the result in
// /tmp/mtk_qos_stats.json for the rpcd plugin to read cheaply.

import * as fs from 'fs';

const STATS = '/tmp/mtk_qos_stats.json';
const TMP = STATS + '.tmp';
const STATE = '/tmp/mtk_qos.state';
const INTERVAL = 5;
const IDS = [7, 6, 5, 4, 3, 2, 1, 0];

function read_text(path) {
	try {
		let v = fs.readfile(path);
		return v == null ? '' : v;
	} catch (e) {
		return '';
	}
}

function hex2num(s) {
	let v = 0;
	for (let i = 0; i < length(s); i++) {
		let d = index('0123456789abcdef', lc(substr(s, i, 1)));
		if (d < 0)
			return 0;
		v = v * 16 + d;
	}
	return v;
}

function empty_totals() {
	let t = {};
	for (let id in IDS)
		t[id] = { total: 0, up: 0, down: 0 };
	return t;
}

function map_qid(qid) {
	if (qid >= 16 && qid <= 23)
		return { id: 23 - qid, dir: 'up' };
	if (qid >= 48 && qid <= 55)
		return { id: 55 - qid, dir: 'down' };
	return null;
}

function parse_entries(raw) {
	let out = [];
	let lines = split(raw, '\n');
	for (let i = 0; i < length(lines); i++) {
		let line = lines[i];
		if (!length(line))
			continue;
		let mb = match(line, /^bytes=(\d+)/);
		let mi = match(line, /info2=0x([0-9a-fA-F]+)/);
		let mp = match(line, /ppe=(\d+)/);
		let mx = match(line, /index=(\d+)/);
		let ms = match(line, /\|state=([A-Z]+)\|/);
		if (!mb || !mi || !mx)
			continue;
		let state = ms ? ms[1] : '';
		// Only BIND / FIN entries keep the real iblk2 layout (with qid).
		// UNBIND entries reuse info_blk2 for unbind metadata (timestamp etc).
		let trusted = (state == 'BIND' || state == 'FIN');
		let qid = -1;
		let id = -1;
		let dir = '';
		if (trusted) {
			let info2 = mi[1];
			let low = length(info2) >= 2 ? substr(info2, length(info2) - 2) : info2;
			qid = hex2num(low) & 0x7f;
			let qm = map_qid(qid);
			if (qm != null) {
				id = qm.id;
				dir = qm.dir;
			} else {
				trusted = false;
			}
		}
		push(out, {
			key: (mp ? mp[1] : '0') + ':' + mx[1],
			bytes: +mb[1] || 0,
			qid: qid,
			id: id,
			dir: dir,
			trusted: trusted
		});
	}
	return out;
}

function wan_iface() {
	if (fs.access('/sys/class/net/pppoe-wan/statistics/rx_bytes'))
		return 'pppoe-wan';
	if (fs.access('/sys/class/net/wan/statistics/rx_bytes'))
		return 'wan';
	return null;
}

function read_counter(path) {
	let s = trim(read_text(path));
	if (!length(s) || !match(s, /^[0-9]+$/))
		return null;
	return +s;
}

function write_stats(obj) {
	try {
		fs.writefile(TMP, sprintf('%J', obj));
		fs.rename(TMP, STATS);
	} catch (e) {
		/* ignore transient write errors */
	}
}

let totals = empty_totals();
let prev_entries = {};
let prev_t = 0;
let last_wan = null;

let saved = read_text(STATS);
if (length(trim(saved))) {
	try {
		let obj = json(saved);
		if (obj) {
			if (obj.totals) {
				for (let id in IDS) {
					let it = obj.totals[id];
					if (it) {
						totals[id].up = +it.up || 0;
						totals[id].down = +it.down || 0;
						totals[id].total = totals[id].up + totals[id].down;
					}
				}
			}
			if (obj.entries) {
				for (let k in obj.entries) {
					let ent = obj.entries[k];
					if (ent == null || length(ent) < 2)
						continue;
					prev_entries[k] = [+ent[0] || 0, +ent[1], length(ent) >= 3 ? +ent[2] : 1];
				}
			}
			prev_t = +obj.t || 0;
			if (obj.wanRaw)
				last_wan = obj.wanRaw;
		}
	} catch (e) {
		totals = empty_totals();
		prev_entries = {};
		prev_t = 0;
		last_wan = null;
	}
}

while (true) {
	let now = time();
	let running = trim(read_text(STATE)) == '1';

	if (!running) {
		totals = empty_totals();
		prev_entries = {};
		prev_t = 0;
		last_wan = null;
		let qz = {};
		for (let id in IDS)
			qz[id] = { total: 0, up: 0, down: 0, rate: 0, rateUp: 0, rateDown: 0 };
		write_stats({
			t: now,
			queues: qz,
			wan: { rxMbps: 0, txMbps: 0 },
			totals: totals,
			entries: {},
			wanRaw: null
		});
		sleep(INTERVAL * 1000);
		continue;
	}

	let cur = parse_entries(read_text('/sys/kernel/debug/hnat/all_entry'));
	let new_entries = {};
	let rate_up = {};
	let rate_down = {};
	for (let id in IDS) {
		rate_up[id] = 0;
		rate_down[id] = 0;
	}

	for (let i = 0; i < length(cur); i++) {
		let e = cur[i];
		let old = prev_entries[e.key];
		let delta = 0;
		let aid = -1;
		let adir = '';
		if (e.trusted) {
			let ob = old != null ? (+old[0] || 0) : 0;
			let oq = old != null ? +old[1] : -1;
			let otrust = old != null ? +old[2] : 0;
			if (otrust == 1 && oq == e.qid && e.bytes >= ob)
				delta = e.bytes - ob;
			else
				delta = e.bytes; // new flow or slot reused by a different flow
			aid = e.id;
			adir = e.dir;
			new_entries[e.key] = [e.bytes, e.qid, 1];
		} else {
			// UNBIND / untrusted slot: info_blk2 no longer holds qid, inherit last known qid of the slot
			let oq = old != null ? +old[1] : -1;
			let ob = old != null ? (+old[0] || 0) : 0;
			if (old != null && oq >= 0 && e.bytes >= ob) {
				delta = e.bytes - ob;
				let qm = map_qid(oq);
				if (qm != null) {
					aid = qm.id;
					adir = qm.dir;
				}
			}
			new_entries[e.key] = [e.bytes, oq, 0];
		}
		if (aid >= 0 && delta > 0) {
			if (adir == 'up') {
				totals[aid].up += delta;
				rate_up[aid] += delta;
			} else {
				totals[aid].down += delta;
				rate_down[aid] += delta;
			}
			totals[aid].total = totals[aid].up + totals[aid].down;
		}
	}

	let dt = (prev_t > 0 && now > prev_t) ? (now - prev_t) : 0;
	let qout = {};
	for (let id in IDS) {
		let rateUp = 0;
		let rateDown = 0;
		if (dt > 0 && dt <= 30) {
			rateUp = rate_up[id] * 8.0 / 1000000.0 / dt;
			rateDown = rate_down[id] * 8.0 / 1000000.0 / dt;
		}
		qout[id] = {
			total: totals[id].total,
			up: totals[id].up,
			down: totals[id].down,
			rate: rateUp + rateDown,
			rateUp: rateUp,
			rateDown: rateDown
		};
	}

	let dev = wan_iface();
	let rxMbps = 0;
	let txMbps = 0;
	let wanRaw = null;
	if (dev) {
		let rx = read_counter('/sys/class/net/' + dev + '/statistics/rx_bytes');
		let tx = read_counter('/sys/class/net/' + dev + '/statistics/tx_bytes');
		if (rx != null && tx != null) {
			if (last_wan && last_wan.dev == dev && now > +last_wan.t && (now - +last_wan.t) <= 30) {
				let wdt = now - +last_wan.t;
				let drx = rx - (+last_wan.rx || 0);
				let dtx = tx - (+last_wan.tx || 0);
				if (drx >= 0)
					rxMbps = drx * 8.0 / 1000000.0 / wdt;
				if (dtx >= 0)
					txMbps = dtx * 8.0 / 1000000.0 / wdt;
			}
			wanRaw = { dev: dev, rx: rx, tx: tx, t: now };
		}
	}
	last_wan = wanRaw;
	prev_entries = new_entries;
	prev_t = now;

	write_stats({
		t: now,
		queues: qout,
		wan: { rxMbps: rxMbps, txMbps: txMbps },
		totals: totals,
		entries: new_entries,
		wanRaw: wanRaw
	});

	sleep(INTERVAL * 1000);
}
