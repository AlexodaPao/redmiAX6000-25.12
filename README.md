# Redmi AX6000 · ImmortalWrt 25.12 云编译

基于 [P3TERX/Actions-OpenWrt](https://github.com/P3TERX/Actions-OpenWrt) 模板，
源码 [chasey-dev/immortalwrt-mt798x-rebase](https://github.com/chasey-dev/immortalwrt-mt798x-rebase) `25.12` 分支。

- 目标：`mediatek/filogic`，`DEVICE_xiaomi_redmi-router-ax6000-mtkuboot`（MTK U-Boot 布局）
- 包管理器：apk
- 触发：Actions → `OpenWrt Builder` → `Run workflow`

## 这一版改了什么

1. **不预装 daed**：`luci-app-daed` / `daed` / `daed-geoip` / `daed-geosite` 全部取消选中；
   它们和 honk 共用的依赖（`ca-bundle`、`kmod-sched-core`、`kmod-sched-bpf`、
   `kmod-xdp-sockets-diag`、`kmod-veth`、`v2ray-geoip`、`v2ray-geosite`）显式保留，
   之后想用直接 `apk add daed luci-app-daed` 即可。
2. **只编译 honk 的依赖**：补上 `curl`、`ip-full`、`sqlite3-cli`、`coreutils-stat`、
   `kmod-nft-queue`；**honk 本体与 luci-app-honk 都不装**，以后 `apk add` 可装回。
   内核 `CONFIG_KERNEL_DEBUG_INFO_BTF` 在 `.config` 里已开启，honk 运行时需要它。
3. **无线与主机名**：`files/etc/config/wireless` 直接带入固定配置
   （2.4G `Oak's home`、5G `Oak'home`、密码 `Maple123`、信道 8 / 44、HE40+noscan、HE160）；
   `config_generate` 默认主机名改为 `RedMiAX6000`；默认 LAN `192.168.5.1`。
   **设备型号字符串不改。**
4. **软件包增减**：去掉 `luci-app-smartdns`（连同 `smartdns`）；加入 `luci-app-upnp` +
   `miniupnpd-nftables`。

## updns 与 Smartisan 主题：不编译进固件，改为在「软件包」里自己装

固件里已经放好签名公钥、软件源和安装包，刷完机不用再折腾。

### updns（道岔 DNS）

官方 apk 源已写入 `/etc/apk/repositories.d/updns.list`，公钥在
`/etc/apk/keys/updns.pem`（sha256 `27ffe5d3…aeb4e`）。

LuCI → 系统 → 软件包 → 刷新列表 → 搜索 `updns`，安装这三个：

```
updns  luci-app-updns  luci-i18n-updns-zh-cn
```

命令行等价：

```sh
apk update && apk add updns luci-app-updns luci-i18n-updns-zh-cn
```

> updns 要占用 53 端口。装完在 LuCI 的 updns 页面保存一次配置，它会让 dnsmasq 让出 DNS；
> 不装它则完全保持系统默认。

### Smartisan 主题

作者只发单个 `.apk`（没有 apk 软件源），所以固件里预置了：

- 公钥：`/etc/apk/keys/androiddeals-smartisan.pem`
- 安装包：`/etc/apk/local/luci-theme-smartisan-2.2.0-r1.apk`（v2.2.0，22 KB）

两种装法：

```sh
# 方式一：命令行
apk add /etc/apk/local/luci-theme-smartisan-2.2.0-r1.apk

# 方式二：LuCI → 系统 → 软件包 → 上传软件包，选这个文件
```

装完到 LuCI → 系统 → 系统 → 语言和界面，主题里选 **Smartisan** 保存
（默认主题仍是 bootstrap，不会被强行改掉）。

## 目录

```
.config                    编译配置
diy-part1.sh               自定义 feeds（当前为空，保留模板示例）
diy-part2.sh               默认 LAN 地址 / 主机名
files/                     注入固件的文件
  etc/config/wireless        固定无线配置
  etc/apk/keys/*.pem         updns / Smartisan 主题公钥
  etc/apk/repositories.d/updns.list   updns 官方软件源
  etc/apk/local/*.apk        Smartisan 主题安装包
```

## Credits

- [P3TERX/Actions-OpenWrt](https://github.com/P3TERX/Actions-OpenWrt)
- [garinasset/updns](https://github.com/garinasset/updns)
- [AndroidDeals/luci-theme-smartisan](https://github.com/AndroidDeals/luci-theme-smartisan)
- [szwjp/luci-app-honk](https://github.com/szwjp/luci-app-honk)

## License

[MIT](LICENSE) © [P3TERX](https://p3terx.com)
