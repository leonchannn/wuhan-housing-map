<p align="center">
  <img src="icon.png" width="120" height="120" alt="江城板块房算助手图标" />
</p>

<h1 align="center">江城板块房算助手</h1>

<p align="center">
  <strong>武汉 40 大热门板块近 1 年成交房价地图可视化与总价月供计算工具</strong><br/>
  网页端 · iPhone 巨魔（TrollStore）直装 IPA/TIPA · Android 原生 APK · 微信小程序全端同步
</p>

---

## 在线体验与安装包下载

| 平台 | 获取方式 | 说明 |
| :--- | :--- | :--- |
| 🌐 **在线网页版** | **[点击打开在线地图](https://leonchannn.github.io/wuhan-housing-map/)** | 电脑 / 手机浏览器、微信点开即用 |
| 🍎 **iPhone 巨魔直装** | **[前往 Releases 下载 `.tipa` / `.ipa`](https://github.com/leonchannn/wuhan-housing-map/releases)** | 支持 iOS 14.0+ 巨魔 TrollStore 免签永久安装，无需审核 |
| 🤖 **Android 安装包** | **[前往 Releases 下载 `.apk`](https://github.com/leonchannn/wuhan-housing-map/releases)** | 支持 Android 6.0+，已自签名，下载直接安装 |
| 💬 **微信小程序** | 微信搜索 **`江城板块房算助手`**（审核备案上线后） | 纯本地零后端、内置高清实景 + 纯离线双引擎地图 |

---

## 核心功能亮点

1. **高清武汉板块房价地图（三栏 App 原生排版）**
   - 精准定位武汉 **40 个核心板块**（覆盖洪山、武昌、江岸、汉阳、东湖高新、经开、江夏、东西湖、江汉、硚口、青山、黄陂、蔡甸 13 个区域，共计 48,880 套近 1 年成交数据）。
   - 支持 **`均价 / 涨跌（涨红跌绿）/ 成交热度`** 三种地理着色视图，支持 **`极简 / 标准 / 卫星 / 暗夜`** 底图切换与武汉 13 个行政区边界叠加。
   - 支持 **一键全屏地图**（全屏时底部自动切换紧凑悬浮数据条）、五大片区快捷飞跃（全城 / 武昌·南湖 / 汉口核心 / 光谷片区 / 汉阳·经开）与点击板块弹窗详情。
2. **40 板块榜单与多维筛选**
   - 支持按板块名/行政区实时搜索、13 个行政区筛选、涨跌/高价/高成交快捷标签及 5 种排序，点击任意板块直接飞跃定位到地图中心。
3. **板块总价与月供计算器 + 数据洞察**
   - **总价与月供估算**：选择任意武汉板块自动带入参考均价，实时计算参考总价、首付金额与等额本息月供。
   - **板块横向对比**：最多支持勾选 4 个板块同屏条形对比，并一键在地图中聚焦所选板块。
   - **四象限气泡图 & 极值榜**：内置「均价 × 涨跌幅 × 成交量」四象限交互散点图、Top 5 极值榜单（涨幅/跌幅/均价/成交）及 13 区加权汇总表，并支持一键导出 UTF-8 CSV。

---

## 安装指南

### iPhone（巨魔 TrollStore）
1. 在 iPhone Safari 打开本仓库 **[Releases](https://github.com/leonchannn/wuhan-housing-map/releases)** 最新版本。
2. 推荐下载 **`JiangchengHousingMap-TrollStore.tipa`**（或 `.ipa`），下载后点击右上角分享 → 选择 **TrollStore** 即可一键永久安装。

### Android 手机
1. 打开本仓库 **[Releases](https://github.com/leonchannn/wuhan-housing-map/releases)** 最新版本。
2. 下载 **`JiangchengHousingMap-Android.apk`** 直接点击安装（如系统提示“允许来自此来源的应用”，点击允许即可）。

---

## 项目结构

```text
wuhan-housing-map/
├── index.html / styles.css / data.js / app.js   # 全端统一前端代码（移动端三栏 App + 桌面端分栏）
├── icon.png                                     # 原创江城龟山电视塔+东湖+房算图标
├── ios-project.zip                              # 原生 Swift WKWebView iOS 工程（巨魔 IPA）
├── android-project.zip                          # 原生 Java WebView Android 工程（签名 APK）
└── .github/workflows/build-trollstore-ipa.yml   # GitHub Actions 双端并行自动编译与发布工作流
```

---

## 开发者与免责声明

- **开发者**：`leon`
- **联系方式**：`15672248854`
- **免责声明**：本项目内置的武汉 40 个板块历史成交量、成交均价与涨跌幅数据及房贷计算结果仅作城市数据可视化与个人学习工具参考，不构成任何房产买卖或投资建议。图标为原创江城元素插画，不涉及第三方商标侵权。
