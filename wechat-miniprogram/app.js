App({
  globalData: {
    selectedSectorName: "白沙洲",
    compareList: ["白沙洲", "光谷东", "黄埔永清"],
    favorites: [],
    watchNotes: [],
    budgetFilterNames: [],
    pendingFocusName: "",
    pendingFocusList: [],
    pendingDistrictFilter: "",
    pendingCalcSectorName: ""
  },

  onLaunch() {
    try {
      const savedCompare = wx.getStorageSync("compareList");
      if (Array.isArray(savedCompare) && savedCompare.length <= 4) {
        this.globalData.compareList = savedCompare;
      }
      const savedFavs = wx.getStorageSync("wh027_favorites");
      if (Array.isArray(savedFavs)) {
        this.globalData.favorites = savedFavs;
      }
      const savedNotes = wx.getStorageSync("wh027_watchnotes");
      if (Array.isArray(savedNotes)) {
        this.globalData.watchNotes = savedNotes;
      }
    } catch (e) {}
  },

  toggleFavorite(name) {
    const list = this.globalData.favorites.slice();
    const idx = list.indexOf(name);
    let added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(name);
      added = true;
    }
    this.globalData.favorites = list;
    try {
      wx.setStorageSync("wh027_favorites", list);
    } catch (e) {}
    return { list, added };
  },

  addWatchNote(item) {
    const list = this.globalData.watchNotes.slice();
    list.unshift(item);
    if (list.length > 30) list.length = 30;
    this.globalData.watchNotes = list;
    try {
      wx.setStorageSync("wh027_watchnotes", list);
    } catch (e) {}
    return list;
  },

  removeWatchNote(id) {
    const list = this.globalData.watchNotes.filter(x => x.id !== id);
    this.globalData.watchNotes = list;
    try {
      wx.setStorageSync("wh027_watchnotes", list);
    } catch (e) {}
    return list;
  },

  toggleCompare(name) {
    const list = this.globalData.compareList.slice();
    const idx = list.indexOf(name);
    let added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      if (list.length >= 4) list.shift();
      list.push(name);
      added = true;
    }
    this.globalData.compareList = list;
    try {
      wx.setStorageSync("compareList", list);
    } catch (e) {}
    return { list, added };
  },

  clearCompare() {
    this.globalData.compareList = [];
    try {
      wx.setStorageSync("compareList", []);
    } catch (e) {}
  },

  jumpToMapSector(name) {
    this.globalData.selectedSectorName = name;
    this.globalData.pendingFocusName = name;
    this.globalData.pendingFocusList = [];
    wx.switchTab({ url: "/pages/map/map" });
  },

  jumpToMapBudget(names) {
    this.globalData.budgetFilterNames = Array.isArray(names) ? names.slice() : [];
    this.globalData.pendingFocusList = Array.isArray(names) ? names.slice() : [];
    this.globalData.pendingFocusName = "";
    wx.switchTab({ url: "/pages/map/map" });
  },

  clearBudgetFilter() {
    this.globalData.budgetFilterNames = [];
  },

  jumpToMapCompare(names) {
    this.globalData.pendingFocusList = names || [];
    this.globalData.pendingFocusName = "";
    wx.switchTab({ url: "/pages/map/map" });
  },

  jumpToCalcSector(name) {
    this.globalData.selectedSectorName = name;
    this.globalData.pendingCalcSectorName = name;
    wx.switchTab({ url: "/pages/insights/insights" });
  },

  jumpToListDistrict(district) {
    this.globalData.pendingDistrictFilter = district || "全部";
    wx.switchTab({ url: "/pages/list/list" });
  }
});
