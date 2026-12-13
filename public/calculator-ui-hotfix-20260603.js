(() => {
  const unitFamilies = {
    weight: [
      { value: "mg", label: "mg", toBase: 0.000001 },
      { value: "g", label: "g", toBase: 0.001 },
      { value: "kg", label: "kg", toBase: 1 },
      { value: "oz", label: "oz", toBase: 0.028349523125 },
      { value: "lb", label: "lb", toBase: 0.45359237 },
      { value: "stone", label: "st", toBase: 6.35029318 }
    ],
    length: [
      { value: "mm", label: "mm", toBase: 0.1 },
      { value: "cm", label: "cm", toBase: 1 },
      { value: "m", label: "m", toBase: 100 },
      { value: "km", label: "km", toBase: 100000 },
      { value: "in", label: "in", toBase: 2.54 },
      { value: "ft", label: "ft", toBase: 30.48 },
      { value: "yd", label: "yd", toBase: 91.44 },
      { value: "mi", label: "mi", toBase: 160934.4 }
    ]
  };

  const unitAliases = {
    lbs: "lb",
    pound: "lb",
    pounds: "lb",
    inch: "in",
    inches: "in",
    foot: "ft",
    feet: "ft",
    meter: "m",
    meters: "m",
    metre: "m",
    metres: "m",
    kilometer: "km",
    kilometers: "km",
    kilometre: "km",
    kilometres: "km",
    mile: "mi",
    miles: "mi"
  };

  const supportedUnits = new Map();
  Object.entries(unitFamilies).forEach(([family, options]) => {
    options.forEach((option) => supportedUnits.set(option.value, { family, ...option }));
  });

  const enhancedUnitInputs = [];
  const labelCache = new Map();

  const normalizeUnit = (raw) => {
    const unit = String(raw || "").trim().toLowerCase();
    return unitAliases[unit] || unit;
  };

  const getUnitMeta = (raw) => supportedUnits.get(normalizeUnit(raw)) || null;
  const cleanText = (value) => String(value || "").replace(/\s+/g, " ").trim();

  const getFieldLabel = (fieldId) => {
    if (!fieldId) return "";
    if (labelCache.has(fieldId)) return labelCache.get(fieldId);
    const label = cleanText(document.querySelector(`[data-field-label="${fieldId}"] .generic-field-text`)?.textContent);
    labelCache.set(fieldId, label);
    return label;
  };

  const withBaseUnit = (units, baseUnit) => {
    const normalizedBase = normalizeUnit(baseUnit);
    const normalizedUnits = units.map(normalizeUnit);
    const ordered = normalizedBase && supportedUnits.has(normalizedBase)
      ? [normalizedBase, ...normalizedUnits.filter((unit) => unit !== normalizedBase)]
      : normalizedUnits;
    return Array.from(new Set(ordered));
  };

  const resolveAllowedUnits = (fieldId, baseUnit) => {
    const unitMeta = getUnitMeta(baseUnit);
    if (!unitMeta) return null;

    const text = `${getFieldLabel(fieldId)} ${fieldId}`.toLowerCase();

    if (!text || /\b(from unit|to unit|unit|factor|precision)\b/.test(text)) return null;

    if (/distance driven/.test(text)) {
      return withBaseUnit(["km", "mi"], baseUnit);
    }

    if (/section width/.test(text)) {
      return withBaseUnit(["mm", "cm", "in"], baseUnit);
    }

    if (/foot length|waist|neck|hip|band measurement|bust|chest/.test(text)) {
      return withBaseUnit(["cm", "in"], baseUnit);
    }

    if (/\b(length|width|depth|thickness)\b/.test(text)) {
      return withBaseUnit(["ft", "in", "yd", "m", "cm"], baseUnit);
    }

    if (/\bdistance\b/.test(text)) {
      return unitMeta.value === "km" || unitMeta.value === "mi"
        ? withBaseUnit(["km", "mi"], baseUnit)
        : withBaseUnit(["ft", "m", "cm", "in", "yd"], baseUnit);
    }

    if (/parent \d height|current child height|child height|\bheight\b/.test(text)) {
      return withBaseUnit(["cm", "ft", "in"], baseUnit);
    }

    if (/weight lifted|body weight|pre-pregnancy weight|\bweight\b/.test(text)) {
      return withBaseUnit(["kg", "lb"], baseUnit);
    }

    if (/\bmass\b/.test(text)) {
      return withBaseUnit(["kg", "g", "lb", "oz"], baseUnit);
    }

    return null;
  };

  const getStepDecimals = (step) => {
    const text = String(step || "").trim();
    if (!text || text === "any") return null;
    const parts = text.split(".");
    return parts[1] ? parts[1].length : 0;
  };

  const roundToStep = (value, step) => {
    const decimals = getStepDecimals(step);
    if (decimals === null) return value;
    return Number(value.toFixed(Math.min(decimals, 6)));
  };

  const formatNumber = (value, step) => {
    if (!Number.isFinite(value)) return "";
    const decimals = getStepDecimals(step);
    if (decimals !== null) return Number(value.toFixed(Math.min(decimals, 6))).toString();
    const abs = Math.abs(value);
    const precision = abs >= 100 ? 1 : abs >= 10 ? 2 : 3;
    return Number(value.toFixed(precision)).toString();
  };

  const convertUnit = (value, fromUnit, toUnit) => {
    const from = getUnitMeta(fromUnit);
    const to = getUnitMeta(toUnit);
    if (!from || !to || from.family !== to.family) return value;
    return (value * from.toBase) / to.toBase;
  };

  const dispatchFieldUpdate = (input) => {
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const syncAllVisibleUnitInputs = () => {
    enhancedUnitInputs.forEach(({ baseInput, visibleInput, select, baseUnit }) => {
      if (!(baseInput instanceof HTMLInputElement) || !(visibleInput instanceof HTMLInputElement)) return;
      if (document.activeElement === visibleInput) return;
      if (baseInput.value === "") {
        visibleInput.value = "";
        return;
      }
      const baseValue = Number(baseInput.value);
      if (!Number.isFinite(baseValue)) return;
      visibleInput.value = formatNumber(convertUnit(baseValue, baseUnit, select.value), visibleInput.step || baseInput.step);
    });
  };

  const enhanceUnitInputs = () => {
    document.querySelectorAll(".generic-input-wrap[data-suffix]").forEach((wrap) => {
      if (!(wrap instanceof HTMLElement) || wrap.dataset.unitHotfixReady === "1") return;
      if (wrap.closest("[data-generic-calculator]")?.dataset.mode === "arch-dedicated") return;
      const baseUnit = normalizeUnit(wrap.dataset.suffix);
      const unitMeta = getUnitMeta(baseUnit);
      if (!unitMeta) return;

      const baseInput = wrap.querySelector('input[data-field]');
      if (!(baseInput instanceof HTMLInputElement) || baseInput.type !== "number") return;
      const allowedUnits = resolveAllowedUnits(baseInput.dataset.field, baseUnit);
      if (!allowedUnits || allowedUnits.length < 2) return;

      wrap.dataset.unitHotfixReady = "1";
      wrap.classList.add("has-unit-select");

      const visibleInput = baseInput.cloneNode(false);
      if (!(visibleInput instanceof HTMLInputElement)) return;
      visibleInput.removeAttribute("data-field");
      visibleInput.removeAttribute("name");
      visibleInput.classList.add("generic-unit-display-input");
      visibleInput.value = baseInput.value;
      visibleInput.autocomplete = "off";

      const select = document.createElement("select");
      select.className = "generic-unit-select";
      allowedUnits.map((unit) => getUnitMeta(unit)).filter(Boolean).forEach((option) => {
        const node = document.createElement("option");
        node.value = option.value;
        node.textContent = option.label;
        select.appendChild(node);
      });
      select.value = baseUnit;
      select.setAttribute("aria-label", "Change unit");

      baseInput.type = "hidden";
      baseInput.classList.add("generic-unit-base-input");
      baseInput.setAttribute("aria-hidden", "true");
      baseInput.tabIndex = -1;

      wrap.appendChild(visibleInput);
      wrap.appendChild(select);

      const syncBaseFromVisible = () => {
        const raw = visibleInput.value.trim();
        if (!raw) {
          baseInput.value = "";
          dispatchFieldUpdate(baseInput);
          return;
        }
        const numeric = Number(raw);
        if (!Number.isFinite(numeric)) return;
        const converted = roundToStep(convertUnit(numeric, select.value, baseUnit), baseInput.step);
        baseInput.value = String(converted);
        dispatchFieldUpdate(baseInput);
      };

      visibleInput.addEventListener("input", syncBaseFromVisible);
      visibleInput.addEventListener("change", syncBaseFromVisible);
      baseInput.addEventListener("input", () => window.setTimeout(syncAllVisibleUnitInputs, 0));
      baseInput.addEventListener("change", () => window.setTimeout(syncAllVisibleUnitInputs, 0));
      select.addEventListener("change", () => {
        if (baseInput.value === "") {
          visibleInput.value = "";
          return;
        }
        const numeric = Number(baseInput.value);
        if (!Number.isFinite(numeric)) return;
        visibleInput.value = formatNumber(convertUnit(numeric, baseUnit, select.value), visibleInput.step || baseInput.step);
        visibleInput.focus();
        visibleInput.select();
      });

      enhancedUnitInputs.push({ baseInput, visibleInput, select, baseUnit });
    });

    window.setTimeout(syncAllVisibleUnitInputs, 0);
  };

  const enhanceDateInputs = () => {
    if (typeof window.flatpickr !== "function") return;

    document.querySelectorAll(".generic-input-wrap.is-date-wrap").forEach((wrap) => {
      if (!(wrap instanceof HTMLElement)) return;
      const input = wrap.querySelector('input[data-field]');
      if (!(input instanceof HTMLInputElement) || input.dataset.dateHotfixReady === "1") return;
      input.dataset.dateHotfixReady = "1";

      if (input._flatpickr) return;

      const picker = window.flatpickr(input, {
        allowInput: true,
        altFormat: "M j, Y",
        altInput: true,
        dateFormat: "Y-m-d",
        disableMobile: true,
        monthSelectorType: "dropdown",
        onChange: () => {
          dispatchFieldUpdate(input);
        },
        onReady: (_selectedDates, _dateStr, instance) => {
          if (!(instance.altInput instanceof HTMLInputElement)) return;
          instance.altInput.classList.add("generic-date-display");
          instance.altInput.setAttribute("aria-label", input.getAttribute("aria-label") || "Date");
        }
      });

      wrap.addEventListener("click", (event) => {
        if (event.target instanceof HTMLElement && event.target.closest(".flatpickr-calendar")) return;
        picker.open();
      });
    });
  };

  const init = () => {
    const calcRoot = document.querySelector("[data-generic-calculator]");
    if (calcRoot instanceof HTMLElement && calcRoot.dataset.engine) {
      try {
        const engineData = JSON.parse(calcRoot.dataset.engine);
        if (!engineData.assignments || engineData.assignments.length === 0) return;
      } catch { return; }
    }
    enhanceUnitInputs();
    enhanceDateInputs();
    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.closest("[data-clear-calculator], [data-reload-calculator]")) return;
      window.setTimeout(syncAllVisibleUnitInputs, 0);
    });
    document.addEventListener("reset", () => {
      window.setTimeout(syncAllVisibleUnitInputs, 0);
    }, true);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
