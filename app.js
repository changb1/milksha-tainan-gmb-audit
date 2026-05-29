(function () {
  const stores = Array.isArray(window.MILKSHA_STORES) ? window.MILKSHA_STORES : [];
  const state = {
    search: "",
    district: "全部",
    takeout: "全部",
    delivery: "全部",
    supplier: "全部"
  };

  const els = {
    search: document.querySelector("#search"),
    district: document.querySelector("#district-filter"),
    takeout: document.querySelector("#takeout-filter"),
    delivery: document.querySelector("#delivery-filter"),
    supplier: document.querySelector("#supplier-filter"),
    reset: document.querySelector("#reset-filters"),
    rows: document.querySelector("#store-rows"),
    visibleCount: document.querySelector("#visible-count"),
    lastUpdated: document.querySelector("#last-updated"),
    total: document.querySelector("#metric-total"),
    pending: document.querySelector("#metric-pending"),
    platform: document.querySelector("#metric-platform"),
    address: document.querySelector("#metric-address")
  };

  function unique(values) {
    return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "zh-Hant"));
  }

  function optionList(select, values) {
    select.innerHTML = values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function statusClass(value) {
    if (value === "有") return "ok";
    if (value === "無") return "no";
    if (value === "未標示") return "neutral";
    return "pending";
  }

  function hasPlatformEvidence(store) {
    return Boolean(store.uberEatsUrl || store.foodpandaUrl || (store.suppliers || []).length);
  }

  function supplierMatches(store, supplier) {
    if (supplier === "全部") return true;
    return (store.suppliers || []).some((item) => item.includes(supplier));
  }

  function textMatches(store, keyword) {
    if (!keyword) return true;
    const haystack = [
      store.name,
      store.district,
      store.address,
      store.phone,
      store.dataStatus,
      store.notes,
      ...(store.suppliers || [])
    ].join(" ").toLowerCase();
    return haystack.includes(keyword.toLowerCase());
  }

  function filteredStores() {
    return stores.filter((store) => {
      return textMatches(store, state.search)
        && (state.district === "全部" || store.district === state.district)
        && (state.takeout === "全部" || store.gmbTakeout === state.takeout)
        && (state.delivery === "全部" || store.gmbDelivery === state.delivery)
        && supplierMatches(store, state.supplier);
    });
  }

  function renderSummary() {
    els.total.textContent = stores.length;
    els.pending.textContent = stores.filter((store) => store.gmbTakeout === "待確認" || store.gmbDelivery === "待確認").length;
    els.platform.textContent = stores.filter(hasPlatformEvidence).length;
    els.address.textContent = stores.filter((store) => store.address.includes("待")).length;
    els.lastUpdated.textContent = unique(stores.map((store) => store.lastChecked)).at(-1) || "-";
  }

  function renderRows() {
    const rows = filteredStores();
    els.visibleCount.textContent = rows.length;
    els.rows.innerHTML = rows.map((store) => {
      const suppliers = (store.suppliers || []).map((supplier) => `<span class="chip">${escapeHtml(supplier)}</span>`).join("");
      const gmb = `<span class="chip ${statusClass(store.gmbTakeout)}">外帶：${escapeHtml(store.gmbTakeout)}</span><span class="chip ${statusClass(store.gmbDelivery)}">外送：${escapeHtml(store.gmbDelivery)}</span>`;
      const links = [
        store.gmbUrl ? `<a class="link-button" href="${escapeHtml(store.gmbUrl)}" target="_blank" rel="noreferrer">GMB</a>` : "",
        store.uberEatsUrl ? `<a class="link-button" href="${escapeHtml(store.uberEatsUrl)}" target="_blank" rel="noreferrer">Uber Eats</a>` : "",
        store.foodpandaUrl ? `<a class="link-button" href="${escapeHtml(store.foodpandaUrl)}" target="_blank" rel="noreferrer">foodpanda</a>` : ""
      ].join("");

      return `
        <tr>
          <td>
            <span class="store-name">${escapeHtml(store.name)}</span>
            <span class="subtext">${escapeHtml(store.phone || "待確認")}</span>
          </td>
          <td>
            <strong>${escapeHtml(store.district)}</strong>
            <span class="subtext">${escapeHtml(store.address)}</span>
          </td>
          <td><div class="status-pair">${gmb}</div></td>
          <td><div class="chips">${suppliers || '<span class="chip neutral">無平台證據</span>'}</div></td>
          <td><div class="links">${links}</div></td>
          <td>
            <span class="chip ${store.dataStatus.includes("待") ? "pending" : "neutral"}">${escapeHtml(store.dataStatus)}</span>
            <span class="subtext">${escapeHtml(store.notes)}</span>
          </td>
        </tr>
      `;
    }).join("");
  }

  function render() {
    renderSummary();
    renderRows();
  }

  function bindFilters() {
    optionList(els.district, ["全部", ...unique(stores.map((store) => store.district))]);
    optionList(els.takeout, ["全部", "有", "無", "未標示", "待確認"]);
    optionList(els.delivery, ["全部", "有", "無", "未標示", "待確認"]);
    optionList(els.supplier, ["全部", ...unique(stores.flatMap((store) => (store.suppliers || []).map((item) => item.replace(" 待比對", "").replace(" 待拆分", ""))))]);

    els.search.addEventListener("input", (event) => {
      state.search = event.target.value.trim();
      renderRows();
    });

    [
      ["district", els.district],
      ["takeout", els.takeout],
      ["delivery", els.delivery],
      ["supplier", els.supplier]
    ].forEach(([key, element]) => {
      element.addEventListener("change", (event) => {
        state[key] = event.target.value;
        renderRows();
      });
    });

    els.reset.addEventListener("click", () => {
      state.search = "";
      state.district = "全部";
      state.takeout = "全部";
      state.delivery = "全部";
      state.supplier = "全部";
      els.search.value = "";
      els.district.value = "全部";
      els.takeout.value = "全部";
      els.delivery.value = "全部";
      els.supplier.value = "全部";
      renderRows();
    });
  }

  bindFilters();
  render();
})();
