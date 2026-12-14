#!/usr/bin/env python3
"""修正两个第三方包的 postinst，让它们能在「构建镜像」阶段安全通过。

背景：OpenWrt 打包镜像时，apk 会把每个包安装到 build_dir/.../root-<target>，
但 postinst 脚本本身是在**编译机的宿主根**下执行的（IPKG_INSTROOT 并不总是被设置）。
于是 postinst 里那些 /etc/init.d/... 、/usr/bin/... 全部落在宿主上，报错甚至中断构建。

- updns：原 postinst 在 else 分支 `exit 1`，直接导致
  `postinst script ... has failed with exit code 1` → package/install 失败。
- hostupdater：原 postinst 没有做任何判断，一堆 Permission denied / No such file，
  虽然最后 exit 0 不至于失败，但 rc.d 的 enable 也没落到固件里。

两者在真机上需要做的事，本项目已用 files/etc/uci-defaults/ 里的脚本在首次启动时完成。

用法: patch-postinst.py <package/updns/Makefile> <package/hostupdater/Makefile>
"""

import io
import os
import re
import sys

UPDNS_POSTINST = '''define Package/updns/postinst
#!/bin/sh
# 构建镜像时 postinst 在编译机宿主根下执行，那里没有 /lib/functions.sh 和
# /usr/bin/updns，原脚本会 exit 1 中断整个 package/install。
# 首启的 enable/start 与 dnsmasq 让位改由 /etc/uci-defaults/ 完成。
[ -n "$${IPKG_INSTROOT}" ] && exit 0
[ -x /usr/bin/updns ] || exit 0
[ -f /lib/functions.sh ] || exit 0
/etc/init.d/ucitrack restart || exit 1
/usr/bin/updns -c /etc/config/updns -action integration-upgrade || exit 1
exit 0
endef
'''

HOSTUPDATER_GUARD = '''#!/bin/sh
# 构建镜像时 postinst 在编译机宿主根下执行，目标文件并不在那里（IPKG_INSTROOT
# 在 apk 下也可能为空）。首启的备份/自启由 /etc/uci-defaults/20-hostupdater-enable 完成。
[ -x /usr/bin/hostupdater ] || exit 0
[ -f /lib/functions.sh ] || exit 0
'''


def patch_updns(path):
    src = io.open(path, encoding='utf-8').read()

    if '[ -x /usr/bin/updns ] || exit 0' in src:
        print('updns postinst 已打过补丁，跳过')
        return

    new, count = re.subn(
        r'define Package/updns/postinst\n.*?\nendef\n',
        UPDNS_POSTINST,
        src,
        count=1,
        flags=re.S,
    )
    if count != 1:
        sys.exit('updns Makefile: 未找到 Package/updns/postinst 段')

    io.open(path, 'w', encoding='utf-8', newline='\n').write(new)
    print('updns postinst 已改为构建期安全版本')


def patch_hostupdater(path):
    src = io.open(path, encoding='utf-8').read()

    if '[ -x /usr/bin/hostupdater ] || exit 0' in src:
        print('hostupdater postinst 已打过补丁，跳过')
        return

    old = 'define Package/$(PKG_NAME)/postinst\n#!/bin/sh\n'
    if old not in src:
        sys.exit('hostupdater Makefile: 未找到 postinst 段')

    src = src.replace(old, 'define Package/$(PKG_NAME)/postinst\n' + HOSTUPDATER_GUARD, 1)
    io.open(path, 'w', encoding='utf-8', newline='\n').write(src)
    print('hostupdater postinst 已加构建期保护')


def main(argv):
    if len(argv) not in (2, 3):
        sys.exit(__doc__)
    for path in argv[1:]:
        if not os.path.isfile(path):
            sys.exit('找不到 %s' % path)
    patch_updns(argv[1])
    if len(argv) == 3:
        patch_hostupdater(argv[2])
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
