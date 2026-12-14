#!/bin/bash
#
# https://github.com/P3TERX/Actions-OpenWrt
# File name: diy-part2.sh
# Description: OpenWrt DIY script part 2 (After Update feeds)
#
# Copyright (c) 2019-2024 P3TERX <https://p3terx.com>
#
# This is free software, licensed under the MIT License.
# See /LICENSE for more information.
#

set -e

# 默认 LAN 地址：192.168.5.1
sed -i 's/192.168.1.1/192.168.5.1/g' package/base-files/files/bin/config_generate

# 默认主机名：RedMiAX6000
sed -i "s/hostname='ImmortalWrt'/hostname='RedMiAX6000'/" package/base-files/files/bin/config_generate

grep -q "hostname='RedMiAX6000'" package/base-files/files/bin/config_generate ||
	{ echo "!! 主机名替换失败"; exit 1; }

echo "==> diy-part2: 完成"
