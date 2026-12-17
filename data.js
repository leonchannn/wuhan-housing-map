// 武汉 40 个核心板块近 1 年房价与成交数据（依据图片原表 100% 精准录入）
// 坐标基准：GCJ-02（高德/火星坐标系，精确对齐高德武汉底图；切换 WGS-84 底图时自动转换）
window.WUHAN_SECTORS = [
  {
    rank: 1,
    name: "白沙洲",
    district: "洪山区",
    town: "武昌",
    volume: 3411,
    price: 0.80,
    change: -1.4,
    lat: 30.4835,
    lng: 114.2890,
    tag: "全市成交冠军 · 刚需大盘聚集",
    desc: "位于武昌南三环沿线、杨泗港大桥南侧，地铁5号线贯通，近1年成交3411套稳居武汉榜首。"
  },
  {
    rank: 2,
    name: "光谷东",
    district: "东湖高新区",
    town: "光谷",
    volume: 2663,
    price: 1.02,
    change: 0.0,
    lat: 30.4980,
    lng: 114.5050,
    tag: "光谷中心城 · 价格企稳",
    desc: "光谷高新产业与现代化商务核，近1年成交量高居全市第2，均价守住1万+且涨跌幅持平。"
  },
  {
    rank: 3,
    name: "王家湾",
    district: "汉阳区",
    town: "汉阳",
    volume: 2541,
    price: 0.79,
    change: -4.8,
    lat: 30.5580,
    lng: 114.2120,
    tag: "汉阳传统商圈 · 双地铁换乘",
    desc: "地铁3号线与4号线交会处，成熟商业氛围与丰富次新及老小区并存，流动性居汉阳首位。"
  },
  {
    rank: 4,
    name: "四新",
    district: "汉阳区",
    town: "汉阳",
    volume: 2452,
    price: 0.94,
    change: -11.1,
    lat: 30.5250,
    lng: 114.2220,
    tag: "汉阳次新居住新城",
    desc: "路网规整、方岛及国博片区次新盘密集，以价换量明显，近1年成交活跃。"
  },
  {
    rank: 5,
    name: "盘龙城",
    district: "黄陂区",
    town: "汉口北",
    volume: 2346,
    price: 0.57,
    change: -4.8,
    lat: 30.6920,
    lng: 114.2730,
    tag: "临空刚需大城 · 地铁直达",
    desc: "地铁2号线与7号线覆盖，紧邻汉口主城，低总价优势吸引大量首置客群。"
  },
  {
    rank: 6,
    name: "金银湖",
    district: "东西湖区",
    town: "汉口西",
    volume: 2330,
    price: 0.66,
    change: -8.6,
    lat: 30.6470,
    lng: 114.1980,
    tag: "生态湖居 · 东西湖核心",
    desc: "环金银湖生态宜居片区，地铁6号线通达汉口核心，改善与刚需次新房源供应充足。"
  },
  {
    rank: 7,
    name: "沌口",
    district: "经开区",
    town: "汉阳南",
    volume: 2297,
    price: 0.64,
    change: -6.8,
    lat: 30.5060,
    lng: 114.1720,
    tag: "武汉车都 · 经开核心",
    desc: "以体育中心、经开万达与东风大道为轴心，产业人口基数大，配套完善且门槛亲民。"
  },
  {
    rank: 8,
    name: "钟家村",
    district: "汉阳区",
    town: "汉阳",
    volume: 1886,
    price: 0.92,
    change: -8.2,
    lat: 30.5510,
    lng: 114.2650,
    tag: "汉阳老城核心 · 滨江近桥",
    desc: "坐拥归元寺、龟山与晴川桥头堡位置，地铁4/6号线交会，老城烟火气与教育资源兼具。"
  },
  {
    rank: 9,
    name: "塔子湖",
    district: "江岸区",
    town: "汉口",
    volume: 1684,
    price: 1.02,
    change: -6.8,
    lat: 30.6440,
    lng: 114.2780,
    tag: "汉口体育中心 · 成熟居住区",
    desc: "江岸区向北延伸的核心次新居住板块，全民健身中心与8号线加持，均价保持万元线以上。"
  },
  {
    rank: 10,
    name: "民族大道",
    district: "洪山区",
    town: "光谷",
    volume: 1377,
    price: 1.12,
    change: -5.4,
    lat: 30.4870,
    lng: 114.3960,
    tag: "高校云集 · 光谷西门户",
    desc: "串联光谷广场、中南民大与汤逊湖，居住密度高、租赁与二手流通需求强劲。"
  },
  {
    rank: 11,
    name: "团结大道",
    district: "洪山区",
    town: "武昌",
    volume: 1295,
    price: 0.88,
    change: -2.4,
    lat: 30.6020,
    lng: 114.3750,
    tag: "杨春湖/徐东延伸带",
    desc: "沿地铁4号线及团结大道展开，连接徐东、青山与武汉站，价格走势相对抗跌。"
  },
  {
    rank: 12,
    name: "百步亭",
    district: "江岸区",
    town: "汉口",
    volume: 1237,
    price: 0.97,
    change: -3.8,
    lat: 30.6470,
    lng: 114.3160,
    tag: "超大型成熟示范社区",
    desc: "江岸滨江北翼知名大盘社区，生活氛围成熟，近1年价格回调幅度小于全市均值。"
  },
  {
    rank: 13,
    name: "中南丁字桥",
    district: "武昌区",
    town: "武昌",
    volume: 1104,
    price: 1.44,
    change: 8.6,
    lat: 30.5330,
    lng: 114.3310,
    tag: "武昌内环核心 · 逆势上涨",
    desc: "武昌传统政治商业中心，地铁2/4号线中南路站加持，近1年逆势录得 +8.6% 涨幅。"
  },
  {
    rank: 14,
    name: "汉南其它",
    district: "经开区",
    town: "汉南",
    volume: 1074,
    price: 0.33,
    change: -19.1,
    lat: 30.3120,
    lng: 114.0840,
    tag: "全市最低均价洼地",
    desc: "经开区托管的西南滨江远城片区，地铁16号线通达，均价0.33万/㎡为榜单最低。"
  },
  {
    rank: 15,
    name: "珞狮南路",
    district: "洪山区",
    town: "武昌",
    volume: 1044,
    price: 1.02,
    change: -19.3,
    lat: 30.5110,
    lng: 114.3490,
    tag: "街道口南延 · 理工大商圈",
    desc: "毗邻武汉理工大学与街道口核心，交通枢纽特征明显，近1年价格回调较深。"
  },
  {
    rank: 16,
    name: "七里庙",
    district: "汉阳区",
    town: "汉阳",
    volume: 1025,
    price: 0.75,
    change: -0.5,
    lat: 30.5560,
    lng: 114.2310,
    tag: "汉阳大道中段 · 走势平稳",
    desc: "介于王家湾与钟家村之间，地铁4号线沿线老牌居住区，近1年均价近乎横盘（-0.5%）。"
  },
  {
    rank: 17,
    name: "关山大道",
    district: "东湖高新区",
    town: "光谷",
    volume: 1019,
    price: 1.37,
    change: -3.1,
    lat: 30.4910,
    lng: 114.4120,
    tag: "光谷黄金千亿大道",
    desc: "软件园、保利广场与高端次新社区汇聚，是光谷居住价值最高、最抗跌的核心板块之一。"
  },
  {
    rank: 18,
    name: "积玉桥",
    district: "武昌区",
    town: "武昌",
    volume: 1015,
    price: 1.54,
    change: -0.2,
    lat: 30.5620,
    lng: 114.3130,
    tag: "武昌滨江核 · 均价全市第2",
    desc: "一线临江视野与地铁2/5号线双轨交会，均价1.54万/㎡稳居全市第二，跌幅仅-0.2%。"
  },
  {
    rank: 19,
    name: "文化大道",
    district: "江夏区",
    town: "江夏",
    volume: 997,
    price: 0.76,
    change: 0.9,
    lat: 30.4150,
    lng: 114.3190,
    tag: "江夏大桥新区 · 企稳微涨",
    desc: "地铁7号线纵贯江夏主干道，连接南湖与纸坊，近1年价格企稳回升 +0.9%。"
  },
  {
    rank: 20,
    name: "古田",
    district: "硚口区",
    town: "汉口",
    volume: 993,
    price: 0.75,
    change: 1.5,
    lat: 30.5940,
    lng: 114.1980,
    tag: "汉口西翼 · 凯德商圈",
    desc: "硚口区大型成熟居住带，地铁1号线串联，近1年价格小幅回暖 +1.5%。"
  },
  {
    rank: 21,
    name: "老南湖",
    district: "洪山区",
    town: "武昌",
    volume: 986,
    price: 1.12,
    change: 14.1,
    lat: 30.5060,
    lng: 114.3170,
    tag: "涨幅榜第2 · 成熟大社区",
    desc: "南湖花园城与建安街成熟片区，地铁7/8号线便利，近1年录得 +14.1% 显著涨幅。"
  },
  {
    rank: 22,
    name: "常青花园",
    district: "东西湖区",
    town: "汉口",
    volume: 944,
    price: 0.91,
    change: -4.8,
    lat: 30.6410,
    lng: 114.2360,
    tag: "地铁2/6换乘 · 成熟大城",
    desc: "武汉最早规划的大型示范居住区之一，商业、学校与双地铁配套高度成熟。"
  },
  {
    rank: 23,
    name: "后湖",
    district: "江岸区",
    town: "汉口",
    volume: 941,
    price: 0.90,
    change: -2.7,
    lat: 30.6460,
    lng: 114.2940,
    tag: "汉口北刚改主力板块",
    desc: "地铁3/8/21号线交织，汉口城市广场等商业体完善，价格整体保持温和稳健。"
  },
  {
    rank: 24,
    name: "CBD西北湖",
    district: "江汉区",
    town: "汉口",
    volume: 913,
    price: 1.44,
    change: -4.1,
    lat: 30.5970,
    lng: 114.2620,
    tag: "汉口金融商务双核",
    desc: "武汉CBD王家墩与西北湖金融街联袂构成汉口高端改善高地，均价1.44万/㎡。"
  },
  {
    rank: 25,
    name: "蔡甸城区",
    district: "蔡甸区",
    town: "蔡甸",
    volume: 873,
    price: 0.37,
    change: 10.3,
    lat: 30.5820,
    lng: 114.0290,
    tag: "涨幅榜第3 · 低价反弹",
    desc: "蔡甸主城核心与地铁4号线蔡甸线终点，低基数下近1年成交结构改善，上涨 +10.3%。"
  },
  {
    rank: 26,
    name: "佛祖岭",
    district: "东湖高新区",
    town: "光谷",
    volume: 850,
    price: 0.89,
    change: 2.9,
    lat: 30.4430,
    lng: 114.4420,
    tag: "地铁2号线南端 · 产业居住",
    desc: "紧邻光谷金融港与藏龙岛，科技就业人口托底，近1年均价逆势微涨 +2.9%。"
  },
  {
    rank: 27,
    name: "青山滨江",
    district: "青山区",
    town: "青山",
    volume: 807,
    price: 1.11,
    change: 1.6,
    lat: 30.6350,
    lng: 114.3880,
    tag: "青山江滩 · 改善标杆",
    desc: "坐拥青山江滩公园与红房子片区高端次新楼盘，均价1.11万/㎡且实现正增长。"
  },
  {
    rank: 28,
    name: "长丰常码头",
    district: "硚口区",
    town: "汉口",
    volume: 789,
    price: 0.65,
    change: -0.7,
    lat: 30.6060,
    lng: 114.2280,
    tag: "汉口三环内性价比带",
    desc: "毗邻武汉CBD西侧与长丰大道高架，承接江汉外溢刚需，价格几乎走平（-0.7%）。"
  },
  {
    rank: 29,
    name: "徐东",
    district: "武昌区",
    town: "武昌",
    volume: 784,
    price: 0.91,
    change: 16.4,
    lat: 30.5870,
    lng: 114.3490,
    tag: "全市涨幅冠军 (+16.4%)",
    desc: "长江二桥武昌桥头堡核心商圈，地铁8号线加持，近1年均价上涨16.4%领跑全城。"
  },
  {
    rank: 30,
    name: "纸坊",
    district: "江夏区",
    town: "江夏",
    volume: 747,
    price: 0.62,
    change: -8.1,
    lat: 30.3580,
    lng: 114.3210,
    tag: "江夏行政老城中心",
    desc: "江夏区成熟行政与商业中心，地铁7号线直达武昌核心，本地自住需求稳定。"
  },
  {
    rank: 31,
    name: "东湖东亭",
    district: "武昌区",
    town: "武昌",
    volume: 713,
    price: 1.19,
    change: -21.7,
    lat: 30.5680,
    lng: 114.3570,
    tag: "东湖西岸 · 深度回调",
    desc: "紧邻东湖风景区与省博、楚河汉街东段，地段稀缺但近1年成交均价回调明显。"
  },
  {
    rank: 32,
    name: "南湖沃尔玛",
    district: "洪山区",
    town: "武昌",
    volume: 711,
    price: 1.26,
    change: 4.8,
    lat: 30.5030,
    lng: 114.3310,
    tag: "南湖商业核 · 稳步回暖",
    desc: "以佰港城/沃尔玛商圈为核心的品质次新集聚区，配套成熟，近1年上涨 +4.8%。"
  },
  {
    rank: 33,
    name: "沙湖",
    district: "武昌区",
    town: "武昌",
    volume: 709,
    price: 1.33,
    change: -3.4,
    lat: 30.5640,
    lng: 114.3370,
    tag: "沙湖公园 · 楚河汉街旁",
    desc: "武昌内环湖景与商业兼具的高端板块，均价1.33万/㎡，整体韧性较强。"
  },
  {
    rank: 34,
    name: "华科大",
    district: "东湖高新区",
    town: "光谷",
    volume: 662,
    price: 1.25,
    change: -14.5,
    lat: 30.5110,
    lng: 114.4140,
    tag: "珞喻东路 · 学府科技圈",
    desc: "围绕华中科技大学与光谷创业街展开，学区与高新产业双重属性突出。"
  },
  {
    rank: 35,
    name: "庙山",
    district: "江夏区",
    town: "江夏",
    volume: 652,
    price: 0.66,
    change: 6.0,
    lat: 30.4150,
    lng: 114.3690,
    tag: "汤逊湖畔 · 涨幅前5",
    desc: "紧邻光谷南与汤逊湖，低密别墅与刚需盘交织，近1年均价上涨 +6.0%。"
  },
  {
    rank: 36,
    name: "卓刀泉",
    district: "洪山区",
    town: "武昌",
    volume: 650,
    price: 1.27,
    change: -13.6,
    lat: 30.5210,
    lng: 114.3660,
    tag: "珞喻路中段 · 虎泉商圈",
    desc: "串联街道口与光谷广场的传统学府板块，地铁2号线贯通，均价仍居高位。"
  },
  {
    rank: 37,
    name: "台北香港路",
    district: "江岸区",
    town: "汉口",
    volume: 617,
    price: 0.95,
    change: -1.7,
    lat: 30.6050,
    lng: 114.2870,
    tag: "三线换乘 · 汉口老牌宜居",
    desc: "香港路三线地铁枢纽与台北路生活圈，医疗商业顶配，近1年价格走势非常稳健。"
  },
  {
    rank: 38,
    name: "杨园",
    district: "武昌区",
    town: "武昌",
    volume: 612,
    price: 0.94,
    change: -3.3,
    lat: 30.6040,
    lng: 114.3490,
    tag: "武昌滨江北段 · 地铁5号线",
    desc: "位于徐东以北、和平大道沿江板块，老旧改与次新改善盘并存，回调幅度温和。"
  },
  {
    rank: 39,
    name: "黄埔永清",
    district: "江岸区",
    town: "汉口",
    volume: 569,
    price: 2.21,
    change: -26.7,
    lat: 30.6130,
    lng: 114.3070,
    tag: "全市最高均价 (2.21万/㎡) · 汉口滨江豪宅区",
    desc: "武汉天地、永清街及长春街顶级学区豪宅板块，均价2.21万/㎡独一档，但近1年跌幅居首。"
  },
  {
    rank: 40,
    name: "新南湖",
    district: "洪山区",
    town: "武昌",
    volume: 561,
    price: 1.18,
    change: -6.4,
    lat: 30.4890,
    lng: 114.3390,
    tag: "南湖南岸 · 品质次新组团",
    desc: "沿南湖大道与野芷湖展开的次新改善社区，地铁7/8号线环绕，均价1.18万/㎡。"
  }
];

// 武汉行政区划简版离线回退轮廓（仅在无法联网拉取阿里云 DataV 高精度 420100_full.json 时使用）
window.WUHAN_FALLBACK_GEOJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "武汉主城区参考圈" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [114.12, 30.44], [114.56, 30.44], [114.56, 30.72], [114.12, 30.72], [114.12, 30.44]
        ]]
      }
    }
  ]
};

// GCJ-02 <-> WGS-84 高精度坐标转换工具（确保高德底图与 OSM/CartoDB 底图零偏移）
window.CoordTransform = (function () {
  const PI = Math.PI;
  const A = 6378245.0;
  const EE = 0.00669342162296594323;

  function transformLat(x, y) {
    let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
    ret += (20.0 * Math.sin(y * PI) + 40.0 * Math.sin(y / 3.0 * PI)) * 2.0 / 3.0;
    ret += (160.0 * Math.sin(y / 12.0 * PI) + 320 * Math.sin(y * PI / 30.0)) * 2.0 / 3.0;
    return ret;
  }

  function transformLng(x, y) {
    let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
    ret += (20.0 * Math.sin(x * PI) + 40.0 * Math.sin(x / 3.0 * PI)) * 2.0 / 3.0;
    ret += (150.0 * Math.sin(x / 12.0 * PI) + 300.0 * Math.sin(x / 30.0 * PI)) * 2.0 / 3.0;
    return ret;
  }

  function wgs84ToGcj02(lat, lng) {
    let dLat = transformLat(lng - 105.0, lat - 35.0);
    let dLng = transformLng(lng - 105.0, lat - 35.0);
    const radLat = lat / 180.0 * PI;
    let magic = Math.sin(radLat);
    magic = 1 - EE * magic * magic;
    const sqrtMagic = Math.sqrt(magic);
    dLat = (dLat * 180.0) / ((A * (1 - EE)) / (magic * sqrtMagic) * PI);
    dLng = (dLng * 180.0) / (A / sqrtMagic * Math.cos(radLat) * PI);
    return [lat + dLat, lng + dLng];
  }

  function gcj02ToWgs84(lat, lng) {
    let dLat = transformLat(lng - 105.0, lat - 35.0);
    let dLng = transformLng(lng - 105.0, lat - 35.0);
    const radLat = lat / 180.0 * PI;
    let magic = Math.sin(radLat);
    magic = 1 - EE * magic * magic;
    const sqrtMagic = Math.sqrt(magic);
    dLat = (dLat * 180.0) / ((A * (1 - EE)) / (magic * sqrtMagic) * PI);
    dLng = (dLng * 180.0) / (A / sqrtMagic * Math.cos(radLat) * PI);
    return [lat - dLat, lng - dLng];
  }

  function transformGeoJSON(geojson, fn) {
    function walkCoords(coords) {
      if (typeof coords[0] === "number") {
        const [newLat, newLng] = fn(coords[1], coords[0]);
        return [newLng, newLat];
      }
      return coords.map(walkCoords);
    }
    return {
      ...geojson,
      features: geojson.features.map(f => ({
        ...f,
        geometry: f.geometry
          ? { ...f.geometry, coordinates: walkCoords(f.geometry.coordinates) }
          : null
      }))
    };
  }

  return { wgs84ToGcj02, gcj02ToWgs84, transformGeoJSON };
})();
