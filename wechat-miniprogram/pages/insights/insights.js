const {
  SECTORS,
  MAX_VOLUME,
  CITY_WEIGHTED_PRICE,
  computeBudgetMatch,
  computeFullMortgage,
  evaluateListing,
  buildBudgetShareText,
  buildMortgageShareText,
  buildNotesShareText,
  getDistrictSummary,
  buildCsvText
} = require("../../utils/sectors.js");

const BUDGET_LOAN_LABELS = ["商业贷款 (年利率 3.1%)", "公积金贷 (年利率 2.6%)"];
const BUDGET_LOAN_KEYS = ["commercial", "fund"];
const HOME_INDEX_LABELS = ["首套", "二套"];
const HOME_INDEX_KEYS = ["first", "second"];
const HOLD_STATUS_LABELS = ["满五唯一", "满二非唯一", "不满二年"];
const HOLD_STATUS_KEYS = ["5y_only", "2y_not", "under_2y"];

Page({
  data: {
    sectorPickerLabels: SECTORS.map(s => s.name + " (" + s.priceText + "万/㎡)"),
    // Feature 2: Budget Reverse Selection
    budgetDown: "25",
    budgetMonthly: "4000",
    budgetArea: "90",
    budgetYears: "30",
    budgetLoanIndex: 0,
    budgetLoanLabels: BUDGET_LOAN_LABELS,
    budgetRes: {
      loanText: "93.7",
      totalText: "118.7",
      priceText: "1.32",
      matched: [],
      topMatches: [],
      tipText: ""
    },
    // Feature 3: Upgraded Mortgage + Wuhan Tax Closing Cost
    loanMode: "commercial",
    calcSectorIndex: 0,
    area: "100",
    downPct: "20",
    years: "30",
    rate: "3.1",
    fundRate: "2.6",
    fundAmount: "60",
    homeIndex: 0,
    homeIndexLabels: HOME_INDEX_LABELS,
    holdIndex: 0,
    holdStatusLabels: HOLD_STATUS_LABELS,
    agentPct: "1.5",
    totalPrice: "80.0",
    downPay: "16.0",
    taxAgent: "2.00",
    cashNeeded: "18.0",
    taxBreakText: "",
    monthly: "2,733",
    eqInstallIntText: "34.4",
    eqPrinFirstText: "3,431",
    eqPrinDropText: "4.6",
    eqPrinIntText: "30.0",
    saveIntText: "4.4",
    // Feature 4: Listing Evaluation & Watch Notes
    evalSectorIndex: 0,
    evalNote: "",
    evalArea: "100",
    evalTotalPrice: "85",
    evalRes: {
      unitPriceText: "0.85",
      diffText: "高出 +6.3%",
      diffCls: "up",
      tier: "⚠️ 报价偏高",
      tierClass: "tier-high",
      advice: ""
    },
    watchNotes: [],
    // Existing insights
    compareItems: [],
    topUp: [],
    topDown: [],
    topPrice: [],
    topVol: [],
    districtRows: []
  },

  scatterPoints: [],
  lastBudgetObj: null,
  lastMortgageObj: null,

  onLoad() {
    this.setData({
      topUp: SECTORS.slice().sort((a, b) => b.change - a.change).slice(0, 5),
      topDown: SECTORS.slice().sort((a, b) => a.change - b.change).slice(0, 5),
      topPrice: SECTORS.slice().sort((a, b) => b.price - a.price).slice(0, 5),
      topVol: SECTORS.slice().sort((a, b) => b.volume - a.volume).slice(0, 5),
      districtRows: getDistrictSummary()
    });
    this.recomputeBudget();
    this.recomputeMortgage();
    this.recomputeEval();
  },

  onShow() {
    const app = getApp();
    if (app.globalData.pendingCalcSectorName) {
      const idx = SECTORS.findIndex(s => s.name === app.globalData.pendingCalcSectorName);
      app.globalData.pendingCalcSectorName = "";
      if (idx >= 0) {
        this.setData({ calcSectorIndex: idx, evalSectorIndex: idx }, () => {
          this.recomputeMortgage();
          this.recomputeEval();
        });
      }
    }
    this.setData({ watchNotes: (app.globalData.watchNotes || []).slice() });
    this.syncCompareList();
    setTimeout(() => this.drawScatter(), 80);
  },

  syncCompareList() {
    const app = getApp();
    const items = (app.globalData.compareList || [])
      .map(n => SECTORS.find(s => s.name === n))
      .filter(Boolean);
    this.setData({ compareItems: items });
  },

  // --- Budget Tool ---
  recomputeBudget() {
    const res = computeBudgetMatch(
      this.data.budgetDown,
      this.data.budgetMonthly,
      this.data.budgetArea,
      this.data.budgetYears,
      BUDGET_LOAN_KEYS[this.data.budgetLoanIndex] || "commercial"
    );
    this.lastBudgetObj = res;
    this.setData({
      budgetRes: {
        loanText: res.loanText,
        totalText: res.totalText,
        priceText: res.priceText,
        matched: res.matched,
        topMatches: res.topMatches,
        tipText: res.tipText
      }
    });
  },

  onBudgetInput(e) {
    const field = e.currentTarget.dataset.field;
    if (!field) return;
    this.setData({ [field]: e.detail.value }, () => this.recomputeBudget());
  },

  onBudgetLoanChange(e) {
    this.setData({ budgetLoanIndex: Number(e.detail.value) || 0 }, () => this.recomputeBudget());
  },

  onBudgetMapTap() {
    const res = this.lastBudgetObj;
    if (!res || res.matched.length === 0) {
      wx.showToast({ title: "当前预算暂无匹配板块", icon: "none" });
      return;
    }
    getApp().jumpToMapBudget(res.matched.map(x => x.name));
  },

  onBudgetCopyTap() {
    if (!this.lastBudgetObj) return;
    wx.setClipboardData({
      data: buildBudgetShareText(this.lastBudgetObj),
      success() {
        wx.showToast({ title: "已复制选房方案", icon: "none" });
      }
    });
  },

  // --- Upgraded Mortgage & Wuhan Tax Tool ---
  onLoanModeTap(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode && mode !== this.data.loanMode) {
      this.setData({ loanMode: mode }, () => this.recomputeMortgage());
    }
  },

  onCalcSectorChange(e) {
    this.setData({ calcSectorIndex: Number(e.detail.value) || 0 }, () => this.recomputeMortgage());
  },

  onCalcInput(e) {
    const field = e.currentTarget.dataset.field;
    if (!field) return;
    this.setData({ [field]: e.detail.value }, () => this.recomputeMortgage());
  },

  onHomeIndexChange(e) {
    this.setData({ homeIndex: Number(e.detail.value) || 0 }, () => this.recomputeMortgage());
  },

  onHoldIndexChange(e) {
    this.setData({ holdIndex: Number(e.detail.value) || 0 }, () => this.recomputeMortgage());
  },

  recomputeMortgage() {
    const s = SECTORS[this.data.calcSectorIndex] || SECTORS[0];
    const r = computeFullMortgage({
      priceWanPerSqm: s.price,
      area: this.data.area,
      downPct: this.data.downPct,
      years: this.data.years,
      loanMode: this.data.loanMode,
      commRate: this.data.rate,
      fundRate: this.data.fundRate,
      fundAmountWan: this.data.fundAmount,
      homeIndex: HOME_INDEX_KEYS[this.data.homeIndex] || "first",
      holdStatus: HOLD_STATUS_KEYS[this.data.holdIndex] || "5y_only",
      agentPct: this.data.agentPct
    });
    this.lastMortgageObj = r;
    this.setData({
      totalPrice: r.totalPrice,
      downPay: r.downPay,
      taxAgent: r.taxAgent,
      cashNeeded: r.cashNeeded,
      taxBreakText: r.taxBreakText,
      monthly: r.monthly,
      eqInstallIntText: r.eqInstallIntText,
      eqPrinFirstText: r.eqPrinFirstText,
      eqPrinDropText: r.eqPrinDropText,
      eqPrinIntText: r.eqPrinIntText,
      saveIntText: r.saveIntText
    });
  },

  onCopyMortgageTap() {
    const s = SECTORS[this.data.calcSectorIndex] || SECTORS[0];
    if (!this.lastMortgageObj) return;
    const text = buildMortgageShareText(
      s,
      this.data.area,
      this.data.downPct,
      this.data.years,
      this.data.loanMode,
      HOME_INDEX_KEYS[this.data.homeIndex] || "first",
      HOLD_STATUS_KEYS[this.data.holdIndex] || "5y_only",
      this.lastMortgageObj
    );
    wx.setClipboardData({
      data: text,
      success() {
        wx.showToast({ title: "已复制完整测算单", icon: "none" });
      }
    });
  },

  // --- Single Listing Evaluation & Watch Notes ---
  onEvalSectorChange(e) {
    this.setData({ evalSectorIndex: Number(e.detail.value) || 0 }, () => this.recomputeEval());
  },

  onEvalInput(e) {
    const field = e.currentTarget.dataset.field;
    if (!field) return;
    this.setData({ [field]: e.detail.value }, () => {
      if (field !== "evalNote") this.recomputeEval();
    });
  },

  recomputeEval() {
    const s = SECTORS[this.data.evalSectorIndex] || SECTORS[0];
    const ev = evaluateListing(s, this.data.evalArea, this.data.evalTotalPrice);
    this.setData({
      evalRes: {
        sectorName: s.name,
        sectorPriceText: s.priceText,
        unitPriceText: ev.unitPriceText,
        diffText: ev.diffText,
        diffCls: ev.diffCls,
        tier: ev.tier,
        tierClass: ev.tierClass,
        advice: ev.advice
      }
    });
  },

  onAddWatchNote() {
    const s = SECTORS[this.data.evalSectorIndex] || SECTORS[0];
    const area = Math.max(1, Number(this.data.evalArea) || 100);
    const totalPrice = Math.max(0, Number(this.data.evalTotalPrice) || 0);
    if (totalPrice <= 0) {
      wx.showToast({ title: "请输入有效的房东报价", icon: "none" });
      return;
    }
    const ev = evaluateListing(s, area, totalPrice);
    const note = (this.data.evalNote || "").trim() || (s.name + "看房记录");
    const item = {
      id: Date.now(),
      sector: s.name,
      district: s.district,
      note,
      area,
      totalPrice,
      unitPrice: Number(ev.unitPrice.toFixed(2)),
      unitPriceText: ev.unitPriceText,
      diffPct: Number(ev.diffPct.toFixed(1)),
      diffLabel: (ev.diffPct > 0 ? "+" : "") + ev.diffPct.toFixed(1) + "%",
      diffCls: ev.diffCls,
      tier: ev.tier,
      tierClass: ev.tierClass
    };
    const nextList = getApp().addWatchNote(item);
    this.setData({ watchNotes: nextList, evalNote: "" });
    wx.showToast({ title: "📌 已记入看房本", icon: "none" });
  },

  onRemoveWatchNote(e) {
    const id = Number(e.currentTarget.dataset.id);
    if (!id) return;
    const nextList = getApp().removeWatchNote(id);
    this.setData({ watchNotes: nextList });
  },

  onCopyWatchNotes() {
    const notes = this.data.watchNotes || [];
    if (notes.length === 0) {
      wx.showToast({ title: "看房本还是空的", icon: "none" });
      return;
    }
    wx.setClipboardData({
      data: buildNotesShareText(notes),
      success() {
        wx.showToast({ title: "已复制看房记录", icon: "none" });
      }
    });
  },

  // --- Compare & Insights ---
  onRemoveCompare(e) {
    const name = e.currentTarget.dataset.name;
    if (!name) return;
    getApp().toggleCompare(name);
    this.syncCompareList();
  },

  onClearCompare() {
    getApp().clearCompare();
    this.syncCompareList();
    wx.showToast({ title: "已清空对比列表", icon: "none" });
  },

  onFitCompare() {
    const names = this.data.compareItems.map(x => x.name);
    if (names.length === 0) {
      wx.showToast({ title: "请先添加对比板块", icon: "none" });
      return;
    }
    getApp().jumpToMapCompare(names);
  },

  onJumpSector(e) {
    const name = e.currentTarget.dataset.name;
    if (name) getApp().jumpToMapSector(name);
  },

  onDistrictRowTap(e) {
    const district = e.currentTarget.dataset.district;
    if (district) getApp().jumpToListDistrict(district);
  },

  drawScatter() {
    const query = wx.createSelectorQuery();
    query.select(".scatter-wrap").boundingClientRect(rect => {
      const W = (rect && rect.width) ? rect.width : 330;
      const H = (rect && rect.height) ? rect.height : 205;
      const pad = { top: 16, right: 16, bottom: 26, left: 36 };
      const plotW = W - pad.left - pad.right;
      const plotH = H - pad.top - pad.bottom;

      const minP = 0.2, maxP = 2.35;
      const minC = -30, maxC = 20;
      const xScale = p => pad.left + ((p - minP) / (maxP - minP)) * plotW;
      const yScale = c => pad.top + ((maxC - c) / (maxC - minC)) * plotH;

      const ctx = wx.createCanvasContext("scatterCanvas");
      ctx.setFillStyle("#f8fafc");
      ctx.fillRect(0, 0, W, H);

      ctx.setFontSize(9);
      [0.5, 1.0, 1.5, 2.0].forEach(p => {
        const x = xScale(p);
        ctx.setStrokeStyle("#e2e8f0");
        ctx.setLineWidth(1);
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, H - pad.bottom);
        ctx.stroke();
        ctx.setFillStyle("#64748b");
        ctx.fillText(p.toFixed(1) + "万", x - 12, H - 8);
      });

      [-20, -10, 0, 10].forEach(c => {
        const y = yScale(c);
        const isZero = c === 0;
        ctx.setStrokeStyle(isZero ? "#94a3b8" : "#e2e8f0");
        ctx.setLineWidth(isZero ? 1.4 : 1);
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(W - pad.right, y);
        ctx.stroke();
        ctx.setFillStyle("#64748b");
        ctx.fillText((c > 0 ? "+" + c : String(c)) + "%", 4, y + 3);
      });

      const avgX = xScale(CITY_WEIGHTED_PRICE);
      ctx.setStrokeStyle("rgba(37, 99, 235, 0.5)");
      ctx.setLineWidth(1.2);
      ctx.beginPath();
      ctx.moveTo(avgX, pad.top);
      ctx.lineTo(avgX, H - pad.bottom);
      ctx.stroke();
      ctx.setFillStyle("#2563eb");
      ctx.fillText("均价" + CITY_WEIGHTED_PRICE.toFixed(2) + "万", avgX + 4, H - pad.bottom - 6);

      const pts = [];
      SECTORS.slice().sort((a, b) => b.volume - a.volume).forEach(s => {
        const cx = xScale(s.price);
        const cy = yScale(s.change);
        const r = 4 + Math.sqrt(s.volume / MAX_VOLUME) * 8.5;
        const fill = s.change > 0 ? "#ef4444" : s.change < 0 ? "#10b981" : "#64748b";
        pts.push({ name: s.name, x: cx, y: cy, r });

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.setFillStyle(fill);
        ctx.setGlobalAlpha(0.75);
        ctx.fill();
        ctx.setGlobalAlpha(1);
        ctx.setStrokeStyle("#ffffff");
        ctx.setLineWidth(1.2);
        ctx.stroke();
      });

      ["白沙洲", "光谷东", "徐东", "老南湖", "黄埔永清", "汉南其它"].forEach(name => {
        const s = SECTORS.find(x => x.name === name);
        if (!s) return;
        const cx = xScale(s.price);
        const cy = yScale(s.change);
        ctx.setFillStyle("#1e293b");
        ctx.setFontSize(9);
        const tx = name === "黄埔永清" ? cx - 42 : cx + 6;
        ctx.fillText(s.name, tx, cy + 3);
      });

      this.scatterPoints = pts;
      ctx.draw();
    }).exec();
  },

  onScatterTap(e) {
    if (!this.scatterPoints || this.scatterPoints.length === 0) return;
    const query = wx.createSelectorQuery();
    query.select(".scatter-wrap").boundingClientRect(rect => {
      if (!rect || !e.detail || typeof e.detail.x !== "number") return;
      const tx = e.detail.x - rect.left;
      const ty = e.detail.y - rect.top;
      let best = null;
      let bestDist = 28;
      this.scatterPoints.forEach(p => {
        const d = Math.hypot(tx - p.x, ty - p.y);
        if (d < bestDist) {
          bestDist = d;
          best = p;
        }
      });
      if (best) {
        getApp().jumpToMapSector(best.name);
      }
    }).exec();
  },

  onCopyPhone() {
    wx.setClipboardData({
      data: "15672248854",
      success() {
        wx.showToast({ title: "已复制联系方式", icon: "none" });
      }
    });
  },

  onCallPhone() {
    wx.makePhoneCall({ phoneNumber: "15672248854" });
  },

  onCopyCsv() {
    wx.setClipboardData({
      data: buildCsvText(),
      success() {
        wx.showToast({ title: "已复制 40 板块 CSV 数据", icon: "none" });
      }
    });
  },

  onShareAppMessage() {
    return {
      title: "预算反推选房 & 武汉房贷税费计算器 | 027查房价",
      path: "/pages/insights/insights"
    };
  }
});
