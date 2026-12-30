#!/bin/bash
#
# diy-part1-newrepo.sh —— 新仓库（padavanonly mtwifi）构建：feeds 更新前
#
# 新仓库的 package/mtk/applications/datconf/Makefile 只有 PKG_SOURCE，
# 没有 PKG_SOURCE_URL / PKG_HASH（上游把下载地址删了），make download 会跳过它，
# 而闭源 Wi-Fi 的 mtwifi-cfg 依赖 datconf-lua，编译必然在 datconf 处失败。
# 这里补回 hanwckf 仓库 dl 目录里的同版本源码包地址（6bb733f7）。
#
set -e
echo "==> diy-part1-newrepo: 修正 datconf 下载地址"

python3 - <<'PY'
import io
import sys

path = 'package/mtk/applications/datconf/Makefile'
src = io.open(path, encoding='utf-8').read()

if 'PKG_SOURCE_URL' in src:
    print('datconf Makefile 已有 PKG_SOURCE_URL，跳过')
    sys.exit(0)

needle = 'PKG_SOURCE:=$(PKG_NAME)-$(PKG_REVISION).tar.bz2\n'
if needle not in src:
    sys.exit('datconf Makefile: 未找到 PKG_SOURCE 行')

extra = (
    'PKG_SOURCE_URL:=https://raw.githubusercontent.com/hanwckf/immortalwrt-mt798x/refs/heads/openwrt-21.02/dl\n'
    'PKG_HASH:=c1632b1950407e731c8a36b14d50d6e04bed7e7218938283e06e16ac9050d20b\n'
)
src = src.replace(needle, needle + extra, 1)
io.open(path, 'w', encoding='utf-8', newline='\n').write(src)
print('datconf Makefile 已补 PKG_SOURCE_URL / PKG_HASH')
PY

grep -q '^PKG_SOURCE_URL:=' package/mtk/applications/datconf/Makefile
grep -q '^PKG_HASH:=' package/mtk/applications/datconf/Makefile

echo "==> diy-part1-newrepo: 完成"
