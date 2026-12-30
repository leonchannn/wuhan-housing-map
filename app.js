(function () {
  const SECTORS = window.WUHAN_SECTORS || [];

  // Precompute global rankings and citywide averages
  const byPriceDesc = [...SECTORS].sort((a, b) => b.price - a.price);
  const byChangeDesc = [...SECTORS].sort((a, b) => b.change - a.change);
  const byVolumeDesc = [...SECTORS].sort((a, b) => b.volume - a.volume);

  const MAX_VOLUME = Math.max(...SECTORS.map(s => s.volume));
  const MAX_PRICE = Math.max(...SECTORS.map(s => s.price));
  const TOTAL_VOLUME = SECTORS.reduce((acc, s) => acc + s.volume, 0);
  const CITY_WEIGHTED_PRICE = SECTORS.reduce((acc, s) => acc + s.price * s.volume, 0) / TOTAL_VOLUME;

  SECTORS.forEach(s => {
    s.volumeRank = byVolumeDesc.findIndex(x => x.name === s.name) + 1;
    s.priceRank = byPriceDesc.findIndex(x => x.name === s.name) + 1;
    s.changeRank = byChangeDesc.findIndex(x => x.name === s.name) + 1;
  });

  // Safe localStorage helpers
  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  // App State
  const savedFavs = loadStorage("wh027_favorites", []);
  const savedNotes = loadStorage("wh027_watchnotes", []);
  const savedCompare = loadStorage("wh027_compare", ["白沙洲", "光谷东", "黄埔永清"]);

  const state = {
    mode: "price",        // "price" | "change" | "volume"
    basemap: "gray",      // "gray" | "std" | "sat" | "dark"
    showLabels: true,
    showDistricts: true,
    search: "",
    quickFilter: "all",
    district: "全部",
    sort: "volume_desc",
    selectedName: "白沙洲",
    hoveredName: null,
    activePreset: "all",
    loanMode: "commercial", // "commercial" | "fund" | "combo"
    compareList: Array.isArray(savedCompare) ? savedCompare.slice(0, 4) : ["白沙洲", "光谷东", "黄埔永清"],
    favorites: Array.isArray(savedFavs) ? savedFavs : [],
    watchNotes: Array.isArray(savedNotes) ? savedNotes : [],
    budgetFilterNames: [],
    lastBudgetResult: null,
    lastMortgageResult: null
  };

  // DOM refs
  const mapEl = document.getElementById("map");
  const kpiVolume = document.getElementById("kpiVolume");
  const kpiAvgPrice = document.getElementById("kpiAvgPrice");
  const kpiAvgChange = document.getElementById("kpiAvgChange");
  const kpiUpDown = document.getElementById("kpiUpDown");
  const sectorListEl = document.getElementById("sectorList");
  const listSummaryBarEl = document.getElementById("listSummaryBar");
  const mapDetailCardEl = document.getElementById("mapDetailCard");
  const fsSectorBarEl = document.getElementById("fsSectorBar");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearch");
  const sortSelect = document.getElementById("sortSelect");
  const districtFiltersEl = document.getElementById("districtFilters");
  const compareCountEl = document.getElementById("compareCount");
  const compareBodyEl = document.getElementById("compareBody");
  const calcSectorSelect = document.getElementById("calcSectorSelect");
  const evalSectorSelect = document.getElementById("evalSectorSelect");
  const favFilterCountEl = document.getElementById("favFilterCount");
  const budgetMapBannerEl = document.getElementById("budgetMapBanner");
  const budgetBannerTextEl = document.getElementById("budgetBannerText");
  const toastEl = document.getElementById("toast");

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("show"), 1900);
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(okMsg || "已复制到剪贴板"))
        .catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(okMsg || "已复制到剪贴板");
    } catch (e) {
      showToast("复制失败，请手动复制");
    }
    document.body.removeChild(ta);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Color Scales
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

  function getMarkerColor(sector) {
    if (state.mode === "price") return getPriceColor(sector.price);
    if (state.mode === "change") return getChangeColor(sector.change);
    return getVolumeColor(sector.volume);
  }

  function formatChange(val) {
    if (val > 0) return `+${val.toFixed(1).replace(/\.0$/, "")}%`;
    if (val === 0) return "0%";
    return `${val.toFixed(1).replace(/\.0$/, "")}%`;
  }

  function getChangeClass(val) {
    if (val > 0) return "up";
    if (val < 0) return "down";
    return "flat";
  }

  function formatPinMetric(sector) {
    if (state.mode === "price") return `${sector.price.toFixed(2)}万`;
    if (state.mode === "change") return formatChange(sector.change);
    return `${sector.volume}套`;
  }

  // Initialize Leaflet Map
  const map = L.map("map", {
    center: [30.548, 114.310],
    zoom: 11,
    minZoom: 9,
    maxZoom: 17,
    zoomControl: false,
    preferCanvas: true
  });

  L.control.scale({ position: "bottomright", imperial: false }).addTo(map);

  const amapVector = L.tileLayer(
    "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
    { subdomains: ["1", "2", "3", "4"], maxZoom: 18, attribution: "© 高德地图" }
  );

  const amapSatImg = L.tileLayer(
    "https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}",
    { subdomains: ["1", "2", "3", "4"], maxZoom: 18, attribution: "© 高德影像" }
  );

  const amapSatRoad = L.tileLayer(
    "https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}",
    { subdomains: ["1", "2", "3", "4"], maxZoom: 18 }
  );

  const amapSatGroup = L.layerGroup([amapSatImg, amapSatRoad]);
  amapVector.addTo(map);

  const districtLayerGroup = L.layerGroup().addTo(map);
  const haloLayerGroup = L.layerGroup().addTo(map);
  const markerLayerGroup = L.layerGroup().addTo(map);
  const markerMap = new Map();

  function renderDistrictGeoJSON(geojson) {
    districtLayerGroup.clearLayers();
    const isDark = state.basemap === "dark" || state.basemap === "sat";
    L.geoJSON(geojson, {
      style: {
        color: isDark ? "rgba(148, 163, 184, 0.72)" : "rgba(37, 99, 235, 0.36)",
        weight: 1.4,
        dashArray: "5, 5",
        fillColor: isDark ? "#38bdf8" : "#3b82f6",
        fillOpacity: 0.03
      },
      onEachFeature: function (feature, layer) {
        const name = feature.properties && feature.properties.name;
        const center = feature.properties && (feature.properties.centroid || feature.properties.center);
        if (name && center && center.length === 2) {
          L.marker([center[1], center[0]], {
            interactive: false,
            icon: L.divIcon({
              className: "district-label-icon",
              html: `<div class="district-label-text" style="${isDark ? "color:rgba(226,232,240,0.65);text-shadow:0 1px 4px rgba(0,0,0,0.8);" : ""}">${name}</div>`
            })
          }).addTo(districtLayerGroup);
        }
      }
    }).addTo(districtLayerGroup);
  }

  let cachedWuhanGeoJSON = null;
  fetch("https://geo.datav.aliyun.com/areas_v3/bound/420100_full.json")
    .then(res => { if (!res.ok) throw new Error("fail"); return res.json(); })
    .then(data => {
      cachedWuhanGeoJSON = data;
      if (state.showDistricts) renderDistrictGeoJSON(cachedWuhanGeoJSON);
    })
    .catch(() => {
      cachedWuhanGeoJSON = window.WUHAN_FALLBACK_GEOJSON;
      if (state.showDistricts) renderDistrictGeoJSON(cachedWuhanGeoJSON);
    });

  function setBasemap(type) {
    state.basemap = type;
    mapEl.classList.remove("basemap-gray", "basemap-dark");
    if (map.hasLayer(amapVector)) map.removeLayer(amapVector);
    if (map.hasLayer(amapSatGroup)) map.removeLayer(amapSatGroup);
    if (type === "sat") {
      amapSatGroup.addTo(map);
    } else {
      amapVector.addTo(map);
      if (type === "gray") mapEl.classList.add("basemap-gray");
      if (type === "dark") mapEl.classList.add("basemap-dark");
    }
    if (cachedWuhanGeoJSON && state.showDistricts) renderDistrictGeoJSON(cachedWuhanGeoJSON);
  }

  function updateFavCount() {
    if (favFilterCountEl) favFilterCountEl.textContent = String(state.favorites.length);
  }

  function toggleFavorite(name) {
    const idx = state.favorites.indexOf(name);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast(`已取消收藏 ${name}`);
    } else {
      state.favorites.push(name);
      showToast(`⭐ 已收藏 ${name}`);
    }
    saveStorage("wh027_favorites", state.favorites);
    updateFavCount();
    refreshAll(false);
    const m = markerMap.get(name);
    if (m && m.isPopupOpen()) {
      const s = SECTORS.find(x => x.name === name);
      if (s) m.setPopupContent(buildPopupHtml(s));
    }
  }

  function updateBudgetBanner() {
    if (!budgetMapBannerEl) return;
    if (state.budgetFilterNames.length > 0) {
      budgetMapBannerEl.style.display = "inline-flex";
      budgetBannerTextEl.textContent = `🎯 预算筛选：${state.budgetFilterNames.length} 个可买板块`;
    } else {
      budgetMapBannerEl.style.display = "none";
    }
  }

  function getFilteredSectors() {
    const q = state.search.trim().toLowerCase();
    let list = SECTORS.filter(s => {
      if (state.budgetFilterNames.length > 0 && !state.budgetFilterNames.includes(s.name)) return false;
      if (state.district !== "全部" && s.district !== state.district) return false;
      if (state.quickFilter === "fav" && !state.favorites.includes(s.name)) return false;
      if (state.quickFilter === "up" && s.change <= 0) return false;
      if (state.quickFilter === "down" && s.change >= 0) return false;
      if (state.quickFilter === "high_price" && s.price < 1.2) return false;
      if (state.quickFilter === "high_vol" && s.volume < 1500) return false;
      if (q) {
        const hay = `${s.name} ${s.district} ${s.town} ${s.tag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (state.sort) {
        case "price_desc": return b.price - a.price;
        case "price_asc": return a.price - b.price;
        case "change_desc": return b.change - a.change;
        case "change_asc": return a.change - b.change;
        default: return b.volume - a.volume;
      }
    });
    return list;
  }

  function buildPopupHtml(s) {
    const inCompare = state.compareList.includes(s.name);
    const isFav = state.favorites.includes(s.name);
    const chgCls = getChangeClass(s.change);
    return `
      <div class="popup-card">
        <div class="popup-head">
          <div class="popup-title">${s.name}</div>
          <span class="popup-dist">${s.district}</span>
        </div>
        <div class="popup-grid">
          <div class="popup-metric">
            <div class="m-label">近1年成交</div>
            <div class="m-val">${s.volume}套</div>
          </div>
          <div class="popup-metric">
            <div class="m-label">成交均价</div>
            <div class="m-val">${s.price.toFixed(2)}万</div>
          </div>
          <div class="popup-metric">
            <div class="m-label">近1年涨跌</div>
            <div class="m-val ${chgCls}">${formatChange(s.change)}</div>
          </div>
        </div>
        <div class="popup-footer">
          <span class="popup-rank-note">成交第${s.volumeRank} · 均价第${s.priceRank}</span>
          <div class="popup-btn-group">
            <button class="popup-btn popup-fav-btn ${isFav ? "is-fav" : ""}" data-fav-toggle="${s.name}" title="收藏板块">
              ${isFav ? "★" : "☆"}
            </button>
            <button class="popup-btn ${inCompare ? "added" : ""}" data-compare-toggle="${s.name}">
              ${inCompare ? "✓ 已对比" : "+ 对比"}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderMapLayers(filtered) {
    haloLayerGroup.clearLayers();
    markerLayerGroup.clearLayers();
    markerMap.clear();

    filtered.forEach(s => {
      const color = getMarkerColor(s);
      const isSelected = state.selectedName === s.name;
      const isHovered = state.hoveredName === s.name;

      const radiusPx = 9 + Math.sqrt(s.volume / MAX_VOLUME) * 26;
      L.circleMarker([s.lat, s.lng], {
        radius: radiusPx,
        color,
        weight: isSelected ? 2 : 1,
        opacity: isSelected ? 0.85 : 0.38,
        fillColor: color,
        fillOpacity: state.mode === "volume" ? 0.28 : 0.16,
        interactive: false
      }).addTo(haloLayerGroup);

      let html = "";
      if (state.showLabels) {
        html = `
          <div class="sector-pin ${isSelected ? "is-selected" : ""} ${isHovered ? "is-hovered" : ""}" style="background:${color};">
            <span>${s.name}</span>
            <span class="pin-val">${formatPinMetric(s)}</span>
          </div>
        `;
      } else {
        const dotSize = Math.round(11 + (s.volume / MAX_VOLUME) * 12);
        html = `<div class="sector-dot ${isSelected ? "is-selected" : ""}" style="width:${dotSize}px;height:${dotSize}px;background:${color};"></div>`;
      }

      const marker = L.marker([s.lat, s.lng], {
        icon: L.divIcon({ className: "sector-marker-wrapper", html, iconSize: [0, 0], iconAnchor: [0, 0] }),
        zIndexOffset: isSelected ? 1200 : isHovered ? 900 : Math.round(s.volume / 10)
      }).addTo(markerLayerGroup);

      marker.bindPopup(() => buildPopupHtml(s), {
        offset: [0, -10],
        closeButton: true,
        maxWidth: 280,
        autoPanPaddingTopLeft: [16, 86],
        autoPanPaddingBottomRight: [16, 24]
      });

      marker.on("click", () => selectSector(s.name, false));
      markerMap.set(s.name, marker);
    });
  }

  function updateKPIs(filtered) {
    const count = filtered.length;
    const totalVol = filtered.reduce((acc, s) => acc + s.volume, 0);
    const weightedPrice = totalVol > 0 ? filtered.reduce((acc, s) => acc + s.price * s.volume, 0) / totalVol : 0;
    const avgChg = count > 0 ? filtered.reduce((acc, s) => acc + s.change, 0) / count : 0;
    const upCount = filtered.filter(s => s.change > 0).length;
    const downCount = filtered.filter(s => s.change < 0).length;

    kpiVolume.innerHTML = `${totalVol.toLocaleString()}<span class="unit">套</span>`;
    kpiAvgPrice.innerHTML = `${weightedPrice.toFixed(2)}<span class="unit">万/㎡</span>`;
    if (kpiAvgChange) {
      kpiAvgChange.textContent = formatChange(avgChg);
      kpiAvgChange.className = `value ${getChangeClass(avgChg)}`;
    }
    kpiUpDown.innerHTML = `<span class="up">${upCount}</span> / <span class="down">${downCount}</span>`;

    if (listSummaryBarEl) {
      listSummaryBarEl.innerHTML = `
        <span>筛选结果：<strong>${count}</strong> 个板块</span>
        <span>总成交 <strong>${totalVol.toLocaleString()}</strong> 套 · 均价 <strong>${weightedPrice.toFixed(2)}</strong> 万/㎡</span>
      `;
    }
  }

  function updateLegend() {
    const title = document.getElementById("legendTitle");
    const hint = document.getElementById("legendHint");
    const bar = document.getElementById("legendBar");
    const ticks = document.getElementById("legendTicks");

    if (state.mode === "price") {
      title.textContent = "近1年成交均价 (万/㎡)";
      hint.textContent = "蓝低 → 红高";
      bar.style.background = "linear-gradient(90deg, #0284c7, #0d9488, #d97706, #ea580c, #e11d48, #9f1239)";
      ticks.innerHTML = `<span>0.33万</span><span>1.05万</span><span>2.21万</span>`;
    } else if (state.mode === "change") {
      title.textContent = "近1年涨跌幅 (涨红跌绿)";
      hint.textContent = "绿跌 ← 0% → 红涨";
      bar.style.background = "linear-gradient(90deg, #065f46, #10b981, #94a3b8, #ef4444, #991b1b)";
      ticks.innerHTML = `<span>-26.7%</span><span>0%</span><span>+16.4%</span>`;
    } else {
      title.textContent = "近1年成交热度 (套)";
      hint.textContent = "气泡越大越活跃";
      bar.style.background = "linear-gradient(90deg, #0284c7, #2563eb, #7c3aed, #ea580c, #dc2626)";
      ticks.innerHTML = `<span>561套</span><span>1500套</span><span>3411套</span>`;
    }
  }

  function renderMapDetailCard() {
    const s = SECTORS.find(x => x.name === state.selectedName) || SECTORS[0];
    const chgCls = getChangeClass(s.change);
    const inCompare = state.compareList.includes(s.name);
    const isFav = state.favorites.includes(s.name);

    mapDetailCardEl.innerHTML = `
      <div class="dc-head">
        <div class="dc-left">
          <span class="dc-name">📍 ${s.name}</span>
          <span class="dc-dist">${s.district}</span>
        </div>
        <div class="dc-btns">
          <button class="mini-btn fav-btn ${isFav ? "is-fav" : ""}" id="dcFavBtn">
            ${isFav ? "★ 已收藏" : "☆ 收藏"}
          </button>
          <button class="mini-btn ${inCompare ? "mini-btn-dark" : ""}" id="dcCompareBtn">
            ${inCompare ? "✓ 已对比" : "+ 对比"}
          </button>
          <button class="mini-btn mini-btn-brand" id="dcEstimateBtn">估算总价</button>
        </div>
      </div>
      <div class="dc-metrics">
        <div class="dc-box">
          <div class="l">近1年成交</div>
          <div class="v">${s.volume.toLocaleString()}<small>套</small></div>
          <div class="s">全市第 ${s.volumeRank}</div>
        </div>
        <div class="dc-box">
          <div class="l">成交均价</div>
          <div class="v">${s.price.toFixed(2)}<small>万</small></div>
          <div class="s">均价第 ${s.priceRank}</div>
        </div>
        <div class="dc-box">
          <div class="l">近1年涨跌</div>
          <div class="v ${chgCls}">${formatChange(s.change)}</div>
          <div class="s">涨幅第 ${s.changeRank}</div>
        </div>
      </div>
      <div class="dc-desc">${s.desc}</div>
    `;

    fsSectorBarEl.innerHTML = `
      <span class="fs-s-name">${s.name}</span>
      <span class="fs-s-dist">${s.district}</span>
      <span class="fs-s-stat">${s.price.toFixed(2)}万/㎡</span>
      <span class="fs-s-stat ${chgCls}">${formatChange(s.change)}</span>
      <span class="fs-s-stat">${s.volume}套</span>
    `;

    document.getElementById("dcFavBtn").addEventListener("click", () => toggleFavorite(s.name));
    document.getElementById("dcCompareBtn").addEventListener("click", () => toggleCompare(s.name));
    document.getElementById("dcEstimateBtn").addEventListener("click", () => {
      if (calcSectorSelect) {
        calcSectorSelect.value = s.name;
        recomputeMortgage();
      }
      if (evalSectorSelect) {
        evalSectorSelect.value = s.name;
        recomputeListingEval();
      }
      switchTab("insights");
      switchMobileTab("insights");
    });
  }

  function renderList(filtered) {
    if (filtered.length === 0) {
      const tip = state.quickFilter === "fav"
        ? "暂无收藏板块，点击地图详情卡或榜单星标即可收藏关注。"
        : "没有匹配条件的板块，请清空搜索或调整筛选。";
      sectorListEl.innerHTML = `<div style="text-align:center;padding:42px 16px;color:#64748b;font-size:13px;">${tip}</div>`;
      return;
    }

    sectorListEl.innerHTML = filtered.map((s, idx) => {
      const volPct = Math.max(8, Math.round((s.volume / MAX_VOLUME) * 100));
      const chgCls = getChangeClass(s.change);
      const selectedCls = s.name === state.selectedName ? "is-selected" : "";
      const isFav = state.favorites.includes(s.name);
      return `
        <div class="sector-row ${selectedCls}" data-name="${s.name}">
          <span class="row-rank ${idx < 3 ? "top3" : ""}">${idx + 1}</span>
          <div class="row-name-col">
            <div class="row-name-wrap">
              <div class="row-name">${s.name}</div>
              <button class="row-fav-btn ${isFav ? "is-fav" : ""}" data-fav-toggle="${s.name}" title="收藏/取消收藏">${isFav ? "★" : "☆"}</button>
            </div>
            <div class="row-dist">${s.district}</div>
          </div>
          <div class="row-vol">
            <div>${s.volume.toLocaleString()}</div>
            <div class="vol-bar-track"><div class="vol-bar-fill" style="width:${volPct}%"></div></div>
          </div>
          <div class="row-price">${s.price.toFixed(2)}<small>万</small></div>
          <div class="row-change">
            <span class="change-tag ${chgCls}">${formatChange(s.change)}</span>
          </div>
        </div>
      `;
    }).join("");

    sectorListEl.querySelectorAll(".sector-row").forEach(row => {
      const name = row.dataset.name;
      row.addEventListener("click", e => {
        if (e.target.closest("[data-fav-toggle]")) return;
        switchMobileTab("map");
        selectSector(name, true);
      });
    });
  }

  function selectSector(name, flyToMarker) {
    state.selectedName = name;
    const s = SECTORS.find(x => x.name === name);
    if (!s) return;

    renderMapDetailCard();

    if (calcSectorSelect) {
      calcSectorSelect.value = s.name;
      recomputeMortgage();
    }
    if (evalSectorSelect) {
      evalSectorSelect.value = s.name;
      recomputeListingEval();
    }

    sectorListEl.querySelectorAll(".sector-row").forEach(r => {
      r.classList.toggle("is-selected", r.dataset.name === name);
    });

    markerMap.forEach((marker, mName) => {
      const el = marker.getElement();
      if (!el) return;
      const pin = el.querySelector(".sector-pin, .sector-dot");
      if (pin) pin.classList.toggle("is-selected", mName === name);
      marker.setZIndexOffset(mName === name ? 1300 : Math.round((SECTORS.find(x => x.name === mName)?.volume || 500) / 10));
    });

    const marker = markerMap.get(name);
    if (flyToMarker) {
      map.closePopup();
      setTimeout(() => {
        map.invalidateSize({ animate: false });
        map.flyTo([s.lat, s.lng], Math.max(map.getZoom(), 13), { duration: 0.65 });
        if (marker) setTimeout(() => marker.openPopup(), 320);
      }, 40);
    }
  }

  function renderDistrictChips() {
    const counts = {};
    SECTORS.forEach(s => { counts[s.district] = (counts[s.district] || 0) + 1; });
    const ordered = ["全部", ...Object.keys(counts).sort((a, b) => counts[b] - counts[a])];

    districtFiltersEl.innerHTML = ordered.map(d => {
      const active = state.district === d ? "active" : "";
      const label = d === "全部" ? "全武汉" : `${d}(${counts[d]})`;
      return `<button class="chip ${active}" data-district="${d}">${label}</button>`;
    }).join("");

    districtFiltersEl.querySelectorAll(".chip").forEach(btn => {
      btn.addEventListener("click", () => {
        state.district = btn.dataset.district;
        renderDistrictChips();
        refreshAll(true);
      });
    });
  }

  // ===== Feature 2: Budget Reverse Selection ("我能买哪儿？") =====
  function computeBudgetRecommendation(downWan, monthlyYuan, minArea, years, loanType) {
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
    const maxLoanWan = maxLoanYuan / 10000;
    const rawTotalWan = safeDown + maxLoanWan;
    const safeDownCapWan = safeDown / 0.15;
    const isDownLimited = safeDown > 0 && rawTotalWan > safeDownCapWan;
    const maxTotalWan = safeDown <= 0 ? 0 : Math.min(rawTotalWan, safeDownCapWan);
    const effectiveLoanWan = Math.max(0, maxTotalWan - safeDown);
    const maxPrice = safeArea > 0 ? maxTotalWan / safeArea : 0;

    const matched = SECTORS
      .filter(s => s.price <= maxPrice)
      .sort((a, b) => b.volume - a.volume)
      .map(s => ({
        name: s.name,
        district: s.district,
        price: s.price,
        change: s.change,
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
      maxLoanWan: effectiveLoanWan,
      rawLoanWan: maxLoanWan,
      maxTotalWan,
      maxPrice,
      isDownLimited,
      matched
    };
  }

  function initBudgetTool() {
    ["budgetDown", "budgetMonthly", "budgetArea", "budgetYears", "budgetLoanType"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", recomputeBudget);
      if (el.tagName === "SELECT") el.addEventListener("change", recomputeBudget);
    });
    document.getElementById("btnBudgetMap").addEventListener("click", () => {
      const res = state.lastBudgetResult;
      if (!res || res.matched.length === 0) {
        showToast("当前预算暂无匹配板块，可适当调高预算或缩小面积");
        return;
      }
      state.budgetFilterNames = res.matched.map(x => x.name);
      state.district = "全部";
      state.quickFilter = "all";
      document.querySelectorAll("[data-quick]").forEach(b => b.classList.toggle("active", b.dataset.quick === "all"));
      renderDistrictChips();
      updateBudgetBanner();
      switchMobileTab("map");
      refreshAll(true);
      showToast(`已高亮 ${state.budgetFilterNames.length} 个可买板块`);
    });
    document.getElementById("btnBudgetCopy").addEventListener("click", () => {
      const res = state.lastBudgetResult;
      if (!res) return;
      const top5 = res.matched.slice(0, 5)
        .map(x => `- ${x.name}（${x.district}）：均价${x.price.toFixed(2)}万/㎡，预算内约可买${x.buyableArea}㎡`)
        .join("\n");
      const text = [
        `【027查房价】武汉预算反推选房方案`,
        `首付预算：${res.downWan.toFixed(1)}万 | 月供上限：${Math.round(res.monthlyYuan).toLocaleString()}元/月`,
        `期望面积：≥${res.minArea}㎡ | ${res.loanType === "fund" ? "公积金" : "商贷"}${res.annualRatePct}% × ${res.years}年`,
        `测算上限：可贷约${res.maxLoanWan.toFixed(1)}万 · 总价≤${res.maxTotalWan.toFixed(1)}万 · 单价≤${res.maxPrice.toFixed(2)}万/㎡`,
        `匹配板块：共 ${res.matched.length} 个`,
        top5 || "暂无匹配板块，建议适当调整预算或面积",
        `（数学模型估算，仅供参考）`
      ].join("\n");
      copyText(text, "已复制选房方案");
    });
    document.getElementById("btnClearBudgetFilter").addEventListener("click", () => {
      state.budgetFilterNames = [];
      updateBudgetBanner();
      refreshAll(false);
      map.flyTo(CAMERA_VIEWS.all.center, CAMERA_VIEWS.all.zoom, { duration: 0.6 });
    });
    recomputeBudget();
  }

  function recomputeBudget() {
    const down = parseFloat(document.getElementById("budgetDown").value) || 0;
    const monthly = parseFloat(document.getElementById("budgetMonthly").value) || 0;
    const area = parseFloat(document.getElementById("budgetArea").value) || 90;
    const years = parseInt(document.getElementById("budgetYears").value, 10) || 30;
    const loanType = document.getElementById("budgetLoanType").value || "commercial";

    const res = computeBudgetRecommendation(down, monthly, area, years, loanType);
    state.lastBudgetResult = res;

    document.getElementById("bResLoan").innerHTML = `${res.maxLoanWan.toFixed(1)}<small>万</small>`;
    document.getElementById("bResTotal").innerHTML = `${res.maxTotalWan.toFixed(1)}<small>万</small>`;
    document.getElementById("bResPrice").innerHTML = `${res.maxPrice.toFixed(2)}<small>万/㎡</small>`;
    document.getElementById("bResCount").innerHTML = `${res.matched.length}<small>个</small>`;

    const tipEl = document.getElementById("budgetTip");
    if (res.downWan <= 0) {
      tipEl.textContent = "请输入手头首付预算，系统按首付不低于 15% 红线测算总价上限。";
    } else if (res.isDownLimited) {
      tipEl.textContent = `⚠️ 当前受首付 15% 政策约束（月供本可支撑约 ${res.rawLoanWan.toFixed(1)} 万贷款），实际安全总价上限约 ${res.maxTotalWan.toFixed(1)} 万。`;
    } else {
      tipEl.textContent = `✅ 当前受月供承受能力约束，最高可贷约 ${res.maxLoanWan.toFixed(1)} 万，覆盖武汉 ${res.matched.length} 个热门板块（点击下方标签飞跃地图）。`;
    }

    const wrap = document.getElementById("budgetMatches");
    if (res.matched.length === 0) {
      wrap.innerHTML = `<div class="compare-empty" style="grid-column:1/-1;padding:10px;">当前预算暂无达标板块，可提高首付/月供或调小期望面积。</div>`;
    } else {
      wrap.innerHTML = res.matched.slice(0, 8).map(x => `
        <button class="b-match-chip" data-budget-jump="${x.name}">
          <div class="b-match-top">
            <span class="b-match-name">${x.name}</span>
            <span class="b-match-price">${x.price.toFixed(2)}万</span>
          </div>
          <div class="b-match-sub">${x.district} · 约可买 ${x.buyableArea}㎡</div>
        </button>
      `).join("");
      wrap.querySelectorAll("[data-budget-jump]").forEach(btn => {
        btn.addEventListener("click", () => {
          switchMobileTab("map");
          selectSector(btn.dataset.budgetJump, true);
        });
      });
    }
  }

  // ===== Feature 3: All-in-one Mortgage & Wuhan Tax Closing Cost Calculator =====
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

  function initMortgageCalculator() {
    const opts = SECTORS.map(s => `<option value="${s.name}">${s.name} (${s.price.toFixed(2)}万/㎡)</option>`).join("");
    calcSectorSelect.innerHTML = opts;
    calcSectorSelect.value = state.selectedName;

    document.querySelectorAll("[data-loan-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.loanMode = btn.dataset.loanMode;
        document.querySelectorAll("[data-loan-mode]").forEach(b => b.classList.toggle("active", b === btn));
        syncLoanModeVisibility();
        recomputeMortgage();
      });
    });

    ["calcSectorSelect", "calcArea", "calcDownPct", "calcYears", "calcRate", "calcFundRate", "calcFundAmount", "calcHomeIndex", "calcHoldStatus", "calcAgentPct"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", recomputeMortgage);
      if (el.tagName === "SELECT") el.addEventListener("change", recomputeMortgage);
    });

    document.getElementById("btnCopyMortgage").addEventListener("click", () => {
      const r = state.lastMortgageResult;
      if (!r) return;
      const modeName = r.loanMode === "combo" ? "组合贷款" : r.loanMode === "fund" ? "公积金贷款" : "商业贷款";
      const holdName = r.holdStatus === "5y_only" ? "满五唯一" : r.holdStatus === "2y_not" ? "满二非唯一" : "不满二年";
      const text = [
        `【027查房价】房贷与武汉税费测算单`,
        `板块：${r.sectorName}（均价${r.unitPrice.toFixed(2)}万/㎡）| 面积：${r.area}㎡`,
        `参考总价：${r.totalWan.toFixed(1)}万 | 首付(${r.downPct}%)：${r.downWan.toFixed(1)}万 | 贷款：${r.loanWan.toFixed(1)}万（${modeName} ${r.years}年）`,
        `税费与中介（${r.homeIndex === "first" ? "首套" : "二套"}/${holdName}）：契税${r.deedWan.toFixed(2)}万 + 增值税${r.vatWan.toFixed(2)}万 + 个税${r.pitWan.toFixed(2)}万 + 中介费${r.agentWan.toFixed(2)}万 = ${r.closingWan.toFixed(2)}万`,
        `落地共需现金：${r.cashNeededWan.toFixed(2)}万`,
        `等额本息：月供 ${Math.round(r.eqInstallMonth).toLocaleString()}元（总息 ${(r.eqInstallInt / 10000).toFixed(1)}万）`,
        `等额本金：首月 ${Math.round(r.eqPrinFirst).toLocaleString()}元，月减 ${r.eqPrinDrop.toFixed(1)}元（总息 ${(r.eqPrinInt / 10000).toFixed(1)}万，省息 ${r.saveIntWan.toFixed(1)}万）`,
        `（测算仅供参考，请以银行及武汉主管部门最新政策为准）`
      ].join("\n");
      copyText(text, "已复制完整测算单");
    });

    syncLoanModeVisibility();
    recomputeMortgage();
  }

  function syncLoanModeVisibility() {
    const commWrap = document.getElementById("calcCommRateWrap");
    const fundRateWrap = document.getElementById("calcFundRateWrap");
    const fundAmtWrap = document.getElementById("calcFundAmtWrap");
    if (state.loanMode === "commercial") {
      commWrap.style.display = "block";
      fundRateWrap.style.display = "none";
      fundAmtWrap.style.display = "none";
    } else if (state.loanMode === "fund") {
      commWrap.style.display = "none";
      fundRateWrap.style.display = "block";
      fundAmtWrap.style.display = "none";
    } else {
      commWrap.style.display = "block";
      fundRateWrap.style.display = "block";
      fundAmtWrap.style.display = "block";
    }
  }

  function recomputeMortgage() {
    const s = SECTORS.find(x => x.name === calcSectorSelect.value) || SECTORS[0];
    const area = Math.max(0, parseFloat(document.getElementById("calcArea").value) || 0);
    const downPct = Math.max(0, Math.min(100, parseFloat(document.getElementById("calcDownPct").value) || 0));
    const years = Math.max(1, Math.min(40, parseInt(document.getElementById("calcYears").value, 10) || 30));
    const commRate = Math.max(0, parseFloat(document.getElementById("calcRate").value) || 0);
    const fundRate = Math.max(0, parseFloat(document.getElementById("calcFundRate").value) || 0);
    const fundInputWan = Math.max(0, parseFloat(document.getElementById("calcFundAmount").value) || 0);
    const homeIndex = document.getElementById("calcHomeIndex").value || "first";
    const holdStatus = document.getElementById("calcHoldStatus").value || "5y_only";
    const agentPct = Math.max(0, Math.min(3, parseFloat(document.getElementById("calcAgentPct").value) || 0));

    const totalWan = s.price * area;
    const downWan = totalWan * (downPct / 100);
    const loanWan = Math.max(0, totalWan - downWan);
    const loanYuan = loanWan * 10000;
    const months = years * 12;

    let b = { eqInstallMonth: 0, eqInstallInt: 0, eqPrinFirst: 0, eqPrinDrop: 0, eqPrinInt: 0 };
    if (state.loanMode === "commercial") {
      b = calcLoanBreakdown(loanYuan, months, commRate);
    } else if (state.loanMode === "fund") {
      b = calcLoanBreakdown(loanYuan, months, fundRate);
    } else {
      const actualFundYuan = Math.min(loanYuan, fundInputWan * 10000);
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

    // Wuhan secondhand deed tax / VAT / PIT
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

    state.lastMortgageResult = {
      sectorName: s.name,
      unitPrice: s.price,
      area,
      downPct,
      years,
      loanMode: state.loanMode,
      homeIndex,
      holdStatus,
      totalWan,
      downWan,
      loanWan,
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
      saveIntWan
    };

    document.getElementById("resTotalPrice").innerHTML = `${totalWan.toFixed(1)}<small>万</small>`;
    document.getElementById("resDownPay").innerHTML = `${downWan.toFixed(1)}<small>万</small>`;
    document.getElementById("resTaxAgent").innerHTML = `${closingWan.toFixed(2)}<small>万</small>`;
    document.getElementById("resCashNeeded").innerHTML = `${cashNeededWan.toFixed(1)}<small>万</small>`;
    document.getElementById("resTaxBreak").textContent =
      `契税 ${(deedRate * 100).toFixed(1)}% (${deedWan.toFixed(2)}万) · 增值税 ${(vatRate * 100).toFixed(1)}% (${vatWan.toFixed(2)}万) · 个税 ${(pitRate * 100).toFixed(0)}% (${pitWan.toFixed(2)}万) · 中介费 ${agentWan.toFixed(2)}万`;

    document.getElementById("resEqInstallMonth").innerHTML = `${Math.round(b.eqInstallMonth).toLocaleString()}<small>元/月</small>`;
    document.getElementById("resEqInstallInt").textContent = `${(b.eqInstallInt / 10000).toFixed(1)}万`;
    document.getElementById("resEqPrinFirst").innerHTML = `${Math.round(b.eqPrinFirst).toLocaleString()}<small>首月/元</small>`;
    document.getElementById("resEqPrinDrop").textContent = `${b.eqPrinDrop.toFixed(1)}元`;
    document.getElementById("resEqPrinInt").textContent = `${(b.eqPrinInt / 10000).toFixed(1)}万`;
    document.getElementById("resSaveInt").textContent = `${saveIntWan.toFixed(1)}万`;
  }

  // ===== Feature 4: Single Listing Evaluator & Watch Notes =====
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
      : `参考还价区间：${targetLow.toFixed(1)}–${targetHigh.toFixed(1)}万（按板块均价及近1年走势模型估算）`;

    return { unitPrice, diffPct, tier, tierClass, targetLow, targetHigh, baseTotal, advice };
  }

  function initListingEvaluator() {
    evalSectorSelect.innerHTML = SECTORS.map(s => `<option value="${s.name}">${s.name} (${s.price.toFixed(2)}万/㎡)</option>`).join("");
    evalSectorSelect.value = state.selectedName;

    ["evalSectorSelect", "evalArea", "evalTotalPrice"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", recomputeListingEval);
      if (el.tagName === "SELECT") el.addEventListener("change", recomputeListingEval);
    });

    document.getElementById("btnAddWatchNote").addEventListener("click", () => {
      const s = SECTORS.find(x => x.name === evalSectorSelect.value) || SECTORS[0];
      const note = (document.getElementById("evalNote").value || "").trim() || `${s.name}看房记录`;
      const area = Math.max(1, parseFloat(document.getElementById("evalArea").value) || 100);
      const totalPrice = Math.max(0, parseFloat(document.getElementById("evalTotalPrice").value) || 0);
      if (totalPrice <= 0) {
        showToast("请输入有效的房东报价");
        return;
      }
      const ev = evaluateListing(s, area, totalPrice);
      const item = {
        id: Date.now(),
        sector: s.name,
        district: s.district,
        note,
        area,
        totalPrice,
        unitPrice: Number(ev.unitPrice.toFixed(2)),
        diffPct: Number(ev.diffPct.toFixed(1)),
        tier: ev.tier,
        tierClass: ev.tierClass,
        time: new Date().toLocaleDateString("zh-CN")
      };
      state.watchNotes.unshift(item);
      if (state.watchNotes.length > 30) state.watchNotes.length = 30;
      saveStorage("wh027_watchnotes", state.watchNotes);
      document.getElementById("evalNote").value = "";
      renderWatchNotes();
      showToast("📌 已记入看房本");
    });

    document.getElementById("btnCopyWatchNotes").addEventListener("click", () => {
      if (state.watchNotes.length === 0) {
        showToast("看房本还是空的，先记一套房源吧");
        return;
      }
      const lines = state.watchNotes.map((n, i) => {
        const diffStr = n.diffPct > 0 ? `+${n.diffPct}%` : `${n.diffPct}%`;
        return `${i + 1}. [${n.sector}] ${n.note} | ${n.area}㎡ | 报价${n.totalPrice}万 (${n.unitPrice.toFixed(2)}万/㎡, 偏离均价${diffStr}) ${n.tier}`;
      });
      copyText([`【027查房价】我的看房记录本（共${state.watchNotes.length}套）`, ...lines].join("\n"), "已复制全部看房记录");
    });

    recomputeListingEval();
    renderWatchNotes();
  }

  function recomputeListingEval() {
    const s = SECTORS.find(x => x.name === evalSectorSelect.value) || SECTORS[0];
    const area = Math.max(1, parseFloat(document.getElementById("evalArea").value) || 100);
    const totalPrice = Math.max(0, parseFloat(document.getElementById("evalTotalPrice").value) || 0);
    const ev = evaluateListing(s, area, totalPrice);
    const diffStr = ev.diffPct > 0 ? `高出 +${ev.diffPct.toFixed(1)}%` : ev.diffPct < 0 ? `低于 ${ev.diffPct.toFixed(1)}%` : "与均价持平";
    const diffCls = ev.diffPct > 2 ? "up" : ev.diffPct < -2 ? "down" : "flat";

    document.getElementById("evalResultBox").innerHTML = `
      <div class="eval-head">
        <span class="eval-tier ${ev.tierClass}">${ev.tier}</span>
        <span class="eval-unit">折合 ${ev.unitPrice.toFixed(2)} 万/㎡</span>
      </div>
      <div class="eval-line">对比 <strong>${s.name}</strong> 均价（${s.price.toFixed(2)}万/㎡）：<strong class="${diffCls}">${diffStr}</strong></div>
      <div class="eval-line">${ev.advice}</div>
    `;
  }

  function renderWatchNotes() {
    const countEl = document.getElementById("watchNoteCount");
    if (countEl) countEl.textContent = String(state.watchNotes.length);
    const listEl = document.getElementById("watchNotesList");
    if (!listEl) return;
    if (state.watchNotes.length === 0) {
      listEl.innerHTML = `<div class="watch-empty">暂无看房记录。看完房输入面积和报价，点击「记入看房本」即可横向留存对比（纯本地保存）。</div>`;
      return;
    }
    listEl.innerHTML = state.watchNotes.map(n => {
      const diffStr = n.diffPct > 0 ? `+${n.diffPct}%` : `${n.diffPct}%`;
      const diffCls = n.diffPct > 2 ? "up" : n.diffPct < -2 ? "down" : "flat";
      return `
        <div class="watch-item">
          <div class="wi-top">
            <span class="wi-title">[${escapeHtml(n.sector)}] ${escapeHtml(n.note)}</span>
            <button class="wi-del" data-del-note="${n.id}">删除 ✕</button>
          </div>
          <div class="wi-mid">
            <span>${n.area}㎡ · <strong>${n.totalPrice}万</strong> (${Number(n.unitPrice).toFixed(2)}万/㎡)</span>
            <span class="${diffCls}" style="font-weight:700;">${diffStr} · ${escapeHtml(n.tier)}</span>
          </div>
        </div>
      `;
    }).join("");
    listEl.querySelectorAll("[data-del-note]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.delNote);
        state.watchNotes = state.watchNotes.filter(x => x.id !== id);
        saveStorage("wh027_watchnotes", state.watchNotes);
        renderWatchNotes();
      });
    });
  }

  // --- Compare ---
  function toggleCompare(name) {
    const idx = state.compareList.indexOf(name);
    if (idx >= 0) {
      state.compareList.splice(idx, 1);
      showToast(`已移除 ${name}`);
    } else {
      if (state.compareList.length >= 4) state.compareList.shift();
      state.compareList.push(name);
      showToast(`已加入对比 (${state.compareList.length}/4)`);
    }
    saveStorage("wh027_compare", state.compareList);
    renderCompareSection();
    renderMapDetailCard();
    const m = markerMap.get(name);
    if (m && m.isPopupOpen()) {
      const s = SECTORS.find(x => x.name === name);
      if (s) m.setPopupContent(buildPopupHtml(s));
    }
  }

  function renderCompareSection() {
    compareCountEl.textContent = state.compareList.length;
    if (state.compareList.length === 0) {
      compareBodyEl.innerHTML = `<div class="compare-empty">可在「房价地图」点击任意板块后点「+ 对比」，最多支持 4 个板块横向对比。</div>`;
      return;
    }

    const items = state.compareList.map(n => SECTORS.find(s => s.name === n)).filter(Boolean);
    compareBodyEl.innerHTML = `
      <div class="compare-cards">
        ${items.map(s => {
          const volPct = Math.round((s.volume / MAX_VOLUME) * 100);
          const pricePct = Math.round((s.price / MAX_PRICE) * 100);
          const chgNorm = Math.min(100, Math.round((Math.abs(s.change) / 27) * 100));
          const chgCls = getChangeClass(s.change);
          return `
            <div class="compare-item">
              <div class="compare-item-head">
                <div style="cursor:pointer;" data-jump-c="${s.name}">
                  <strong style="font-size:13.5px;">📍 ${s.name}</strong>
                  <span style="font-size:11px;color:#64748b;margin-left:5px;">${s.district}</span>
                </div>
                <button class="compare-remove" data-remove-c="${s.name}">移除 ✕</button>
              </div>
              <div class="c-bar-row">
                <span style="color:#64748b;">成交量</span>
                <div class="c-track"><div class="c-fill" style="width:${volPct}%;background:#2563eb;"></div></div>
                <strong style="text-align:right;">${s.volume}套</strong>
              </div>
              <div class="c-bar-row">
                <span style="color:#64748b;">均价</span>
                <div class="c-track"><div class="c-fill" style="width:${pricePct}%;background:#ea580c;"></div></div>
                <strong style="text-align:right;">${s.price.toFixed(2)}万</strong>
              </div>
              <div class="c-bar-row">
                <span style="color:#64748b;">涨跌幅</span>
                <div class="c-track"><div class="c-fill" style="width:${Math.max(5, chgNorm)}%;background:var(--${chgCls});"></div></div>
                <strong style="text-align:right;" class="${chgCls}">${formatChange(s.change)}</strong>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    compareBodyEl.querySelectorAll("[data-remove-c]").forEach(btn => {
      btn.addEventListener("click", () => toggleCompare(btn.dataset.removeC));
    });
    compareBodyEl.querySelectorAll("[data-jump-c]").forEach(el => {
      el.addEventListener("click", () => {
        switchMobileTab("map");
        selectSector(el.dataset.jumpC, true);
      });
    });
  }

  document.getElementById("btnClearCompare").addEventListener("click", () => {
    state.compareList = [];
    saveStorage("wh027_compare", state.compareList);
    renderCompareSection();
    renderMapDetailCard();
  });

  document.getElementById("btnFitCompare").addEventListener("click", () => {
    const items = state.compareList.map(n => SECTORS.find(s => s.name === n)).filter(Boolean);
    if (items.length === 0) return;
    switchMobileTab("map");
    setTimeout(() => {
      map.invalidateSize({ animate: false });
      const bounds = L.latLngBounds(items.map(s => [s.lat, s.lng]));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 13 });
    }, 60);
  });

  // --- SVG Scatter Chart ---
  function renderScatterChart() {
    const svg = document.getElementById("scatterSvg");
    const tooltip = document.getElementById("scatterTooltip");
    const W = 380, H = 220;
    const pad = { top: 16, right: 16, bottom: 26, left: 36 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const minP = 0.2, maxP = 2.35;
    const minC = -30, maxC = 20;
    const xScale = p => pad.left + ((p - minP) / (maxP - minP)) * plotW;
    const yScale = c => pad.top + ((maxC - c) / (maxC - minC)) * plotH;

    let parts = [];
    [0.5, 1.0, 1.5, 2.0].forEach(p => {
      const x = xScale(p);
      parts.push(`<line x1="${x}" y1="${pad.top}" x2="${x}" y2="${H - pad.bottom}" stroke="#e2e8f0" stroke-dasharray="3,3" />`);
      parts.push(`<text x="${x}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="#64748b">${p.toFixed(1)}万</text>`);
    });
    [-20, -10, 0, 10].forEach(c => {
      const y = yScale(c);
      const isZero = c === 0;
      parts.push(`<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="${isZero ? "#94a3b8" : "#e2e8f0"}" stroke-width="${isZero ? 1.4 : 1}" stroke-dasharray="${isZero ? "" : "3,3"}" />`);
      parts.push(`<text x="${pad.left - 5}" y="${y + 3}" text-anchor="end" font-size="9.5" fill="#64748b">${c > 0 ? "+" + c : c}%</text>`);
    });

    const avgX = xScale(CITY_WEIGHTED_PRICE);
    parts.push(`<line x1="${avgX}" y1="${pad.top}" x2="${avgX}" y2="${H - pad.bottom}" stroke="#2563eb" stroke-opacity="0.45" stroke-dasharray="4,2" />`);
    parts.push(`<text x="${avgX + 4}" y="${H - pad.bottom - 5}" font-size="9" font-weight="600" fill="#2563eb">全城均价 ${CITY_WEIGHTED_PRICE.toFixed(2)}万</text>`);

    [...SECTORS].sort((a, b) => b.volume - a.volume).forEach(s => {
      const cx = xScale(s.price);
      const cy = yScale(s.change);
      const r = 4 + Math.sqrt(s.volume / MAX_VOLUME) * 9;
      const fill = s.change > 0 ? "#ef4444" : s.change < 0 ? "#10b981" : "#64748b";
      parts.push(`<circle class="scatter-dot" data-name="${s.name}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" fill-opacity="0.74" stroke="#ffffff" stroke-width="1.2" style="cursor:pointer;" />`);
    });

    ["白沙洲", "光谷东", "徐东", "老南湖", "黄埔永清", "汉南其它"].forEach(name => {
      const s = SECTORS.find(x => x.name === name);
      if (!s) return;
      const cx = xScale(s.price);
      const cy = yScale(s.change);
      const dx = name === "黄埔永清" ? -6 : 6;
      const anchor = name === "黄埔永清" ? "end" : "start";
      parts.push(`<text x="${(cx + dx).toFixed(1)}" y="${(cy + 3).toFixed(1)}" text-anchor="${anchor}" font-size="9" font-weight="700" fill="#1e293b" style="pointer-events:none;">${s.name}</text>`);
    });

    svg.innerHTML = parts.join("");

    svg.querySelectorAll(".scatter-dot").forEach(dot => {
      const name = dot.dataset.name;
      const s = SECTORS.find(x => x.name === name);
      dot.addEventListener("mouseenter", () => {
        tooltip.style.display = "block";
        tooltip.innerHTML = `<strong>${s.name}</strong> (${s.district})<br/>均价 ${s.price.toFixed(2)}万 · 涨跌 ${formatChange(s.change)} · ${s.volume}套`;
      });
      dot.addEventListener("mousemove", e => {
        const rect = document.getElementById("scatterWrap").getBoundingClientRect();
        tooltip.style.left = `${Math.min(rect.width - 170, Math.max(6, e.clientX - rect.left + 8))}px`;
        tooltip.style.top = `${Math.max(6, e.clientY - rect.top - 40)}px`;
      });
      dot.addEventListener("mouseleave", () => { tooltip.style.display = "none"; });
      dot.addEventListener("click", () => {
        switchMobileTab("map");
        selectSector(name, true);
      });
    });
  }

  function renderInsightsLists() {
    const topUp = [...SECTORS].sort((a, b) => b.change - a.change).slice(0, 5);
    const topDown = [...SECTORS].sort((a, b) => a.change - b.change).slice(0, 5);
    const topPrice = [...SECTORS].sort((a, b) => b.price - a.price).slice(0, 5);
    const topVol = [...SECTORS].sort((a, b) => b.volume - a.volume).slice(0, 5);

    const makeBox = (title, items, fmt, cls) => `
      <div class="mini-rank-box">
        <h4>${title}</h4>
        ${items.map(s => `
          <div class="mini-rank-item" data-jump="${s.name}">
            <span style="font-weight:600;color:#1e293b;">${s.name}</span>
            <span class="${cls}" style="font-weight:800;font-variant-numeric:tabular-nums;">${fmt(s)}</span>
          </div>
        `).join("")}
      </div>
    `;

    const container = document.getElementById("topRankings");
    container.innerHTML =
      makeBox("📈 涨幅 Top 5", topUp, s => formatChange(s.change), "up") +
      makeBox("📉 跌幅 Top 5", topDown, s => formatChange(s.change), "down") +
      makeBox("💎 均价 Top 5", topPrice, s => `${s.price.toFixed(2)}万`, "high") +
      makeBox("🔥 成交 Top 5", topVol, s => `${s.volume}套`, "brand");

    container.querySelectorAll("[data-jump]").forEach(el => {
      el.addEventListener("click", () => {
        switchMobileTab("map");
        selectSector(el.dataset.jump, true);
      });
    });

    const distMap = {};
    SECTORS.forEach(s => {
      if (!distMap[s.district]) distMap[s.district] = { district: s.district, count: 0, volume: 0, priceSum: 0, changeSum: 0 };
      const d = distMap[s.district];
      d.count += 1;
      d.volume += s.volume;
      d.priceSum += s.price * s.volume;
      d.changeSum += s.change;
    });

    const distRows = Object.values(distMap).sort((a, b) => b.volume - a.volume);
    const tbody = document.querySelector("#districtTable tbody");
    tbody.innerHTML = distRows.map(d => {
      const wPrice = d.priceSum / d.volume;
      const avgChg = d.changeSum / d.count;
      const chgCls = getChangeClass(avgChg);
      return `
        <tr data-filter-dist="${d.district}">
          <td style="font-weight:700;">${d.district}</td>
          <td>${d.count}</td>
          <td>${d.volume.toLocaleString()}</td>
          <td style="font-weight:700;">${wPrice.toFixed(2)}万</td>
          <td><span class="change-tag ${chgCls}">${formatChange(avgChg)}</span></td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll("tr").forEach(tr => {
      tr.addEventListener("click", () => {
        state.district = tr.dataset.filterDist;
        renderDistrictChips();
        refreshAll(true);
        switchTab("list");
        switchMobileTab("list");
      });
    });
  }

  function refreshAll(fitFilteredBounds = false) {
    updateFavCount();
    updateBudgetBanner();
    const filtered = getFilteredSectors();
    updateKPIs(filtered);
    updateLegend();
    renderList(filtered);
    renderMapLayers(filtered);
    renderMapDetailCard();
    if (fitFilteredBounds && filtered.length > 0) {
      const bounds = L.latLngBounds(filtered.map(s => [s.lat, s.lng]));
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 13 });
    }
  }

  // --- Tabs (Desktop Sidebar Tabs + Mobile 3-Tab Bottom Bar) ---
  function switchTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `tab-${tabId}`));
  }

  function switchMobileTab(tabId) {
    document.body.classList.remove("mobile-tab-map", "mobile-tab-list", "mobile-tab-insights");
    document.body.classList.add(`mobile-tab-${tabId}`);
    document.querySelectorAll(".m-tab").forEach(b => b.classList.toggle("active", b.dataset.mobileTab === tabId));
    if (tabId === "map") {
      setTimeout(() => map.invalidateSize({ animate: false }), 60);
    }
  }

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll(".m-tab").forEach(btn => {
    btn.addEventListener("click", () => switchMobileTab(btn.dataset.mobileTab));
  });

  document.addEventListener("click", e => {
    const favBtn = e.target.closest("[data-fav-toggle]");
    if (favBtn) {
      e.stopPropagation();
      toggleFavorite(favBtn.dataset.favToggle);
      return;
    }
    const btn = e.target.closest("[data-compare-toggle]");
    if (btn) toggleCompare(btn.dataset.compareToggle);
  });

  // --- Map Toolbars ---
  document.querySelectorAll("[data-mode]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode;
      document.querySelectorAll("[data-mode]").forEach(b => b.classList.toggle("active", b === btn));
      refreshAll(false);
    });
  });

  document.querySelectorAll("[data-basemap]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-basemap]").forEach(b => b.classList.toggle("active", b === btn));
      setBasemap(btn.dataset.basemap);
    });
  });

  const btnToggleLabels = document.getElementById("btnToggleLabels");
  btnToggleLabels.addEventListener("click", () => {
    state.showLabels = !state.showLabels;
    btnToggleLabels.classList.toggle("active", state.showLabels);
    btnToggleLabels.textContent = state.showLabels ? "标签开" : "标签关";
    refreshAll(false);
  });

  const btnToggleDistricts = document.getElementById("btnToggleDistricts");
  btnToggleDistricts.addEventListener("click", () => {
    state.showDistricts = !state.showDistricts;
    btnToggleDistricts.classList.toggle("active", state.showDistricts);
    btnToggleDistricts.textContent = state.showDistricts ? "区界开" : "区界关";
    if (state.showDistricts) {
      if (cachedWuhanGeoJSON) renderDistrictGeoJSON(cachedWuhanGeoJSON);
      districtLayerGroup.addTo(map);
    } else {
      districtLayerGroup.clearLayers();
    }
  });

  // --- Fullscreen & Right-Side Zoom / Reset Controls ---
  const btnMapFullscreen = document.getElementById("btnMapFullscreen");
  const btnHeaderFullscreen = document.getElementById("btnHeaderFullscreen");

  function setMapFullscreen(enable) {
    document.body.classList.toggle("map-fullscreen", enable);
    if (btnMapFullscreen) {
      btnMapFullscreen.classList.toggle("is-active", enable);
      btnMapFullscreen.textContent = enable ? "退出" : "全屏";
    }
    if (btnHeaderFullscreen) {
      btnHeaderFullscreen.textContent = enable ? "退出全屏" : "全屏";
    }
    map.invalidateSize({ animate: false });
    setTimeout(() => map.invalidateSize({ animate: false }), 160);
  }

  window.__handleBackPress = function () {
    if (document.body.classList.contains("map-fullscreen")) {
      setMapFullscreen(false);
      return true;
    }
    if (!document.body.classList.contains("mobile-tab-map")) {
      switchMobileTab("map");
      return true;
    }
    return false;
  };

  btnMapFullscreen.addEventListener("click", () => setMapFullscreen(!document.body.classList.contains("map-fullscreen")));
  btnHeaderFullscreen.addEventListener("click", () => setMapFullscreen(!document.body.classList.contains("map-fullscreen")));

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.body.classList.contains("map-fullscreen")) setMapFullscreen(false);
  });

  document.getElementById("btnZoomIn").addEventListener("click", () => map.zoomIn());
  document.getElementById("btnZoomOut").addEventListener("click", () => map.zoomOut());

  const CAMERA_VIEWS = {
    all: { center: [30.548, 114.310], zoom: 11 },
    wuchang: { center: [30.530, 114.335], zoom: 12.6 },
    hankou: { center: [30.625, 114.270], zoom: 12.6 },
    guanggu: { center: [30.488, 114.438], zoom: 12.2 },
    hanyang: { center: [30.532, 114.215], zoom: 12.2 }
  };

  function resetAllView() {
    state.search = "";
    searchInput.value = "";
    clearSearchBtn.style.display = "none";
    state.quickFilter = "all";
    state.district = "全部";
    state.activePreset = "all";
    state.budgetFilterNames = [];
    document.querySelectorAll("[data-quick]").forEach(b => b.classList.toggle("active", b.dataset.quick === "all"));
    document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === "all"));
    renderDistrictChips();
    refreshAll(false);
    map.flyTo(CAMERA_VIEWS.all.center, CAMERA_VIEWS.all.zoom, { duration: 0.65 });
  }

  document.getElementById("btnMapReset").addEventListener("click", resetAllView);
  const btnResetView = document.getElementById("btnResetView");
  if (btnResetView) btnResetView.addEventListener("click", resetAllView);

  document.querySelectorAll("[data-view]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.view;
      state.activePreset = key;
      document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b === btn));
      const v = CAMERA_VIEWS[key];
      if (v) map.flyTo(v.center, v.zoom, { duration: 0.65 });
    });
  });

  // Search / Sort / Quick Filter
  searchInput.addEventListener("input", e => {
    state.search = e.target.value;
    clearSearchBtn.style.display = state.search ? "block" : "none";
    refreshAll(false);
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    state.search = "";
    clearSearchBtn.style.display = "none";
    refreshAll(false);
  });

  sortSelect.addEventListener("change", e => {
    state.sort = e.target.value;
    refreshAll(false);
  });

  document.querySelectorAll("[data-quick]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.quickFilter = btn.dataset.quick;
      document.querySelectorAll("[data-quick]").forEach(b => b.classList.toggle("active", b === btn));
      refreshAll(false);
    });
  });

  // Copy Phone
  document.getElementById("btnCopyPhone").addEventListener("click", () => {
    copyText("15672248854", "已复制联系方式 15672248854");
  });

  // Export CSV
  function exportCsv() {
    const header = ["成交排名", "板块", "行政区", "近1年成交量(套)", "近1年成交均价(万/㎡)", "近1年涨跌幅(%)", "纬度(GCJ-02)", "经度(GCJ-02)"];
    const rows = SECTORS.map(s => [s.rank, s.name, s.district, s.volume, s.price.toFixed(2), `${s.change}%`, s.lat, s.lng]);
    const csv = "\uFEFF" + [header, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "027查房价-武汉40板块房价数据.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("已开始下载 CSV");
  }

  const btnExportCsv = document.getElementById("btnExportCsv");
  const btnExportCsvMobile = document.getElementById("btnExportCsvMobile");
  if (btnExportCsv) btnExportCsv.addEventListener("click", exportCsv);
  if (btnExportCsvMobile) btnExportCsvMobile.addEventListener("click", exportCsv);

  // Initial Render
  renderDistrictChips();
  initBudgetTool();
  initMortgageCalculator();
  initListingEvaluator();
  renderScatterChart();
  renderInsightsLists();
  renderCompareSection();
  refreshAll(false);
})();
