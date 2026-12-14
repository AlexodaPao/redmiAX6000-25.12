#!/bin/bash
#
# https://github.com/P3TERX/Actions-OpenWrt
# File name: diy-part2-public.sh
# Description: OpenWrt DIY script part 2 (After Update feeds) —— 对外发布固件
#
# 对外版原则：不预置任何个性化配置、不添加软件源、不改任何服务默认值。
# 只保留设计要求里明确的三项「身份信息」修改（由 patch-build-info.py 统一完成）：
#   主机名 RedMiAX6000 / 型号 Xiaomi Redmi Router AX6000 / 版本 25.12-2026.12.15
# 其余一切保持上游 ImmortalWrt 默认（LAN 192.168.1.1、出厂 Wi-Fi、默认主题等）。
#
# Copyright (c) 2019-2024 P3TERX <https://p3terx.com>
#

set -e

python3 "$GITHUB_WORKSPACE/scripts/patch-build-info.py"

echo "==> diy-part2-public: 完成（对外版）"
