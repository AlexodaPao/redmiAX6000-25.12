#!/bin/bash
#
# diy-part1-newrepo.sh —— 新仓库（padavanonly mtwifi）构建：feeds 更新前
#
set -e
echo "==> diy-part1-newrepo: 添加 updns 软件包定义（仅编译安装，不注入配置）"

if [ ! -d package/updns ]; then
	rm -rf /tmp/updns-src
	git clone --depth 1 https://github.com/garinasset/updns.git /tmp/updns-src
	cp -a /tmp/updns-src/openwrt/updns package/updns
	cp -a /tmp/updns-src/openwrt/luci-app-updns package/luci-app-updns

	# 上游 Makefile 使用 file://$(TOPDIR)/dl 的本地 tar 包，CI 上改为固定 commit 的 git 源
	python3 "$GITHUB_WORKSPACE/scripts/patch-updns.py" package/updns/Makefile

	# luci-app-updns 原来在 feeds 目录下才成立，移到 package/ 后改用绝对路径
	sed -i 's|include ../../luci.mk|include $(TOPDIR)/feeds/luci/luci.mk|' \
		package/luci-app-updns/Makefile
	grep -q 'feeds/luci/luci.mk' package/luci-app-updns/Makefile ||
		{ echo "!! luci-app-updns luci.mk 路径修正失败"; exit 1; }
fi

# 构建镜像阶段 postinst 在宿主根下执行会失败，改为安全跳过
python3 "$GITHUB_WORKSPACE/scripts/patch-postinst.py" package/updns/Makefile

echo "==> diy-part1-newrepo: 完成"
