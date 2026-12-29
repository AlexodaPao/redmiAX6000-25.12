#!/bin/bash
#
# diy-part2-newrepo.sh —— 新仓库（padavanonly mtwifi）构建：feeds 安装后、编译前
#
set -e
echo "==> diy-part2-newrepo: 调整默认配置（无线名/密码、LAN IP）"

python3 "$GITHUB_WORKSPACE/scripts/patch-newrepo.py"

echo "==> diy-part2-newrepo: 完成"
