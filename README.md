# Redmi AX6000 · ImmortalWrt 25.12 云编译

基于 [P3TERX/Actions-OpenWrt](https://github.com/P3TERX/Actions-OpenWrt) 模板，
源码为 [chasey-dev/immortalwrt-mt798x-rebase](https://github.com/chasey-dev/immortalwrt-mt798x-rebase) 的 `25.12` 分支。

- 目标：`mediatek/filogic`，`DEVICE_xiaomi_redmi-router-ax6000-mtkuboot`（MTK U-Boot 布局）
- 包管理器：apk（非 opkg）
- 触发方式：Actions 页面 → 选择 workflow → `Run workflow`

## 两个固件

| | 自用（Personal） | 对外（Public） |
|---|---|---|
| workflow | `openwrt-builder.yml` | `openwrt-builder-public.yml` |
| 配置 | `.config` | `.config.public` |
| DIY 脚本 | `diy-part2.sh` | `diy-part2-public.sh` |
| 注入文件 | `files/` | `files-public/` |
| Release 前缀 | `personal-*` | `public-*` |

对外版只包含三项改动：

1. 编译 `luci-theme-smartisan` 并设为默认主题
2. 不再预装 `luci-app-daed`（**依赖全部保留**，之后 `apk add` 可装回）
3. 编译 `luci-app-honk` 的全部依赖（**honk 本体不装**，之后可装回）

自用版在以上三项之外还包含：

- `updns` + `luci-app-updns`（DNS 接管 53 端口，dnsmasq 只留 DHCP）
- Wi-Fi 默认值（`Oak's home` / `Oak'home`、psk-mixed、信道 8 / 44）
- 主机名 `RedMiAX6000`、型号 `RedMi-AX6000`（仅改设备树 model 字符串）
- `eqos`（355/55）、`turboacc`（HNAT + BBR + 绑定阈值 5）、`hostupdater`
- `nlbwmon`、`luci-app-upnp`

## 目录说明

```
.config / .config.public   编译配置（两份，互不影响）
diy-part1.sh               公共：拉取主题 / updns / hostupdater 源码
diy-part2.sh               自用：主机名、型号、默认 LAN 地址
diy-part2-public.sh        对外：无改动
files/                     自用固件注入的文件（含 /etc/config 与 uci-defaults）
files-public/              对外固件注入的文件（只有默认主题）
scripts/patch-updns.py     把 updns 包的源码获取方式改成固定 commit 的 git
```

## 已知要点

- `updns` 不在任何 feed 里，由 `diy-part1.sh` 从上游仓库取包定义、按固定 commit 编译。
- 内核已启用 `CONFIG_KERNEL_DEBUG_INFO_BTF`（honk / daed 依赖），无需改动内核配置。
- `files/etc/uci-defaults/` 里的脚本只在**首次启动**执行一次。

## Credits

- [P3TERX/Actions-OpenWrt](https://github.com/P3TERX/Actions-OpenWrt)
- [AndroidDeals/luci-theme-smartisan](https://github.com/AndroidDeals/luci-theme-smartisan)
- [garinasset/updns](https://github.com/garinasset/updns)
- [szwjp/luci-app-honk](https://github.com/szwjp/luci-app-honk)
- [GxxkX/hostupdater](https://github.com/GxxkX/hostupdater)

## License

[MIT](LICENSE) © [P3TERX](https://p3terx.com)
