/* ============================================================
   BayarKita — Application Logic (Vanilla JS)
   Semua transaksi adalah simulasi client-side, disimpan di
   localStorage. Tidak ada koneksi backend/API nyata.
   ============================================================ */

(function () {
  "use strict";

  /* ============ STORAGE HELPERS ============ */
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full/unavailable */ }
    }
  };

  /* ============ STATE ============ */
  let state = {
    balance: store.get("bk_balance", 750000),
    transactions: store.get("bk_transactions", []),
    paidBills: store.get("bk_paid_bills", []),           // ["pln:530012345678", ...]
    sppStatus: store.get("bk_spp_status", {}),            // { nim: { itemId: "paid" } }
    theme: store.get("bk_theme", "light"),
    currentCategory: "pln",
    selectedSppNim: null,
    selectedSppItems: new Set(),
    pulsaMode: "pulsa",
    selectedProvider: null,
    selectedNominal: null,
    selectedPaket: null,
    pendingPayment: null,      // payload waiting for method selection
    selectedMethod: null,
    selectedBank: null,
    qrTimerInterval: null
  };

  function persist() {
    store.set("bk_balance", state.balance);
    store.set("bk_transactions", state.transactions);
    store.set("bk_paid_bills", state.paidBills);
    store.set("bk_spp_status", state.sppStatus);
  }

  /* ============ UTILITIES ============ */
  function formatRupiah(n) {
    return "Rp" + Math.round(n).toLocaleString("id-ID");
  }
  function formatDate(d) {
    const date = d ? new Date(d) : new Date();
    return date.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
  }
  function formatDateTime(d) {
    const date = d ? new Date(d) : new Date();
    return date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) +
      ", " + date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }
  function randomDigits(n) {
    let s = "";
    for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10);
    return s;
  }
  function genTxId() {
    return "TX" + Date.now().toString().slice(-8) + randomDigits(3);
  }
  function genVA(bankCode) {
    return bankCode + randomDigits(13);
  }
  function categoryLabel(cat) {
    const map = { pln: "Listrik PLN", pdam: "PDAM", internet: "Internet", seminar: "Seminar", spp: "Biaya Kuliah", pulsa: "Pulsa/Paket Data" };
    return map[cat] || cat;
  }
  function categoryIcon(cat) {
    const map = { pln: "fa-bolt", pdam: "fa-droplet", internet: "fa-wifi", seminar: "fa-people-group", spp: "fa-graduation-cap", pulsa: "fa-mobile-screen" };
    return map[cat] || "fa-receipt";
  }

  /* ============ TOAST ============ */
  function showToast(type, title, msg) {
    const container = document.getElementById("toastContainer");
    const icons = { success: "fa-circle-check", error: "fa-circle-exclamation", info: "fa-circle-info" };
    const el = document.createElement("div");
    el.className = "toast " + type;
    el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><div><strong>${escapeHtml(title)}</strong>${msg ? `<div>${escapeHtml(msg)}</div>` : ""}</div>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.transition = "opacity .3s ease, transform .3s ease";
      el.style.opacity = "0";
      el.style.transform = "translateX(20px)";
      setTimeout(() => el.remove(), 300);
    }, 3800);
  }
  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = String(str == null ? "" : str);
    return d.innerHTML;
  }

  /* ============ MODAL HELPERS ============ */
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }
  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
    document.body.style.overflow = "";
    if (id === "paymentModal") { clearQrTimer(); }
  }
  document.querySelectorAll("[data-close-modal]").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
  });
  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(overlay.id); });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay:not(.hidden)").forEach(m => closeModal(m.id));
    }
  });

  /* ============ NAVIGATION ============ */
  const viewTitles = {
    dashboard: "Beranda", bayar: "Bayar Tagihan", spp: "Biaya Kuliah / SPP",
    pulsa: "Isi Pulsa & Paket Data", riwayat: "Riwayat Transaksi", profil: "Profil", faq: "Bantuan / FAQ"
  };

  function switchView(view, opts) {
    opts = opts || {};
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const target = document.getElementById("view-" + view);
    if (!target) return;
    target.classList.add("active");
    document.getElementById("viewTitle").textContent = viewTitles[view] || view;

    document.querySelectorAll(".nav-item[data-view]").forEach(n => {
      const active = n.getAttribute("data-view") === view;
      n.classList.toggle("active", active);
      n.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".bnav-item[data-view]").forEach(n => {
      n.classList.toggle("active", n.getAttribute("data-view") === view);
    });

    if (view === "bayar" && opts.cat) selectCategory(opts.cat);
    if (view === "riwayat") renderHistory();
    if (view === "dashboard") renderDashboard();
    if (view === "profil") renderProfile();

    document.getElementById("main-content").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
    closeDrawer();
  }

  document.querySelectorAll("[data-view]").forEach(el => {
    el.addEventListener("click", () => {
      switchView(el.getAttribute("data-view"), { cat: el.getAttribute("data-cat") });
    });
  });

  /* ============ MOBILE DRAWER ============ */
  const drawer = document.getElementById("mobileDrawer");
  const drawerOverlay = document.getElementById("mobileDrawerOverlay");
  function openDrawer() { drawer.classList.remove("hidden"); drawerOverlay.classList.remove("hidden"); }
  function closeDrawer() { drawer.classList.add("hidden"); drawerOverlay.classList.add("hidden"); }
  document.getElementById("mobileMenuBtn").addEventListener("click", openDrawer);
  document.getElementById("drawerCloseBtn").addEventListener("click", closeDrawer);
  drawerOverlay.addEventListener("click", closeDrawer);

  /* ============ THEME ============ */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const isDark = state.theme === "dark";
    document.querySelectorAll("#themeToggle, #themeToggleMobile").forEach(btn => {
      const icon = btn.querySelector("i");
      if (icon) icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    });
    const label = document.querySelector("#themeToggle span");
    if (label) label.textContent = isDark ? "Mode Terang" : "Mode Gelap";
    const sw = document.getElementById("darkModeSwitch");
    if (sw) sw.checked = isDark;
  }
  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    store.set("bk_theme", state.theme);
    applyTheme();
  }
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  document.getElementById("themeToggleMobile").addEventListener("click", toggleTheme);
  document.getElementById("darkModeSwitch").addEventListener("change", toggleTheme);
  applyTheme();

  /* ============ DASHBOARD ============ */
  function renderDashboard() {
    document.getElementById("balanceAmount").textContent = formatRupiah(state.balance);
    const list = document.getElementById("recentTxList");
    const recent = state.transactions.slice(0, 4);
    if (recent.length === 0) {
      list.innerHTML = `<div class="empty-state"><i class="fa-solid fa-inbox"></i><p>Belum ada transaksi.</p><span>Yuk mulai bayar tagihan pertamamu.</span></div>`;
      return;
    }
    list.innerHTML = recent.map(tx => `
      <div class="tx-row">
        <div class="tx-icon"><i class="fa-solid ${categoryIcon(tx.category)}"></i></div>
        <div class="tx-info">
          <strong>${escapeHtml(tx.desc)}</strong>
          <span>${formatDateTime(tx.date)} &middot; ${escapeHtml(tx.method)}</span>
        </div>
        <div class="tx-amount">${formatRupiah(tx.amount)}</div>
      </div>
    `).join("");
  }

  document.getElementById("topupBalanceBtn").addEventListener("click", () => openModal("topupModal"));
  document.getElementById("confirmTopupBtn").addEventListener("click", () => {
    const input = document.getElementById("topupInput");
    const val = parseInt(input.value, 10);
    if (!val || val < 10000) {
      showToast("error", "Nominal tidak valid", "Masukkan minimal Rp10.000.");
      return;
    }
    state.balance += val;
    persist();
    renderDashboard();
    closeModal("topupModal");
    input.value = "";
    showToast("success", "Top Up Berhasil", `Saldo bertambah ${formatRupiah(val)} (simulasi).`);
  });

  /* ============ BAYAR TAGIHAN ============ */
  function renderCategoryTabs() {
    const wrap = document.getElementById("categoryTabs");
    wrap.innerHTML = Object.keys(categoryMeta).map(key => {
      const m = categoryMeta[key];
      return `<button class="cat-tab${key === state.currentCategory ? " active" : ""}" data-cat="${key}" role="tab" aria-selected="${key === state.currentCategory}">
        <i class="fa-solid ${m.icon}"></i> ${m.label}
      </button>`;
    }).join("");
    wrap.querySelectorAll(".cat-tab").forEach(btn => {
      btn.addEventListener("click", () => selectCategory(btn.getAttribute("data-cat")));
    });
  }

  function selectCategory(cat) {
    if (!categoryMeta[cat]) cat = "pln";
    state.currentCategory = cat;
    renderCategoryTabs();
    const meta = categoryMeta[cat];
    document.getElementById("billInputLabel").textContent = meta.inputLabel;
    document.getElementById("billInput").setAttribute("placeholder", meta.placeholder);
    document.getElementById("billInputHint").textContent = meta.hint;
    document.getElementById("billInput").value = "";
    document.getElementById("billInputError").textContent = "";
    document.getElementById("billInput").classList.remove("invalid");
    document.getElementById("billResultCard").classList.add("hidden");
  }

  document.getElementById("billForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const cat = state.currentCategory;
    const meta = categoryMeta[cat];
    const input = document.getElementById("billInput");
    const errorEl = document.getElementById("billInputError");
    const raw = input.value.trim();

    if (!raw) {
      setFieldError(input, errorEl, `${meta.inputLabel} tidak boleh kosong.`);
      return;
    }
    if (!meta.pattern.test(raw)) {
      setFieldError(input, errorEl, `Format tidak valid. Gunakan ${meta.hint}.`);
      return;
    }
    clearFieldError(input, errorEl);

    const lookupKey = (cat === "internet" || cat === "seminar") ? raw.toUpperCase() : raw;
    const record = billData[cat][lookupKey];
    if (!record) {
      setFieldError(input, errorEl, "Nomor pelanggan tidak ditemukan. Periksa kembali nomor Anda.");
      document.getElementById("billResultCard").classList.add("hidden");
      return;
    }

    renderBillResult(cat, lookupKey, record);
  });

  function setFieldError(input, errorEl, msg) {
    input.classList.add("invalid");
    errorEl.textContent = msg;
    input.setAttribute("aria-invalid", "true");
  }
  function clearFieldError(input, errorEl) {
    input.classList.remove("invalid");
    errorEl.textContent = "";
    input.removeAttribute("aria-invalid");
  }

  function renderBillResult(cat, refId, record) {
    const isPaid = state.paidBills.includes(cat + ":" + refId);
    const total = record.amount + (record.fine || 0);
    const card = document.getElementById("billResultCard");
    card.innerHTML = `
      <div class="result-head">
        <h3><i class="fa-solid ${categoryMeta[cat].icon}"></i> ${categoryMeta[cat].label}</h3>
        <span class="status-pill ${isPaid ? "paid" : "due"}">${isPaid ? "Lunas" : "Belum Dibayar"}</span>
      </div>
      <div class="detail-grid">
        <div class="detail-item"><label>Nama Pelanggan</label><span>${escapeHtml(record.name)}</span></div>
        <div class="detail-item mono"><label>No. Referensi</label><span>${escapeHtml(refId)}</span></div>
        <div class="detail-item"><label>Informasi</label><span>${escapeHtml(record.info)}</span></div>
        <div class="detail-item"><label>Periode / Tanggal</label><span>${escapeHtml(record.period)}</span></div>
        <div class="detail-item"><label>Tagihan Pokok</label><span>${formatRupiah(record.amount)}</span></div>
        <div class="detail-item"><label>Denda</label><span>${record.fine ? formatRupiah(record.fine) : "-"}</span></div>
        <div class="detail-item"><label>Jatuh Tempo</label><span>${formatDate(record.due)}</span></div>
      </div>
      <div class="total-row">
        <label>Total Pembayaran</label>
        <span class="total-amount">${formatRupiah(total)}</span>
      </div>
      <button class="btn-primary" id="payBillBtn" ${isPaid ? "disabled" : ""}>
        <span class="btn-label"><i class="fa-solid fa-credit-card"></i> ${isPaid ? "Sudah Lunas" : "Bayar Sekarang"}</span>
      </button>
    `;
    card.classList.remove("hidden");

    if (!isPaid) {
      document.getElementById("payBillBtn").addEventListener("click", () => {
        startPayment({
          category: cat,
          refId: refId,
          desc: `${categoryMeta[cat].label} — ${record.name}`,
          amount: total,
          onSuccess: () => { state.paidBills.push(cat + ":" + refId); }
        });
      });
    }
  }

  /* ============ SPP / BIAYA KULIAH ============ */
  document.getElementById("nimForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("nimInput");
    const errorEl = document.getElementById("nimInputError");
    const nim = input.value.trim();

    if (!nim) { setFieldError(input, errorEl, "NIM tidak boleh kosong."); return; }
    if (!/^[0-9]{9,12}$/.test(nim)) { setFieldError(input, errorEl, "NIM harus 9-12 digit angka."); return; }
    if (!billData.spp[nim]) {
      setFieldError(input, errorEl, "NIM tidak terdaftar. Periksa kembali NIM Anda.");
      document.getElementById("sppResult").classList.add("hidden");
      return;
    }
    clearFieldError(input, errorEl);
    state.selectedSppNim = nim;
    state.selectedSppItems.clear();
    renderSppList(nim);
  });

  function getSppItems(nim) {
    const base = billData.spp[nim];
    const overrides = state.sppStatus[nim] || {};
    return base.map(item => ({ ...item, status: overrides[item.id] || item.status }));
  }

  function renderSppList(nim) {
    const items = getSppItems(nim);
    document.getElementById("sppStudentName").textContent = studentDirectory[nim] || "Mahasiswa";
    document.getElementById("sppNimBadge").textContent = "NIM " + nim;
    const list = document.getElementById("sppList");
    list.innerHTML = items.map(item => `
      <label class="spp-item ${item.status === "paid" ? "paid" : ""}">
        <input type="checkbox" data-id="${item.id}" ${item.status === "paid" ? "disabled" : ""}>
        <div class="spp-item-body">
          <strong>${escapeHtml(item.desc)}</strong>
          <div class="spp-item-meta">
            <span><i class="fa-solid fa-tag"></i> ${escapeHtml(item.jenis)}</span>
            <span class="badge-muted" style="padding:2px 8px;font-size:.7rem;">${escapeHtml(item.kode)}</span>
            <span>${item.status === "paid" ? "✅ Lunas" : "⏳ Belum Lunas"}</span>
          </div>
        </div>
        <div class="spp-item-amount">${formatRupiah(item.amount)}</div>
      </label>
    `).join("");

    list.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener("change", () => {
        const id = parseInt(cb.getAttribute("data-id"), 10);
        if (cb.checked) state.selectedSppItems.add(id); else state.selectedSppItems.delete(id);
        updateSppTotal(nim);
      });
    });

    document.getElementById("sppResult").classList.remove("hidden");
    updateSppTotal(nim);
  }

  function updateSppTotal(nim) {
    const items = getSppItems(nim);
    const selected = items.filter(i => state.selectedSppItems.has(i.id));
    const total = selected.reduce((sum, i) => sum + i.amount, 0);
    document.getElementById("sppTotalAmount").textContent = formatRupiah(total);
    const btn = document.getElementById("paySppBtn");
    btn.disabled = selected.length === 0;
  }

  document.getElementById("paySppBtn").addEventListener("click", () => {
    const nim = state.selectedSppNim;
    const items = getSppItems(nim).filter(i => state.selectedSppItems.has(i.id));
    if (items.length === 0) return;
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    startPayment({
      category: "spp",
      refId: nim,
      desc: `SPP ${items.length} item — ${studentDirectory[nim] || nim}`,
      amount: total,
      onSuccess: () => {
        if (!state.sppStatus[nim]) state.sppStatus[nim] = {};
        items.forEach(i => { state.sppStatus[nim][i.id] = "paid"; });
        state.selectedSppItems.clear();
        renderSppList(nim);
      }
    });
  });

  document.getElementById("kodeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("kodeInput");
    const errorEl = document.getElementById("kodeInputError");
    const kode = input.value.trim();
    if (!kode) { setFieldError(input, errorEl, "Kode tagihan tidak boleh kosong."); return; }

    let found = null, foundNim = null;
    for (const nim in billData.spp) {
      const item = billData.spp[nim].find(i => i.kode === kode);
      if (item) { found = item; foundNim = nim; break; }
    }
    if (!found) {
      setFieldError(input, errorEl, "Kode tagihan tidak ditemukan.");
      document.getElementById("kodeResultCard").classList.add("hidden");
      return;
    }
    clearFieldError(input, errorEl);
    const status = (state.sppStatus[foundNim] && state.sppStatus[foundNim][found.id]) || found.status;
    const card = document.getElementById("kodeResultCard");
    card.innerHTML = `
      <div class="result-head">
        <h3><i class="fa-solid fa-receipt"></i> Detail Tagihan</h3>
        <span class="status-pill ${status === "paid" ? "paid" : "due"}">${status === "paid" ? "Lunas" : "Belum Lunas"}</span>
      </div>
      <div class="detail-grid">
        <div class="detail-item mono"><label>Kode Tagihan</label><span>${escapeHtml(found.kode)}</span></div>
        <div class="detail-item"><label>Mahasiswa</label><span>${escapeHtml(studentDirectory[foundNim] || foundNim)}</span></div>
        <div class="detail-item"><label>Jenis</label><span>${escapeHtml(found.jenis)}</span></div>
        <div class="detail-item"><label>Semester</label><span>${escapeHtml(found.semester)}</span></div>
        <div class="detail-item" style="grid-column:1/-1;"><label>Deskripsi</label><span>${escapeHtml(found.desc)}</span></div>
      </div>
      <div class="total-row"><label>Jumlah</label><span class="total-amount">${formatRupiah(found.amount)}</span></div>
      <button class="btn-primary" id="payKodeBtn" ${status === "paid" ? "disabled" : ""}>
        <span class="btn-label"><i class="fa-solid fa-credit-card"></i> ${status === "paid" ? "Sudah Lunas" : "Bayar Sekarang"}</span>
      </button>
    `;
    card.classList.remove("hidden");
    if (status !== "paid") {
      document.getElementById("payKodeBtn").addEventListener("click", () => {
        startPayment({
          category: "spp",
          refId: foundNim,
          desc: `${found.desc}`,
          amount: found.amount,
          onSuccess: () => {
            if (!state.sppStatus[foundNim]) state.sppStatus[foundNim] = {};
            state.sppStatus[foundNim][found.id] = "paid";
          }
        });
      });
    }
  });

  /* ============ PULSA & PAKET DATA ============ */
  function renderProviderGrid() {
    const providers = [...new Set(Object.values(providerPrefixes))];
    const grid = document.getElementById("providerGrid");
    grid.innerHTML = providers.map(p => {
      const logo = providerLogos[p];
      return `<button type="button" class="provider-card" data-provider="${p}">
        <span class="provider-icon" style="background:${logo.color}"><i class="fa-solid ${logo.icon}"></i></span>
        ${p}
      </button>`;
    }).join("");
    grid.querySelectorAll(".provider-card").forEach(btn => {
      btn.addEventListener("click", () => selectProvider(btn.getAttribute("data-provider")));
    });
  }

  function selectProvider(name) {
    state.selectedProvider = name;
    document.querySelectorAll(".provider-card").forEach(c => c.classList.toggle("active", c.getAttribute("data-provider") === name));
    validatePulsaForm();
  }

  document.getElementById("phoneInput").addEventListener("input", (e) => {
    const val = e.target.value.replace(/\D/g, "");
    e.target.value = val;
    const prefix4 = val.slice(0, 4);
    const detected = providerPrefixes[prefix4];
    if (detected) {
      selectProvider(detected);
      document.getElementById("phoneHint").textContent = "Terdeteksi: " + detected;
    } else {
      state.selectedProvider = null;
      document.querySelectorAll(".provider-card").forEach(c => c.classList.remove("active"));
      document.getElementById("phoneHint").textContent = "Otomatis mendeteksi provider dari nomor";
    }
    clearFieldError(e.target, document.getElementById("phoneInputError"));
    validatePulsaForm();
  });

  function renderNominalGrid() {
    const grid = document.getElementById("nominalGrid");
    grid.innerHTML = pulsaNominal.map(n => `<button type="button" class="nominal-btn" data-nominal="${n}">${formatRupiah(n)}</button>`).join("")
      + `<button type="button" class="nominal-btn" data-nominal="custom">Custom</button>`;
    grid.querySelectorAll(".nominal-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        grid.querySelectorAll(".nominal-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const val = btn.getAttribute("data-nominal");
        const customWrap = document.getElementById("customNominalWrap");
        if (val === "custom") {
          customWrap.classList.remove("hidden");
          state.selectedNominal = null;
        } else {
          customWrap.classList.add("hidden");
          state.selectedNominal = parseInt(val, 10);
        }
        validatePulsaForm();
      });
    });
  }
  document.getElementById("customNominalInput").addEventListener("input", (e) => {
    state.selectedNominal = parseInt(e.target.value, 10) || null;
    validatePulsaForm();
  });

  function renderPaketGrid() {
    const grid = document.getElementById("paketGrid");
    grid.innerHTML = paketData.map(p => `
      <button type="button" class="paket-item" data-paket="${p.id}">
        <div><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.desc)}</span></div>
        <span class="paket-price">${formatRupiah(p.price)}</span>
      </button>
    `).join("");
    grid.querySelectorAll(".paket-item").forEach(btn => {
      btn.addEventListener("click", () => {
        grid.querySelectorAll(".paket-item").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.selectedPaket = paketData.find(p => p.id === btn.getAttribute("data-paket"));
        validatePulsaForm();
      });
    });
  }

  document.querySelectorAll(".tab-switch-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-switch-btn").forEach(b => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      state.pulsaMode = btn.getAttribute("data-mode");
      document.getElementById("pulsaNominalWrap").classList.toggle("hidden", state.pulsaMode !== "pulsa");
      document.getElementById("paketDataWrap").classList.toggle("hidden", state.pulsaMode !== "paket");
      validatePulsaForm();
    });
  });

  function validatePulsaForm() {
    const phone = document.getElementById("phoneInput").value.trim();
    const phoneValid = /^08[0-9]{8,11}$/.test(phone);
    let amountValid = false;
    if (state.pulsaMode === "pulsa") amountValid = !!state.selectedNominal && state.selectedNominal >= 5000;
    else amountValid = !!state.selectedPaket;
    document.getElementById("pulsaSubmitBtn").disabled = !(phoneValid && amountValid && state.selectedProvider);
  }

  document.getElementById("pulsaForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const phoneInput = document.getElementById("phoneInput");
    const errorEl = document.getElementById("phoneInputError");
    const phone = phoneInput.value.trim();
    if (!/^08[0-9]{8,11}$/.test(phone)) {
      setFieldError(phoneInput, errorEl, "Nomor HP tidak valid. Harus 10-13 digit, diawali 08.");
      return;
    }
    if (!state.selectedProvider) {
      showToast("error", "Provider belum terdeteksi", "Periksa kembali nomor HP Anda.");
      return;
    }
    clearFieldError(phoneInput, errorEl);

    let amount, desc;
    if (state.pulsaMode === "pulsa") {
      amount = state.selectedNominal;
      desc = `Pulsa ${formatRupiah(amount)} — ${state.selectedProvider}`;
    } else {
      amount = state.selectedPaket.price;
      desc = `${state.selectedPaket.name} — ${state.selectedProvider}`;
    }

    startPayment({
      category: "pulsa",
      refId: phone,
      desc: `${desc} (${phone})`,
      amount: amount,
      onSuccess: () => {
        document.getElementById("pulsaForm").reset();
        state.selectedNominal = null; state.selectedPaket = null; state.selectedProvider = null;
        document.querySelectorAll(".provider-card, .nominal-btn, .paket-item").forEach(b => b.classList.remove("active"));
        document.getElementById("customNominalWrap").classList.add("hidden");
        document.getElementById("phoneHint").textContent = "Otomatis mendeteksi provider dari nomor";
        validatePulsaForm();
      }
    });
  });

  /* ============ PAYMENT FLOW (shared) ============ */
  function startPayment(payload) {
    state.pendingPayment = payload;
    state.selectedMethod = null;
    state.selectedBank = bankVA[0].code;
    renderPaymentMethodChoices();
    openModal("paymentModal");
  }

  function renderPaymentMethodChoices() {
    document.getElementById("paymentModalTitle").textContent = "Pilih Metode Pembayaran";
    const body = document.getElementById("paymentModalBody");
    const p = state.pendingPayment;
    body.innerHTML = `
      <div class="total-row" style="margin-bottom:18px;">
        <label>Total Pembayaran</label>
        <span class="total-amount">${formatRupiah(p.amount)}</span>
      </div>
      <button type="button" class="pay-method" data-method="wallet" ${state.balance < p.amount ? "disabled" : ""}>
        <span class="pay-method-icon"><i class="fa-solid fa-wallet"></i></span>
        <span class="pay-method-body"><strong>Saldo BayarKita</strong><span>${state.balance < p.amount ? "Saldo tidak cukup — " : "Saldo tersedia: "}${formatRupiah(state.balance)}</span></span>
      </button>
      <button type="button" class="pay-method" data-method="va">
        <span class="pay-method-icon"><i class="fa-solid fa-building-columns"></i></span>
        <span class="pay-method-body"><strong>Virtual Account</strong><span>Transfer via ATM/m-Banking</span></span>
      </button>
      <button type="button" class="pay-method" data-method="qris">
        <span class="pay-method-icon"><i class="fa-solid fa-qrcode"></i></span>
        <span class="pay-method-body"><strong>QRIS</strong><span>Scan dari e-wallet apapun</span></span>
      </button>
      <button type="button" class="pay-method" data-method="teller">
        <span class="pay-method-icon"><i class="fa-solid fa-store"></i></span>
        <span class="pay-method-body"><strong>Bayar di Teller / Kasir</strong><span>Tunjukkan kode pembayaran</span></span>
      </button>
    `;
    body.querySelectorAll(".pay-method:not(:disabled)").forEach(btn => {
      btn.addEventListener("click", () => selectPaymentMethod(btn.getAttribute("data-method")));
    });
  }

  function selectPaymentMethod(method) {
    state.selectedMethod = method;
    const p = state.pendingPayment;
    const body = document.getElementById("paymentModalBody");

    if (method === "wallet") {
      const sisa = state.balance - p.amount;
      document.getElementById("paymentModalTitle").textContent = "Bayar dengan Saldo";
      body.innerHTML = `
        <div class="va-box">
          <label>Saldo BayarKita Saat Ini</label>
          <div class="va-number" style="font-size:1.3rem;">${formatRupiah(state.balance)}</div>
        </div>
        <div class="receipt-row"><label>Total Pembayaran</label><span>${formatRupiah(p.amount)}</span></div>
        <div class="receipt-divider"></div>
        <div class="receipt-row" style="margin-bottom:16px;"><label>Sisa Saldo Setelah Bayar</label><span>${formatRupiah(sisa)}</span></div>
        ${paymentActionButtons()}
      `;
    }

    if (method === "va") {
      document.getElementById("paymentModalTitle").textContent = "Virtual Account";
      body.innerHTML = `
        <div class="bank-select-grid" id="bankSelectGrid">
          ${bankVA.map(b => `<button type="button" class="bank-opt${b.code === state.selectedBank ? " active" : ""}" data-bank="${b.code}">${b.name}</button>`).join("")}
        </div>
        <div class="va-box">
          <label>Nomor Virtual Account</label>
          <div class="va-number" id="vaNumberText">${genVA(state.selectedBank)}</div>
          <button type="button" class="copy-btn" id="copyVaBtn"><i class="fa-solid fa-copy"></i> Salin Nomor</button>
        </div>
        <p class="form-hint" style="margin-bottom:16px;">Transfer sesuai nominal total ke nomor VA di atas melalui ATM, m-Banking, atau internet banking bank pilihan Anda.</p>
        ${paymentActionButtons()}
      `;
      body.querySelectorAll(".bank-opt").forEach(btn => {
        btn.addEventListener("click", () => {
          state.selectedBank = btn.getAttribute("data-bank");
          body.querySelectorAll(".bank-opt").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          document.getElementById("vaNumberText").textContent = genVA(state.selectedBank);
        });
      });
      document.getElementById("copyVaBtn").addEventListener("click", () => {
        const text = document.getElementById("vaNumberText").textContent;
        navigator.clipboard?.writeText(text).then(() => showToast("success", "Nomor VA disalin")).catch(() => {});
      });
    }

    if (method === "qris") {
      document.getElementById("paymentModalTitle").textContent = "QRIS";
      body.innerHTML = `
        <div class="qr-box">
          <div id="qrcodeCanvas"></div>
          <p class="qr-timer" id="qrTimer">05:00</p>
          <p class="form-hint">Scan kode QR menggunakan aplikasi e-wallet atau m-Banking favorit Anda.</p>
        </div>
        ${paymentActionButtons()}
      `;
      renderQrCode();
      startQrTimer();
    }

    if (method === "teller") {
      const code = "BK" + randomDigits(10);
      document.getElementById("paymentModalTitle").textContent = "Bayar di Teller / Kasir";
      body.innerHTML = `
        <div class="teller-code">${code}</div>
        <p class="form-hint" style="margin-bottom:12px;">Tunjukkan kode ini ke kasir/teller di lokasi berikut untuk menyelesaikan pembayaran:</p>
        <div class="teller-list">
          ${tellerLocations.map(t => `<div class="teller-item"><strong>${escapeHtml(t.name)}</strong><span>${escapeHtml(t.address)}</span></div>`).join("")}
        </div>
        ${paymentActionButtons()}
      `;
    }

    body.querySelector(".back-method-btn")?.addEventListener("click", () => { clearQrTimer(); renderPaymentMethodChoices(); });
    document.getElementById("confirmPayBtn")?.addEventListener("click", confirmPayment);
  }

  function paymentActionButtons() {
    return `
      <div style="display:flex; gap:10px; margin-top:6px;">
        <button type="button" class="btn-secondary back-method-btn" style="flex:0 0 auto;"><i class="fa-solid fa-arrow-left"></i> Ganti</button>
        <button type="button" class="btn-primary" id="confirmPayBtn" style="flex:1;"><span class="btn-label"><i class="fa-solid fa-credit-card"></i> Bayar Sekarang</span></button>
      </div>
    `;
  }

  function renderQrCode() {
    const el = document.getElementById("qrcodeCanvas");
    el.innerHTML = "";
    if (window.QRCode) {
      new QRCode(el, { text: "BAYARKITA-QRIS-" + genTxId(), width: 176, height: 176, colorDark: "#0C6B58", colorLight: "#ffffff" });
    } else {
      el.innerHTML = `<div style="width:176px;height:176px;display:flex;align-items:center;justify-content:center;color:#999;"><i class="fa-solid fa-qrcode" style="font-size:4rem;"></i></div>`;
    }
  }

  function startQrTimer() {
    clearQrTimer();
    let seconds = 300;
    const timerEl = document.getElementById("qrTimer");
    state.qrTimerInterval = setInterval(() => {
      seconds--;
      if (seconds < 0) { clearQrTimer(); return; }
      const m = String(Math.floor(seconds / 60)).padStart(2, "0");
      const s = String(seconds % 60).padStart(2, "0");
      if (timerEl) timerEl.textContent = `${m}:${s}`;
      if (seconds === 0 && timerEl) timerEl.textContent = "00:00";
    }, 1000);
  }
  function clearQrTimer() {
    if (state.qrTimerInterval) { clearInterval(state.qrTimerInterval); state.qrTimerInterval = null; }
  }

  function confirmPayment() {
    if (!state.selectedMethod) {
      showToast("error", "Pilih metode pembayaran", "Silakan pilih salah satu metode pembayaran terlebih dahulu.");
      return;
    }
    if (state.selectedMethod === "wallet" && state.balance < state.pendingPayment.amount) {
      showToast("error", "Saldo tidak cukup", "Silakan top up saldo atau pilih metode pembayaran lain.");
      return;
    }
    closeModal("paymentModal");
    openModal("processingModal");

    const delay = 800 + Math.random() * 700;
    setTimeout(() => {
      closeModal("processingModal");
      finalizePayment();
    }, delay);
  }

  function finalizePayment() {
    const p = state.pendingPayment;
    const methodLabels = { wallet: "Saldo BayarKita", va: "Virtual Account " + (bankVA.find(b => b.code === state.selectedBank)?.name || ""), qris: "QRIS", teller: "Bayar di Teller" };
    const tx = {
      id: genTxId(),
      category: p.category,
      refId: p.refId,
      desc: p.desc,
      amount: p.amount,
      method: methodLabels[state.selectedMethod],
      status: "success",
      date: new Date().toISOString()
    };
    if (state.selectedMethod === "wallet") {
      state.balance -= p.amount;
    }
    state.transactions.unshift(tx);
    if (typeof p.onSuccess === "function") p.onSuccess();
    persist();
    renderDashboard();
    showReceipt(tx);
    showToast("success", "Pembayaran Berhasil", `${p.desc} — ${formatRupiah(p.amount)}`);
  }

  function showReceipt(tx) {
    const body = document.getElementById("receiptModalBody");
    body.innerHTML = `
      <div class="receipt" id="receiptPrintArea">
        <div class="receipt-check">
          <i class="fa-solid fa-circle-check"></i>
          <p>Pembayaran Berhasil</p>
          <span>${formatDateTime(tx.date)}</span>
        </div>
        <div class="receipt-divider"></div>
        <div class="receipt-row mono"><label>ID Transaksi</label><span>${escapeHtml(tx.id)}</span></div>
        <div class="receipt-row"><label>Layanan</label><span>${categoryLabel(tx.category)}</span></div>
        <div class="receipt-row"><label>Deskripsi</label><span>${escapeHtml(tx.desc)}</span></div>
        <div class="receipt-row"><label>Metode</label><span>${escapeHtml(tx.method)}</span></div>
        <div class="receipt-row"><label>Status</label><span>Berhasil</span></div>
        <div class="receipt-divider"></div>
        <div class="receipt-total"><label>Total Dibayar</label><span>${formatRupiah(tx.amount)}</span></div>
      </div>
    `;
    openModal("receiptModal");
  }

  document.getElementById("printReceiptBtn").addEventListener("click", () => window.print());
  document.getElementById("pdfReceiptBtn").addEventListener("click", () => {
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "pt", format: [320, 480] });
      const area = document.getElementById("receiptPrintArea");
      const lines = Array.from(area.querySelectorAll(".receipt-row, .receipt-total")).map(row => {
        const label = row.querySelector("label")?.textContent || "";
        const val = row.querySelector("span")?.textContent || "";
        return { label, val, big: row.classList.contains("receipt-total") };
      });
      doc.setFont("helvetica", "bold"); doc.setFontSize(15);
      doc.setTextColor(12, 107, 88);
      doc.text("BayarKita", 24, 34);
      doc.setFontSize(11); doc.setTextColor(20, 20, 20);
      doc.text("Bukti Pembayaran", 24, 52);
      doc.setDrawColor(220, 220, 220); doc.line(24, 62, 296, 62);
      let y = 84;
      lines.forEach(l => {
        doc.setFont("helvetica", l.big ? "bold" : "normal");
        doc.setFontSize(l.big ? 12 : 10);
        doc.text(l.label, 24, y);
        doc.text(l.val, 296, y, { align: "right" });
        y += l.big ? 26 : 20;
      });
      doc.setFontSize(8); doc.setTextColor(140, 140, 140);
      doc.text("Struk ini dihasilkan otomatis oleh simulasi BayarKita.", 24, y + 16);
      doc.save("struk-bayarkita.pdf");
    } catch (err) {
      showToast("error", "Gagal membuat PDF", "Silakan coba lagi.");
    }
  });

  /* ============ RIWAYAT TRANSAKSI ============ */
  let historyFilter = "all";
  function renderHistory() {
    const tbody = document.getElementById("txTableBody");
    const filtered = historyFilter === "all" ? state.transactions : state.transactions.filter(t => t.category === historyFilter);
    document.getElementById("emptyHistory").classList.toggle("hidden", filtered.length !== 0);
    document.getElementById("txTable").classList.toggle("hidden", filtered.length === 0);

    tbody.innerHTML = filtered.map(tx => `
      <tr>
        <td>${formatDateTime(tx.date)}</td>
        <td><i class="fa-solid ${categoryIcon(tx.category)}" style="color:var(--teal-500);margin-right:6px;"></i>${categoryLabel(tx.category)}</td>
        <td>${escapeHtml(tx.desc)}</td>
        <td>${escapeHtml(tx.method)}</td>
        <td class="mono">${formatRupiah(tx.amount)}</td>
        <td><span class="tx-status">Berhasil</span></td>
        <td><button class="tx-detail-btn" data-txid="${tx.id}">Detail</button></td>
      </tr>
    `).join("");

    tbody.querySelectorAll(".tx-detail-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const tx = state.transactions.find(t => t.id === btn.getAttribute("data-txid"));
        if (tx) showReceipt(tx);
      });
    });
  }
  document.getElementById("filterChips").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    historyFilter = chip.getAttribute("data-filter");
    renderHistory();
  });

  document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    if (state.transactions.length === 0) {
      showToast("info", "Riwayat sudah kosong");
      return;
    }
    document.getElementById("confirmModalTitle").textContent = "Hapus Riwayat Transaksi?";
    document.getElementById("confirmModalBody").innerHTML = `<p>Semua riwayat transaksi akan dihapus secara permanen dari perangkat ini. Tindakan ini tidak dapat dibatalkan.</p>`;
    openModal("confirmModal");
    const actionBtn = document.getElementById("confirmActionBtn");
    const handler = () => {
      state.transactions = [];
      persist();
      renderHistory();
      renderDashboard();
      closeModal("confirmModal");
      showToast("success", "Riwayat dihapus");
      actionBtn.removeEventListener("click", handler);
    };
    actionBtn.addEventListener("click", handler, { once: true });
  });

  /* ============ PROFIL ============ */
  function renderProfile() {
    document.getElementById("profileTxCount").textContent = state.transactions.length;
    const total = state.transactions.reduce((s, t) => s + t.amount, 0);
    document.getElementById("profileTxTotal").textContent = formatRupiah(total);
  }

  /* ============ FAQ ============ */
  const faqData = [
    { q: "Apakah aplikasi ini memproses uang sungguhan?", a: "Tidak. BayarKita adalah simulasi frontend untuk tujuan pembelajaran. Tidak ada transaksi finansial nyata yang terjadi, dan tidak terhubung ke sistem perbankan manapun." },
    { q: "Bagaimana cara mengecek tagihan?", a: "Buka menu Bayar Tagihan, pilih kategori layanan, lalu masukkan nomor pelanggan sesuai format yang diminta dan tekan Cek Tagihan." },
    { q: "Metode pembayaran apa saja yang tersedia?", a: "Tersedia tiga metode simulasi: Virtual Account, QRIS, dan Bayar di Teller/Kasir." },
    { q: "Apakah riwayat transaksi tersimpan permanen?", a: "Riwayat disimpan di localStorage browser Anda, sehingga tetap ada selama Anda tidak menghapus data browser atau menekan tombol Hapus Riwayat." },
    { q: "NIM saya tidak ditemukan, kenapa?", a: "Fitur Biaya Kuliah menggunakan data simulasi terbatas. Coba salah satu NIM contoh: 202310001, 202210045, atau 202410078." }
  ];
  function renderFaq() {
    document.getElementById("faqAccordion").innerHTML = faqData.map((item, i) => `
      <div class="accordion-item" data-index="${i}">
        <button class="accordion-q" aria-expanded="false"><span>${escapeHtml(item.q)}</span><i class="fa-solid fa-chevron-down"></i></button>
        <div class="accordion-a"><p>${escapeHtml(item.a)}</p></div>
      </div>
    `).join("");
    document.querySelectorAll(".accordion-q").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".accordion-item");
        const isOpen = item.classList.contains("open");
        document.querySelectorAll(".accordion-item").forEach(i => { i.classList.remove("open"); i.querySelector(".accordion-q").setAttribute("aria-expanded", "false"); });
        if (!isOpen) { item.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
      });
    });
  }

  /* ============ INIT ============ */
  function init() {
    renderCategoryTabs();
    selectCategory("pln");
    renderProviderGrid();
    renderNominalGrid();
    renderPaketGrid();
    renderFaq();
    renderDashboard();
    validatePulsaForm();
  }

  init();
})();
