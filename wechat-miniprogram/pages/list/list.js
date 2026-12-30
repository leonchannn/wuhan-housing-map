const { SECTORS, UP_COUNT, DOWN_COUNT, formatNumber } = require("../../utils/sectors.js");

const SORT_ITEMS = [
  { key: "volume_desc", label: "成交量 ↓" },
  { key: "price_desc", label: "均价高→低" },
  { key: "price_asc", label: "均价低→高" },
  { key: "change_desc", label: "涨幅高→低" },
  { key: "change_asc", label: "跌幅大→小" }
];

function buildQuickOptions(favCount) {
  return [
    { key: "all", label: "全部 (40)" },
    { key: "fav", label: "⭐ 已收藏 (" + favCount + ")" },
    { key: "up", label: "📈 上涨 (" + UP_COUNT + ")" },
    { key: "down", label: "📉 下跌 (" + DOWN_COUNT + ")" },
    { key: "high_price", label: "💎 均价≥1.2万" },
    { key: "high_vol", label: "🔥 成交≥1500套" }
  ];
}

function buildDistrictChips() {
  const counts = {};
  SECTORS.forEach(s => {
    counts[s.district] = (counts[s.district] || 0) + 1;
  });
  const ordered = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  return [{ name: "全部", label: "全武汉" }].concat(
    ordered.map(d => ({ name: d, label: d + "(" + counts[d] + ")" }))
  );
}

Page({
  data: {
    search: "",
    sortIndex: 0,
    sortLabels: SORT_ITEMS.map(x => x.label),
    quickOptions: buildQuickOptions(0),
    quickFilter: "all",
    districtChips: buildDistrictChips(),
    district: "全部",
    selectedName: "白沙洲",
    favorites: [],
    filtered: [],
    sumVolText: "0",
    sumPriceText: "0.00"
  },

  onLoad() {
    this.applyFilters();
  },

  onShow() {
    const app = getApp();
    const favs = (app.globalData.favorites || []).slice();
    const patch = {
      selectedName: app.globalData.selectedSectorName || "白沙洲",
      favorites: favs,
      quickOptions: buildQuickOptions(favs.length)
    };
    if (app.globalData.pendingDistrictFilter) {
      patch.district = app.globalData.pendingDistrictFilter;
      patch.quickFilter = "all";
      patch.search = "";
      app.globalData.pendingDistrictFilter = "";
    }
    this.setData(patch, () => this.applyFilters());
  },

  applyFilters() {
    const q = (this.data.search || "").trim().toLowerCase();
    const district = this.data.district;
    const quick = this.data.quickFilter;
    const sortKey = SORT_ITEMS[this.data.sortIndex].key;
    const favs = this.data.favorites || [];

    const list = SECTORS.filter(s => {
      if (district !== "全部" && s.district !== district) return false;
      if (quick === "fav" && favs.indexOf(s.name) < 0) return false;
      if (quick === "up" && s.change <= 0) return false;
      if (quick === "down" && s.change >= 0) return false;
      if (quick === "high_price" && s.price < 1.2) return false;
      if (quick === "high_vol" && s.volume < 1500) return false;
      if (q) {
        const hay = (s.name + " " + s.district + " " + s.town + " " + s.tag).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }).map(s => Object.assign({}, s, { isFav: favs.indexOf(s.name) >= 0 }));

    list.sort((a, b) => {
      switch (sortKey) {
        case "price_desc": return b.price - a.price;
        case "price_asc": return a.price - b.price;
        case "change_desc": return b.change - a.change;
        case "change_asc": return a.change - b.change;
        default: return b.volume - a.volume;
      }
    });

    const totalVol = list.reduce((acc, s) => acc + s.volume, 0);
    const weightedPrice = totalVol > 0
      ? list.reduce((acc, s) => acc + s.price * s.volume, 0) / totalVol
      : 0;

    this.setData({
      filtered: list,
      sumVolText: formatNumber(totalVol),
      sumPriceText: weightedPrice.toFixed(2)
    });
  },

  onSearchInput(e) {
    this.setData({ search: e.detail.value || "" }, () => this.applyFilters());
  },

  onClearSearch() {
    this.setData({ search: "" }, () => this.applyFilters());
  },

  onSortChange(e) {
    this.setData({ sortIndex: Number(e.detail.value) || 0 }, () => this.applyFilters());
  },

  onQuickTap(e) {
    this.setData({ quickFilter: e.currentTarget.dataset.key || "all" }, () => this.applyFilters());
  },

  onDistrictTap(e) {
    this.setData({ district: e.currentTarget.dataset.name || "全部" }, () => this.applyFilters());
  },

  onResetFilters() {
    this.setData({ search: "", quickFilter: "all", district: "全部", sortIndex: 0 }, () => this.applyFilters());
  },

  onFavTap(e) {
    const name = e.currentTarget.dataset.name;
    if (!name) return;
    const res = getApp().toggleFavorite(name);
    this.setData({
      favorites: res.list,
      quickOptions: buildQuickOptions(res.list.length)
    }, () => this.applyFilters());
    wx.showToast({
      title: res.added ? ("⭐ 已收藏 " + name) : ("已取消收藏 " + name),
      icon: "none"
    });
  },

  onRowTap(e) {
    const name = e.currentTarget.dataset.name;
    if (name) {
      getApp().jumpToMapSector(name);
    }
  },

  onShareAppMessage() {
    return {
      title: "武汉40大热门板块近1年成交量与房价涨跌榜单 | 027查房价",
      path: "/pages/list/list"
    };
  }
});
