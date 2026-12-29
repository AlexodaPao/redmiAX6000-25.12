#!/usr/bin/env python3
"""把 Actions Secrets 中的 PPPoE 账号密码写入 uci-defaults 脚本（仅构建时，不入库）。"""

import io
import os
import sys

PLACEHOLDER_USER = '__PPPOE_USER__'
PLACEHOLDER_PASS = '__PPPOE_PASS__'


def main():
    if len(sys.argv) != 2:
        sys.exit('usage: inject-pppoe.py <openwrt/files/etc/uci-defaults/99-wan-pppoe>')
    path = sys.argv[1]
    user = os.environ.get('PPPOE_USER', '')
    password = os.environ.get('PPPOE_PASS', '')
    if not user or not password:
        sys.exit('PPPOE_USER / PPPOE_PASS secrets are empty')

    src = io.open(path, encoding='utf-8').read()
    if PLACEHOLDER_USER not in src or PLACEHOLDER_PASS not in src:
        sys.exit('PPPoE placeholders not found in %s' % path)

    # 单引号转义，避免 UCI 脚本被特殊字符破坏
    def q(v):
        return v.replace("'", "'\\''")

    src = src.replace(PLACEHOLDER_USER, q(user)).replace(PLACEHOLDER_PASS, q(password))
    io.open(path, 'w', encoding='utf-8', newline='\n').write(src)
    print('inject-pppoe: credentials injected into %s' % path)
    return 0


if __name__ == '__main__':
    sys.exit(main())
