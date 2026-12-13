#!/bin/bash
#
# https://github.com/P3TERX/Actions-OpenWrt
# File name: diy-part2.sh
# Description: OpenWrt DIY script part 2 (After Update feeds) —— 自用固件专用
#
# Copyright (c) 2019-2024 P3TERX <https://p3terx.com>
#
# This is free software, licensed under the MIT License.
# See /LICENSE for more information.
#

set -e

# 默认 LAN 地址：192.168.5.1（与现网一致）
sed -i 's/192.168.1.1/192.168.5.1/g' package/base-files/files/bin/config_generate

# 默认主机名：RedMiAX6000
sed -i "s/hostname='ImmortalWrt'/hostname='RedMiAX6000'/" package/base-files/files/bin/config_generate

# 默认型号：只改设备树 model 字符串，compatible 不动，不影响刷机校验
sed -i 's|model = "Xiaomi Redmi Router AX6000 (MTK U-Boot layout)";|model = "RedMi-AX6000";|' \
	target/linux/mediatek/dts-ext/mt7986a-xiaomi-redmi-router-ax6000-mtkuboot.dts

grep -q "hostname='RedMiAX6000'" package/base-files/files/bin/config_generate ||
	{ echo "!! 主机名替换失败"; exit 1; }
grep -q 'model = "RedMi-AX6000"' target/linux/mediatek/dts-ext/mt7986a-xiaomi-redmi-router-ax6000-mtkuboot.dts ||
	{ echo "!! 型号替换失败"; exit 1; }

echo "==> diy-part2: 完成（自用）"
