#!/usr/bin/env python3
"""在新仓库的 .config 上追加/修改本固件需要的包与内核选项。

顺序（workflow 中）：
  make defconfig
  ./mtwifi_config/import-mtwifi-config.sh mt7986
  python3 apply-newrepo-config.py .config
  make defconfig

本脚本只负责「补齐依赖」和「排除本体」，其余保持新仓库默认值。
"""

import io
import re
import sys

ENABLE_PACKAGES = [
    # 闭源 mtwifi 生成脚本自身也需要（import 脚本一般会选中，这里再确认）
    'kmod-mt_wifi',
    'kmod-warp',
    'kmod-conninfra',
    'wifi-dats',
    'mtwifi-cfg',
    'luci-app-mtwifi-cfg',
    'luci-i18n-mtwifi-cfg-zh-cn',
    # honk 依赖（本体不装）
    'curl',
    'ip-full',
    'sqlite3-cli',
    'coreutils-stat',
    'kmod-nft-queue',
    'kmod-sched-core',
    'kmod-sched-bpf',
    'kmod-xdp-sockets-diag',
    'kmod-veth',
    'v2ray-geoip',
    'v2ray-geosite',
    'usign',
    'jsonfilter',
    'jshn',
    'cgi-io',
    'rpcd-mod-ucode',
    'ucode-mod-fs',
    'ucode-mod-uci',
    'libubox',
    'libubus',
    # updns：只编译安装，不注入任何配置/uci-defaults
    'updns',
    'luci-app-updns',
    'luci-i18n-updns-zh-cn',
]

DISABLE_PACKAGES = [
    # honk / daed 本体都不安装，只保留依赖
    'honk',
    'luci-app-honk',
    'luci-i18n-honk-zh-cn',
    'daed',
    'luci-app-daed',
    'luci-i18n-daed-zh-cn',
    'daed-geoip',
    'daed-geosite',
]

KERNEL_ENABLE = [
    # 供 honk / daed 运行时使用（/sys/kernel/btf/vmlinux）
    'CONFIG_KERNEL_DEBUG_INFO',
    'CONFIG_KERNEL_DEBUG_INFO_BTF',
    'CONFIG_KERNEL_DEBUG_INFO_BTF_MODULES',
    'CONFIG_KERNEL_BPF_EVENTS',
    'CONFIG_KERNEL_XDP_SOCKETS',
]

KERNEL_DISABLE = [
    'CONFIG_KERNEL_DEBUG_INFO_REDUCED',
]


def set_symbol(lines, sym, value, is_bool=True):
    """value: True -> =y, False -> is not set, str -> =value."""
    if value is True:
        newline = '%s=y' % sym
    elif value is False:
        newline = '# %s is not set' % sym
    else:
        newline = '%s="%s"' % (sym, value)

    pat = re.compile(r'^(?:%s=|# %s is not set$)' % (re.escape(sym), re.escape(sym)))
    idxs = [i for i, l in enumerate(lines) if pat.match(l)]
    if idxs:
        lines[idxs[0]] = newline
        for i in reversed(idxs[1:]):
            del lines[i]
    else:
        lines.append(newline)
    return lines


def main():
    if len(sys.argv) != 2:
        sys.exit('usage: apply-newrepo-config.py <openwrt/.config>')
    path = sys.argv[1]
    src = io.open(path, encoding='utf-8').read()
    lines = src.splitlines()

    for p in ENABLE_PACKAGES:
        set_symbol(lines, 'CONFIG_PACKAGE_' + p, True)
    for p in DISABLE_PACKAGES:
        set_symbol(lines, 'CONFIG_PACKAGE_' + p, False)
    for k in KERNEL_ENABLE:
        set_symbol(lines, k, True)
    for k in KERNEL_DISABLE:
        set_symbol(lines, k, False)

    io.open(path, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
    print('apply-newrepo-config: enabled %d packages, disabled %d packages, kernel flags applied' % (
        len(ENABLE_PACKAGES), len(DISABLE_PACKAGES)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
