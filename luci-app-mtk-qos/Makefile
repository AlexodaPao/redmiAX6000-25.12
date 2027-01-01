include $(TOPDIR)/rules.mk

LUCI_TITLE:=LuCI support for MTK 8-level hardware QoS
LUCI_DESCRIPTION:=MTK QDMA 8-level priority cockpit: queues, DNS nftset, UPnP dynamic classification and diagnostics.
LUCI_DEPENDS:=+luci-base +nftables-json +dnsmasq-full +jsonfilter +rpcd-mod-ucode +ucode
LUCI_PKGARCH:=all

PKG_VERSION:=0.0.1
PKG_RELEASE:=1

include $(TOPDIR)/feeds/luci/luci.mk
