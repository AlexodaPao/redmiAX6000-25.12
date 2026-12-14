# Redmi AX6000 · ImmortalWrt 25.12 云编译

基于 [P3TERX/Actions-OpenWrt](https://github.com/P3TERX/Actions-OpenWrt) 模板，
源码 [chasey-dev/immortalwrt-mt798x-rebase](https://github.com/chasey-dev/immortalwrt-mt798x-rebase) `25.12` 分支。

- 目标：`mediatek/filogic`，`DEVICE_xiaomi_redmi-router-ax6000-mtkuboot`（MTK U-Boot 布局）
- 包管理器：apk
- 触发：Actions → 选 workflow → `Run workflow`

## 两个固件

| | 自用（Personal） | 对外（Public） |
|---|---|---|
| workflow | `openwrt-builder.yml` | `openwrt-builder-public.yml` |
| 配置 | `.config` | `.config.public` |
| DIY | `diy-part2.sh` | `diy-part2-public.sh` |
| 注入文件 | `files/` | 无 |
| Release 前缀 | `personal-*` | `public-*` |

两个固件**都会**做的（`scripts/patch-build-info.py`）：

- 默认主机名 `RedMiAX6000`
- 设备树 `model` → `Xiaomi Redmi Router AX6000`（只改显示，`compatible` 不动）
- 固件版本 → `ImmortalWrt 25.12-2026.12.15`，LuCI → `LuCI openwrt-25.12-2026.12.15`
- 编译 `luci-theme-maofan` 并设为默认主题（改的是主题自带 uci-defaults 里的激活行）
- 不装 daed / honk 本体，但把它们运行所需的依赖全部编进固件，之后 `apk add` 可装回

### 自用版额外内容

- `updns` + `luci-app-updns` + 中文包；`files/etc/config/updns` 用的是旧固件那份
  （10 个上游 + neodev 去广告规则），域名列表改成 `https://neodev.team/domain` 每 24h 自动拉
- `files/etc/config/dhcp`：dnsmasq `port 0`（DNS 让给 updns）+ **`lan` 里显式
  `dhcp_option 6,192.168.5.1`**（关键：`port=0` 后 dnsmasq 不再自动把自己当 DNS 下发）
- `files/etc/config/wireless`：2.4G `Oak's home` / 5G `Oak'home`，`Maple123`，信道 8 / 44
- `files/etc/config/eqos`（355/55）、`files/etc/config/turboacc`（HNAT + BBR + 绑定阈值 5）
- MaoFan 仪表盘：`luci-app-maofan` + `maofan-data` + `maofan-stun`
- 去掉 `smartdns` / `luci-app-smartdns`；加入 `luci-app-upnp` + `miniupnpd-nftables`
- 默认 LAN `192.168.5.1`

`files/etc/uci-defaults/`：

| 脚本 | 作用 |
|---|---|
| `15-dnsmasq-for-updns` | 兜底确保 dnsmasq port=0 且下发 option 6 |
| `20-updns-enable` | 首启 enable + start updns |
| `25-maofan-collector` | 首启 enable + start maofan-collector |
| `30-turboacc-hnat` | 兜底 HNAT 绑定阈值 = 5 |

`files/usr/sbin/updns-guard` + `files/etc/crontabs/root`：开机 3 分钟后检查几次 updns 是否在跑；
若连续缺失就把 DNS 交还 dnsmasq（port 53、撤掉 option 6），正常则自删 cron 行。

### 对外版

只做上面「两个固件都会做的」四项。**不注入任何配置、不加软件源、不改任何服务默认值**；
保持上游的 LAN `192.168.1.1`、出厂 Wi-Fi、smartdns 等原样。

## 目录

```
.config / .config.public   两份编译配置
diy-part1.sh               公共：MaoFan 四件套 + updns 两个包
diy-part2.sh               自用：LAN 地址 + 身份信息
diy-part2-public.sh        对外：仅身份信息
files/                     自用固件注入的配置 / 脚本
scripts/
  patch-updns.py           updns 包源码改为按 commit 拉 GitHub
  patch-postinst.py        updns postinst 在镜像构建阶段跳过
  patch-build-info.py      主机名 / 型号 / 固件版本 / LuCI 版本
```

## 已知坑

- 这套 mt798x 固件里 `libiwinfo` 是带 MTK 后端的定制版（`/rom/usr/lib/libiwinfo.so.20230701`）。
  **不要**在 LuCI 软件包里升级它，也不要点全量升级：官方源的同名包没有 mtk 后端，
  升上去之后「状态 → 无线」会显示 `Generic unknown` / `? GHz` / `无线未关联`。
  误升了从 `/rom` 拷回来即可。
- updns 的 postinst 在编译机宿主根下执行会 `exit 1` 中断打包，所以构建期被跳过，
  真机上的 enable/start 由 `files/etc/uci-defaults/20-updns-enable` 完成。

## Credits

- [P3TERX/Actions-OpenWrt](https://github.com/P3TERX/Actions-OpenWrt)
- [huladabang/luci-theme-maofan](https://github.com/huladabang/luci-theme-maofan)
- [garinasset/updns](https://github.com/garinasset/updns)
- [szwjp/luci-app-honk](https://github.com/szwjp/luci-app-honk)

## License

[MIT](LICENSE) © [P3TERX](https://p3terx.com)
