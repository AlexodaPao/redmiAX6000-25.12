#!/usr/bin/env python3
"""统一修改固件的「身份信息」：主机名、型号、固件版本、LuCI 版本。

自用版和对外版都要这三项，放在一个脚本里避免两边写法不一致。
在 OpenWrt 源码根目录执行（diy-part2*.sh 里调用）。

改的内容：
  1. package/base-files/files/bin/config_generate  默认主机名 ImmortalWrt -> RedMiAX6000
  2. target/.../dts-ext/mt7986a-xiaomi-redmi-router-ax6000-mtkuboot.dts
        model 去掉 "(MTK U-Boot layout)" 后缀 -> Xiaomi Redmi Router AX6000
  3. include/version.mk          VERSION_NUMBER 25.12-SNAPSHOT -> 25.12-<构建日期>
                                  VERSION_CODE 置空（描述里不再带 r38704-xxxx）
  4. base-files/openwrt_release  DISTRIB_DESCRIPTION 去掉 %C，避免尾部空格
  5. feeds/luci luci-base/src/Makefile 生成的 version.uc 固定为
        branch='LuCI openwrt-25.12-<构建日期>', revision=''
"""

import datetime
import io
import re
import sys

# 版本号里的日期取构建当天（workflow 已把 TZ 设为 Asia/Shanghai）
BUILD_DATE = datetime.date.today().strftime('%Y.%m.%d')
FW_VERSION = '25.12-' + BUILD_DATE
LUCI_BRANCH = 'LuCI openwrt-25.12-' + BUILD_DATE


def sub(path, pattern, repl, what):
    try:
        src = io.open(path, encoding='utf-8').read()
    except IOError:
        sys.exit('找不到 %s（应为 %s）' % (path, what))

    new, n = re.subn(pattern, repl, src, count=1, flags=re.M)
    if n != 1:
        sys.exit('未匹配到 %s 的 %s，上游可能已改动，请人工确认' % (path, what))
    io.open(path, 'w', encoding='utf-8', newline='\n').write(new)
    print('  ok  %s  (%s)' % (what, path))


def main():
    # 1. 主机名
    sub('package/base-files/files/bin/config_generate',
        r"hostname='ImmortalWrt'",
        "hostname='RedMiAX6000'",
        '默认主机名')

    # 2. 型号（只改 model 字符串，compatible 不动）
    sub('target/linux/mediatek/dts-ext/mt7986a-xiaomi-redmi-router-ax6000-mtkuboot.dts',
        r'model = "Xiaomi Redmi Router AX6000 \(MTK U-Boot layout\)";',
        'model = "Xiaomi Redmi Router AX6000";',
        '设备树 model')

    # 3. 固件版本号
    sub('include/version.mk',
        r'VERSION_NUMBER:=\$\(if \$\(VERSION_NUMBER\),\$\(VERSION_NUMBER\),25\.12-SNAPSHOT\)',
        'VERSION_NUMBER:=$(if $(VERSION_NUMBER),$(VERSION_NUMBER),%s)' % FW_VERSION,
        'VERSION_NUMBER 默认值')
    sub('include/version.mk',
        r'^VERSION_CODE:=\$\(if \$\(VERSION_CODE\),\$\(VERSION_CODE\),\$\(REVISION\)\)$',
        'VERSION_CODE:=',
        'VERSION_CODE 置空')

    # 4. 描述里去掉 %C（否则末尾会有个空格）
    sub('package/base-files/files/etc/openwrt_release',
        r"DISTRIB_DESCRIPTION='%D %V %C'",
        "DISTRIB_DESCRIPTION='%D %V'",
        'DISTRIB_DESCRIPTION 模板')

    # 5. LuCI 版本串
    sub('feeds/luci/modules/luci-base/src/Makefile',
        r'''^\techo "export const revision = '\$\(LUCI_VERSION\)', branch = '\$\(LUCI_GITBRANCH\)';" > \$@$''',
        "\techo \"export const revision = '', branch = '%s';\"> $@" % LUCI_BRANCH,
        'luci version.uc 生成行')

    print('==> 身份信息修改完成')
    return 0


if __name__ == '__main__':
    sys.exit(main())
