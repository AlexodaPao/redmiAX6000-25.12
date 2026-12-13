#!/usr/bin/env python3
"""把 updns 包 Makefile 的源码获取方式从「本地 dl 目录里的 tar 包」改成「按固定 commit 拉 GitHub」。

上游 https://github.com/garinasset/updns 的 openwrt/updns/Makefile 里写的是
    PKG_SOURCE_URL:=file://$(TOPDIR)/dl
    PKG_HASH:=skip
配合它自己的 CI 使用（先把 updns-<ver>.tar.gz 放进 dl/）。直接拿来云编译会因为没有
这个 tar 包而失败，所以这里改成 PKG_SOURCE_PROTO:=git + 固定 commit，可复现。

用法: patch-updns.py <path/to/package/updns/Makefile>
"""

import io
import os
import re
import sys

DROP = [
    (r'^PKG_SOURCE:=.*\n', 'PKG_SOURCE'),
    (r'^PKG_SOURCE_URL:=file:.*\n', 'PKG_SOURCE_URL(file://)'),
    (r'^PKG_HASH:=skip\n', 'PKG_HASH'),
    (r'^PKG_BUILD_DIR:=\$\(BUILD_DIR\)/\$\(PKG_NAME\)-\$\(PKG_VERSION\)\n', 'PKG_BUILD_DIR'),
]

GIT_SRC = (
    'PKG_SOURCE_PROTO:=git\n'
    'PKG_SOURCE_URL:=https://github.com/garinasset/updns.git\n'
    'PKG_SOURCE_VERSION:=309b8e27d3ec5f382f79e8f6e74d05d93258eacd\n'
    'PKG_MIRROR_HASH:=skip\n'
)


def main(path):
    if not os.path.isfile(path):
        sys.exit('找不到 %s' % path)

    src = io.open(path, encoding='utf-8').read()

    if 'PKG_SOURCE_PROTO:=git' in src:
        print('updns Makefile 已经打过补丁，跳过')
        return 0

    for pattern, name in DROP:
        src, count = re.subn(pattern, '', src, flags=re.M)
        if count != 1:
            sys.exit('updns Makefile: 未能删除 %s 行（上游已改动，请人工确认）' % name)

    src, count = re.subn(
        r'^PKG_RELEASE:=(\d+)$',
        lambda m: 'PKG_RELEASE:=%d' % (int(m.group(1)) + 1),
        src,
        flags=re.M,
    )
    if count != 1:
        sys.exit('updns Makefile: 未找到 PKG_RELEASE 行')

    src, count = re.subn(
        r'^(PKG_VERSION:=.*\n)',
        lambda m: m.group(1) + GIT_SRC,
        src,
        count=1,
        flags=re.M,
    )
    if count != 1:
        sys.exit('updns Makefile: 未找到 PKG_VERSION 行')

    with io.open(path, 'w', encoding='utf-8', newline='\n') as fp:
        fp.write(src)

    print('updns Makefile 已改为 git 源码（commit 309b8e2）')
    return 0


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1]))
