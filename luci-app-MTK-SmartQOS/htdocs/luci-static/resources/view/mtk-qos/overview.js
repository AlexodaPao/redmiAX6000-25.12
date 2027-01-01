'use strict';
'require view';
'require dom';
'require rpc';

/*
 * MTK QoS Cockpit - LuCI view (design prototype / wiring skeleton)
 *
 * This page is intentionally rendered from one data model so that real
 * rpcd/ubus calls can replace the SAMPLE object later without touching
 * the layout code.
 */

var SAMPLE = {
	global: {
		enabled: true,
		downloadMbps: 355,
		uploadMbps: 55,
		mode: 'fq'
	},
	status: {
		ppe: true,
		ppeConn: 1284,
		ppeTotal: 2048,
		ppeEntries: 1284,
		ppeMax: 16384,
		qdmaQueues: 8,
		flowCount: 186,
		uptime: '02:41:17',
		rxMbps: 292.4,
		txMbps: 20.1,
		dnsIps: 41,
		dnsDomains: 3,
		upnpActive: 2,
		upnpDaemon: true
	},
	queues: [
		{ id: 7, name: '最高级', desc: 'DNS、DHCP、NTP、ICMP、SSH、路由器管理', downMax: '', upMax: '', volume: '3.2 MB', volumePct: 0.5, rateMbps: 0.32 },
		{ id: 6, name: '网络游戏/语音通话/办公软件', desc: '主机 / PC / 手机游戏、语音视频通话、会议与办公', downMax: '', upMax: '', volume: '1.8 GB', volumePct: 3, rateMbps: 1.8 },
		{ id: 5, name: '网页相关', desc: '网页浏览、HTTPS、搜索、IM 文本', downMax: '', upMax: '', volume: '4.6 GB', volumePct: 5, rateMbps: 4.2 },
		{ id: 4, name: '在线流媒体', desc: '视频、音乐、直播、IPTV', downMax: '', upMax: '', volume: '86.3 GB', volumePct: 26, rateMbps: 118.4 },
		{ id: 3, name: '非重要网页', desc: '非关键网页、广告统计、网页后台', downMax: '', upMax: '', volume: '72.4 GB', volumePct: 22, rateMbps: 82.6 },
		{ id: 2, name: '标准流量', desc: '未分类默认流量、系统更新、云同步', downMax: '', upMax: '', volume: '41.8 GB', volumePct: 15, rateMbps: 61.0 },
		{ id: 1, name: '高速下载', desc: '大文件下载、游戏 / 应用更新、网盘', downMax: '', upMax: '', volume: '28.6 GB', volumePct: 11, rateMbps: 28.5 },
		{ id: 0, name: 'BT/P2P', desc: 'BitTorrent、DHT、uTP、迅雷、P2P', downMax: '', upMax: '', volume: '57.2 GB', volumePct: 17.5, rateMbps: 57.2 }
	],
	dhcpClients: [
		{ name: 'PS5', mac: '3C:20:93:F0:19:51', ipv4: '192.168.5.61', ipv6: 'fd12:3456:789a:5::61' },
		{ name: 'PC', mac: 'A8:5E:45:1C:2B:9D', ipv4: '192.168.5.110', ipv6: 'fd12:3456:789a:5::110' },
		{ name: '手机', mac: 'D4:6A:6A:3E:7F:12', ipv4: '192.168.5.117', ipv6: 'fd12:3456:789a:5::117' },
		{ name: '电视', mac: '9C:9D:7E:21:4C:08', ipv4: '192.168.5.218', ipv6: 'fd12:3456:789a:5::218' },
		{ name: 'NAS', mac: '24:5E:BE:09:6A:33', ipv4: '192.168.5.10', ipv6: 'fd12:3456:789a:5::10' },
		{ name: '摄像头', mac: '8C:3F:44:31:58:00', ipv4: '192.168.5.196', ipv6: 'fd12:3456:789a:5::196' },
		{ name: '智能家居网关', mac: 'B0:4E:26:5F:9A:77', ipv4: '192.168.5.20', ipv6: 'fd12:3456:789a:5::20' }
	],
	rules: [
		{ group: '', queue: 7, proto: 'TCP&UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '53' },
		{ group: '', queue: 7, proto: 'UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '123' },
		{ group: '', queue: 7, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '22' },
		{ group: '游戏主机', queue: 6, proto: 'UDP', srcMac: '3C:20:93:F0:19:51', srcIp: '192.168.5.61', srcPort: '', dstAddr: '', dstPort: '3690', upnpDesc: 'EA turnl' },
		{ group: '游戏主机', queue: 6, proto: 'UDP', srcMac: '3C:20:93:F0:19:51', srcIp: '192.168.5.61', srcPort: '', dstAddr: '', dstPort: '' },
		{ group: '', queue: 6, proto: 'UDP', srcMac: '', srcIp: '192.168.5.117', srcPort: '53412', dstAddr: '', dstPort: '', upnpDesc: 'wechat voip' },
		{ group: '', queue: 6, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '3389' },
		{ group: '', queue: 5, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '80' },
		{ group: '', queue: 5, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '443' },
		{ group: '', queue: 5, proto: 'UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '443' },
		{ group: 'NAS管理', queue: 5, proto: 'TCP', srcMac: '', srcIp: '192.168.5.10', srcPort: '', dstAddr: '', dstPort: '5000' },
		{ group: 'NAS管理', queue: 5, proto: 'TCP', srcMac: '', srcIp: '192.168.5.10', srcPort: '', dstAddr: '', dstPort: '22' },
		{ group: 'NAS管理', queue: 5, proto: 'TCP', srcMac: '', srcIp: '192.168.5.10', srcPort: '', dstAddr: '', dstPort: '443' },
		{ group: '智能家居', queue: 5, proto: 'TCP', srcMac: 'B0:4E:26:5F:9A:77', srcIp: '192.168.5.20', srcPort: '', dstAddr: '', dstPort: '1883' },
		{ group: '智能家居', queue: 5, proto: 'UDP', srcMac: 'B0:4E:26:5F:9A:77', srcIp: '192.168.5.20', srcPort: '', dstAddr: '', dstPort: '' },
		{ group: '', queue: 4, proto: 'TCP&UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: 'bilibili.com', dstPort: '443' },
		{ group: '', queue: 4, proto: 'TCP&UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: 'iqiyi.com', dstPort: '443' },
		{ group: '', queue: 4, proto: 'UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '239.0.0.0/8', dstPort: '554' },
		{ group: '智能家居', queue: 4, proto: 'TCP&UDP', srcMac: '8C:3F:44:31:58:00', srcIp: '192.168.5.196', srcPort: '', dstAddr: '', dstPort: '554' },
		{ group: '', queue: 3, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: 'doubleclick.net', dstPort: '443' },
		{ group: '', queue: 3, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: 'google-analytics.com', dstPort: '443' },
		{ group: '', queue: 3, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: 'update.microsoft.com', dstPort: '443' },
		{ group: '高速下载', queue: 1, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: 'download.sony.cn', dstPort: '443' },
		{ group: '高速下载', queue: 1, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: 'steamstatic.com', dstPort: '443' },
		{ group: '高速下载', queue: 1, proto: 'TCP', srcMac: '', srcIp: '', srcPort: '', dstAddr: 'pan.baidu.com', dstPort: '443' },
		{ group: '游戏主机', queue: 1, proto: 'TCP', srcMac: '3C:20:93:F0:19:51', srcIp: '192.168.5.61', srcPort: '', dstAddr: 'download.sony.cn', dstPort: '443' },
		{ group: '', queue: 0, proto: 'TCP&UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '6881' },
		{ group: '', queue: 0, proto: 'UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '51413' },
		{ group: '', queue: 0, proto: 'UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '2710' }
	],
	queueDscp: { 7: '48', 6: '46,44', 5: '24', 4: '34,32', 3: '10', 2: '0', 1: '8', 0: '0' },
	ruleGroups: [
		{ name: '游戏主机', icon: 'PS', desc: '游戏主机联机小包优先，游戏下载走高速下载队列', dscp: '46' },
		{ name: '高速下载', icon: 'DL', desc: '大文件下载、游戏更新与网盘下载', dscp: '8' },
		{ name: 'NAS管理', icon: 'NAS', desc: 'NAS 管理页面、SSH 与文件服务', dscp: '24' },
		{ name: '智能家居', icon: 'IoT', desc: '智能家居控制设备与摄像头视频', dscp: '24' }
	],
	flows: [
		{ time: '20:11:42', device: 'PS5', ip: '192.168.5.61', glyph: 'PS', proto: 'TCP 443', target: 'download.sony.cn → CDN', source: 'DNS nftset', queue: 0, state: '已归档' },
		{ time: '20:11:39', device: 'PS5', ip: '192.168.5.61', glyph: 'PS', proto: 'UDP 3690', target: '123.151.×.×', source: 'UPnP · EA turnl', queue: 6, state: '活跃' },
		{ time: '20:11:36', device: 'PC', ip: '192.168.5.110', glyph: 'PC', proto: 'UDP 3478', target: '游戏服务器', source: 'DSCP EF · 静态', queue: 6, state: '活跃' },
		{ time: '20:11:30', device: '手机', ip: '192.168.5.117', glyph: 'PH', proto: 'UDP 53412', target: '腾讯语音节点', source: 'UPnP · wechat voip', queue: 6, state: '活跃' },
		{ time: '20:11:25', device: '电视', ip: '192.168.5.218', glyph: 'TV', proto: 'TCP 443', target: 'B站 CDN', source: '默认 Web', queue: 3, state: '活跃' },
		{ time: '20:11:18', device: 'PS5', ip: '192.168.5.61', glyph: 'PS', proto: 'TCP 443', target: 'dl.playstation.net', source: 'DNS nftset', queue: 0, state: '活跃' },
		{ time: '20:11:02', device: '摄像头', ip: '192.168.5.196', glyph: 'CAM', proto: 'TCP 443', target: '厂商云', source: '设备组 · 智能家居', queue: 5, state: '活跃' }
	],
	upnpRequests: [
		{ desc: 'wechat voip', proto: 'UDP', ext: 53412, client: '手机', ip: '192.168.5.117', mac: 'D4:6A:6A:3E:7F:12', inner: 53412 },
		{ desc: 'EA turnl', proto: 'UDP', ext: 3690, client: 'PS5', ip: '192.168.5.61', mac: '3C:20:93:F0:19:51', inner: 3690 },
		{ desc: 'MIni TDK', proto: 'TCP', ext: 54321, client: 'PC', ip: '192.168.5.110', mac: 'A8:5E:45:1C:2B:9D', inner: 54321 },
		{ desc: 'MIni TDK', proto: 'UDP', ext: 12345, client: 'PC', ip: '192.168.5.110', mac: 'A8:5E:45:1C:2B:9D', inner: 12345 }
	],
	upnpMappings: [
		{ desc: 'EA turnl', proto: 'UDP', ext: 3690, client: 'PS5', ip: '192.168.5.61', inner: 3690, queue: 6, left: '04:12' },
		{ desc: 'wechat voip', proto: 'UDP', ext: 53412, client: '手机', ip: '192.168.5.117', inner: 53412, queue: 6, left: '01:48' }
	],
	logs: [
		['20:11:42', 'info', 'dnsmasq nftset: download.sony.cn → 4 个新地址写入 qos_dl_v4（共 23 条）'],
		['20:11:42', 'ok', 'nft: PS5 192.168.5.61 的 443/域 CDN 流命中 q0-download'],
		['20:11:39', 'info', 'upnp-watch: EA turnl UDP 3690 → 192.168.5.61:3690 建立 Q6 动态规则（租期 300s）'],
		['20:11:31', 'ok', 'ppe: 流表已同步 ct_mark 队列位（up=17 / down=49）'],
		['20:11:12', 'warn', 'dnsmasq nftset: cdn 共享 IP 提示 — 112.20.×.× 同时被 2 个域名使用'],
		['20:10:58', 'info', 'qos: 下发 8 级队列配置成功（SP · 上行 sch2 / 下行 sch3）']
	]
};

var QUEUE_DEFAULTS = {};
var QUEUE_DSCP_DEFAULTS = {};
var QUEUE_RULE_DEFAULTS = {};
var GROUP_DEFAULTS = {};

function initDefaults() {
	QUEUE_DEFAULTS = {};
	SAMPLE.queues.forEach(function(q) {
		QUEUE_DEFAULTS[q.id] = { name: q.name, downMax: q.downMax || '', upMax: q.upMax || '' };
	});
	QUEUE_DSCP_DEFAULTS = clone(SAMPLE.queueDscp || {});
	QUEUE_RULE_DEFAULTS = {};
	SAMPLE.queues.forEach(function(q) {
		QUEUE_RULE_DEFAULTS[q.id] = clone((SAMPLE.rules || []).filter(function(r) { return r.queue === q.id; }));
	});
	GROUP_DEFAULTS = {};
	(SAMPLE.ruleGroups || []).forEach(function(g) {
		GROUP_DEFAULTS[g.name] = {
			desc: g.desc || '',
			dscp: g.dscp || '',
			rules: clone((SAMPLE.rules || []).filter(function(r) { return r.group === g.name; }))
		};
	});
}

function clone(v) {
	return JSON.parse(JSON.stringify(v));
}

function esc(v) {
	return String(v == null ? '' : v)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

var QUEUE_HELP = {
	7: {
		lead: '网络的基础与兜底优先级，只放维持连通性和管理可达必需的流量。',
		items: ['DNS、DHCP、NTP 等基础解析与时间同步', 'ICMP ping / traceroute、ARP / ND 邻居发现', 'SSH、LuCI 管理页面与路由器自身关键服务'],
		note: '这些包通常很小，但丢了会直接表现为“网没断却打不开网页、进不了后台”，因此始终放在最高优先级。'
	},
	6: {
		lead: '对延迟和抖动最敏感的一级，游戏、语音通话和实时办公都在这里。它不追求大带宽，只保证“快”和“稳”。',
		items: ['游戏主机 / PC / 手机游戏联机（如 PS5、EA TURN）', '微信语音 / 视频通话（wechat voip）、VoIP', '网络会议、远程桌面、办公 IM 以及纯 TCP ACK / 小包交互'],
		note: '这一级流量通常很小；即使家里正在高速下载，游戏延迟和语音卡顿也会明显减少。'
	},
	5: {
		lead: '日常网页与交互式浏览流量，强调“点了就能打开”的响应速度。',
		items: ['HTTP / HTTPS / QUIC 网页浏览与搜索', '在线文档、邮箱、IM 文本', '登录、支付、接口调用等交互请求'],
		note: '比流媒体和下载优先，但让位于游戏与语音，适合作为普通上网的主队列。'
	},
	4: {
		lead: '视频、音乐和直播等持续大流量，需要足够的带宽来避免缓冲。',
		items: ['B 站 / YouTube / 爱奇艺等在线视频', '音乐流媒体、直播与 IPTV', '剧集缓存、封面与预览等媒体内容'],
		note: '有空闲带宽时它可以跑得很快，但在网页、游戏和语音需要带宽时会主动让路，避免“看视频时别的操作卡”。'
	},
	3: {
		lead: '可以稍慢一点的网页类流量，用来把“后台网页噪音”和主干浏览分开。',
		items: ['网页后台标签、信息流自动加载', '广告、统计、埋点域名', '普通下载站 / 软件站页面、更新检查页面'],
		note: '仍然优先于下载与 P2P；如果发现某个常用网站落在这里，可以手动改到 Q5 网页相关。'
	},
	2: {
		lead: '默认队列，所有没有命中明确规则的流量最终都落在这里。',
		items: ['未识别或未分类的 TCP / UDP 流量', '系统更新、云盘同步、应用商店等后台流量', '普通 App 与服务的长连接'],
		note: '保持“不特别优待也不刻意压制”的定位；把更多流量明确归类到其他级别后，这里会越来越干净。'
	},
	1: {
		lead: '持续的大文件下载，速度很快、占用带宽时间长，需要和实时业务隔离开。',
		items: ['软件 / 游戏更新（Steam、Windows Update、PSN 下载）', '网盘、离线缓存、大文件 HTTP 下载', '镜像站、包管理器与固件下载'],
		note: '有闲置带宽时仍可跑满；一旦游戏、语音或网页需要带宽，下载会最先让出一部分。'
	},
	0: {
		lead: '最低优先级，用于 BT / PT、P2P 和长期后台任务。',
		items: ['BitTorrent / PT、DHT、uTP、磁力链接', '迅雷、电驴等 P2P 下载', '后台批量同步与冷门任务'],
		note: '连接数多、上传占用重，最容易拖慢全家网络；只在其余流量空闲时使用剩余带宽。'
	}
};

var TIP_DSCP = '多个DSCP值请使用英文逗号隔开';
var TIP_RULE_DSCP = '可选；留空表示不限制 DSCP。填写后此规则只在报文 DSCP 命中时生效，并优先于队列的全局 DSCP 映射。例如：DSCP 填 8、目标端口填 222，则 DSCP=8 且目标端口 222 的流量进入本队列，其余 DSCP=8 的流量仍按队列“包含DSCP”的映射处理。多个 DSCP 用英文逗号隔开，范围 0-63。';
var TIP_UPNP_DESC = '部分应用会在启动时申请一个外网端口，同时会有相关的描述，比如说迅雷启动时会申请54321与12345两个端口，同时会提交这两个端口的描述“MIni TDK”，微信在进行语音和视频通话时，会申请一个随机端口，描述为“wechat voip”，由于端口占用情况不确定，导致某些情况下固定规则因为端口匹配不到从而导致规则失效，upnp的端口描述则是固定的，非常适合用来固定某些规则，尤其适用于微信语音等';

function termTip(label, tip, cls) {
	return '<span class="mq-term' + (cls ? ' ' + cls : '') + '" tabindex="0">' + label +
		'<span class="mq-tip-pop" role="tooltip">' + esc(tip) + '</span></span>';
}

function qtag(id) {
	return '<span class="mq-qtag q' + id + '"><span class="dot"></span>Q' + id + '</span>';
}

function formatRate(mbps) {
	if (mbps < 1)
		return Math.round(mbps * 1000) + ' Kbit/s';
	return mbps.toFixed(1) + ' Mbit/s';
}

function queueRows() {
	return SAMPLE.queues.map(function(q) {
		var width = Math.max(Number(q.volumePct) || 0, 1.5);
		return '<div class="mq-qrow q' + q.id + '" data-qid="' + q.id + '">' +
			'<div class="mq-qbadge">Q' + q.id + '</div>' +
			'<div><div class="mq-qname">' + esc(q.name) + '</div><div class="mq-qdesc">' + esc(q.desc || '') + '</div></div>' +
			'<div class="mq-qvol">' +
				'<div class="mq-qspeed"><span>总下载流量</span><b data-qrole="volDown">' + esc(q.volumeDown || q.volume || '0 MB') + '</b></div>' +
				'<div class="mq-qbar"><i data-qrole="bar" style="width:' + width + '%"></i></div>' +
				'<div class="mq-qspeed mq-qspeed-up"><span>总上传流量</span><b data-qrole="volUp">' + esc(q.volumeUp || '0 MB') + '</b></div>' +
			'</div>' +
			'<div class="mq-qmeta">' +
				'<div class="mq-qmeta-line"><span class="mq-qmeta-label">下载速率</span><span class="mq-qrate" data-qrole="rateDown">' + formatRate(Number(q.rateDownMbps != null ? q.rateDownMbps : 0) || 0) + '</span></div>' +
				'<div class="mq-qmeta-line"><span class="mq-qmeta-label">上传速率</span><span class="mq-qrate" data-qrole="rateUp">' + formatRate(Number(q.rateUpMbps != null ? q.rateUpMbps : 0) || 0) + '</span></div>' +
			'</div>' +
		'</div>';
	}).join('');
}

function flowRows() {
	return SAMPLE.flows.map(function(f) {
		return '<tr>' +
			'<td class="mono" style="color:var(--mq-muted)">' + f.time + '</td>' +
			'<td><div class="mq-client"><div class="mq-client-ico">' + f.glyph + '</div><div><div class="mq-client-name">' + f.device + '</div><div class="mq-client-sub">' + f.ip + '</div></div></div></td>' +
			'<td class="mono">' + f.proto + '</td>' +
			'<td><div style="font-weight:600">' + f.target + '</div></td>' +
			'<td><span class="mq-src"><b>' + f.source + '</b></span></td>' +
			'<td>' + qtag(f.queue) + '</td>' +
			'<td><span class="mq-pill ' + (f.state === '活跃' ? 'ok' : 'muted') + '">' + f.state + '</span></td>' +
		'</tr>';
	}).join('');
}

function splitBar(label, pct, color) {
	return '<div class="mq-split-item"><span class="name"><i style="width:8px;height:8px;border-radius:2px;display:inline-block;background:' + color + '"></i>' + label + '</span>' +
		'<div class="bar"><i style="width:' + pct + '%;background:' + color + '"></i></div><span class="pct">' + pct + '%</span></div>';
}

function dscpInputHtml(qid) {
	return '<input class="mq-input mq-dscp-input" data-field="dscp" value="' + esc(SAMPLE.queueDscp[qid] || '') + '" placeholder="如 46,44" aria-label="Q' + qid + ' 包含DSCP">';
}

function queuesConfigRows() {
	return SAMPLE.queues.map(function(q) {
		return '<div class="mq-qcfg-row q' + q.id + '" data-qid="' + q.id + '">' +
			'<button type="button" class="mq-qbadge mq-qbtn" data-queue="' + q.id + '" aria-label="查看 Q' + q.id + ' 级别说明" title="查看 Q' + q.id + ' 级别说明">Q' + q.id + '</button>' +
			'<div class="mq-qname-cell"><input class="mq-input" data-field="name" value="' + esc(q.name) + '" aria-label="Q' + q.id + ' 名称"></div>' +
			'<div class="mq-dscp-cell" data-qid="' + q.id + '">' + dscpInputHtml(q.id) + '</div>' +
			'<div class="mq-field"><div class="mq-input-group"><input class="mq-input" type="number" min="0" placeholder="不限" data-field="downMax" value="' + esc(q.downMax) + '" aria-label="Q' + q.id + ' 下行最大速率"><span class="unit">Mbit/s</span></div></div>' +
			'<div class="mq-field"><div class="mq-input-group"><input class="mq-input" type="number" min="0" placeholder="不限" data-field="upMax" value="' + esc(q.upMax) + '" aria-label="Q' + q.id + ' 上行最大速率"><span class="unit">Mbit/s</span></div></div>' +
			'<div class="mq-field"><button type="button" class="mq-btn mq-qrules-btn" data-queue="' + q.id + '">设置</button></div>' +
		'</div>';
	}).join('');
}

function ruleGroupRows() {
	return SAMPLE.ruleGroups.map(function(g) {
		return '<div class="mq-rule">' +
			'<div class="mq-rule-main"><div class="mq-rule-ico">' + esc(g.icon) + '</div>' +
				'<div style="min-width:0"><div class="mq-rule-title">' + esc(g.name) + '</div></div></div>' +
			'<div class="mq-rule-right"><button type="button" class="mq-btn mq-btn-ghost mq-group-edit" data-group="' + esc(g.name) + '" aria-label="编辑规则组">编辑</button></div>' +
		'</div>';
	}).join('');
}

function queueForUpnpDesc(desc) {
	var d = String(desc || '').trim().toLowerCase();
	if (!d)
		return '';
	var hit = SAMPLE.rules.filter(function(r) {
		return String(r.upnpDesc || '').trim().toLowerCase() === d;
	})[0];
	return hit ? hit.queue : '';
}

function upnpQueueSelectHtml(idx, req) {
	var cur = (typeof req.queue === 'string') ? req.queue : String(queueForUpnpDesc(req.desc));
	var opts = '<option value=""' + (cur === '' ? ' selected' : '') + '></option>';
	SAMPLE.queues.forEach(function(q) {
		var v = String(q.id);
		opts += '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>Q' + q.id + '</option>';
	});
	return '<select class="mq-select mq-upnp-qsel" data-idx="' + idx + '" aria-label="队列">' + opts + '</select>';
}

function upnpRequestRows() {
	return SAMPLE.upnpRequests.map(function(r, idx) {
		return '<tr>' +
			'<td><span class="mq-src"><b>' + esc(r.desc) + '</b></span></td>' +
			'<td>' + esc(r.proto) + '</td>' +
			'<td class="mono">' + esc(r.ext) + '</td>' +
			'<td><div class="mq-client"><div class="mq-client-ico">' + esc(r.client.slice(0, 2).toUpperCase()) + '</div><div><div class="mq-client-name">' + esc(r.client) + '</div><div class="mq-client-sub">' + esc(r.ip) + '</div></div></div></td>' +
			'<td class="mono">' + esc(r.mac) + '</td>' +
			'<td class="mono">' + esc(r.inner) + '</td>' +
			'<td>' + upnpQueueSelectHtml(idx, r) + '</td>' +
		'</tr>';
	}).join('');
}

function upnpMappingRows() {
	return SAMPLE.upnpMappings.map(function(m) {
		return '<tr>' +
			'<td><span class="mq-src"><b>' + m.desc + '</b></span></td>' +
			'<td>' + m.proto + '</td>' +
			'<td class="mono">' + m.ext + '</td>' +
			'<td><div class="mq-client"><div class="mq-client-ico">' + m.client.slice(0, 2).toUpperCase() + '</div><div><div class="mq-client-name">' + m.client + '</div><div class="mq-client-sub">' + m.ip + '</div></div></div></td>' +
			'<td class="mono">' + m.inner + '</td>' +
			'<td>' + (m.queue == null ? '<span class="mq-dscp-none">—</span>' : qtag(m.queue)) + '</td>' +
			'<td class="mono">' + esc(m.left || '') + '</td>' +
			'<td><span class="mq-pill ok">生效中</span></td>' +
		'</tr>';
	}).join('');
}

function logLines() {
	return SAMPLE.logs.map(function(l) {
		return '<span class="t">' + l[0] + '</span>  <span class="' + l[1] + '">' + l[1].toUpperCase() + '</span>  ' + l[2];
	}).join('\n');
}

function isRunning() {
	if (SAMPLE.status && SAMPLE.status.running !== undefined)
		return !!SAMPLE.status.running;
	return !!(SAMPLE.global && SAMPLE.global.enabled);
}

function heroHtml() {
	var running = isRunning();
	return '<div class="mq-hero">' +
		'<div class="mq-hero-left">' +
			'<div class="mq-hero-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17V9"/><path d="M8 17V5"/><path d="M12 17v-5"/><path d="M16 17V8"/><path d="M20 17V3"/><path d="M3 21h18"/></svg></div>' +
			'<div><div class="mq-title-row"><span class="mq-title">MTK 智能QOS</span></div>' +
				'<div class="mq-sub">使用MTK硬件QOS提供的8级优先级队列来对流量进行整流，以达到顺畅的网络体验</div></div>' +
		'</div>' +
		'<div class="mq-hero-actions">' +
			'<button type="button" class="mq-master' + (running ? '' : ' off') + '" id="mq-master-toggle" aria-pressed="' + (running ? 'true' : 'false') + '" title="点击' + (running ? '关闭' : '启用') + ' QoS"><span class="mq-master-dot"></span><span id="mq-master-text">' + (running ? 'QoS 已启动' : 'QoS 已关闭') + '</span></button>' +
			'<button type="button" class="mq-btn mq-btn-primary mq-apply-btn">保存并应用</button>' +
		'</div>' +
	'</div>';
}

function summaryHtml() {
	var s = SAMPLE.status || {};
	var running = isRunning();
	return '<div class="mq-summary">' +
		'<div class="mq-sum-item">' +
			'<div class="mq-stat-label">运行状态</div>' +
			'<div class="mq-sum-main"><span id="mq-run-dot" class="mq-run-dot ' + (running ? 'on' : 'off') + '"></span><span id="mq-run-text" class="mq-run-text ' + (running ? 'on' : 'off') + '">' + (running ? '已启动' : '未启动') + '</span></div>' +
		'</div>' +
		'<div class="mq-sum-item">' +
			'<div class="mq-stat-label">实时速率</div>' +
			'<div class="mq-sum-main mq-rate-pair"><span><em>下载</em> <span id="mq-rx">' + (Number(s.rxMbps) || 0).toFixed(1) + '</span> Mbit/s</span><span class="mq-rate-sep">/</span><span><em>上传</em> <span id="mq-tx">' + (Number(s.txMbps) || 0).toFixed(1) + '</span> Mbit/s</span></div>' +
		'</div>' +
		'<div class="mq-sum-item">' +
			'<div class="mq-stat-label">PPE 占用</div>' +
			'<div class="mq-sum-main"><span class="mq-ppe-count"><span id="mq-ppe-conn">' + Number(s.ppeConn || 0).toLocaleString() + '</span> <small>/ <span id="mq-ppe-total">' + Number(s.ppeTotal || 0).toLocaleString() + '</span></small></span></div>' +
			'<div class="mq-stat-sub">已加速连接 / 总连接</div>' +
		'</div>' +
	'</div>';
}

function tabsHtml() {
	return '<div class="mq-tabs" role="tablist">' +
		'<button type="button" class="mq-tab active" data-tab="overview">概览</button>' +
		'<button type="button" class="mq-tab" data-tab="queues">队列与带宽</button>' +
		'<button type="button" class="mq-tab" data-tab="rules">分类规则 <span class="mq-count">' + SAMPLE.ruleGroups.length + '</span></button>' +
		'<button type="button" class="mq-tab" data-tab="dynamic">UPNP规则 <span class="mq-count">' + SAMPLE.upnpRequests.length + '</span></button>' +
		'<button type="button" class="mq-tab" data-tab="diag">诊断日志</button>' +
		'<span class="mq-tab-spacer"></span>' +
		'<span class="mq-tabs-hint">MT7986 · 64 QDMA TXQ · 4 Scheduler</span>' +
	'</div>';
}

function overviewPaneHtml() {
	return '<div class="mq-pane active" data-pane="overview">' +
		'<div class="mq-card">' +
			'<div class="mq-card-head"><div><div class="mq-card-title">队列实时状态</div><div class="mq-card-desc">各队列累计下载 / 上传流量与实时下载 / 上传速率，8 级队列按 Q7 → Q0 依次优先</div></div><span class="mq-pill ' + (isRunning() ? 'ok' : 'muted') + '" id="mq-card-status">' + (isRunning() ? '运行中' : '已停止') + '</span></div>' +
			'<div class="mq-card-body"><div class="mq-queues">' + queueRows() + '</div></div>' +
			'<div class="mq-card-foot">当前策略：SP 严格优先 · Q7 最高 → Q0 最低 · 可在「队列与带宽」中调整带宽与队列参数</div>' +
		'</div>' +
	'</div>';
}

function queuesPaneHtml() {
	return '<div class="mq-pane" data-pane="queues">' +
		'<div class="mq-card mq-card-tip" style="margin-bottom:14px">' +
			'<div class="mq-card-head"><div><div class="mq-card-title">带宽设定</div><div class="mq-card-desc">根据您的<span class="mq-term" tabindex="0">实际带宽<span class="mq-tip-pop" role="tooltip">建议在能达到的情况下，填写您办理宽带的120%下行110%上行，比如说您办理的是300M下行50M上行宽带，那么在测速能达到360M的情况下，下行宽带您可以填写360M，同样上行宽带可以填写55M，部分地区办理的千兆宽带受限于不提供2.5G猫导致下行无法达到1000M及以上，此时请填写您测速后的真实带宽。</span></span>来设定，MTK硬件QOS与其他硬件QOS不同，即使宽带占满依然可以正确调度确保连通性，请放心填写</div></div></div>' +
			'<div class="mq-card-body"><div class="mq-form-grid mq-form-grid-2">' +
				'<div class="mq-field"><label>下行总带宽</label><div class="mq-input-group"><input class="mq-input" type="number" data-gfield="downloadMbps" value="' + esc(SAMPLE.global.downloadMbps) + '"><span class="unit">Mbit/s</span></div></div>' +
				'<div class="mq-field"><label>上行总带宽</label><div class="mq-input-group"><input class="mq-input" type="number" data-gfield="uploadMbps" value="' + esc(SAMPLE.global.uploadMbps) + '"><span class="unit">Mbit/s</span></div></div>' +
			'</div></div>' +
		'</div>' +
		'<div class="mq-card mq-card-tip">' +
			'<div class="mq-card-head"><div><div class="mq-card-title">8 级队列配置</div><div class="mq-card-desc">Q7~Q0，优先级逐级降低，Q7为最高优先级，Q0为最低优先级，我们为您设定了根据我们过往所收集的需求而制定的各级别内容，欢迎您点击各级别的名称来查看我们对该级别的设定，如果您有特殊需求，您也可以自行更改各级别的名字</div></div>' +
				'<div class="mq-card-actions">' +
					'<select class="mq-select mq-mode-select" aria-label="调度模式">' +
						'<option value="wrr"' + (SAMPLE.global.mode === 'wrr' ? ' selected' : '') + '>WRR加权模式</option>' +
						'<option value="fq"' + (SAMPLE.global.mode !== 'wrr' ? ' selected' : '') + '>FQ严格优先模式</option>' +
					'</select>' +
					'<button type="button" class="mq-btn mq-reset-all">恢复默认</button>' +
				'</div>' +
			'</div>' +
			'<div class="mq-card-body">' +
				'<div class="mq-qcfg-head" style="display:grid;grid-template-columns:44px minmax(160px,1.1fr) 110px 140px 140px 80px;gap:10px;margin-bottom:6px"><div>队列</div><div>名称 / 说明</div><div>' + termTip('包含DSCP', TIP_DSCP) + '</div><div>下行最大速率</div><div>上行最大速率</div><div>设置</div></div>' +
				'<div class="mq-qcfg">' + queuesConfigRows() + '</div>' +
			'</div>' +
		'</div>' +
	'</div>';
}

function rulesPaneHtml() {
	return '<div class="mq-pane" data-pane="rules">' +
		'<div class="mq-card" style="margin-bottom:14px">' +
			'<div class="mq-card-head"><div><div class="mq-card-title">规则组</div><div class="mq-card-desc">本板块的目的，是为了让同时有多种协议与多队列等级设置需求的同一客户端或应用能够方便的进行整合管理，不需要在队列中来回设置，比如PS5客户端需要进行游戏小包设置为Q6队列以及游戏下载Q1队列，将他们同时放入一个规则组中可以减少配置需要的步骤</div></div><button type="button" class="mq-btn mq-add-group">+ 添加规则</button></div>' +
			'<div class="mq-card-body"><div class="mq-rule-list">' + ruleGroupRows() + '</div></div>' +
		'</div>' +
	'</div>';
}

function dynamicPaneHtml() {
	return '<div class="mq-pane" data-pane="dynamic">' +
		'<div class="mq-card" style="margin-bottom:14px">' +
			'<div class="mq-card-head"><div><div class="mq-card-title">当前 UPnP 映射</div><div class="mq-card-desc">当前已经在upnp里建立的连接</div></div><span class="mq-pill info">' + SAMPLE.upnpMappings.length + ' 条生效</span></div>' +
			'<div class="mq-card-body">' +
				'<div class="mq-table-wrap"><table class="mq-table"><thead><tr><th>描述</th><th>协议</th><th>外部端口</th><th>客户端</th><th>内网端口</th><th>队列</th><th>剩余</th><th>状态</th></tr></thead><tbody id="mq-upnp-mappings">' + upnpMappingRows() + '</tbody></table></div>' +
				'<div class="mq-note warn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3 2.5 20h19L12 3z"/><path d="M12 10v5"/><path d="M12 18h.01"/></svg><span>部分应用会在与外部连接时，申请一个upnp端口，同时会申报描述，其中端口可能会因为占用情况而变动，但是应用申请端口时的描述不会变，我们可以利用这一点，将某种描述的端口统一归纳到某个队列里来对该应用进行分流，比如说微信的语音视频通话会申请一个端口，描述会固定为wechat voip，我们可以把描述为wechat voip的端口通通设定为Q6队列，以保证微信通话的流畅性</span></div>' +
			'</div>' +
		'</div>' +
		'<div class="mq-card">' +
			'<div class="mq-card-head"><div><div class="mq-card-title">UPNP 申请</div><div class="mq-card-desc">此版块记录局域网内所有的upnp申请，某些应用因为一些原因，可能不会建立完整的upnp，从而导致对该应用无法正确划分队列等级，但该应用的申请一定会在，依然可以利用他的upnp申请来确定他建立了哪些流以及申请中的端口描述是什么，从而方便您进行定位与编写规则</div></div><span class="mq-pill ' + (SAMPLE.status && SAMPLE.status.upnpDaemon ? 'ok' : 'muted') + '">' + (SAMPLE.status && SAMPLE.status.upnpDaemon ? 'miniupnpd 运行中' : 'miniupnpd 未运行') + '</span></div>' +
			'<div class="mq-card-body">' +
				'<div class="mq-table-wrap"><table class="mq-table"><thead><tr><th>描述</th><th>协议</th><th>外部端口</th><th>客户端</th><th>客户端MAC</th><th>内网端口</th><th>队列</th></tr></thead><tbody id="mq-upnp-requests">' + upnpRequestRows() + '</tbody></table></div>' +
			'</div>' +
		'</div>' +
	'</div>';
}

function diagPaneHtml() {
	return '<div class="mq-pane" data-pane="diag">' +
		'<div class="mq-grid mq-grid-3" style="margin-bottom:14px">' +
			'<div class="mq-card"><div class="mq-card-head"><div><div class="mq-card-title">硬件与卸载</div></div><span class="mq-pill ok">正常</span></div><div class="mq-card-body"><div class="mq-split-list">' +
				'<div class="mq-rule" style="padding:9px 11px"><div class="mq-rule-main"><div class="mq-rule-ico">PPE</div><div><div class="mq-rule-title">PPE 流表</div><div class="mq-rule-sub">' + SAMPLE.status.ppeEntries.toLocaleString() + ' / ' + SAMPLE.status.ppeMax.toLocaleString() + ' 条 · 2 个引擎</div></div></div><div class="mq-rule-right"><span class="mq-pill ok">已挂载</span></div></div>' +
				'<div class="mq-rule" style="padding:9px 11px"><div class="mq-rule-main"><div class="mq-rule-ico">Q</div><div><div class="mq-rule-title">QDMA 队列</div><div class="mq-rule-sub">8 级映射 16–23 / 48–55 · sch2 / sch3</div></div></div><div class="mq-rule-right"><span class="mq-pill ok">8 / 8</span></div></div>' +
				'<div class="mq-rule" style="padding:9px 11px"><div class="mq-rule-main"><div class="mq-rule-ico">nft</div><div><div class="mq-rule-title">nftables 规则</div><div class="mq-rule-sub">inet fw4 · 分类链 / ct mark 队列位</div></div></div><div class="mq-rule-right"><span class="mq-pill ok">已加载</span></div></div>' +
			'</div></div></div>' +
			'<div class="mq-card"><div class="mq-card-head"><div><div class="mq-card-title">分类来源</div></div></div><div class="mq-card-body"><div class="mq-split-list">' +
				splitBar('设备 / 静态', 34, '#2563eb') + splitBar('域名 / CDN', 22, '#0d9488') + splitBar('UPnP 描述', 9, '#d97706') + splitBar('DSCP', 11, '#7c3aed') + splitBar('默认兜底', 24, '#94a3b8') +
			'</div></div></div>' +
			'<div class="mq-card"><div class="mq-card-head"><div><div class="mq-card-title">辅助服务</div></div></div><div class="mq-card-body"><div class="mq-split-list">' +
				'<div class="mq-rule" style="padding:9px 11px"><div class="mq-rule-main"><div class="mq-rule-ico">DNS</div><div><div class="mq-rule-title">dnsmasq nftset</div><div class="mq-rule-sub">dnsmasq-full 2.93 · nftset 已编译</div></div></div><div class="mq-rule-right"><span class="mq-pill ok">运行</span></div></div>' +
				'<div class="mq-rule" style="padding:9px 11px"><div class="mq-rule-main"><div class="mq-rule-ico">UPnP</div><div><div class="mq-rule-title">miniupnpd</div><div class="mq-rule-sub">租约监听 · 2 条活动映射</div></div></div><div class="mq-rule-right"><span class="mq-pill ok">运行</span></div></div>' +
				'<div class="mq-rule" style="padding:9px 11px"><div class="mq-rule-main"><div class="mq-rule-ico">LOG</div><div><div class="mq-rule-title">分类日志</div><div class="mq-rule-sub">最近事件 20:11:42 · 环形缓冲 216 条</div></div></div><div class="mq-rule-right"><span class="mq-pill info">可查看</span></div></div>' +
			'</div></div></div>' +
		'</div>' +
		'<div class="mq-card">' +
			'<div class="mq-card-head"><div><div class="mq-card-title">运行日志</div><div class="mq-card-desc">分类命中、nftset 同步、UPnP 动态规则、队列下发结果</div></div><button type="button" class="mq-btn mq-btn-ghost">清空</button></div>' +
			'<div class="mq-card-body"><pre class="mq-log">' + logLines() + '</pre></div>' +
		'</div>' +
	'</div>';
}

function pageHtml() {
	return heroHtml() +
		summaryHtml() +
		tabsHtml() +
		'<div class="mq-body">' +
			overviewPaneHtml() + queuesPaneHtml() + rulesPaneHtml() + dynamicPaneHtml() + diagPaneHtml() +
		'</div>' +
		'<div class="mq-footer-note"><span class="mq-pill muted">v' + esc(SAMPLE.version || '1.0.0') + '</span><span>MTK QDMA 8 级硬件队列 · 规则实时下发至 nftables / HNAT / QDMA</span></div>';
}

function queueHelpHtml(q) {
	var help = QUEUE_HELP[q.id] || { lead: '', items: [], note: '' };
	var items = (help.items || []).map(function(t) { return '<li>' + t + '</li>'; }).join('');
	return '<div class="mq-modal-mask" role="dialog" aria-modal="true" aria-label="Q' + q.id + ' 级别说明">' +
		'<div class="mq-modal q' + q.id + '">' +
			'<div class="mq-modal-head">' +
				'<div class="mq-qbadge">Q' + q.id + '</div>' +
				'<div class="mq-modal-title-wrap"><div class="mq-modal-title">Q' + q.id + ' · ' + q.name + '</div><div class="mq-modal-sub">优先级 Q' + q.id + '（Q7 最高，Q0 最低）</div></div>' +
				'<button type="button" class="mq-modal-x" data-modal-close aria-label="关闭">×</button>' +
			'</div>' +
			'<div class="mq-modal-body">' +
				'<p class="mq-modal-lead">' + help.lead + '</p>' +
				(items ? '<ul class="mq-modal-list">' + items + '</ul>' : '') +
				(help.note ? '<div class="mq-modal-note">' + help.note + '</div>' : '') +
			'</div>' +
			'<div class="mq-modal-foot"><button type="button" class="mq-btn mq-btn-primary" data-modal-close>知道了</button></div>' +
		'</div>' +
	'</div>';
}

function openQueueHelp(root, id) {
	var q = SAMPLE.queues.filter(function(item) { return String(item.id) === String(id); })[0];
	if (!q)
		return;

	var old = root.querySelector('.mq-modal-mask');
	if (old)
		old.parentNode.removeChild(old);

	var wrap = document.createElement('div');
	wrap.innerHTML = queueHelpHtml(q);
	var mask = wrap.firstChild;
	root.appendChild(mask);

	function onKey(e) {
		if (e.key === 'Escape' || e.key === 'Esc')
			close();
	}
	function close() {
		document.removeEventListener('keydown', onKey);
		if (mask.parentNode)
			mask.parentNode.removeChild(mask);
	}
	mask.addEventListener('click', function(e) {
		if (e.target === mask || (e.target && e.target.getAttribute && e.target.getAttribute('data-modal-close') !== null))
			close();
	});
	document.addEventListener('keydown', onKey);
	var ok = mask.querySelector('[data-modal-close]');
	if (ok)
		ok.focus();
}

function protoSelectHtml(value) {
	var opts = ['TCP', 'UDP', 'TCP&UDP'];
	return '<select class="mq-select" data-field="proto" aria-label="协议">' +
		opts.map(function(o) {
			return '<option value="' + o + '"' + (value === o ? ' selected' : '') + '>' + o + '</option>';
		}).join('') +
	'</select>';
}

function queueSelectHtml(value) {
	var v = String(value);
	return '<select class="mq-select" data-field="queue" aria-label="目标队列">' +
		SAMPLE.queues.map(function(q) {
			return '<option value="' + q.id + '"' + (String(q.id) === v ? ' selected' : '') + '>Q' + q.id + '</option>';
		}).join('') +
	'</select>';
}

function dhcpMacSelectHtml(value) {
	var v = value || '';
	var found = v === '';
	var opts = '<option value=""' + (found ? ' selected' : '') + '>任意</option>';
	SAMPLE.dhcpClients.forEach(function(c) {
		var sel = (v === c.mac) ? ' selected' : '';
		if (sel)
			found = true;
		opts += '<option value="' + esc(c.mac) + '"' + sel + '>' + esc(c.name) + ' · ' + esc(c.mac) + '</option>';
	});
	if (!found)
		opts += '<option value="' + esc(v) + '" selected>' + esc(v) + '</option>';
	return '<select class="mq-select" data-field="srcMac" aria-label="源 MAC">' + opts + '</select>';
}

function dhcpIpSelectHtml(value) {
	var v = value || '';
	var found = v === '';
	var opts = '<option value=""' + (found ? ' selected' : '') + '>任意</option>';
	SAMPLE.dhcpClients.forEach(function(c) {
		[c.ipv4, c.ipv6].forEach(function(ip) {
			if (!ip)
				return;
			var sel = (v === ip) ? ' selected' : '';
			if (sel)
				found = true;
			opts += '<option value="' + esc(ip) + '"' + sel + '>' + esc(c.name) + ' · ' + esc(ip) + '</option>';
		});
	});
	if (!found)
		opts += '<option value="' + esc(v) + '" selected>' + esc(v) + '</option>';
	return '<select class="mq-select" data-field="srcIp" aria-label="源 IP">' + opts + '</select>';
}

function dscpHtml(value) {
	return '<div class="mq-dscp-row"><label>DSCP(多个DSCP值用英文逗号隔开)：</label><input class="mq-input" data-role="dscp" value="' + esc(value) + '" placeholder="如 46,44"></div>';
}

// ---- 规则冲突校验（保存时触发）----
// 逐级比较：协议 → 目标端口 → 目标地址/域名 → UPnP 描述 → 源端口 / 源 IP / 源 MAC
function cfNorm(v) {
	return String(v == null ? '' : v).trim().toLowerCase();
}
function dscpCanon(v) {
	return cfNorm(v).split(',').map(function(x) { return x.trim(); }).filter(function(x) { return x !== ''; }).join(',');
}
function cfDscpValid(v) {
	var t = dscpCanon(v);
	if (!t)
		return true;
	var parts = t.split(',');
	for (var i = 0; i < parts.length; i++) {
		if (!/^\d{1,2}$/.test(parts[i]))
			return false;
		var n = parseInt(parts[i], 10);
		if (n < 0 || n > 63)
			return false;
	}
	return true;
}
function cfProtoOverlap(a, b) {
	var x = cfNorm(a), y = cfNorm(b);
	if (x === 'tcp' && y === 'udp') return false;
	if (x === 'udp' && y === 'tcp') return false;
	return true;
}
// 两条规则只有在“所有区分维度都相同（含同为空）”时才视为冲突；不同队列才有意义
function cfCheckPair(a, b) {
	if (!a || !b || a === b)
		return null;
	if (String(a.queue) === String(b.queue))
		return null;
	if (!cfProtoOverlap(a.proto, b.proto))
		return null;
	if (dscpCanon(a.dscp) !== dscpCanon(b.dscp))
		return null;
	if (cfNorm(a.dstPort) !== cfNorm(b.dstPort))
		return null;
	if (cfNorm(a.dstAddr) !== cfNorm(b.dstAddr))
		return null;
	if (cfNorm(a.upnpDesc) !== cfNorm(b.upnpDesc))
		return null;
	if (cfNorm(a.srcPort) !== cfNorm(b.srcPort))
		return null;
	if (cfNorm(a.srcIp) !== cfNorm(b.srcIp))
		return null;
	if (cfNorm(a.srcMac) !== cfNorm(b.srcMac))
		return null;
	var fields = [];
	['dscp', 'dstPort', 'dstAddr', 'upnpDesc', 'srcPort', 'srcIp', 'srcMac'].forEach(function(f) {
		if (cfNorm(a[f]) !== '')
			fields.push(f);
	});
	return { other: b, fields: fields };
}
// 冲突规则在所属队列内的序号（1 起）
function cfQueueNo(rule) {
	var n = 0;
	for (var i = 0; i < SAMPLE.rules.length; i++) {
		if (String(SAMPLE.rules[i].queue) === String(rule.queue)) {
			n++;
			if (SAMPLE.rules[i] === rule)
				return n;
		}
	}
	return 0;
}
function cfIsBlank(r) {
	return ['dstPort', 'dstAddr', 'upnpDesc', 'srcPort', 'srcIp', 'srcMac'].every(function(f) {
		return cfNorm(r[f]) === '';
	});
}
function cfRuleBrief(r) {
	var parts = [];
	if (cfNorm(r.dstAddr)) parts.push(r.dstAddr);
	if (cfNorm(r.dscp)) parts.push('DSCP ' + r.dscp);
	if (cfNorm(r.dstPort)) parts.push('端口 ' + r.dstPort);
	if (cfNorm(r.upnpDesc)) parts.push('UPnP「' + r.upnpDesc + '」');
	if (cfNorm(r.srcIp)) parts.push('源 ' + r.srcIp);
	if (cfNorm(r.srcMac)) parts.push('源MAC ' + r.srcMac);
	if (cfNorm(r.srcPort)) parts.push('源端口 ' + r.srcPort);
	return parts.join(' · ') || '（空规则）';
}
function cfMarkRow(list, body, rule, fields) {
	var idx = list.indexOf(rule);
	if (idx < 0)
		return;
	var rowEl = body.querySelector('.mq-rm-row[data-idx="' + idx + '"]');
	if (!rowEl)
		return;
	rowEl.classList.add('mq-rm-err');
	(fields || []).forEach(function(f) {
		var el = rowEl.querySelector('[data-field="' + f + '"]');
		if (el)
			el.classList.add('mq-field-err');
	});
}
function cfClearMarks(body) {
	Array.prototype.forEach.call(body.querySelectorAll('.mq-field-err'), function(el) { el.classList.remove('mq-field-err'); });
	Array.prototype.forEach.call(body.querySelectorAll('.mq-rm-err'), function(el) { el.classList.remove('mq-rm-err'); });
	var box = body.querySelector('.mq-rule-conflict-box');
	if (box && box.parentNode)
		box.parentNode.removeChild(box);
}
// 对整个弹窗的规则做一遍冲突检查；有冲突时标红字段并在底部给出红字提示，返回 false
function cfValidateRules(list, body) {
	cfClearMarks(body);
	var issues = [];
	list.forEach(function(a) {
		if (!cfDscpValid(a.dscp)) {
			issues.push({ text: 'DSCP 格式错误：请输入 0-63 的数值，多个用英文逗号隔开', rule: a, fields: ['dscp'] });
			return;
		}
		if (cfIsBlank(a)) {
			issues.push({ text: '为避免冲突，规则设置里不允许单DSCP规则，如果您需要，请到队列配置中的“包含DSCP”设置项中设置', rule: a, fields: [] });
			return;
		}
		for (var i = 0; i < SAMPLE.rules.length; i++) {
			var b = SAMPLE.rules[i];
			if (b === a)
				continue;
			var hit = cfCheckPair(a, b);
			if (!hit)
				continue;
			var no = cfQueueNo(b);
			issues.push({
				text: '该项与 Q' + b.queue + ' 的第 ' + no + ' 条规则冲突，请增加其它细则或前往该队列修改删除相应规则',
				detail: 'Q' + b.queue + ' 第 ' + no + ' 条：' + cfRuleBrief(b),
				rule: a,
				other: b,
				fields: hit.fields
			});
			break;
		}
	});
	if (!issues.length)
		return true;
	issues.forEach(function(it) {
		cfMarkRow(list, body, it.rule, it.fields);
		if (it.other && list.indexOf(it.other) >= 0)
			cfMarkRow(list, body, it.other, it.fields);
	});
	var box = document.createElement('div');
	box.className = 'mq-rule-conflict-box';
	box.innerHTML = issues.map(function(it) {
		return '<div class="mq-rule-conflict-line">' + esc(it.text) +
			(it.detail ? '<span class="mq-rule-conflict-detail">（' + esc(it.detail) + '）</span>' : '') + '</div>';
	}).join('');
	body.appendChild(box);
	return false;
}
// 全局校验（点击“保存并应用”前）：找出所有跨队列冲突与空规则
function cfFindGlobalConflicts() {
	var list = SAMPLE.rules || [];
	var issues = [];
	for (var i = 0; i < list.length; i++) {
		if (!cfDscpValid(list[i].dscp)) {
			issues.push('DSCP 格式错误：请输入 0-63 的数值，多个用英文逗号隔开');
			continue;
		}
		if (cfIsBlank(list[i])) {
			issues.push('为避免冲突，规则设置里不允许单DSCP规则，如果您需要，请到队列配置中的“包含DSCP”设置项中设置');
			continue;
		}
		for (var j = i + 1; j < list.length; j++) {
			var hit = cfCheckPair(list[i], list[j]);
			if (!hit)
				continue;
			var a = list[i], b = list[j];
			issues.push('Q' + a.queue + ' 的规则与 Q' + b.queue + ' 的第 ' + cfQueueNo(b) + ' 条规则冲突（' + cfRuleBrief(b) + '）');
		}
	}
	return issues;
}

function rulesTableHtml(mode, key, dscp) {
	var isGroup = mode === 'group';
	var dscpRow = isGroup ? dscpHtml(dscp) : '';
	var list = isGroup
		? SAMPLE.rules.filter(function(r) { return r.group === key; })
		: SAMPLE.rules.filter(function(r) { return r.queue === key; });
	var tableClass = isGroup ? 'rule-group' : 'rule-queue';

	if (!list.length) {
		return '<div class="mq-rules-table ' + tableClass + '"><div class="mq-rules-empty">暂无规则，点击右上角“增加”添加一条</div></div>' +
			dscpRow;
	}

	var head = (isGroup ? '<div>目标队列</div>' : '') +
		'<div>协议</div><div>源 MAC</div><div>源 IP</div><div>源端口</div>' +
		'<div>目标 IP / 地址</div><div>目标端口</div>' +
		'<div>' + termTip('DSCP', TIP_RULE_DSCP, 'mq-term-right') + '</div>' +
		(isGroup ? '' : '<div>来源规则组</div>') +
		'<div>' + termTip('UPNP描述', TIP_UPNP_DESC, 'mq-term-right') + '</div>' +
		'<div>备注</div>' +
		'<div></div>';
	var rows = list.map(function(r, idx) {
		var groupCell = isGroup ? '' : '<div class="mq-group-src">' + (r.group ? '<span class="mq-group-tag">' + esc(r.group) + '</span>' : '') + '</div>';
		return '<div class="mq-rm-row" data-idx="' + idx + '">' +
			(isGroup ? queueSelectHtml(r.queue) : '') +
			protoSelectHtml(r.proto) +
			dhcpMacSelectHtml(r.srcMac) +
			dhcpIpSelectHtml(r.srcIp) +
			'<input class="mq-input" data-field="srcPort" value="' + esc(r.srcPort) + '" placeholder="任意">' +
			'<input class="mq-input" data-field="dstAddr" value="' + esc(r.dstAddr) + '" placeholder="IP / 域名">' +
			'<input class="mq-input" data-field="dstPort" value="' + esc(r.dstPort) + '" placeholder="任意">' +
			'<input class="mq-input" data-field="dscp" value="' + esc(r.dscp || '') + '" placeholder="如 8" title="可选，0-63，多个用英文逗号隔开；填写后优先于队列级 DSCP 映射">' +
			groupCell +
			'<input class="mq-input" data-field="upnpDesc" value="' + esc(r.upnpDesc) + '" placeholder="如 wechat voip">' +
			'<input class="mq-input" data-field="remark" value="' + esc(r.remark || '') + '" placeholder="备注（可选）">' +
			'<button type="button" class="mq-rbtn-del" data-action="del-rule" aria-label="删除该规则">删除</button>' +
		'</div>';
	}).join('');

	return '<div class="mq-rules-table ' + tableClass + '"><div class="mq-rules-inner">' +
			'<div class="mq-rm-row mq-rm-head">' + head + '</div>' + rows +
		'</div></div>' + dscpRow;
}

function queueRulesModalHtml(q) {
	return '<div class="mq-modal-mask" role="dialog" aria-modal="true" aria-label="Q' + q.id + ' 队列规则设置">' +
		'<div class="mq-modal mq-rules-modal q' + q.id + '">' +
			'<div class="mq-modal-head">' +
				'<div class="mq-qbadge">Q' + q.id + '</div>' +
				'<div class="mq-modal-title-wrap"><div class="mq-modal-title">Q' + q.id + ' · ' + esc(q.name) + '</div><div class="mq-modal-sub">队列规则设置：命中规则的流量进入本队列；留空表示不限制；源 MAC 仅对局域网侧原始以太网帧有效</div></div>' +
				'<div class="mq-modal-actions">' +
					'<button type="button" class="mq-btn mq-rule-add">增加</button>' +
					'<button type="button" class="mq-btn mq-rule-reset">恢复默认</button>' +
					'<button type="button" class="mq-modal-x" data-modal-close aria-label="关闭">×</button>' +
				'</div>' +
			'</div>' +
			'<div class="mq-modal-body mq-rules-body"></div>' +
			'<div class="mq-modal-foot"><button type="button" class="mq-btn" data-modal-close>关闭</button><button type="button" class="mq-btn mq-btn-primary mq-rules-save">保存</button></div>' +
		'</div>' +
	'</div>';
}

function openQueueRules(root, id) {
	var q = SAMPLE.queues.filter(function(item) { return String(item.id) === String(id); })[0];
	if (!q)
		return;

	var old = root.querySelector('.mq-modal-mask');
	if (old)
		old.parentNode.removeChild(old);

	var nameInput = root.querySelector('.mq-qcfg-row[data-qid="' + q.id + '"] [data-field="name"]');
	if (nameInput)
		q.name = nameInput.value;

	var wrap = document.createElement('div');
	wrap.innerHTML = queueRulesModalHtml(q);
	var mask = wrap.firstChild;
	var modal = mask.firstChild;
	var body = modal.querySelector('.mq-rules-body');
	root.appendChild(mask);

	var beforeRules = clone(SAMPLE.rules || []);
	var saved = false;
	function rollback() {
		SAMPLE.rules.length = 0;
		clone(beforeRules).forEach(function(r) { SAMPLE.rules.push(r); });
	}

	function rows() {
		return SAMPLE.rules.filter(function(r) { return r.queue === q.id; });
	}
	function rerender() {
		body.innerHTML = rulesTableHtml('queue', q.id, SAMPLE.queueDscp[q.id] || '');
	}
	rerender();

	function rowIdx(el) {
		var row = el && el.closest ? el.closest('.mq-rm-row') : null;
		return row ? parseInt(row.getAttribute('data-idx'), 10) : -1;
	}
	function handleField(e) {
		var field = e.target.getAttribute('data-field');
		if (!field)
			return;
		var idx = rowIdx(e.target);
		var r = rows()[idx];
		if (r)
			r[field] = e.target.value;
		cfClearMarks(body);
	}
	body.addEventListener('input', handleField);
	body.addEventListener('change', handleField);
	body.addEventListener('click', function(e) {
		var btn = e.target.closest ? e.target.closest('[data-action="del-rule"]') : null;
		if (!btn)
			return;
		var idx = rowIdx(btn);
		var r = rows()[idx];
		if (!r)
			return;
		var pos = SAMPLE.rules.indexOf(r);
		if (pos >= 0)
			SAMPLE.rules.splice(pos, 1);
		rerender();
	});

	modal.querySelector('.mq-rule-add').addEventListener('click', function() {
		SAMPLE.rules.push({ group: '', queue: q.id, proto: 'TCP&UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '', dscp: '', upnpDesc: '', remark: '' });
		rerender();
		var rws = body.querySelectorAll('.mq-rm-row:not(.mq-rm-head)');
		if (rws.length) {
			var sel = rws[rws.length - 1].querySelector('select');
			if (sel)
				sel.focus();
		}
	});

	modal.querySelector('.mq-rule-reset').addEventListener('click', function() {
		openConfirm(root, '是否恢复本队列下的所有规则？', function() {
			for (var i = SAMPLE.rules.length - 1; i >= 0; i--) {
				if (SAMPLE.rules[i].queue === q.id)
					SAMPLE.rules.splice(i, 1);
			}
			clone(QUEUE_RULE_DEFAULTS[q.id] || []).forEach(function(r) { SAMPLE.rules.push(r); });
			rerender();
		});
	});

	modal.querySelector('.mq-rules-save').addEventListener('click', function() {
		if (cfValidateRules(rows(), body)) {
			saved = true;
			close();
		}
	});

	function onKey(e) {
		if (!root.querySelector('.mq-confirm-mask') && (e.key === 'Escape' || e.key === 'Esc'))
			close();
	}
	function close() {
		document.removeEventListener('keydown', onKey);
		if (!saved)
			rollback();
		if (mask.parentNode)
			mask.parentNode.removeChild(mask);
	}
	mask.addEventListener('click', function(e) {
		if (e.target === mask || (e.target && e.target.getAttribute && e.target.getAttribute('data-modal-close') !== null))
			close();
	});
	document.addEventListener('keydown', onKey);
}

function groupRulesModalHtml(g) {
	return '<div class="mq-modal-mask" role="dialog" aria-modal="true" aria-label="' + esc(g.name) + ' 规则组设置">' +
		'<div class="mq-modal mq-rules-modal mq-group-modal">' +
			'<div class="mq-modal-head">' +
				'<div class="mq-modal-title-wrap">' +
					'<div class="mq-modal-title">' + esc(g.name) + '</div>' +
					'<textarea class="mq-input mq-group-desc" data-role="group-desc" rows="2" placeholder="输入规则组描述（可自行填写）" aria-label="规则组描述">' + esc(g.desc) + '</textarea>' +
				'</div>' +
				'<div class="mq-modal-actions">' +
					'<button type="button" class="mq-btn mq-rule-add">增加</button>' +
					'<button type="button" class="mq-btn mq-rule-reset">恢复默认</button>' +
					'<button type="button" class="mq-modal-x" data-modal-close aria-label="关闭">×</button>' +
				'</div>' +
			'</div>' +
			'<div class="mq-modal-body mq-rules-body"></div>' +
			'<div class="mq-modal-foot"><button type="button" class="mq-btn" data-modal-close>关闭</button><button type="button" class="mq-btn mq-btn-primary mq-rules-save">保存</button></div>' +
		'</div>' +
	'</div>';
}

function openGroupRules(root, name) {
	var g = SAMPLE.ruleGroups.filter(function(item) { return item.name === name; })[0];
	if (!g)
		return;

	var old = root.querySelector('.mq-modal-mask');
	if (old)
		old.parentNode.removeChild(old);

	var wrap = document.createElement('div');
	wrap.innerHTML = groupRulesModalHtml(g);
	var mask = wrap.firstChild;
	var modal = mask.firstChild;
	var body = modal.querySelector('.mq-rules-body');
	var descInput = modal.querySelector('[data-role="group-desc"]');
	root.appendChild(mask);

	var beforeRules = clone(SAMPLE.rules || []);
	var beforeDesc = g.desc || '';
	var beforeDscp = g.dscp || '';
	var saved = false;
	function rollback() {
		SAMPLE.rules.length = 0;
		clone(beforeRules).forEach(function(r) { SAMPLE.rules.push(r); });
		g.desc = beforeDesc;
		g.dscp = beforeDscp;
	}

	function rows() {
		return SAMPLE.rules.filter(function(r) { return r.group === g.name; });
	}
	function rerender() {
		body.innerHTML = rulesTableHtml('group', g.name, g.dscp || '');
	}
	rerender();
	descInput.addEventListener('input', function() { g.desc = descInput.value; });

	function rowIdx(el) {
		var row = el && el.closest ? el.closest('.mq-rm-row') : null;
		return row ? parseInt(row.getAttribute('data-idx'), 10) : -1;
	}
	function handleField(e) {
		var field = e.target.getAttribute('data-field');
		var role = e.target.getAttribute('data-role');
		cfClearMarks(body);
		if (role === 'dscp') {
			g.dscp = e.target.value;
			return;
		}
		if (!field)
			return;
		var idx = rowIdx(e.target);
		var r = rows()[idx];
		if (!r)
			return;
		if (field === 'queue')
			r.queue = parseInt(e.target.value, 10);
		else
			r[field] = e.target.value;
	}
	body.addEventListener('input', handleField);
	body.addEventListener('change', handleField);
	body.addEventListener('click', function(e) {
		var btn = e.target.closest ? e.target.closest('[data-action="del-rule"]') : null;
		if (!btn)
			return;
		var idx = rowIdx(btn);
		var r = rows()[idx];
		if (!r)
			return;
		var pos = SAMPLE.rules.indexOf(r);
		if (pos >= 0)
			SAMPLE.rules.splice(pos, 1);
		rerender();
	});

	modal.querySelector('.mq-rule-add').addEventListener('click', function() {
		SAMPLE.rules.push({ group: g.name, queue: 2, proto: 'TCP&UDP', srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '', dscp: '', upnpDesc: '', remark: '' });
		rerender();
		var rws = body.querySelectorAll('.mq-rm-row:not(.mq-rm-head)');
		if (rws.length) {
			var sel = rws[rws.length - 1].querySelector('select');
			if (sel)
				sel.focus();
		}
	});

	modal.querySelector('.mq-rule-reset').addEventListener('click', function() {
		openConfirm(root, '是否恢复本规则组下的所有规则？', function() {
			var def = GROUP_DEFAULTS[g.name] || { desc: '', dscp: '', rules: [] };
			for (var i = SAMPLE.rules.length - 1; i >= 0; i--) {
				if (SAMPLE.rules[i].group === g.name)
					SAMPLE.rules.splice(i, 1);
			}
			clone(def.rules || []).forEach(function(r) { SAMPLE.rules.push(r); });
			g.desc = def.desc || '';
			g.dscp = def.dscp || '';
			descInput.value = g.desc;
			rerender();
		});
	});

	modal.querySelector('.mq-rules-save').addEventListener('click', function() {
		if (cfValidateRules(rows(), body)) {
			saved = true;
			close();
		}
	});

	function onKey(e) {
		if (!root.querySelector('.mq-confirm-mask') && (e.key === 'Escape' || e.key === 'Esc'))
			close();
	}
	function close() {
		document.removeEventListener('keydown', onKey);
		if (!saved) {
			rollback();
			descInput.value = g.desc;
			rerender();
		}
		if (mask.parentNode)
			mask.parentNode.removeChild(mask);
	}
	mask.addEventListener('click', function(e) {
		if (e.target === mask || (e.target && e.target.getAttribute && e.target.getAttribute('data-modal-close') !== null))
			close();
	});
	document.addEventListener('keydown', onKey);
}

function openConfirm(root, message, onYes) {
	var old = root.querySelector('.mq-confirm-mask');
	if (old)
		old.parentNode.removeChild(old);

	var mask = document.createElement('div');
	mask.className = 'mq-modal-mask mq-confirm-mask';
	mask.innerHTML = '<div class="mq-modal mq-confirm" role="alertdialog" aria-modal="true" aria-label="确认">' +
		'<div class="mq-modal-head"><div class="mq-modal-title-wrap"><div class="mq-modal-title">请确认</div></div>' +
		'<button type="button" class="mq-modal-x" data-confirm-no aria-label="关闭">×</button></div>' +
		'<div class="mq-modal-body"><p class="mq-confirm-text">' + esc(message) + '</p></div>' +
		'<div class="mq-modal-foot"><button type="button" class="mq-btn" data-confirm-no>否</button><button type="button" class="mq-btn mq-btn-primary" data-confirm-yes>是</button></div>' +
	'</div>';

	root.appendChild(mask);

	function close() {
		document.removeEventListener('keydown', onKey);
		if (mask.parentNode)
			mask.parentNode.removeChild(mask);
	}
	function onKey(e) {
		if (e.key === 'Escape' || e.key === 'Esc')
			close();
	}
	mask.addEventListener('click', function(e) {
		if (e.target === mask) {
			close();
			return;
		}
		var yes = e.target.closest ? e.target.closest('[data-confirm-yes]') : null;
		var no = e.target.closest ? e.target.closest('[data-confirm-no]') : null;
		if (yes) {
			close();
			if (onYes)
				onYes();
		} else if (no) {
			close();
		}
	});
	document.addEventListener('keydown', onKey);
	var yesBtn = mask.querySelector('[data-confirm-yes]');
	if (yesBtn)
		yesBtn.focus();
}

function bindTabs(root) {
	var tabs = root.querySelectorAll('.mq-tab');
	var panes = root.querySelectorAll('.mq-pane');

	function activate(name) {
		tabs.forEach(function(t) { t.classList.toggle('active', t.getAttribute('data-tab') === name); });
		panes.forEach(function(p) { p.classList.toggle('active', p.getAttribute('data-pane') === name); });
	}

	tabs.forEach(function(t) {
		t.addEventListener('click', function() { activate(t.getAttribute('data-tab')); });
	});
	root.querySelectorAll('[data-tab-go]').forEach(function(b) {
		b.addEventListener('click', function() { activate(b.getAttribute('data-tab-go')); });
	});
	root.querySelectorAll('.mq-qbtn').forEach(function(b) {
		b.addEventListener('click', function(e) {
			e.preventDefault();
			openQueueHelp(root, b.getAttribute('data-queue'));
		});
	});
	root.querySelectorAll('.mq-qrules-btn').forEach(function(b) {
		b.addEventListener('click', function(e) {
			e.preventDefault();
			openQueueRules(root, b.getAttribute('data-queue'));
		});
	});
	root.querySelectorAll('.mq-group-edit').forEach(function(b) {
		b.addEventListener('click', function(e) {
			e.preventDefault();
			openGroupRules(root, b.getAttribute('data-group'));
		});
	});

	bindUpnpSelects(root);

	root.querySelectorAll('[data-gfield]').forEach(function(inp) {
		inp.addEventListener('input', function() {
			var f = inp.getAttribute('data-gfield');
			SAMPLE.global[f] = parseFloat(inp.value) || 0;
		});
	});

	function syncNameToOverview(q) {
		var el = root.querySelector('.mq-qrow.q' + q.id + ' .mq-qname');
		if (el)
			el.textContent = q.name;
	}

	root.querySelectorAll('.mq-qcfg-row').forEach(function(row) {
		var qid = row.getAttribute('data-qid');
		var q = SAMPLE.queues.filter(function(item) { return String(item.id) === String(qid); })[0];
		if (!q)
			return;
		row.querySelectorAll('input[data-field]').forEach(function(inp) {
			inp.addEventListener('input', function() {
				var f = inp.getAttribute('data-field');
				if (f === 'dscp') {
					SAMPLE.queueDscp[q.id] = inp.value;
					return;
				}
				q[f] = inp.value;
				if (f === 'name')
					syncNameToOverview(q);
			});
		});
	});

	var modeSel = root.querySelector('.mq-mode-select');
	if (modeSel)
		modeSel.addEventListener('change', function() {
			SAMPLE.global.mode = modeSel.value;
		});

	var resetAll = root.querySelector('.mq-reset-all');
	if (resetAll)
		resetAll.addEventListener('click', function() {
			openConfirm(root, '是否恢复默认设置？（为避免出错，仅恢复队列名称与上下行速率，队列内的规则请进入相应队列内进行恢复）', function() {
				SAMPLE.queues.forEach(function(q) {
					var d = QUEUE_DEFAULTS[q.id];
					if (!d)
						return;
					q.name = d.name;
					q.downMax = d.downMax;
					q.upMax = d.upMax;
					var row = root.querySelector('.mq-qcfg-row[data-qid="' + q.id + '"]');
					if (row) {
						['name', 'downMax', 'upMax'].forEach(function(f) {
							var inp = row.querySelector('input[data-field="' + f + '"]');
							if (inp)
								inp.value = q[f];
						});
					}
					syncNameToOverview(q);
				});
			});
		});
}

function bindUpnpSelects(root) {
	root.querySelectorAll('.mq-upnp-qsel').forEach(function(sel) {
		if (sel._mqBound)
			return;
		sel._mqBound = true;
		sel.addEventListener('change', function() {
			var idx = parseInt(sel.getAttribute('data-idx'), 10);
			var req = (SAMPLE.upnpRequests || [])[idx];
			if (!req)
				return;
			var val = sel.value === '' ? '' : parseInt(sel.value, 10);
			req.queue = val;
			var d = String(req.desc || '').trim().toLowerCase();
			var matches = (SAMPLE.rules || []).filter(function(r) {
				return String(r.upnpDesc || '').trim().toLowerCase() === d;
			});
			if (val === '') {
				SAMPLE.rules = (SAMPLE.rules || []).filter(function(r) {
					return String(r.upnpDesc || '').trim().toLowerCase() !== d;
				});
			} else if (matches.length) {
				matches.forEach(function(r) { r.queue = val; });
			} else {
				SAMPLE.rules.push({
					group: '', queue: val, proto: 'TCP&UDP',
					srcMac: '', srcIp: '', srcPort: '', dstAddr: '', dstPort: '',
					upnpDesc: req.desc
				});
			}
		});
	});
}

function hydrateState(res) {
	if (!res || res.error)
		throw new Error((res && res.error) || '加载 QoS 配置失败');
	['version', 'global', 'queues', 'queueDscp', 'ruleGroups', 'rules', 'dhcpClients',
	 'upnpRequests', 'upnpMappings', 'upnpSignature', 'status', 'logs', 'flows'].forEach(function(k) {
		if (res[k] !== undefined)
			SAMPLE[k] = res[k];
	});
	if (!SAMPLE.global)
		SAMPLE.global = { enabled: true, downloadMbps: 355, uploadMbps: 55, mode: 'fq' };
	if (!SAMPLE.status)
		SAMPLE.status = {};
	if (!SAMPLE.rules)
		SAMPLE.rules = [];
	(SAMPLE.rules || []).forEach(function(r) {
		if (r.dscp == null)
			r.dscp = '';
	});
	if (!SAMPLE.upnpRequests)
		SAMPLE.upnpRequests = [];
	if (!SAMPLE.upnpMappings)
		SAMPLE.upnpMappings = [];
}

function buildConfigPayload() {
	var queues = (SAMPLE.queues || []).map(function(q) {
		return {
			id: Number(q.id),
			name: q.name || '',
			desc: q.desc || '',
			downMax: q.downMax == null ? '' : String(q.downMax),
			upMax: q.upMax == null ? '' : String(q.upMax),
			dscp: SAMPLE.queueDscp && SAMPLE.queueDscp[q.id] != null ? String(SAMPLE.queueDscp[q.id]) : ''
		};
	});
	var rules = (SAMPLE.rules || []).map(function(r) {
		return {
			group: r.group || '',
			queue: Number(r.queue),
			proto: r.proto || 'TCP&UDP',
			srcMac: r.srcMac || '',
			srcIp: r.srcIp || '',
			srcPort: r.srcPort == null ? '' : String(r.srcPort),
			dstAddr: r.dstAddr || '',
			dstPort: r.dstPort == null ? '' : String(r.dstPort),
			dscp: r.dscp == null ? '' : String(r.dscp),
			upnpDesc: r.upnpDesc || '',
			remark: r.remark || ''
		};
	});
	return {
		version: '1.0.0',
		global: {
			enabled: !!SAMPLE.global.enabled,
			downloadMbps: Number(SAMPLE.global.downloadMbps) || 0,
			uploadMbps: Number(SAMPLE.global.uploadMbps) || 0,
			mode: SAMPLE.global.mode === 'wrr' ? 'wrr' : 'fq',
			defaultQueue: 2
		},
		queues: queues,
		queueDscp: SAMPLE.queueDscp || {},
		ruleGroups: SAMPLE.ruleGroups || [],
		rules: rules
	};
}

function updateSummaryDom(root) {
	var s = SAMPLE.status || {};
	var running = isRunning();
	var master = root.querySelector('#mq-master-toggle');
	if (master) {
		master.classList.toggle('off', !running);
		master.setAttribute('aria-pressed', running ? 'true' : 'false');
		master.title = '点击' + (running ? '关闭' : '启用') + ' QoS';
	}
	var masterText = root.querySelector('#mq-master-text');
	if (masterText)
		masterText.textContent = running ? 'QoS 已启动' : 'QoS 已关闭';
	var cardStatus = root.querySelector('#mq-card-status');
	if (cardStatus) {
		cardStatus.className = 'mq-pill ' + (running ? 'ok' : 'muted');
		cardStatus.textContent = running ? '运行中' : '已停止';
	}
	var dot = root.querySelector('#mq-run-dot');
	var txt = root.querySelector('#mq-run-text');
	if (dot) dot.className = 'mq-run-dot ' + (running ? 'on' : 'off');
	if (txt) {
		txt.className = 'mq-run-text ' + (running ? 'on' : 'off');
		txt.textContent = running ? '已启动' : '未启动';
	}
	var rx = root.querySelector('#mq-rx');
	if (rx) rx.textContent = (Number(s.rxMbps) || 0).toFixed(1);
	var tx = root.querySelector('#mq-tx');
	if (tx) tx.textContent = (Number(s.txMbps) || 0).toFixed(1);
	var pc = root.querySelector('#mq-ppe-conn');
	if (pc) pc.textContent = Number(s.ppeConn || 0).toLocaleString();
	var pt = root.querySelector('#mq-ppe-total');
	if (pt) pt.textContent = Number(s.ppeTotal || 0).toLocaleString();
}

function updateQueueDom(root) {
	(SAMPLE.queues || []).forEach(function(q) {
		var row = root.querySelector('.mq-qrow[data-qid="' + q.id + '"]');
		if (!row)
			return;
		var volDown = row.querySelector('[data-qrole="volDown"]');
		if (volDown) volDown.textContent = q.volumeDown || q.volume || '0 MB';
		var volUp = row.querySelector('[data-qrole="volUp"]');
		if (volUp) volUp.textContent = q.volumeUp || '0 MB';
		var bar = row.querySelector('[data-qrole="bar"]');
		if (bar) bar.style.width = Math.max(Number(q.volumePct) || 0, 1.5) + '%';
		var rateDown = row.querySelector('[data-qrole="rateDown"]');
		if (rateDown) rateDown.textContent = formatRate(Number(q.rateDownMbps) || 0);
		var rateUp = row.querySelector('[data-qrole="rateUp"]');
		if (rateUp) rateUp.textContent = formatRate(Number(q.rateUpMbps) || 0);
	});
}

function refreshUpnpDom(root) {
	var reqBody = root.querySelector('#mq-upnp-requests');
	if (reqBody) reqBody.innerHTML = upnpRequestRows();
	var mapBody = root.querySelector('#mq-upnp-mappings');
	if (mapBody) mapBody.innerHTML = upnpMappingRows();
	bindUpnpSelects(root);
}

function applyStatus(st, root) {
	if (!st || st.error)
		return;
	if (st.status) {
		SAMPLE.status = Object.assign(SAMPLE.status || {}, st.status);
		if (st.status.running !== undefined)
			SAMPLE.global.enabled = !!st.status.running;
	}
	if (st.queues) {
		st.queues.forEach(function(nq) {
			var q = (SAMPLE.queues || []).filter(function(item) { return Number(item.id) === Number(nq.id); })[0];
			if (q) {
				q.volume = nq.volume;
				q.volumePct = nq.volumePct;
				q.rateMbps = nq.rateMbps;
				q.volumeDown = nq.volumeDown;
				q.volumeUp = nq.volumeUp;
				q.rateDownMbps = nq.rateDownMbps;
				q.rateUpMbps = nq.rateUpMbps;
			}
		});
	}
	if (st.logs)
		SAMPLE.logs = st.logs;
	if (st.upnpSignature !== undefined && st.upnpSignature !== SAMPLE.upnpSignature) {
		SAMPLE.upnpSignature = st.upnpSignature;
		SAMPLE.upnpRequests = st.upnpRequests || [];
		SAMPLE.upnpMappings = st.upnpMappings || [];
		refreshUpnpDom(root);
	}
	updateSummaryDom(root);
	updateQueueDom(root);
}

function bindActions(root) {
	var applyBtn = root.querySelector('.mq-apply-btn');
	var masterBtn = root.querySelector('#mq-master-toggle');

	if (masterBtn) {
		masterBtn.addEventListener('click', function() {
			if (masterBtn.disabled)
				return;
			var target = !isRunning();
			var prev = SAMPLE.global.enabled;
			SAMPLE.global.enabled = target;
			masterBtn.disabled = true;
			var mt = root.querySelector('#mq-master-text');
			if (mt)
				mt.textContent = target ? '正在启用…' : '正在关闭…';
			callApplyConfig(JSON.stringify(buildConfigPayload())).then(function(res) {
				if (!res || res.ok !== true)
					throw new Error((res && res.error) || '切换失败');
				return callGetStatus();
			}).then(function(st) {
				if (st)
					applyStatus(st, root);
				masterBtn.disabled = false;
				updateSummaryDom(root);
			}).catch(function(err) {
				SAMPLE.global.enabled = prev;
				masterBtn.disabled = false;
				updateSummaryDom(root);
				window.alert('切换失败：' + (err && err.message ? err.message : err));
			});
		});
	}

	if (applyBtn) {
		applyBtn.addEventListener('click', function() {
			if (applyBtn.disabled)
				return;
			var cfIssues = cfFindGlobalConflicts();
			if (cfIssues.length) {
				window.alert('存在规则冲突，无法应用：\n' + cfIssues.slice(0, 3).join('\n') + (cfIssues.length > 3 ? '\n…共 ' + cfIssues.length + ' 处' : '') + '\n请进入对应队列的规则设置中修改。');
				return;
			}
			var orig = applyBtn.textContent;
			applyBtn.disabled = true;
			applyBtn.textContent = '应用中…';
			callApplyConfig(JSON.stringify(buildConfigPayload())).then(function(res) {
				if (!res || res.ok !== true)
					throw new Error((res && res.error) || '应用失败');
				applyBtn.textContent = '已应用';
				setTimeout(function() {
					applyBtn.textContent = orig;
					applyBtn.disabled = false;
				}, 1500);
				return callGetStatus();
			}).then(function(st) {
				if (st)
					applyStatus(st, root);
			}).catch(function(err) {
				window.alert('应用失败：' + (err && err.message ? err.message : err));
				applyBtn.textContent = orig;
				applyBtn.disabled = false;
			});
		});
	}
}

var callGetConfig = rpc.declare({ object: 'luci.mtk_qos', method: 'get_config' });
var callGetStatus = rpc.declare({ object: 'luci.mtk_qos', method: 'get_status' });
var callApplyConfig = rpc.declare({ object: 'luci.mtk_qos', method: 'apply_config', params: ['config'] });

return view.extend({
	load: function() {
		return callGetConfig().then(function(res) {
			hydrateState(res);
			initDefaults();
			return SAMPLE;
		});
	},

	render: function(data) {
		if (!document.getElementById('mtkqos-style')) {
			var link = document.createElement('link');
			link.id = 'mtkqos-style';
			link.rel = 'stylesheet';
			link.href = L.resource('view/mtk-qos/mtk-qos.css');
			document.head.appendChild(link);
		}

		var root = document.createElement('div');
		root.className = 'mtkqos';
		root.innerHTML = pageHtml();
		bindTabs(root);
		bindActions(root);

		var timer = setInterval(function() {
			if (!document.body.contains(root)) {
				clearInterval(timer);
				return;
			}
			callGetStatus().then(function(st) {
				if (st)
					applyStatus(st, root);
			}).catch(function() {});
		}, 2000);

		return root;
	}
});
