<p align="center">
  <img src="icon.png" width="120" height="120" alt="027查房价图标" />
</p>

<h1 align="center">027查房价</h1>

<p align="center">
  <strong>武汉 40 大热门板块近 1 年成交房价地图与刚需买房测算工具</strong><br/>
  网页端 · iPhone 巨魔（TrollStore）直装 IPA/TIPA · Android 原生 APK · 微信小程序 · 抖音小程序五端同步
</p>

---

## 在线体验与安装包下载

| 平台 | 获取方式 | 说明 |
| :--- | :--- | :--- |
| 🌐 **在线网页版** | **[点击打开在线地图](https://leonchannn.github.io/wuhan-housing-map/)** | 电脑 / 手机浏览器、微信点开即用 |
| 🍎 **iPhone 巨魔直装** | **[前往 Releases 下载 `.tipa` / `.ipa`](https://github.com/leonchannn/wuhan-housing-map/releases)** | 支持 iOS 14.0+ 巨魔 TrollStore 免签永久安装，无需审核 |
| 🤖 **Android 安装包** | **[前往 Releases 下载 `.apk`](https://github.com/leonchannn/wuhan-housing-map/releases)** | 支持 Android 6.0+，已自签名，下载直接安装 |
| 💬 **微信小程序** | 源码见 `wechat-miniprogram/` | 原线上名 **`WH房算助手`**（v1.0.3），本版 v3.0 同步升级待后台更名提审 |
| 🎵 **抖音小程序** | 源码见 `douyin-miniprogram/` | 原生抖音小程序工程已就绪（实景 `<map>` + 离线双引擎），待认证备案后上架 |

---

## v3.0 核心功能亮点

### 四大买房刚需新功能
1. **🎯 预算反推选房（「我能买哪儿？」）**
   - 输入首付预算、月供上限、期望面积、贷款方式（商贷/公积金）与年限，自动反推最高可贷额度、总价/单价上限与推荐可买板块，支持一键在地图高亮可买板块并复制选房方案。
2. **🧮 全能房贷与武汉税费落地成本**
   - 支持 **商贷 / 公积金 / 组合贷** 切换，同屏对比 **等额本息 vs 等额本金**（含首月月供、每月递减、总利息差额）。
   - 内置武汉二手房契税（首套/二套、≤140㎡/>140㎡）、增值税（满二/不满二）、个税（满五唯一/非唯一）与中介费测算，直接算出**落地共需现金**，支持一键复制测算单。
3. **🔍 单套房源比价砍价评估 + 📒 看房记录本**
   - 输入房源所属板块、小区备注、面积与房东报价，自动对比板块均价给出性价比评级（笋盘捡漏 / 价格实惠 / 贴近均价 / 报价偏高）和参考还价区间，并支持本地持久化记录看房本、一键复制对比清单。
4. **⭐ 板块收藏夹**
   - 地图详情卡、气泡弹窗和榜单页均可一键收藏关注板块，榜单新增「已收藏」快捷筛选，数据本地持久化保存。

### 地图与数据分析核心能力
5. **高清武汉板块房价地图（三栏 App 原生排版）**
   - 精准定位武汉 **40 个核心板块**（覆盖 13 个区域，共计 48,880 套近 1 年成交数据）。
   - 支持 **`均价 / 涨跌（涨红跌绿）/ 成交热度`** 着色视图，支持 **`极简 / 标准 / 卫星 / 暗夜`** 底图与区界叠加、一键全屏与五大片区快捷飞跃。
6. **40 板块榜单、横向对比与数据洞察**
   - 支持搜索、13 区筛选、快捷标签、5 种排序；最多 4 板块同屏横向对比、四象限气泡图、Top 5 极值榜、13 区加权汇总表，并支持一键导出 UTF-8 CSV。

---

## 安装指南

### iPhone（巨魔 TrollStore）
1. 在 iPhone Safari 打开本仓库 **[Releases](https://github.com/leonchannn/wuhan-housing-map/releases)** 最新版本。
2. 推荐下载 **`JiangchengHousingMap-TrollStore.tipa`**（或 `.ipa`），下载后点击分享 → 选择 **TrollStore** 即可一键永久安装。

### Android 手机
1. 打开本仓库 **[Releases](https://github.com/leonchannn/wuhan-housing-map/releases)** 最新版本。
2. 下载 **`JiangchengHousingMap-Android.apk`** 直接点击安装（如系统提示“允许来自此来源的应用”，点击允许即可）。

---

## 项目结构

```text
wuhan-housing-map/
├── index.html / styles.css / data.js / app.js   # Web / iOS / Android 统一前端代码（v3.0）
├── icon.png                                     # 027查房价 全出血无白角高清图标（512×512）
├── wechat-miniprogram/                          # 原生微信小程序工程（wxml/wxss/js，v3.0）
├── douyin-miniprogram/                          # 原生抖音小程序工程（ttml/ttss/js，v3.0）
├── ios-project.zip                              # 原生 Swift WKWebView iOS 工程（巨魔 IPA）
├── android-project.zip                          # 原生 Java WebView Android 工程（签名 APK）
└── .github/workflows/build-trollstore-ipa.yml   # GitHub Actions iOS + Android 并行打包工作流
```

---

## 开发者与免责声明

- **开发者**：`leon`
- **联系方式**：`15672248854`
- **免责声明**：本项目内置的武汉 40 个板块历史成交量、成交均价与涨跌幅数据，以及房贷、税费、预算反推与议价区间结果均基于公开统计与数学模型估算，仅作城市数据可视化与买房测算参考，不构成任何房产买卖、贷款审批或投资建议。具体税费与利率请以武汉当地主管部门及银行最新政策为准。
