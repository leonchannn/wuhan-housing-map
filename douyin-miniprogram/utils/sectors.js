// 武汉 40 个核心板块近 1 年房价与成交数据（GCJ-02 坐标系）
const RAW_SECTORS = [
  { rank: 1, name: "白沙洲", district: "洪山区", town: "武昌", volume: 3411, price: 0.80, change: -1.4, lat: 30.4835, lng: 114.2890, tag: "全市成交冠军 · 刚需大盘聚集", desc: "位于武昌南三环沿线、杨泗港大桥南侧，地铁5号线贯通，近1年成交3411套稳居武汉榜首。" },
  { rank: 2, name: "光谷东", district: "东湖高新区", town: "光谷", volume: 2663, price: 1.02, change: 0.0, lat: 30.4980, lng: 114.5050, tag: "光谷中心城 · 价格企稳", desc: "光谷高新产业与现代化商务核，近1年成交量高居全市第2，均价守住1万+且涨跌幅持平。" },
  { rank: 3, name: "王家湾", district: "汉阳区", town: "汉阳", volume: 2541, price: 0.79, change: -4.8, lat: 30.5580, lng: 114.2120, tag: "汉阳传统商圈 · 双地铁换乘", desc: "地铁3号线与4号线交会处，成熟商业氛围与丰富次新及老小区并存，流动性居汉阳首位。" },
  { rank: 4, name: "四新", district: "汉阳区", town: "汉阳", volume: 2452, price: 0.94, change: -11.1, lat: 30.5250, lng: 114.2220, tag: "汉阳次新居住新城", desc: "路网规整、方岛及国博片区次新盘密集，以价换量明显，近1年成交活跃。" },
  { rank: 5, name: "盘龙城", district: "黄陂区", town: "汉口北", volume: 2346, price: 0.57, change: -4.8, lat: 30.6920, lng: 114.2730, tag: "临空刚需大城 · 地铁直达", desc: "地铁2号线与7号线覆盖，紧邻汉口主城，低总价优势吸引大量首置客群。" },
  { rank: 6, name: "金银湖", district: "东西湖区", town: "汉口西", volume: 2330, price: 0.66, change: -8.6, lat: 30.6470, lng: 114.1980, tag: "生态湖居 · 东西湖核心", desc: "环金银湖生态宜居片区，地铁6号线通达汉口核心，改善与刚需次新房源供应充足。" },
  { rank: 7, name: "沌口", district: "经开区", town: "汉阳南", volume: 2297, price: 0.64, change: -6.8, lat: 30.5060, lng: 114.1720, tag: "武汉车都 · 经开核心", desc: "以体育中心、经开万达与东风大道为轴心，产业人口基数大，配套完善且门槛亲民。" },
  { rank: 8, name: "钟家村", district: "汉阳区", town: "汉阳", volume: 1886, price: 0.92, change: -8.2, lat: 30.5510, lng: 114.2650, tag: "汉阳老城核心 · 滨江近桥", desc: "坐拥归元寺、龟山与晴川桥头堡位置，地铁4/6号线交会，老城烟火气与教育资源兼具。" },
  { rank: 9, name: "塔子湖", district: "江岸区", town: "汉口", volume: 1684, price: 1.02, change: -6.8, lat: 30.6440, lng: 114.2780, tag: "汉口体育中心 · 成熟居住区", desc: "江岸区向北延伸的核心次新居住板块，全民健身中心与8号线加持，均价保持万元线以上。" },
  { rank: 10, name: "民族大道", district: "洪山区", town: "光谷", volume: 1377, price: 1.12, change: -5.4, lat: 30.4870, lng: 114.3960, tag: "高校云集 · 光谷西门户", desc: "串联光谷广场、中南民大与汤逊湖，居住密度高、租赁与二手流通需求强劲。" },
  { rank: 11, name: "团结大道", district: "洪山区", town: "武昌", volume: 1295, price: 0.88, change: -2.4, lat: 30.6020, lng: 114.3750, tag: "杨春湖/徐东延伸带", desc: "沿地铁4号线及团结大道展开，连接徐东、青山与武汉站，价格走势相对抗跌。" },
  { rank: 12, name: "百步亭", district: "江岸区", town: "汉口", volume: 1237, price: 0.97, change: -3.8, lat: 30.6470, lng: 114.3160, tag: "超大型成熟示范社区", desc: "江岸滨江北翼知名大盘社区，生活氛围成熟，近1年价格回调幅度小于全市均值。" },
  { rank: 13, name: "中南丁字桥", district: "武昌区", town: "武昌", volume: 1104, price: 1.44, change: 8.6, lat: 30.5330, lng: 114.3310, tag: "武昌内环核心 · 逆势上涨", desc: "武昌传统政治商业中心，地铁2/4号线中南路站加持，近1年逆势录得 +8.6% 涨幅。" },
  { rank: 14, name: "汉南其它", district: "经开区", town: "汉南", volume: 1074, price: 0.33, change: -19.1, lat: 30.3120, lng: 114.0840, tag: "全市最低均价洼地", desc: "经开区托管的西南滨江远城片区，地铁16号线通达，均价0.33万/㎡为榜单最低。" },
  { rank: 15, name: "珞狮南路", district: "洪山区", town: "武昌", volume: 1044, price: 1.02, change: -19.3, lat: 30.5110, lng: 114.3490, tag: "街道口南延 · 理工大商圈", desc: "毗邻武汉理工大学与街道口核心，交通枢纽特征明显，近1年价格回调较深。" },
  { rank: 16, name: "七里庙", district: "汉阳区", town: "汉阳", volume: 1025, price: 0.75, change: -0.5, lat: 30.5560, lng: 114.2310, tag: "汉阳大道中段 · 走势平稳", desc: "介于王家湾与钟家村之间，地铁4号线沿线老牌居住区，近1年均价近乎横盘（-0.5%）。" },
  { rank: 17, name: "关山大道", district: "东湖高新区", town: "光谷", volume: 1019, price: 1.37, change: -3.1, lat: 30.4910, lng: 114.4120, tag: "光谷黄金千亿大道", desc: "软件园、保利广场与高端次新社区汇聚，是光谷居住价值最高、最抗跌的核心板块之一。" },
  { rank: 18, name: "积玉桥", district: "武昌区", town: "武昌", volume: 1015, price: 1.54, change: -0.2, lat: 30.5620, lng: 114.3130, tag: "武昌滨江核 · 均价全市第2", desc: "一线临江视野与地铁2/5号线双轨交会，均价1.54万/㎡稳居全市第二，跌幅仅-0.2%。" },
  { rank: 19, name: "文化大道", district: "江夏区", town: "江夏", volume: 997, price: 0.76, change: 0.9, lat: 30.4150, lng: 114.3190, tag: "江夏大桥新区 · 企稳微涨", desc: "地铁7号线纵贯江夏主干道，连接南湖与纸坊，近1年价格企稳回升 +0.9%。" },
  { rank: 20, name: "古田", district: "硚口区", town: "汉口", volume: 993, price: 0.75, change: 1.5, lat: 30.5940, lng: 114.1980, tag: "汉口西翼 · 凯德商圈", desc: "硚口区大型成熟居住带，地铁1号线串联，近1年价格小幅回暖 +1.5%。" },
  { rank: 21, name: "老南湖", district: "洪山区", town: "武昌", volume: 986, price: 1.12, change: 14.1, lat: 30.5060, lng: 114.3170, tag: "涨幅榜第2 · 成熟大社区", desc: "南湖花园城与建安街成熟片区，地铁7/8号线便利，近1年录得 +14.1% 显著涨幅。" },
  { rank: 22, name: "常青花园", district: "东西湖区", town: "汉口", volume: 944, price: 0.91, change: -4.8, lat: 30.6410, lng: 114.2360, tag: "地铁2/6换乘 · 成熟大城", desc: "武汉最早规划的大型示范居住区之一，商业、学校与双地铁配套高度成熟。" },
  { rank: 23, name: "后湖", district: "江岸区", town: "汉口", volume: 941, price: 0.90, change: -2.7, lat: 30.6460, lng: 114.2940, tag: "汉口北刚改主力板块", desc: "地铁3/8/21号线交织，汉口城市广场等商业体完善，价格整体保持温和稳健。" },
  { rank: 24, name: "CBD西北湖", district: "江汉区", town: "汉口", volume: 913, price: 1.44, change: -4.1, lat: 30.5970, lng: 114.2620, tag: "汉口金融商务双核", desc: "武汉CBD王家墩与西北湖金融街联袂构成汉口高端改善高地，均价1.44万/㎡。" },
  { rank: 25, name: "蔡甸城区", district: "蔡甸区", town: "蔡甸", volume: 873, price: 0.37, change: 10.3, lat: 30.5820, lng: 114.0290, tag: "涨幅榜第3 · 低价反弹", desc: "蔡甸主城核心与地铁4号线蔡甸线终点，低基数下近1年成交结构改善，上涨 +10.3%。" },
  { rank: 26, name: "佛祖岭", district: "东湖高新区", town: "光谷", volume: 850, price: 0.89, change: 2.9, lat: 30.4430, lng: 114.4420, tag: "地铁2号线南端 · 产业居住", desc: "紧邻光谷金融港与藏龙岛，科技就业人口托底，近1年均价逆势微涨 +2.9%。" },
  { rank: 27, name: "青山滨江", district: "青山区", town: "青山", volume: 807, price: 1.11, change: 1.6, lat: 30.6350, lng: 114.3880, tag: "青山江滩 · 改善标杆", desc: "坐拥青山江滩公园与红房子片区高端次新楼盘，均价1.11万/㎡且实现正增长。" },
  { rank: 28, name: "长丰常码头", district: "硚口区", town: "汉口", volume: 789, price: 0.65, change: -0.7, lat: 30.6060, lng: 114.2280, tag: "汉口三环内性价比带", desc: "毗邻武汉CBD西侧与长丰大道高架，承接江汉外溢刚需，价格几乎走平（-0.7%）。" },
  { rank: 29, name: "徐东", district: "武昌区", town: "武昌", volume: 784, price: 0.91, change: 16.4, lat: 30.5870, lng: 114.3490, tag: "全市涨幅冠军 (+16.4%)", desc: "长江二桥武昌桥头堡核心商圈，地铁8号线加持，近1年均价上涨16.4%领跑全城。" },
  { rank: 30, name: "纸坊", district: "江夏区", town: "江夏", volume: 747, price: 0.62, change: -8.1, lat: 30.3580, lng: 114.3210, tag: "江夏行政老城中心", desc: "江夏区成熟行政与商业中心，地铁7号线直达武昌核心，本地自住需求稳定。" },
  { rank: 31, name: "东湖东亭", district: "武昌区", town: "武昌", volume: 713, price: 1.19, change: -21.7, lat: 30.5680, lng: 114.3570, tag: "东湖西岸 · 深度回调", desc: "紧邻东湖风景区与省博、楚河汉街东段，地段稀缺但近1年成交均价回调明显。" },
  { rank: 32, name: "南湖沃尔玛", district: "洪山区", town: "武昌", volume: 711, price: 1.26, change: 4.8, lat: 30.5030, lng: 114.3310, tag: "南湖商业核 · 稳步回暖", desc: "以佰港城/沃尔玛商圈为核心的品质次新集聚区，配套成熟，近1年上涨 +4.8%。" },
  { rank: 33, name: "沙湖", district: "武昌区", town: "武昌", volume: 709, price: 1.33, change: -3.4, lat: 30.5640, lng: 114.3370, tag: "沙湖公园 · 楚河汉街旁", desc: "武昌内环湖景与商业兼具的高端板块，均价1.33万/㎡，整体韧性较强。" },
  { rank: 34, name: "华科大", district: "东湖高新区", town: "光谷", volume: 662, price: 1.25, change: -14.5, lat: 30.5110, lng: 114.4140, tag: "珞喻东路 · 学府科技圈", desc: "围绕华中科技大学与光谷创业街展开，学区与高新产业双重属性突出。" },
  { rank: 35, name: "庙山", district: "江夏区", town: "江夏", volume: 652, price: 0.66, change: 6.0, lat: 30.4150, lng: 114.3690, tag: "汤逊湖畔 · 涨幅前5", desc: "紧邻光谷南与汤逊湖，低密别墅与刚需盘交织，近1年均价上涨 +6.0%。" },
  { rank: 36, name: "卓刀泉", district: "洪山区", town: "武昌", volume: 650, price: 1.27, change: -13.6, lat: 30.5210, lng: 114.3660, tag: "珞喻路中段 · 虎泉商圈", desc: "串联街道口与光谷广场的传统学府板块，地铁2号线贯通，均价仍居高位。" },
  { rank: 37, name: "台北香港路", district: "江岸区", town: "汉口", volume: 617, price: 0.95, change: -1.7, lat: 30.6050, lng: 114.2870, tag: "三线换乘 · 汉口老牌宜居", desc: "香港路三线地铁枢纽与台北路生活圈，医疗商业顶配，近1年价格走势非常稳健。" },
  { rank: 38, name: "杨园", district: "武昌区", town: "武昌", volume: 612, price: 0.94, change: -3.3, lat: 30.6040, lng: 114.3490, tag: "武昌滨江北段 · 地铁5号线", desc: "位于徐东以北、和平大道沿江板块，老旧改与次新改善盘并存，回调幅度温和。" },
  { rank: 39, name: "黄埔永清", district: "江岸区", town: "汉口", volume: 569, price: 2.21, change: -26.7, lat: 30.6130, lng: 114.3070, tag: "全市最高均价 (2.21万/㎡) · 汉口滨江豪宅区", desc: "武汉天地、永清街及长春街顶级学区豪宅板块，均价2.21万/㎡独一档，但近1年跌幅居首。" },
  { rank: 40, name: "新南湖", district: "洪山区", town: "武昌", volume: 561, price: 1.18, change: -6.4, lat: 30.4890, lng: 114.3390, tag: "南湖南岸 · 品质次新组团", desc: "沿南湖大道与野芷湖展开的次新改善社区，地铁7/8号线环绕，均价1.18万/㎡。" }
];

const byPriceDesc = RAW_SECTORS.slice().sort((a, b) => b.price - a.price);
const byChangeDesc = RAW_SECTORS.slice().sort((a, b) => b.change - a.change);
const byVolumeDesc = RAW_SECTORS.slice().sort((a, b) => b.volume - a.volume);

const MAX_VOLUME = Math.max.apply(null, RAW_SECTORS.map(s => s.volume));
const MAX_PRICE = Math.max.apply(null, RAW_SECTORS.map(s => s.price));
const TOTAL_VOLUME = RAW_SECTORS.reduce((acc, s) => acc + s.volume, 0);
const CITY_WEIGHTED_PRICE = RAW_SECTORS.reduce((acc, s) => acc + s.price * s.volume, 0) / TOTAL_VOLUME;
const UP_COUNT = RAW_SECTORS.filter(s => s.change > 0).length;
const DOWN_COUNT = RAW_SECTORS.filter(s => s.change < 0).length;

const SECTORS = RAW_SECTORS.map(s => {
  const volumeRank = byVolumeDesc.findIndex(x => x.name === s.name) + 1;
  const priceRank = byPriceDesc.findIndex(x => x.name === s.name) + 1;
  const changeRank = byChangeDesc.findIndex(x => x.name === s.name) + 1;
  return Object.assign({}, s, {
    volumeRank,
    priceRank,
    changeRank,
    priceText: s.price.toFixed(2),
    volumeText: formatNumber(s.volume),
    changeText: formatChange(s.change),
    changeClass: getChangeClass(s.change),
    volPct: Math.max(8, Math.round((s.volume / MAX_VOLUME) * 100)),
    pricePct: Math.max(8, Math.round((s.price / MAX_PRICE) * 100)),
    chgNorm: Math.max(5, Math.min(100, Math.round((Math.abs(s.change) / 27) * 100)))
  });
});

const CAMERA_PRESETS = [
  { key: "all", label: "全城", lat: 30.548, lng: 114.310, scale: 11 },
  { key: "wuchang", label: "武昌·南湖", lat: 30.530, lng: 114.335, scale: 13 },
  { key: "hankou", label: "汉口核心", lat: 30.625, lng: 114.270, scale: 13 },
  { key: "guanggu", label: "光谷片区", lat: 30.488, lng: 114.438, scale: 12 },
  { key: "hanyang", label: "汉阳·经开", lat: 30.532, lng: 114.215, scale: 12 }
];

function formatNumber(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatChange(val) {
  if (val > 0) return "+" + val.toFixed(1).replace(/\.0$/, "") + "%";
  if (val === 0) return "0%";
  return val.toFixed(1).replace(/\.0$/, "") + "%";
}

function getChangeClass(val) {
  if (val > 0) return "up";
  if (val < 0) return "down";
  return "flat";
}

function getPriceColor(price) {
  if (price >= 1.50) return "#9f1239";
  if (price >= 1.25) return "#e11d48";
  if (price >= 1.05) return "#ea580c";
  if (price >= 0.85) return "#d97706";
  if (price >= 0.65) return "#0d9488";
  return "#0284c7";
}

function getChangeColor(change) {
  if (change >= 10) return "#991b1b";
  if (change >= 4) return "#dc2626";
  if (change > 0) return "#f87171";
  if (change === 0) return "#64748b";
  if (change >= -5) return "#34d399";
  if (change >= -12) return "#059669";
  return "#065f46";
}

function getVolumeColor(vol) {
  if (vol >= 2300) return "#dc2626";
  if (vol >= 1500) return "#ea580c";
  if (vol >= 1000) return "#7c3aed";
  if (vol >= 750) return "#2563eb";
  return "#0284c7";
}

function getSectorColor(sector, mode) {
  if (mode === "change") return getChangeColor(sector.change);
  if (mode === "volume") return getVolumeColor(sector.volume);
  return getPriceColor(sector.price);
}

function getPinIcon(hex, isSelected) {
  if (isSelected) return "/assets/pin-selected.png";
  return "/assets/pin-" + hex.slice(1).toLowerCase() + ".png";
}

function formatPinMetric(sector, mode) {
  if (mode === "change") return sector.changeText;
  if (mode === "volume") return sector.volume + "套";
  return sector.priceText + "万";
}

function findSector(name) {
  return SECTORS.find(s => s.name === name) || SECTORS[0];
}

function computeMortgage(priceWanPerSqm, area, downPct, years, annualRatePct) {
  const safeArea = Math.max(0, Number(area) || 0);
  const safeDown = Math.max(0, Math.min(100, Number(downPct) || 0));
  const safeYears = Math.max(1, Math.min(40, parseInt(years, 10) || 30));
  const annualRate = Math.max(0, Number(annualRatePct) || 0) / 100;

  const totalWan = priceWanPerSqm * safeArea;
  const downWan = totalWan * (safeDown / 100);
  const loanYuan = (totalWan - downWan) * 10000;
  const months = safeYears * 12;
  const mRate = annualRate / 12;

  let monthly = 0;
  if (loanYuan > 0) {
    if (mRate === 0) {
      monthly = loanYuan / months;
    } else {
      const pow = Math.pow(1 + mRate, months);
      monthly = (loanYuan * mRate * pow) / (pow - 1);
    }
  }
  return {
    totalPrice: totalWan.toFixed(1),
    downPay: downWan.toFixed(1),
    monthly: formatNumber(monthly)
  };
}

function calcLoanBreakdown(loanYuan, months, annualRatePct) {
  const mRate = Math.max(0, Number(annualRatePct) || 0) / 100 / 12;
  if (loanYuan <= 0 || months <= 0) {
    return { eqInstallMonth: 0, eqInstallInt: 0, eqPrinFirst: 0, eqPrinDrop: 0, eqPrinInt: 0 };
  }
  let eqInstallMonth = 0;
  if (mRate === 0) {
    eqInstallMonth = loanYuan / months;
  } else {
    const pow = Math.pow(1 + mRate, months);
    eqInstallMonth = (loanYuan * mRate * pow) / (pow - 1);
  }
  const eqInstallInt = Math.max(0, eqInstallMonth * months - loanYuan);
  const monthlyPrincipal = loanYuan / months;
  const eqPrinFirst = monthlyPrincipal + loanYuan * mRate;
  const eqPrinDrop = monthlyPrincipal * mRate;
  const eqPrinInt = ((months + 1) * loanYuan * mRate) / 2;
  return { eqInstallMonth, eqInstallInt, eqPrinFirst, eqPrinDrop, eqPrinInt };
}

function computeBudgetMatch(downWan, monthlyYuan, minArea, years, loanType) {
  const safeDown = Math.max(0, Number(downWan) || 0);
  const safeMonthly = Math.max(0, Number(monthlyYuan) || 0);
  const safeArea = Math.max(10, Number(minArea) || 90);
  const safeYears = Math.max(1, Math.min(40, parseInt(years, 10) || 30));
  const annualRatePct = loanType === "fund" ? 2.6 : 3.1;
  const mRate = annualRatePct / 100 / 12;
  const months = safeYears * 12;

  let maxLoanYuan = 0;
  if (safeMonthly > 0) {
    if (mRate === 0) {
      maxLoanYuan = safeMonthly * months;
    } else {
      const pow = Math.pow(1 + mRate, months);
      maxLoanYuan = safeMonthly * (pow - 1) / (mRate * pow);
    }
  }
  const rawLoanWan = maxLoanYuan / 10000;
  const rawTotalWan = safeDown + rawLoanWan;
  const safeDownCapWan = safeDown / 0.15;
  const isDownLimited = safeDown > 0 && rawTotalWan > safeDownCapWan;
  const maxTotalWan = safeDown <= 0 ? 0 : Math.min(rawTotalWan, safeDownCapWan);
  const maxLoanWan = Math.max(0, maxTotalWan - safeDown);
  const maxPrice = safeArea > 0 ? maxTotalWan / safeArea : 0;

  const matched = SECTORS
    .filter(s => s.price <= maxPrice)
    .sort((a, b) => b.volume - a.volume)
    .map(s => ({
      name: s.name,
      district: s.district,
      price: s.price,
      priceText: s.priceText,
      volume: s.volume,
      buyableArea: Math.round(maxTotalWan / s.price)
    }));

  return {
    downWan: safeDown,
    monthlyYuan: safeMonthly,
    minArea: safeArea,
    years: safeYears,
    loanType,
    annualRatePct,
    maxLoanWan,
    rawLoanWan,
    maxTotalWan,
    maxPrice,
    isDownLimited,
    matched,
    topMatches: matched.slice(0, 8),
    loanText: maxLoanWan.toFixed(1),
    totalText: maxTotalWan.toFixed(1),
    priceText: maxPrice.toFixed(2),
    tipText: safeDown <= 0
      ? "请输入手头首付预算，系统按首付不低于 15% 红线测算总价上限。"
      : (isDownLimited
          ? "⚠️ 受首付 15% 约束（月供可贷约 " + rawLoanWan.toFixed(1) + " 万），安全总价上限约 " + maxTotalWan.toFixed(1) + " 万。"
          : "✅ 受月供上限约束，最高可贷约 " + maxLoanWan.toFixed(1) + " 万，匹配 " + matched.length + " 个板块（点击跳转地图）。")
  };
}

function computeFullMortgage(opts) {
  const priceWanPerSqm = Number(opts.priceWanPerSqm) || 0;
  const area = Math.max(0, Number(opts.area) || 0);
  const downPct = Math.max(0, Math.min(100, Number(opts.downPct) || 0));
  const years = Math.max(1, Math.min(40, parseInt(opts.years, 10) || 30));
  const loanMode = opts.loanMode || "commercial";
  const commRate = Math.max(0, Number(opts.commRate) || 0);
  const fundRate = Math.max(0, Number(opts.fundRate) || 0);
  const fundAmountWan = Math.max(0, Number(opts.fundAmountWan) || 0);
  const homeIndex = opts.homeIndex || "first";
  const holdStatus = opts.holdStatus || "5y_only";
  const agentPct = Math.max(0, Math.min(3, Number(opts.agentPct) || 0));

  const totalWan = priceWanPerSqm * area;
  const downWan = totalWan * (downPct / 100);
  const loanWan = Math.max(0, totalWan - downWan);
  const loanYuan = loanWan * 10000;
  const months = years * 12;

  let b;
  if (loanMode === "commercial") {
    b = calcLoanBreakdown(loanYuan, months, commRate);
  } else if (loanMode === "fund") {
    b = calcLoanBreakdown(loanYuan, months, fundRate);
  } else {
    const actualFundYuan = Math.min(loanYuan, fundAmountWan * 10000);
    const actualCommYuan = Math.max(0, loanYuan - actualFundYuan);
    const bf = calcLoanBreakdown(actualFundYuan, months, fundRate);
    const bc = calcLoanBreakdown(actualCommYuan, months, commRate);
    b = {
      eqInstallMonth: bf.eqInstallMonth + bc.eqInstallMonth,
      eqInstallInt: bf.eqInstallInt + bc.eqInstallInt,
      eqPrinFirst: bf.eqPrinFirst + bc.eqPrinFirst,
      eqPrinDrop: bf.eqPrinDrop + bc.eqPrinDrop,
      eqPrinInt: bf.eqPrinInt + bc.eqPrinInt
    };
  }

  const deedRate = homeIndex === "first" ? (area <= 140 ? 0.01 : 0.015) : (area <= 140 ? 0.01 : 0.02);
  const vatRate = holdStatus === "under_2y" ? 0.053 : 0;
  const pitRate = holdStatus === "5y_only" ? 0 : 0.01;
  const deedWan = totalWan * deedRate;
  const vatWan = totalWan * vatRate;
  const pitWan = totalWan * pitRate;
  const agentWan = totalWan * (agentPct / 100);
  const closingWan = deedWan + vatWan + pitWan + agentWan;
  const cashNeededWan = downWan + closingWan;
  const saveIntWan = Math.max(0, (b.eqInstallInt - b.eqPrinInt) / 10000);

  return {
    totalWan,
    downWan,
    loanWan,
    deedRate,
    vatRate,
    pitRate,
    deedWan,
    vatWan,
    pitWan,
    agentWan,
    closingWan,
    cashNeededWan,
    eqInstallMonth: b.eqInstallMonth,
    eqInstallInt: b.eqInstallInt,
    eqPrinFirst: b.eqPrinFirst,
    eqPrinDrop: b.eqPrinDrop,
    eqPrinInt: b.eqPrinInt,
    saveIntWan,
    totalPrice: totalWan.toFixed(1),
    downPay: downWan.toFixed(1),
    taxAgent: closingWan.toFixed(2),
    cashNeeded: cashNeededWan.toFixed(1),
    taxBreakText: "契税" + (deedRate * 100).toFixed(1) + "%(" + deedWan.toFixed(2) + "万) · 增值税" + (vatRate * 100).toFixed(1) + "%(" + vatWan.toFixed(2) + "万) · 个税" + (pitRate * 100).toFixed(0) + "%(" + pitWan.toFixed(2) + "万) · 中介" + agentWan.toFixed(2) + "万",
    monthly: formatNumber(b.eqInstallMonth),
    eqInstallIntText: (b.eqInstallInt / 10000).toFixed(1),
    eqPrinFirstText: formatNumber(b.eqPrinFirst),
    eqPrinDropText: b.eqPrinDrop.toFixed(1),
    eqPrinIntText: (b.eqPrinInt / 10000).toFixed(1),
    saveIntText: saveIntWan.toFixed(1)
  };
}

function evaluateListing(sector, area, totalPrice) {
  const safeArea = Math.max(1, Number(area) || 1);
  const safeTotal = Math.max(0, Number(totalPrice) || 0);
  const unitPrice = safeTotal / safeArea;
  const diffPct = sector.price > 0 ? ((unitPrice - sector.price) / sector.price) * 100 : 0;

  let tier = "⚖️ 贴近均价";
  let tierClass = "tier-fair";
  if (diffPct <= -8) {
    tier = "🔥 笋盘捡漏";
    tierClass = "tier-great";
  } else if (diffPct <= -2) {
    tier = "✅ 价格实惠";
    tierClass = "tier-good";
  } else if (diffPct > 5) {
    tier = "⚠️ 报价偏高";
    tierClass = "tier-high";
  }

  const baseTotal = sector.price * safeArea;
  const discountHigh = sector.change < -5 ? 0.07 : (sector.change < 0 ? 0.05 : 0.03);
  const discountLow = sector.change < -5 ? 0.04 : (sector.change < 0 ? 0.02 : 0.01);
  const targetLow = Math.max(0, Math.min(safeTotal, baseTotal * (1 - discountHigh)));
  const targetHigh = Math.max(targetLow, Math.min(safeTotal, baseTotal * (1 - discountLow)));
  const advice = diffPct <= -8
    ? "已显著低于板块均价，可重点核验户型、楼层、采光及产权后适度议价"
    : "参考还价区间：" + targetLow.toFixed(1) + "–" + targetHigh.toFixed(1) + "万（模型估算）";

  const diffLabel = diffPct > 0 ? "高出 +" + diffPct.toFixed(1) + "%" : (diffPct < 0 ? "低于 " + diffPct.toFixed(1) + "%" : "与均价持平");
  const diffCls = diffPct > 2 ? "up" : (diffPct < -2 ? "down" : "flat");

  return {
    unitPrice,
    unitPriceText: unitPrice.toFixed(2),
    diffPct,
    diffText: diffLabel,
    diffCls,
    tier,
    tierClass,
    targetLow,
    targetHigh,
    advice
  };
}

function buildBudgetShareText(res) {
  const top5 = res.matched.slice(0, 5)
    .map(x => "- " + x.name + "（" + x.district + "）：均价" + x.priceText + "万/㎡，预算内约可买" + x.buyableArea + "㎡")
    .join("\n");
  return [
    "【027查房价】武汉预算反推选房方案",
    "首付预算：" + res.downWan.toFixed(1) + "万 | 月供上限：" + formatNumber(res.monthlyYuan) + "元/月",
    "期望面积：≥" + res.minArea + "㎡ | " + (res.loanType === "fund" ? "公积金" : "商贷") + res.annualRatePct + "% × " + res.years + "年",
    "测算上限：可贷约" + res.loanText + "万 · 总价≤" + res.totalText + "万 · 单价≤" + res.priceText + "万/㎡",
    "匹配板块：共 " + res.matched.length + " 个",
    top5 || "暂无匹配板块，建议适当调整预算或面积",
    "（数学模型估算，仅供参考）"
  ].join("\n");
}

function buildMortgageShareText(sector, area, downPct, years, loanMode, homeIndex, holdStatus, r) {
  const modeName = loanMode === "combo" ? "组合贷款" : (loanMode === "fund" ? "公积金贷款" : "商业贷款");
  const holdName = holdStatus === "5y_only" ? "满五唯一" : (holdStatus === "2y_not" ? "满二非唯一" : "不满二年");
  return [
    "【027查房价】房贷与武汉税费测算单",
    "板块：" + sector.name + "（均价" + sector.priceText + "万/㎡）| 面积：" + area + "㎡",
    "参考总价：" + r.totalPrice + "万 | 首付(" + downPct + "%)：" + r.downPay + "万 | 贷款：" + r.loanWan.toFixed(1) + "万（" + modeName + " " + years + "年）",
    "税费与中介（" + (homeIndex === "first" ? "首套" : "二套") + "/" + holdName + "）：" + r.taxBreakText + " = " + r.taxAgent + "万",
    "落地共需现金：" + r.cashNeeded + "万",
    "等额本息：月供 " + r.monthly + "元（总息 " + r.eqInstallIntText + "万）",
    "等额本金：首月 " + r.eqPrinFirstText + "元，月减 " + r.eqPrinDropText + "元（总息 " + r.eqPrinIntText + "万，省息 " + r.saveIntText + "万）",
    "（测算仅供参考，请以银行及武汉主管部门最新政策为准）"
  ].join("\n");
}

function buildNotesShareText(notes) {
  const lines = notes.map((n, i) => {
    const diffStr = n.diffPct > 0 ? "+" + n.diffPct + "%" : n.diffPct + "%";
    return (i + 1) + ". [" + n.sector + "] " + n.note + " | " + n.area + "㎡ | 报价" + n.totalPrice + "万 (" + Number(n.unitPrice).toFixed(2) + "万/㎡, 偏离均价" + diffStr + ") " + n.tier;
  });
  return ["【027查房价】我的看房记录本（共" + notes.length + "套）"].concat(lines).join("\n");
}

function getDistrictSummary() {
  const distMap = {};
  SECTORS.forEach(s => {
    if (!distMap[s.district]) {
      distMap[s.district] = { district: s.district, count: 0, volume: 0, priceSum: 0, changeSum: 0 };
    }
    const d = distMap[s.district];
    d.count += 1;
    d.volume += s.volume;
    d.priceSum += s.price * s.volume;
    d.changeSum += s.change;
  });
  return Object.values(distMap)
    .sort((a, b) => b.volume - a.volume)
    .map(d => {
      const wPrice = d.priceSum / d.volume;
      const avgChg = d.changeSum / d.count;
      return {
        district: d.district,
        count: d.count,
        volume: d.volume,
        volumeText: formatNumber(d.volume),
        weightedPrice: wPrice.toFixed(2),
        avgChangeText: formatChange(avgChg),
        changeClass: getChangeClass(avgChg)
      };
    });
}

function buildCsvText() {
  const header = ["成交排名", "板块", "行政区", "近1年成交量(套)", "近1年成交均价(万/㎡)", "近1年涨跌幅(%)", "纬度(GCJ-02)", "经度(GCJ-02)"];
  const rows = SECTORS.map(s => [s.rank, s.name, s.district, s.volume, s.priceText, s.change + "%", s.lat, s.lng]);
  return [header].concat(rows).map(r => r.join(",")).join("\n");
}

module.exports = {
  SECTORS,
  MAX_VOLUME,
  MAX_PRICE,
  TOTAL_VOLUME,
  CITY_WEIGHTED_PRICE,
  UP_COUNT,
  DOWN_COUNT,
  CAMERA_PRESETS,
  formatNumber,
  formatChange,
  getChangeClass,
  getSectorColor,
  getPinIcon,
  formatPinMetric,
  findSector,
  computeMortgage,
  computeBudgetMatch,
  computeFullMortgage,
  evaluateListing,
  buildBudgetShareText,
  buildMortgageShareText,
  buildNotesShareText,
  getDistrictSummary,
  buildCsvText
};
