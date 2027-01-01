'use strict';
// Dump /etc/mtk_qos/config.json into a compact line format for the shell backend.
// One ucode process replaces hundreds of per-field jsonfilter calls during apply/refresh.

import * as fs from 'fs';

const PATH = '/etc/mtk_qos/config.json';

function clean(v) {
	if (v == null)
		return '';
	let out = '' + v;
	out = join(' ', split(out, '\t'));
	out = join(' ', split(out, '\n'));
	out = join(' ', split(out, '\r'));
	out = join(' ', split(out, '|'));
	return out;
}

function emit(fields) {
	let out = [];
	for (let f in fields)
		push(out, clean(f));
	print(join('|', out), '\n');
}

let cfg = null;
try {
	const raw = fs.readfile(PATH);
	if (raw != null) {
		cfg = json(raw);
	}
} catch (e) {
	cfg = null;
}
if (cfg == null)
	exit(1);

const g = cfg.global || {};
emit(['G', g.enabled ? '1' : '0', g.downloadMbps, g.uploadMbps, g.mode, g.defaultQueue]);

for (let q in (cfg.queues || []))
	emit(['Q', q.id, q.name, q.downMax, q.upMax, q.dscp]);

for (let r in (cfg.rules || []))
	emit(['R', r.queue, r.proto, r.srcMac, r.srcIp, r.srcPort, r.dstAddr, r.dstPort, r.upnpDesc, r.dscp]);
