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
# 1) LuCI 主题 Smartisan（固定 v2.2.0，与本机现网一致）
# ---------------------------------------------------------------------------
if [ ! -d package/luci-theme-smartisan ]; then
	git clone --depth 1 --branch v2.2.0 \
		https://github.com/AndroidDeals/luci-theme-smartisan.git \
		package/luci-theme-smartisan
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
fi

# ---------------------------------------------------------------------------
# 3) hostupdater（hosts 订阅源管理器，不在任何 feed 里）
# ---------------------------------------------------------------------------
if [ ! -d package/hostupdater ]; then
	git clone --depth 1 https://github.com/GxxkX/hostupdater.git package/hostupdater

	# 上游 start_service 每次都无条件往 crontab 末尾追加一行定时任务，
	# 每次开机/重载都会多一条，久了会重复执行。这里改成先去重再加。
	sed -i 's#(crontab -l 2>/dev/null; echo "$cron_job") | crontab -#(crontab -l 2>/dev/null | grep -vF "${PROG} update"; echo "$cron_job") | crontab -#' \
		package/hostupdater/files/etc/init.d/hostupdater
	grep -q 'grep -vF "${PROG} update"' package/hostupdater/files/etc/init.d/hostupdater ||
		{ echo "!! hostupdater crontab 去重补丁失败"; exit 1; }
fi

# ---------------------------------------------------------------------------
# 4) 修正第三方包的 postinst：构建镜像时它们在编译机宿主根下执行，会报错甚至
#    直接中断 package/install（updns 就是这样失败的）。详见脚本注释。
# ---------------------------------------------------------------------------
python3 "$GITHUB_WORKSPACE/scripts/patch-postinst.py" \
	package/updns/Makefile package/hostupdater/Makefile

echo "==> diy-part1: 完成"
