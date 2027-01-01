#!/bin/bash
#
# https://github.com/P3TERX/Actions-OpenWrt
# File name: diy-part1.sh
# Description: OpenWrt DIY script part 1 (Before Update feeds)
#
# Copyright (c) 2019-2024 P3TERX <https://p3terx.com>
#
# This is free software, licensed under the MIT License.
# See /LICENSE for more information.
#

set -e
echo "==> diy-part1: 添加第三方软件包源码"

# ---------------------------------------------------------------------------
# 1) MaoFan 主题四件套（主题 / 仪表盘 app / 采集后端 / STUN 探针）
#    仓库结构是 packages/<pkg>，按作者 README 复制到 package/maofan/
# ---------------------------------------------------------------------------
if [ ! -d package/maofan ]; then
	rm -rf /tmp/maofan-src
	git clone --depth 1 https://github.com/huladabang/luci-theme-maofan.git /tmp/maofan-src
	mkdir -p package/maofan
	cp -a /tmp/maofan-src/packages/. package/maofan/

	# 主题自带的 uci-defaults 只注册主题、不切换（作者刻意让激活显式化）。
	# 我们要「默认就是 MaoFan」，所以在它自己那条注册语句后追加 mediaurlbase。
	theme_defaults=package/maofan/luci-theme-maofan/root/etc/uci-defaults/30-luci-theme-maofan
	sed -i 's|^exit 0$|uci -q set luci.main.mediaurlbase=/luci-static/maofan\nuci -q commit luci\nexit 0|' "$theme_defaults"
	grep -q 'mediaurlbase=/luci-static/maofan' "$theme_defaults" ||
		{ echo "!! MaoFan 默认主题补丁失败"; exit 1; }
fi

# ---------------------------------------------------------------------------
# 2) updns（道岔 DNS）+ luci-app-updns
#    只取仓库里的 OpenWrt 包骨架，真正的源码由包 Makefile 按 commit 拉取。
# ---------------------------------------------------------------------------
if [ ! -d package/updns ]; then
	rm -rf /tmp/updns-src
	git clone --depth 1 https://github.com/garinasset/updns.git /tmp/updns-src
	cp -a /tmp/updns-src/openwrt/updns package/updns
	cp -a /tmp/updns-src/openwrt/luci-app-updns package/luci-app-updns

	# 上游 Makefile 写的是 PKG_SOURCE_URL:=file://$(TOPDIR)/dl（要求预先放好 tar 包），
	# 在 CI 上会失败。这里改成按固定 commit 从 GitHub 拉取源码。
	python3 "$GITHUB_WORKSPACE/scripts/patch-updns.py" package/updns/Makefile

	# luci-app-updns 的 Makefile 用的是相对路径 ../../luci.mk，
	# 只适用于它位于 feeds/luci/applications/ 的情况，放到 package/ 下必须改绝对路径。
	sed -i 's|include ../../luci.mk|include $(TOPDIR)/feeds/luci/luci.mk|' \
		package/luci-app-updns/Makefile
	grep -q 'feeds/luci/luci.mk' package/luci-app-updns/Makefile ||
		{ echo "!! luci-app-updns luci.mk 路径修正失败"; exit 1; }
fi

# ---------------------------------------------------------------------------
# 3) updns 的 postinst 在编译机宿主根下会 exit 1（缺 /lib/functions.sh、
#    /usr/bin/updns），必须在镜像构建阶段跳过。详见脚本注释。
# ---------------------------------------------------------------------------
python3 "$GITHUB_WORKSPACE/scripts/patch-postinst.py" package/updns/Makefile

# ---------------------------------------------------------------------------
# 4) MTK 智能QOS（MTK 8 级硬件队列）自研 LuCI 应用 1.0.0
# ---------------------------------------------------------------------------
if [ ! -d package/luci-app-MTK-SmartQOS ]; then
	cp -a "$GITHUB_WORKSPACE/luci-app-MTK-SmartQOS" package/luci-app-MTK-SmartQOS
fi

echo "==> diy-part1: 完成"
