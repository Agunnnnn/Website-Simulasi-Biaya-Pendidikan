(() => {
  const form = document.getElementById("simForm");
  if (!form) return;

  const STORAGE_KEY = "simulasiBiayaPendidikan:riwayat";
  const MAX_HISTORY = 10;
  const RUPIAH_FIELDS = ["pendaftaran", "spp", "biayaSemester"];
  const RESULT_LOADING_MS = 420;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
  const shortFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
  const growthFormatter = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const dateFormatter = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

  const formatRupiah = (value) => `Rp${rupiahFormatter.format(Math.round(value))}`;
  const formatPercent = (value) => shortFormatter.format(value);
  const formatShort = (value) => {
    const n = Math.round(value);
    if (n >= 999950000) return `Rp${shortFormatter.format(n / 1e9)} M`;
    if (n >= 999950) return `Rp${shortFormatter.format(n / 1e6)} jt`;
    if (n >= 1e3) return `Rp${shortFormatter.format(n / 1e3)} rb`;
    return formatRupiah(n);
  };
  const formatRupiahInput = (raw) => {
    const text = String(raw);
    const negative = text.trim().startsWith("-");
    const digits = text.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
    const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return negative ? `-${formatted}` : formatted;
  };
  const countDigits = (value) => (value.match(/\d/g) || []).length;
  const caretAfterDigits = (formatted, digitCount) => {
    if (digitCount <= 0) return 0;
    let seen = 0;
    for (let i = 0; i < formatted.length; i += 1) {
      if (formatted[i] >= "0" && formatted[i] <= "9") seen += 1;
      if (seen === digitCount) return i + 1;
    }
    return formatted.length;
  };
  const formatDate = (iso) => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
  };
  const jenjangLabel = (value) => (value === "kuliah" ? "Kuliah" : "Sekolah");
  const isLoadableEntry = (entry) => {
    const n = entry.inputs || {};
    const intIn = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
    return (entry.jenjang === "sekolah" || entry.jenjang === "kuliah") &&
      entry.nama.trim().length >= 2 && entry.nama.trim().length <= 50 &&
      intIn(n.pendaftaran, 0, 1000000000) &&
      intIn(n.spp, 1, 1000000000) &&
      intIn(n.biayaSemester, 0, 1000000000) &&
      intIn(n.durasi, 1, 8) &&
      Number.isFinite(n.kenaikan) && n.kenaikan >= 0 && n.kenaikan <= 100 &&
      Math.abs(n.kenaikan * 10 - Math.round(n.kenaikan * 10)) <= 1e-9;
  };

  const fields = {
    nama: form.elements.nama,
    jenjang: form.elements.jenjang,
    pendaftaran: form.elements.pendaftaran,
    spp: form.elements.spp,
    biayaSemester: form.elements.biayaSemester,
    durasi: form.elements.durasi,
    kenaikan: form.elements.kenaikan,
  };

  const sppLabel = document.getElementById("sppLabel");
  const summary = document.getElementById("errorSummary");
  const summaryList = document.getElementById("errorSummaryList");
  const resultSection = document.getElementById("hasil");
  const resultSkeleton = document.getElementById("resultSkeleton");
  const resultContent = document.getElementById("resultContent");
  const resultTitle = document.getElementById("resultTitle");
  const resultMeta = document.getElementById("resultMeta");
  const resultTotal = document.getElementById("resultTotal");
  const resultPct = document.getElementById("resultPct");
  const resultPendaftaran = document.getElementById("resultPendaftaran");
  const resultSemester = document.getElementById("resultSemester");
  const resultKenaikan = document.getElementById("resultKenaikan");
  const resultRata = document.getElementById("resultRata");
  const resultTableBody = document.getElementById("resultTableBody");
  const resultYearCards = document.getElementById("resultYearCards");
  const resultChart = document.getElementById("resultChart");
  const printBtn = document.getElementById("printBtn");
  const printDate = document.getElementById("printDate");
  const resetBtn = document.getElementById("resetBtn");
  const historyList = document.getElementById("historyList");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");
  const storageNotice = document.getElementById("storageNotice");

  let resultTimer = null;
  let pendingBars = [];

  const hideResult = () => {
    window.clearTimeout(resultTimer);
    resultTimer = null;
    pendingBars = [];
    if (resultSection) resultSection.hidden = true;
    if (resultSkeleton) resultSkeleton.hidden = true;
    if (resultContent) resultContent.hidden = false;
  };

  const updateSppLabel = () => {
    if (!sppLabel) return;
    const jenjang = fields.jenjang ? fields.jenjang.value : "sekolah";
    sppLabel.textContent = jenjang === "kuliah" ? "UKT per semester (Rp)" : "SPP per semester (Rp)";
  };

  const setFieldError = (name, message) => {
    const errorEl = document.getElementById(`${name}-error`);
    if (errorEl) {
      errorEl.textContent = message || "";
      errorEl.hidden = !message;
    }
    const inputs = name === "jenjang"
      ? form.querySelectorAll('input[name="jenjang"]')
      : (form.elements[name] ? [form.elements[name]] : []);
    inputs.forEach((input) => {
      if (!input || typeof input.setAttribute !== "function") return;
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    });
  };

  const showErrors = (errors) => {
    Object.keys(fields).forEach((name) => setFieldError(name, errors[name] || ""));
    const messages = Object.values(errors);
    if (!summary || !summaryList) return;
    summaryList.replaceChildren();
    if (!messages.length) {
      summary.hidden = true;
      return;
    }
    messages.forEach((message) => {
      const li = document.createElement("li");
      li.textContent = message;
      summaryList.appendChild(li);
    });
    summary.hidden = false;
    summary.focus();
  };

  const syncSummary = () => {
    if (!summary || !summaryList || summary.hidden) return;
    const messages = Array.from(form.querySelectorAll(".field-error:not([hidden])")).map((el) => el.textContent);
    summaryList.replaceChildren(...messages.map((message) => {
      const li = document.createElement("li");
      li.textContent = message;
      return li;
    }));
    if (!messages.length) summary.hidden = true;
  };

  const readNumber = (input, label, grouped = false) => {
    const raw = input ? input.value.trim() : "";
    if (raw === "") return { error: `${label} wajib diisi.` };
    if (grouped && !/^-?\d+(\.\d{3})*$/.test(raw)) {
      return { error: `${label} harus berupa angka yang valid.` };
    }
    const value = Number(grouped ? raw.replace(/\./g, "") : raw);
    if (!Number.isFinite(value)) return { error: `${label} harus berupa angka yang valid.` };
    return { value };
  };

  const validate = () => {
    const errors = {};
    const data = {};

    data.nama = fields.nama ? fields.nama.value.trim() : "";
    if (!data.nama) errors.nama = "Nama wajib diisi.";
    else if (data.nama.length < 2 || data.nama.length > 50) errors.nama = "Nama harus 2–50 karakter.";

    data.jenjang = fields.jenjang ? fields.jenjang.value : "";
    if (data.jenjang !== "sekolah" && data.jenjang !== "kuliah") {
      errors.jenjang = "Pilih jenjang pendidikan.";
    }

    const sppName = data.jenjang === "kuliah" ? "UKT" : "SPP";
    const numericRules = [
      {
        key: "pendaftaran", label: "Biaya pendaftaran", integer: true, grouped: true, min: 0, max: 1000000000,
        message: "Biaya pendaftaran harus berupa angka bulat 0–1.000.000.000.",
      },
      {
        key: "spp", label: sppName, integer: true, grouped: true, min: 1, max: 1000000000,
        message: `${sppName} harus berupa angka bulat lebih dari 0 dan maksimal 1.000.000.000.`,
      },
      {
        key: "biayaSemester", label: "Biaya semester lainnya", integer: true, grouped: true, min: 0, max: 1000000000,
        message: "Biaya semester lainnya harus berupa angka bulat 0–1.000.000.000.",
      },
      {
        key: "durasi", label: "Durasi studi", integer: true, min: 1, max: 8,
        message: "Durasi studi harus bilangan bulat 1–8 tahun.",
      },
      {
        key: "kenaikan", label: "Kenaikan biaya", integer: false, min: 0, max: 100,
        message: "Kenaikan biaya harus berupa angka 0–100%.",
      },
    ];

    numericRules.forEach((rule) => {
      const parsed = readNumber(fields[rule.key], rule.label, rule.grouped);
      if (parsed.error) {
        errors[rule.key] = parsed.error;
        return;
      }
      const value = parsed.value;
      if (rule.integer && !Number.isInteger(value)) {
        errors[rule.key] = `${rule.label} harus berupa angka bulat.`;
        return;
      }
      if (value < rule.min || value > rule.max) {
        errors[rule.key] = rule.message;
        return;
      }
      if (rule.key === "kenaikan" && Math.abs(value * 10 - Math.round(value * 10)) > 1e-9) {
        errors[rule.key] = "Kenaikan biaya maksimal 1 angka desimal (contoh: 7,5).";
        return;
      }
      data[rule.key] = value;
    });

    return { errors, data };
  };

  const calculate = (data) => {
    const dasar = data.spp + data.biayaSemester;
    const years = [];
    for (let t = 1; t <= data.durasi; t += 1) {
      const perSemester = Math.round(dasar * ((1 + data.kenaikan / 100) ** (t - 1)));
      const subtotal = perSemester * 2;
      const prevSubtotal = t === 1 ? 0 : years[t - 2].subtotal;
      years.push({
        year: t,
        perSemester,
        subtotal,
        yearlyIncrease: t === 1 ? 0 : subtotal - prevSubtotal,
      });
    }
    const totalSemester = years.reduce((sum, y) => sum + y.subtotal, 0);
    const totalDasar = dasar * data.durasi * 2;
    const totalKenaikan = totalSemester - totalDasar;
    const persenKenaikan = totalDasar > 0 ? (totalKenaikan / totalDasar) * 100 : 0;
    const totalBiaya = data.pendaftaran + totalSemester;
    const avgPerSemester = Math.round(totalSemester / (data.durasi * 2));
    return { years, totalSemester, totalKenaikan, persenKenaikan, totalBiaya, avgPerSemester };
  };

  const makeChip = (label, value) => {
    const li = document.createElement("li");
    li.className = "meta-chip";
    const strong = document.createElement("b");
    strong.textContent = `${label}: `;
    li.append(strong, document.createTextNode(value));
    return li;
  };

  const revealResult = () => {
    resultTimer = null;
    if (resultSkeleton) resultSkeleton.hidden = true;
    if (resultContent) resultContent.hidden = false;
    resultSection.hidden = false;
    resultSection.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
    if (resultTitle) resultTitle.focus({ preventScroll: true });
    const bars = pendingBars;
    pendingBars = [];
    if (!reduceMotion.matches) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          bars.forEach(([bar, height]) => { bar.style.height = height; });
        });
      });
    }
  };

  const renderResult = (data, calc) => {
    resultMeta.replaceChildren(
      makeChip("Nama", data.nama),
      makeChip("Jenjang", jenjangLabel(data.jenjang)),
      makeChip("Durasi", `${data.durasi} tahun · ${data.durasi * 2} semester`),
      makeChip("Kenaikan", `${formatPercent(data.kenaikan)}%/tahun`),
      makeChip("Pendaftaran", formatRupiah(data.pendaftaran)),
      makeChip(data.jenjang === "kuliah" ? "UKT/semester" : "SPP/semester", formatRupiah(data.spp)),
      makeChip("Biaya semester lainnya", formatRupiah(data.biayaSemester))
    );

    resultTotal.textContent = formatRupiah(calc.totalBiaya);
    resultPct.textContent = data.kenaikan > 0
      ? `Naik ${growthFormatter.format(calc.persenKenaikan)}% dari biaya dasar`
      : "Tanpa kenaikan biaya";
    resultPendaftaran.textContent = formatRupiah(data.pendaftaran);
    resultSemester.textContent = formatRupiah(calc.totalSemester);
    resultKenaikan.textContent = formatRupiah(calc.totalKenaikan);
    resultRata.textContent = formatRupiah(calc.avgPerSemester);

    resultTableBody.replaceChildren();
    calc.years.forEach((year) => {
      const tr = document.createElement("tr");
      const nameCell = document.createElement("td");
      nameCell.textContent = `Tahun ${year.year}`;
      const perSemesterCell = document.createElement("td");
      perSemesterCell.textContent = formatRupiah(year.perSemester);
      const subtotalCell = document.createElement("td");
      subtotalCell.className = "num";
      subtotalCell.textContent = formatRupiah(year.subtotal);
      const increaseCell = document.createElement("td");
      if (year.yearlyIncrease > 0) {
        increaseCell.className = "up";
        increaseCell.textContent = `+${formatRupiah(year.yearlyIncrease)}`;
      } else {
        increaseCell.className = "dash";
        increaseCell.textContent = "—";
      }
      tr.append(nameCell, perSemesterCell, subtotalCell, increaseCell);
      resultTableBody.appendChild(tr);
    });

    if (resultYearCards) {
      resultYearCards.replaceChildren();
      calc.years.forEach((year) => {
        const card = document.createElement("li");
        card.className = "year-card";
        const head = document.createElement("div");
        head.className = "year-card-head";
        const label = document.createElement("span");
        label.textContent = `Tahun ${year.year}`;
        const subtotal = document.createElement("b");
        subtotal.textContent = formatRupiah(year.subtotal);
        head.append(label, subtotal);
        const meta = document.createElement("dl");
        meta.className = "year-card-meta";
        const addRow = (term, value, cls) => {
          const row = document.createElement("div");
          const dt = document.createElement("dt");
          dt.textContent = term;
          const dd = document.createElement("dd");
          if (cls) dd.className = cls;
          dd.textContent = value;
          row.append(dt, dd);
          meta.appendChild(row);
        };
        addRow("Biaya / semester", formatRupiah(year.perSemester));
        addRow(
          "Kenaikan tahunan",
          year.yearlyIncrease > 0 ? `+${formatRupiah(year.yearlyIncrease)}` : "—",
          year.yearlyIncrease > 0 ? "up" : "dash"
        );
        card.append(head, meta);
        resultYearCards.appendChild(card);
      });
    }

    const maxSubtotal = Math.max(...calc.years.map((y) => y.subtotal), 1);
    resultChart.replaceChildren();
    pendingBars = [];
    calc.years.forEach((year) => {
      const col = document.createElement("div");
      col.className = "chart-col";

      const value = document.createElement("span");
      value.className = "chart-value";
      value.textContent = formatShort(year.subtotal);

      const track = document.createElement("div");
      track.className = "chart-track";
      const bar = document.createElement("div");
      bar.className = "chart-bar";
      const height = `${Math.max(6, Math.round((year.subtotal / maxSubtotal) * 100))}%`;
      bar.style.height = reduceMotion.matches ? height : "0%";
      track.appendChild(bar);

      const label = document.createElement("span");
      label.className = "chart-label";
      label.textContent = `Tahun ${year.year}`;

      col.append(value, track, label);
      resultChart.appendChild(col);
      pendingBars.push([bar, height]);
    });
    resultChart.setAttribute(
      "aria-label",
      `Grafik batang subtotal biaya per tahun: ${calc.years.map((y) => `tahun ${y.year} ${formatRupiah(y.subtotal)}`).join(", ")}`
    );

    if (printDate) printDate.textContent = `Dihitung pada ${formatDate(new Date().toISOString())}`;
  };

  const readHistory = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.slice(0, MAX_HISTORY).filter((entry) => (
        entry &&
        typeof entry === "object" &&
        typeof entry.id === "string" &&
        typeof entry.nama === "string" &&
        entry.inputs &&
        typeof entry.inputs === "object" &&
        Number.isFinite(entry.inputs.durasi) &&
        Number.isFinite(entry.inputs.kenaikan) &&
        Number.isFinite(entry.totalBiaya)
      ));
    } catch (error) {
      return [];
    }
  };

  const writeHistory = (list) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (error) {
      if (storageNotice) storageNotice.hidden = false;
      return false;
    }
  };

  const renderHistory = (list) => {
    if (!historyList) return;
    if (clearHistoryBtn) clearHistoryBtn.disabled = list.length === 0;
    historyList.replaceChildren();
    if (!list.length) {
      const empty = document.createElement("p");
      empty.className = "history-empty";
      empty.textContent = "Belum ada riwayat simulasi. Hasil perhitungan yang valid akan tersimpan otomatis di sini.";
      historyList.appendChild(empty);
      return;
    }

    list.forEach((entry) => {
      const item = document.createElement("article");
      item.className = "history-item";

      const info = document.createElement("div");
      info.className = "history-info";
      const title = document.createElement("p");
      title.className = "history-title";
      title.textContent = entry.nama;
      const titleMeta = document.createElement("span");
      titleMeta.textContent = ` · ${jenjangLabel(entry.jenjang)}`;
      title.appendChild(titleMeta);
      const meta = document.createElement("p");
      meta.className = "history-meta";
      meta.textContent = `${formatDate(entry.timestamp)} · ${entry.inputs.durasi} tahun · kenaikan ${formatPercent(entry.inputs.kenaikan)}%`;
      info.append(title, meta);

      const right = document.createElement("div");
      right.className = "history-right";
      const total = document.createElement("div");
      total.className = "history-total";
      const totalValue = document.createElement("b");
      totalValue.textContent = formatRupiah(entry.totalBiaya);
      const totalSub = document.createElement("small");
      totalSub.textContent = `Kenaikan ${formatRupiah(entry.totalKenaikan || 0)}`;
      total.append(totalValue, totalSub);

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "icon-btn";
      deleteBtn.title = "Hapus riwayat";
      deleteBtn.setAttribute("aria-label", `Hapus riwayat ${entry.nama}`);
      deleteBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
      deleteBtn.addEventListener("click", () => {
        const next = readHistory().filter((item) => item.id !== entry.id);
        if (writeHistory(next)) renderHistory(next);
      });

      right.append(total);

      if (isLoadableEntry(entry)) {
        const loadBtn = document.createElement("button");
        loadBtn.type = "button";
        loadBtn.className = "btn btn-ghost history-load";
        loadBtn.textContent = "Muat";
        loadBtn.setAttribute("aria-label", `Muat riwayat ${entry.nama}`);
        loadBtn.addEventListener("click", () => {
          if (fields.nama) fields.nama.value = entry.nama.trim();
          form.querySelectorAll('input[name="jenjang"]').forEach((radio) => {
            radio.checked = radio.value === entry.jenjang;
          });
          ["pendaftaran", "spp", "biayaSemester", "durasi", "kenaikan"].forEach((key) => {
            if (!fields[key]) return;
            const value = String(entry.inputs[key]);
            fields[key].value = RUPIAH_FIELDS.includes(key) ? formatRupiahInput(value) : value;
          });
          Object.keys(fields).forEach((name) => setFieldError(name, ""));
          if (summary) summary.hidden = true;
          if (summaryList) summaryList.replaceChildren();
          updateSppLabel();
          hideResult();
          const formSection = document.getElementById("formSection") || form;
          formSection.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
          if (fields.nama) fields.nama.focus({ preventScroll: true });
        });
        right.append(loadBtn);
      }

      right.append(deleteBtn);
      item.append(info, right);
      historyList.appendChild(item);
    });
  };

  const saveHistory = (data, calc) => {
    const entry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      nama: data.nama,
      jenjang: data.jenjang,
      inputs: {
        pendaftaran: data.pendaftaran,
        spp: data.spp,
        biayaSemester: data.biayaSemester,
        durasi: data.durasi,
        kenaikan: data.kenaikan,
      },
      totalBiaya: calc.totalBiaya,
      totalKenaikan: calc.totalKenaikan,
    };
    const next = [entry, ...readHistory()].slice(0, MAX_HISTORY);
    if (writeHistory(next)) renderHistory(next);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { errors, data } = validate();
    showErrors(errors);
    if (Object.keys(errors).length) {
      hideResult();
      return;
    }
    const calc = calculate(data);
    window.clearTimeout(resultTimer);
    resultSkeleton.hidden = false;
    resultContent.hidden = true;
    resultSection.hidden = false;
    renderResult(data, calc);
    resultSection.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
    if (reduceMotion.matches) revealResult();
    else resultTimer = window.setTimeout(revealResult, RESULT_LOADING_MS);
    saveHistory(data, calc);
  });

  form.addEventListener("input", (event) => {
    const name = event.target && event.target.name;
    if (!name) return;
    if (RUPIAH_FIELDS.includes(name)) {
      const input = event.target;
      const raw = input.value;
      const caret = input.selectionStart;
      const digitsBefore = typeof caret === "number" ? countDigits(raw.slice(0, caret)) : null;
      const formatted = formatRupiahInput(raw);
      if (formatted !== raw) {
        input.value = formatted;
        if (typeof caret === "number" && document.activeElement === input) {
          const position = caretAfterDigits(formatted, digitsBefore);
          input.setSelectionRange(position, position);
        }
      }
    }
    setFieldError(name, "");
    syncSummary();
  });

  form.addEventListener("change", (event) => {
    if (event.target && event.target.name === "jenjang") {
      updateSppLabel();
      setFieldError("jenjang", "");
      syncSummary();
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      Object.keys(fields).forEach((name) => setFieldError(name, ""));
      if (summary) summary.hidden = true;
      if (summaryList) summaryList.replaceChildren();
      updateSppLabel();
      hideResult();
      if (fields.nama) fields.nama.focus();
    });
  }

  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", () => {
      if (!window.confirm("Hapus semua riwayat simulasi?")) return;
      if (writeHistory([])) renderHistory([]);
    });
  }

  updateSppLabel();
  renderHistory(readHistory());
})();
