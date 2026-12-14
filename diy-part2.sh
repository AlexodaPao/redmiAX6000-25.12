#!/bin/bash
#
# https://github.com/P3TERX/Actions-OpenWrt
# File name: diy-part2.sh
# Description: OpenWrt DIY script part 2 (After Update feeds) —— 自用固件
#
# Copyright (c) 2019-2024 P3TERX <https://p3terx.com>
#
# This is free software, licensed under the MIT License.
# See /LICENSE for more information.
#

set -e

# 默认 LAN 地址
sed -i 's/192.168.1.1/192.168.5.1/g' package/base-files/files/bin/config_generate

# 主机名 / 型号 / 固件版本 / LuCI 版本（与对外版共用同一个脚本）
python3 "$GITHUB_WORKSPACE/scripts/patch-build-info.py"

echo "==> diy-part2: 完成（自用）"
