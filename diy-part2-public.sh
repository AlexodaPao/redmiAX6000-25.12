#!/bin/bash
#
# https://github.com/P3TERX/Actions-OpenWrt
# File name: diy-part2-public.sh
# Description: OpenWrt DIY script part 2 (After Update feeds) —— 对外发布固件专用
#
# 对外版只包含三项改动：
#   1) 编译 luci-theme-smartisan 并设为默认主题
#   3) 不再默认安装 luci-app-daed（依赖保留，可后装）
#   4) 编译 luci-app-honk 的依赖（honk 本体不装，可后装）
# 无线名/密码、主机名、型号、eqos/turboacc/hostupdater/updns 等个人设置一律不带。
#
# Copyright (c) 2019-2024 P3TERX <https://p3terx.com>
#

set -e

# 默认 LAN 地址保持上游默认 192.168.1.1，不改。

echo "==> diy-part2-public: 完成（对外版）"
