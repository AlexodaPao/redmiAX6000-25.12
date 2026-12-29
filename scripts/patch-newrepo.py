#!/usr/bin/env python3
"""新仓库（padavanonly mtwifi）构建的本地源码补丁。

只做页面需求中的两项默认值修改，其他保持新仓库默认：
  1. mtwifi 首次生成的无线配置：
       2.4G SSID = Oak's home ；5G SSID = Oak'home ；WPA/WPA2 密码 Maple123
     注意：新仓库检测到 /etc/config/wireless 里没有 type=mtwifi 的 radio 时，
     会用 package/mtk/applications/mtwifi-cfg/files/mtwifi.sh 生成默认配置。
     所以这里直接改生成脚本，而不是塞一份 /etc/config/wireless。
  2. 默认 LAN IP：192.168.1.1 -> 192.168.5.1（config_generate）。

在 OpenWrt 源码根目录执行。
"""

import io
import re
import sys

MTWIFI_SH = 'package/mtk/applications/mtwifi-cfg/files/mtwifi.sh'
CONFIG_GENERATE = 'package/base-files/files/bin/config_generate'

SSID_24 = "Oak's home"
SSID_5 = "Oak'home"
WIFI_KEY = 'Maple123'


def patch_mtwifi(path):
    src = io.open(path, encoding='utf-8').read()

    if 'ssid="Oak' in src:
        print('  mtwifi.sh 已打过无线默认值补丁，跳过')
        return

    old24 = 'ssid="ImmortalWrt-2.4G"'
    old5 = 'ssid="ImmortalWrt-5G"'
    if src.count(old24) != 1 or src.count(old5) != 1:
        sys.exit('mtwifi.sh: 未找到预期的默认 SSID（上游可能已改动）')

    src = src.replace(old24, 'ssid="%s"' % SSID_24)
    src = src.replace(old5, 'ssid="%s"' % SSID_5)

    # 原脚本在 uci batch 里 set encryption=none；改成在 commit 之前用
    # 独立的 uci set 语句写入引号安全的 SSID / 加密 / 密码。
    old_block = (
        '\t\t\t\t\tset wireless.default_${dev}.ssid=${ssid}\n'
        '\t\t\t\t\tset wireless.default_${dev}.encryption=none\n'
        'EOF\n'
        '\t\t\t\tuci -q commit wireless'
    )
    new_block = (
        'EOF\n'
        '\t\t\t\tuci -q set wireless.default_${dev}.ssid="$ssid"\n'
        "\t\t\t\tuci -q set wireless.default_${dev}.encryption='psk-mixed'\n"
        "\t\t\t\tuci -q set wireless.default_${dev}.key='%s'\n"
        '\t\t\t\tuci -q commit wireless'
    ) % WIFI_KEY

    if src.count(old_block) != 1:
        sys.exit('mtwifi.sh: 未找到默认无线 batch 块（上游可能已改动）')
    src = src.replace(old_block, new_block)

    # 旧仓库固件里用的 psk-mixed 在 mtwifi_cfg 的 enc2dat 中有映射；
    # 若上游以后移除该映射会编译/运行失败，这里只做静态确认。
    if 'psk-mixed' not in io.open(
        'package/mtk/applications/mtwifi-cfg/files/mtwifi-cfg/mtwifi_defs.lua',
        encoding='utf-8'
    ).read():
        sys.exit('mtwifi_defs.lua: 未找到 psk-mixed 加密映射')

    io.open(path, 'w', encoding='utf-8', newline='\n').write(src)
    print('  ok  mtwifi 默认无线：%s / %s，密码 %s（psk-mixed）' % (SSID_24, SSID_5, WIFI_KEY))


def patch_lan(path):
    src = io.open(path, encoding='utf-8').read()
    if '192.168.1.1' not in src:
        if '192.168.5.1' in src:
            print('  config_generate 已是 192.168.5.1，跳过')
            return
        sys.exit('config_generate: 未找到 192.168.1.1（上游可能已改动）')
    src = src.replace('192.168.1.1', '192.168.5.1')
    io.open(path, 'w', encoding='utf-8', newline='\n').write(src)
    print('  ok  默认 LAN IP -> 192.168.5.1')


def main():
    patch_mtwifi(MTWIFI_SH)
    patch_lan(CONFIG_GENERATE)
    print('==> patch-newrepo 完成')
    return 0


if __name__ == '__main__':
    sys.exit(main())
