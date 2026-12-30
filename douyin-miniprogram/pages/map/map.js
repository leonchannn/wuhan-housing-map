const {
  SECTORS,
  MAX_VOLUME,
  TOTAL_VOLUME,
  CITY_WEIGHTED_PRICE,
  UP_COUNT,
  DOWN_COUNT,
  CAMERA_PRESETS,
  formatNumber,
  getSectorColor,
  getPinIcon,
  formatPinMetric,
  findSector
} = require("../../utils/sectors.js");

const LEGEND_META = {
  price: { title: "近1年成交均价 (万/㎡ · 蓝低→红高)", min: "0.33万", mid: "1.05万", max: "2.21万" },
  change: { title: "近1年涨跌幅 (红涨绿跌)", min: "-26.7%", mid: "0%", max: "+16.4%" },
  volume: { title: "近1年成交热度 (套 · 圈越大越热)", min: "561套", mid: "1500套", max: "3411套" }
};

Page({
  data: {
    mode: "price",
    engine: "native",
    showLabels: true,
    enableSatellite: false,
    isFullscreen: false,
    activePreset: "all",
    presets: CAMERA_PRESETS,
    longitude: 114.310,
    latitude: 30.548,
    scale: 11,
    markers: [],
    circles: [],
    selectedSector: SECTORS[0],
    inCompare: true,
    isFav: false,
    budgetFilterNames: [],
    totalVolText: formatNumber(TOTAL_VOLUME),
    cityPriceText: CITY_WEIGHTED_PRICE.toFixed(2),
    upCount: UP_COUNT,
    downCount: DOWN_COUNT,
    legendTitle: LEGEND_META.price.title,
    legendMin: LEGEND_META.price.min,
    legendMid: LEGEND_META.price.mid,
    legendMax: LEGEND_META.price.max
  },

  offlinePoints: [],
  offlineRect: { width: 360, height: 360 },

  onLoad() {
    this.mapCtx = tt.createMapContext("wuhanMap");
    this.syncSelectionFromGlobal();
    this.rebuildMapLayers();
  },

  onShow() {
    const app = getApp();
    this.syncSelectionFromGlobal();

    if (app.globalData.pendingFocusName) {
      const target = findSector(app.globalData.pendingFocusName);
      app.globalData.pendingFocusName = "";
      this.setData({
        latitude: target.lat,
        longitude: target.lng,
        scale: 13,
        activePreset: ""
      });
    } else if (app.globalData.pendingFocusList && app.globalData.pendingFocusList.length > 0) {
      const names = app.globalData.pendingFocusList.slice();
      app.globalData.pendingFocusList = [];
      const points = names
        .map(n => SECTORS.find(s => s.name === n))
        .filter(Boolean)
        .map(s => ({ latitude: s.lat, longitude: s.lng }));
      if (points.length > 0 && this.data.engine === "native" && this.mapCtx && this.mapCtx.includePoints) {
        this.mapCtx.includePoints({ points, padding: [50, 50, 50, 50] });
      }
    }

    this.rebuildMapLayers();
  },

  syncSelectionFromGlobal() {
    const app = getApp();
    const sel = findSector(app.globalData.selectedSectorName);
    const inCompare = app.globalData.compareList.indexOf(sel.name) >= 0;
    const isFav = (app.globalData.favorites || []).indexOf(sel.name) >= 0;
    const budgetFilterNames = (app.globalData.budgetFilterNames || []).slice();
    this.setData({ selectedSector: sel, inCompare, isFav, budgetFilterNames });
  },

  rebuildMapLayers() {
    const mode = this.data.mode;
    const showLabels = this.data.showLabels;
    const selName = this.data.selectedSector ? this.data.selectedSector.name : SECTORS[0].name;
    const legend = LEGEND_META[mode] || LEGEND_META.price;
    const bNames = this.data.budgetFilterNames || [];
    const displaySectors = bNames.length > 0
      ? SECTORS.filter(s => bNames.indexOf(s.name) >= 0)
      : SECTORS;

    const markers = displaySectors.map(s => {
      const color = getSectorColor(s, mode);
      const isSelected = s.name === selName;
      const m = {
        id: s.rank,
        latitude: s.lat,
        longitude: s.lng,
        title: s.name,
        iconPath: getPinIcon(color, isSelected),
        width: isSelected ? 20 : 14,
        height: isSelected ? 20 : 14,
        anchorX: 0.5,
        anchorY: 0.5
      };
      if (showLabels || isSelected) {
        m.label = {
          content: s.name + " " + formatPinMetric(s, mode),
          color: "#ffffff",
          fontSize: isSelected ? 11 : 10,
          borderRadius: 8,
          bgColor: isSelected ? "#0f172a" : color,
          padding: 4,
          anchorX: -32,
          anchorY: -28,
          textAlign: "center"
        };
      }
      return m;
    });

    const circles = displaySectors.map(s => {
      const color = getSectorColor(s, mode);
      const isSelected = s.name === selName;
      const radiusMeters = Math.round(450 + Math.sqrt(s.volume / MAX_VOLUME) * 1450);
      return {
        latitude: s.lat,
        longitude: s.lng,
        color: isSelected ? "#0f172aCC" : color + "66",
        fillColor: color + (mode === "volume" ? "40" : "24"),
        radius: radiusMeters,
        strokeWidth: isSelected ? 2 : 1
      };
    });

    this.setData({
      markers,
      circles,
      legendTitle: legend.title,
      legendMin: legend.min,
      legendMid: legend.mid,
      legendMax: legend.max
    }, () => {
      if (this.data.engine === "offline") {
        setTimeout(() => this.drawOfflineMap(), 60);
      }
    });
  },

  drawOfflineMap() {
    const query = tt.createSelectorQuery();
    query.select(".offline-wrap").boundingClientRect(rect => {
      const W = (rect && rect.width) ? rect.width : 360;
      const H = (rect && rect.height) ? rect.height : 360;
      this.offlineRect = { width: W, height: H };

      const ctx = tt.createCanvasContext("offlineMapCanvas");
      ctx.setFillStyle("#0f172a");
      ctx.fillRect(0, 0, W, H);

      // Subtle grid
      ctx.setStrokeStyle("rgba(148,163,184,0.12)");
      ctx.setLineWidth(1);
      for (let i = 1; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo((W / 6) * i, 0);
        ctx.lineTo((W / 6) * i, H);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, (H / 6) * i);
        ctx.lineTo(W, (H / 6) * i);
        ctx.stroke();
      }

      const minLng = 114.00, maxLng = 114.54;
      const minLat = 30.29, maxLat = 30.72;
      const pad = 26;
      const projX = lng => pad + ((lng - minLng) / (maxLng - minLng)) * (W - pad * 2);
      const projY = lat => H - pad - ((lat - minLat) / (maxLat - minLat)) * (H - pad * 2);

      // Stylized Yangtze River & Han River reference ribbons
      const yangtze = [
        [114.05, 30.30], [114.18, 30.43], [114.27, 30.52],
        [114.30, 30.57], [114.36, 30.63], [114.47, 30.70]
      ];
      ctx.setStrokeStyle("rgba(56, 189, 248, 0.25)");
      ctx.setLineWidth(9);
      ctx.setLineCap("round");
      ctx.beginPath();
      yangtze.forEach((pt, idx) => {
        const x = projX(pt[0]), y = projY(pt[1]);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      const hanRiver = [
        [114.02, 30.59], [114.16, 30.58], [114.24, 30.57], [114.28, 30.56]
      ];
      ctx.setStrokeStyle("rgba(56, 189, 248, 0.22)");
      ctx.setLineWidth(5);
      ctx.beginPath();
      hanRiver.forEach((pt, idx) => {
        const x = projX(pt[0]), y = projY(pt[1]);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      const mode = this.data.mode;
      const selName = this.data.selectedSector ? this.data.selectedSector.name : "";
      const pts = [];
      const bNames = this.data.budgetFilterNames || [];
      const displaySectors = bNames.length > 0
        ? SECTORS.filter(s => bNames.indexOf(s.name) >= 0)
        : SECTORS;

      displaySectors.forEach(s => {
        const x = projX(s.lng);
        const y = projY(s.lat);
        const r = 5 + Math.sqrt(s.volume / MAX_VOLUME) * 11;
        const color = getSectorColor(s, mode);
        const isSel = s.name === selName;
        pts.push({ name: s.name, x, y, r });

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.setFillStyle(color);
        ctx.setGlobalAlpha(isSel ? 0.95 : 0.72);
        ctx.fill();
        ctx.setGlobalAlpha(1);
        ctx.setStrokeStyle(isSel ? "#ffffff" : "rgba(255,255,255,0.65)");
        ctx.setLineWidth(isSel ? 2.5 : 1);
        ctx.stroke();

        if (this.data.showLabels && (isSel || s.rank <= 10 || s.name === "黄埔永清" || s.name === "徐东")) {
          ctx.setFontSize(isSel ? 11 : 9);
          ctx.setFillStyle(isSel ? "#fde047" : "#f8fafc");
          ctx.fillText(s.name, x + r + 3, y + 3);
        }
      });

      this.offlinePoints = pts;
      ctx.draw();
    }).exec();
  },

  onOfflineTap(e) {
    if (!this.offlinePoints || this.offlinePoints.length === 0) return;
    const query = tt.createSelectorQuery();
    query.select(".offline-wrap").boundingClientRect(rect => {
      if (!rect) return;
      const touch = (e.detail && typeof e.detail.x === "number")
        ? { x: e.detail.x - rect.left, y: e.detail.y - rect.top }
        : null;
      if (!touch) return;
      let best = null;
      let bestDist = 36;
      this.offlinePoints.forEach(p => {
        const d = Math.hypot(touch.x - p.x, touch.y - p.y);
        if (d < bestDist) {
          bestDist = d;
          best = p;
        }
      });
      if (best) {
        this.selectSectorByName(best.name, false);
      }
    }).exec();
  },

  selectSectorByName(name, centerMap) {
    const app = getApp();
    const s = findSector(name);
    app.globalData.selectedSectorName = s.name;
    const inCompare = app.globalData.compareList.indexOf(s.name) >= 0;
    const isFav = (app.globalData.favorites || []).indexOf(s.name) >= 0;
    const patch = { selectedSector: s, inCompare, isFav };
    if (centerMap) {
      patch.latitude = s.lat;
      patch.longitude = s.lng;
      patch.scale = Math.max(this.data.scale, 13);
    }
    this.setData(patch, () => this.rebuildMapLayers());
  },

  onMarkerTap(e) {
    const markerId = e.markerId !== undefined ? e.markerId : (e.detail && e.detail.markerId);
    const s = SECTORS.find(x => x.rank === Number(markerId));
    if (s) {
      this.selectSectorByName(s.name, false);
    }
  },

  onModeTap(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode && mode !== this.data.mode) {
      this.setData({ mode }, () => this.rebuildMapLayers());
    }
  },

  onToggleEngine() {
    const next = this.data.engine === "native" ? "offline" : "native";
    this.setData({ engine: next }, () => {
      if (next === "offline") setTimeout(() => this.drawOfflineMap(), 80);
    });
  },

  onToggleLabels() {
    this.setData({ showLabels: !this.data.showLabels }, () => this.rebuildMapLayers());
  },

  onToggleSatellite() {
    this.setData({ enableSatellite: !this.data.enableSatellite });
  },

  onToggleFullscreen() {
    this.setData({ isFullscreen: !this.data.isFullscreen }, () => {
      if (this.data.engine === "offline") setTimeout(() => this.drawOfflineMap(), 120);
    });
  },

  onPresetTap(e) {
    const key = e.currentTarget.dataset.key;
    const preset = CAMERA_PRESETS.find(p => p.key === key);
    if (!preset) return;
    this.setData({
      activePreset: key,
      latitude: preset.lat,
      longitude: preset.lng,
      scale: preset.scale
    });
  },

  onZoomIn() {
    this.setData({ scale: Math.min(18, this.data.scale + 1) });
  },

  onZoomOut() {
    this.setData({ scale: Math.max(9, this.data.scale - 1) });
  },

  onResetView() {
    const all = CAMERA_PRESETS[0];
    this.setData({
      activePreset: "all",
      latitude: all.lat,
      longitude: all.lng,
      scale: all.scale
    });
  },

  onToggleFavorite() {
    const app = getApp();
    const s = this.data.selectedSector;
    if (!s) return;
    const res = app.toggleFavorite(s.name);
    this.setData({ isFav: res.added });
    tt.showToast({
      title: res.added ? ("⭐ 已收藏 " + s.name) : ("已取消收藏 " + s.name),
      icon: "none"
    });
  },

  onClearBudgetFilter() {
    getApp().clearBudgetFilter();
    const all = CAMERA_PRESETS[0];
    this.setData({
      budgetFilterNames: [],
      activePreset: "all",
      latitude: all.lat,
      longitude: all.lng,
      scale: all.scale
    }, () => this.rebuildMapLayers());
  },

  onToggleCompare() {
    const app = getApp();
    const s = this.data.selectedSector;
    if (!s) return;
    const res = app.toggleCompare(s.name);
    this.setData({ inCompare: res.added });
    tt.showToast({
      title: res.added ? ("已加入对比(" + res.list.length + "/4)") : ("已移除 " + s.name),
      icon: "none"
    });
  },

  onJumpEstimate() {
    const s = this.data.selectedSector;
    if (!s) return;
    getApp().jumpToCalcSector(s.name);
  },

  onShareAppMessage() {
    const s = this.data.selectedSector;
    return {
      title: s
        ? ("武汉" + s.name + "均价" + s.priceText + "万/㎡（" + s.changeText + "）| 027查房价")
        : "027查房价 · 武汉40大板块房价地图与买房测算",
      path: "/pages/map/map"
    };
  }
});
