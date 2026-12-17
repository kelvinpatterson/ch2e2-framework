(function () {
  const STORAGE_KEY = "ch2e2_checkin_state_v8";

  const QUALITIES = [
    {
      id: "cooperation",
      name: "Cooperation",
      weight: 1.0,
      summary: "Working together as equals and sharing effort across everyday work, projects, duties, and responsibilities.",
      habitTitle: "10-minute shared-goal check before starting",
      habitText:
        "For the next two weeks, before starting shared work or projects, take 10 minutes to confirm who is doing what, what support is needed, and what done looks like. Check back in after two weeks to see if repeated back-and-forth drops."
    },
    {
      id: "honour",
      name: "Honour",
      weight: 1.5,
      summary: "Keeping commitments clear, reliable, and steady across duties and responsibilities.",
      habitTitle: "3-minute commitment reset when dates or scope shift",
      habitText:
        "For the next two weeks, whenever a deadline or scope shifts on shared work or projects, take three minutes to name the change out loud, confirm who owns the next step, and agree on the updated date before moving on. Check back in after two weeks to see if expectations feel clearer."
    },
    {
      id: "harmony",
      name: "Harmony",
      weight: 1.0,
      summary: "Working through differences smoothly without letting unspoken strain build up.",
      habitTitle: "Clear the air early",
      habitText:
        "Over the next two weeks, instead of letting a disagreement or unclear request sit unspoken until it turns into tension or a rigid rule, hold a 5-minute \"clear the air early\" check whenever different viewpoints appear. Name the exact sticking point, ask \"What would make this work smoothly across the work?\" and agree on one shared step before moving on. Check in again in two weeks to see if friction eased."
    },
    {
      id: "endurance",
      name: "Endurance",
      weight: 1.5,
      summary: "Sustaining steady pace and follow-through across ongoing duties and responsibilities over time.",
      habitTitle: "Daily stopping point and request cap during busy stretches",
      habitText:
        "For the next two weeks, set a clear daily stopping point and cap non-urgent requests during peak work windows so ongoing projects and duties hold a sustainable pace. Check back in after two weeks to see if fatigue and late-cycle rushes ease."
    },
    {
      id: "enthusiasm",
      name: "Enthusiasm",
      weight: 1.0,
      summary: "Carrying genuine energy and care into daily work, projects, duties, and responsibilities.",
      habitTitle: "Protect one block of meaningful work each week",
      habitText:
        "For the next two weeks, protect one focused block each week for meaningful work or projects and trim one low-value status check-in so energy stays grounded in real progress. Check back in after two weeks to see if daily momentum feels lighter."
    }
  ];

  const VANTAGES = [
    {
      key: "personally",
      label: "Personally",
      phrase: "personally",
      groupActor: "your own daily work, projects, duties, and responsibilities"
    },
    {
      key: "team",
      label: "Within Your Team",
      phrase: "within your team",
      groupActor: "the team does or promises"
    },
    {
      key: "department",
      label: "Within Your Department",
      phrase: "within your department",
      groupActor: "the department does or promises"
    },
    {
      key: "organization",
      label: "Within Your Organization",
      phrase: "within your organization",
      groupActor: "the organization does or promises"
    }
  ];

  function defaultRatings() {
    const obj = {};
    QUALITIES.forEach((q) => {
      obj[q.id] = { personally: 4, team: 4, department: 4, organization: 4 };
    });
    return obj;
  }

  function createDefaultState() {
    return {
      beforeCheckInDismissed: false,
      activeQualityIndex: 0,
      completedQualities: [],
      compactView: false,
      ratings: defaultRatings()
    };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return createDefaultState();
      const parsed = JSON.parse(saved);
      const base = createDefaultState();
      if (!parsed || typeof parsed !== "object") return base;

      base.beforeCheckInDismissed = Boolean(parsed.beforeCheckInDismissed);

      if (typeof parsed.activeQualityIndex === "number") {
        base.activeQualityIndex = Math.max(
          0,
          Math.min(QUALITIES.length - 1, parsed.activeQualityIndex)
        );
      }

      if (Array.isArray(parsed.completedQualities)) {
        base.completedQualities = parsed.completedQualities.filter((id) =>
          QUALITIES.some((q) => q.id === id)
        );
      }

      base.compactView = Boolean(parsed.compactView);

      QUALITIES.forEach((q) => {
        const sourceScores = parsed.ratings && parsed.ratings[q.id] ? parsed.ratings[q.id] : {};
        VANTAGES.forEach((v) => {
          const val = Number(sourceScores[v.key]);
          if (Number.isFinite(val) && val >= 1 && val <= 6) {
            base.ratings[q.id][v.key] = val;
          }
        });
      });

      return base;
    } catch (_) {
      return createDefaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors in restricted environments
    }
  }

  function formatStrainStatement(vantage, qualityName) {
    if (vantage.key === "personally") {
      return `From where you sit—personally—you sense strain in ${qualityName} resulting from what you do personally across your work, projects, duties, and responsibilities.`;
    }
    return `From where you sit—${vantage.phrase}—you sense strain in ${qualityName} resulting from what you do personally and what ${vantage.groupActor}.`;
  }

  function getQualityAverage(qualityId) {
    const r = state.ratings[qualityId];
    const sum = VANTAGES.reduce((acc, v) => acc + Number(r[v.key] || 4), 0);
    return sum / VANTAGES.length;
  }

  function getLowestVantageForQuality(qualityId) {
    const r = state.ratings[qualityId];
    let lowest = VANTAGES[0];
    let lowestVal = Number(r[lowest.key] || 4);
    VANTAGES.slice(1).forEach((v) => {
      const val = Number(r[v.key] || 4);
      if (val < lowestVal) {
        lowest = v;
        lowestVal = val;
      }
    });
    return { vantage: lowest, score: lowestVal };
  }

  function getRankedQualities() {
    return QUALITIES.map((q) => {
      const avg = getQualityAverage(q.id);
      const strainIndex = (6 - avg) * q.weight;
      const lowest = getLowestVantageForQuality(q.id);
      return {
        quality: q,
        avg,
        strainIndex,
        lowestVantage: lowest.vantage,
        lowestScore: lowest.score
      };
    }).sort((a, b) => b.strainIndex - a.strainIndex);
  }

  function renderBeforeCheckIn() {
    const panel = document.getElementById("before-checkin-panel");
    if (!panel) return;
    panel.hidden = Boolean(state.beforeCheckInDismissed);
  }

  function renderTabs() {
    const tabsEl = document.getElementById("quality-tabs");
    if (!tabsEl) return;
    tabsEl.innerHTML = "";

    QUALITIES.forEach((q, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quality-tab" + (idx === state.activeQualityIndex ? " is-active" : "");
      const doneMark = state.completedQualities.includes(q.id) ? " ✓" : "";
      btn.textContent = `${q.name}${doneMark}`;
      btn.addEventListener("click", () => {
        state.beforeCheckInDismissed = true;
        state.activeQualityIndex = idx;
        saveState();
        renderAll();
      });
      tabsEl.appendChild(btn);
    });
  }

  function renderActiveQuality() {
    const panelEl = document.getElementById("active-quality-panel");
    const cueEl = document.getElementById("quality-step-cue");
    if (!panelEl) return;

    const q = QUALITIES[state.activeQualityIndex];
    const qRatings = state.ratings[q.id];
    const weightBadge = q.weight > 1 ? ` (${q.weight}× priority weight)` : "";

    panelEl.innerHTML = `
      <div class="eyebrow">Quality ${state.activeQualityIndex + 1} of ${QUALITIES.length}${weightBadge}</div>
      <h2>${q.name}</h2>
      <p>${q.summary}</p>
      ${VANTAGES.map((v) => {
        const currentVal = qRatings[v.key];
        const buttons = [1, 2, 3, 4, 5, 6]
          .map(
            (n) =>
              `<button type="button" class="scale-btn${currentVal === n ? " is-selected" : ""}" data-vantage="${v.key}" data-val="${n}" aria-label="${v.label}: ${n} out of 6">${n}</button>`
          )
          .join("");
        return `
          <div class="vantage-row">
            <span class="vantage-label">From where you sit—${v.phrase}—how steady is ${q.name} across your work, projects, duties, and responsibilities?</span>
            <div class="scale-options">${buttons}</div>
          </div>
        `;
      }).join("")}
    `;

    panelEl.querySelectorAll(".scale-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.beforeCheckInDismissed = true;
        const vantageKey = btn.getAttribute("data-vantage");
        const val = Number(btn.getAttribute("data-val"));
        state.ratings[q.id][vantageKey] = val;
        if (!state.completedQualities.includes(q.id)) {
          state.completedQualities.push(q.id);
        }
        saveState();
        renderAll();
      });
    });

    if (cueEl) {
      const isConfirmed = state.completedQualities.includes(q.id);
      cueEl.textContent = isConfirmed
        ? `${q.name} ratings saved for this check-in. Use Previous Quality or Next Quality below to continue.`
        : `Choose a rating (1–6) for each vantage point in ${q.name}, then use Previous Quality or Next Quality below.`;
    }
  }

  function renderPentad() {
    const svg = document.getElementById("pentad-svg");
    if (!svg) return;

    const cx = 280;
    const cy = 236;
    const baseMaxRadius = 114;

    const points = QUALITIES.map((q, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / QUALITIES.length;
      const avg = getQualityAverage(q.id);
      const ratio = Math.max(0.15, Math.min(1, avg / 6));
      const outerX = cx + baseMaxRadius * Math.cos(angle);
      const outerY = cy + baseMaxRadius * Math.sin(angle);
      const valX = cx + baseMaxRadius * ratio * Math.cos(angle);
      const valY = cy + baseMaxRadius * ratio * Math.sin(angle);

      const rawLabelX = cx + (baseMaxRadius + 34) * Math.cos(angle);
      const clampedX = Math.max(32, Math.min(528, rawLabelX));
      const labelY = cy + (baseMaxRadius + 30) * Math.sin(angle);

      let anchor = "middle";
      if (clampedX < cx - 20) anchor = "end";
      else if (clampedX > cx + 20) anchor = "start";

      return { q, outerX, outerY, valX, valY, clampedX, labelY, anchor };
    });

    const outerPoly = points.map((p) => `${p.outerX.toFixed(1)},${p.outerY.toFixed(1)}`).join(" ");
    const valuePoly = points.map((p) => `${p.valX.toFixed(1)},${p.valY.toFixed(1)}`).join(" ");
    const spokes = points
      .map((p) => `<line x1="${cx}" y1="${cy}" x2="${p.outerX.toFixed(1)}" y2="${p.outerY.toFixed(1)}" stroke="#cbd5e1" stroke-width="1" />`)
      .join("");
    const labels = points
      .map(
        (p) =>
          `<text x="${p.clampedX.toFixed(1)}" y="${p.labelY.toFixed(1)}" text-anchor="${p.anchor}" dominant-baseline="middle" fill="#18202c" font-size="13" font-weight="600">${p.q.name}</text>`
      )
      .join("");

    svg.innerHTML = `
      <polygon points="${outerPoly}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5" />
      ${spokes}
      <polygon points="${valuePoly}" fill="rgba(30, 78, 121, 0.25)" stroke="#1e4e79" stroke-width="2.5" />
      ${labels}
    `;
  }

  function buildDiagnosticCardsData() {
    const ranked = getRankedQualities();
    const primary = ranked[0];
    const secondary = ranked[1];

    const overviewCard = {
      title: "What You're Observing Across Your Check-In",
      body: `Across your work, projects, duties, and responsibilities, ${primary.quality.name} currently shows the strongest alignment strain. ${formatStrainStatement(primary.lowestVantage, primary.quality.name)}`,
      habitTitle: null,
      habitText: null
    };

    const primaryCard = {
      title: `Priority Focus: ${primary.quality.name}${primary.quality.weight > 1 ? " (1.5× Weight)" : ""}`,
      body: formatStrainStatement(primary.lowestVantage, primary.quality.name),
      habitTitle: `2-Week Test Habit — ${primary.quality.habitTitle}`,
      habitText: primary.quality.habitText
    };

    const secondaryCard = {
      title: `Secondary Quality to Watch: ${secondary.quality.name}${secondary.quality.weight > 1 ? " (1.5× Weight)" : ""}`,
      body: formatStrainStatement(secondary.lowestVantage, secondary.quality.name),
      habitTitle: `2-Week Test Habit — ${secondary.quality.habitTitle}`,
      habitText: secondary.quality.habitText
    };

    const nextStepCard = {
      title: "Next Step: One Small Two-Week Test",
      body: `Choose one recurring part of your work, projects, duties, or responsibilities and try ${primary.quality.habitTitle.toLowerCase()} for two weeks. Keep what makes everyday duties feel clearer and steadier, and drop anything that only adds extra steps.`,
      habitTitle: null,
      habitText: null
    };

    return [overviewCard, primaryCard, secondaryCard, nextStepCard];
  }

  function buildPlainTextReport() {
    const cards = buildDiagnosticCardsData();
    const lines = ["CH²E² VALUES-ALIGNMENT CHECK-IN REPORT", "======================================"];

    cards.forEach((c) => {
      lines.push("");
      lines.push(c.title);
      lines.push(c.body);
      if (c.habitTitle && c.habitText) {
        lines.push(`${c.habitTitle}: ${c.habitText}`);
      }
    });

    lines.push("");
    lines.push("Observer Vantage Check Across Qualities");
    QUALITIES.forEach((q) => {
      const lowest = getLowestVantageForQuality(q.id);
      lines.push(`- ${q.name}: ${formatStrainStatement(lowest.vantage, q.name)}`);
    });

    return lines.join("\n");
  }

  function renderDiagnosticCardsAndReport() {
    const cardsContainer = document.getElementById("diagnostic-cards");
    const plainTextEl = document.getElementById("plain-text-report");
    const cards = buildDiagnosticCardsData();

    if (cardsContainer) {
      cardsContainer.innerHTML = cards
        .map(
          (c) => `
            <article class="diagnostic-card">
              <h3>${c.title}</h3>
              <p>${c.body}</p>
              ${c.habitTitle ? `<p><strong>${c.habitTitle}:</strong> ${c.habitText}</p>` : ""}
            </article>
          `
        )
        .join("");
    }

    if (plainTextEl) {
      plainTextEl.textContent = buildPlainTextReport();
    }
  }

  function escapeRtf(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/\{/g, "\\{")
      .replace(/\}/g, "\\}");
  }

  function downloadWordRtf() {
    const plain = buildPlainTextReport();
    const paragraphs = plain
      .split("\n")
      .map((line) => (line.trim() === "" ? "\\par" : `\\par ${escapeRtf(line)}`))
      .join("\n");
    const rtfContent = `{\rtf1\ansi\deff0\n{\fonttbl{\f0 Arial;}}\n\f0\fs22\n${paragraphs}\n}`;

    const blob = new Blob([rtfContent], { type: "application/rtf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ch2e2-check-in-report.rtf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openPdfPreviewModal() {
    const modal = document.getElementById("pdf-preview-modal");
    const body = document.getElementById("pdf-preview-body");
    if (!modal || !body) return;

    const cards = buildDiagnosticCardsData();
    body.innerHTML = cards
      .map(
        (c) => `
          <div style="margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid #d5dce5;">
            <h4 style="margin:0 0 6px;">${c.title}</h4>
            <p style="margin:0 0 8px;">${c.body}</p>
            ${c.habitTitle ? `<p style="margin:0;"><strong>${c.habitTitle}:</strong> ${c.habitText}</p>` : ""}
          </div>
        `
      )
      .join("");

    modal.hidden = false;
  }

  function closePdfPreviewModal() {
    const modal = document.getElementById("pdf-preview-modal");
    if (modal) modal.hidden = true;
  }

  function syncViewMode() {
    const toggleBtn = document.getElementById("btn-toggle-app-shell");
    const shellEl = document.getElementById("app-shell");
    const headerEl = document.getElementById("app-header");
    const isCompact = Boolean(state.compactView);

    document.body.classList.toggle("is-compact", isCompact);
    if (shellEl) {
      shellEl.classList.toggle("is-compact", isCompact);
    }
    if (headerEl) {
      headerEl.classList.toggle("is-compact", isCompact);
    }
    if (toggleBtn) {
      toggleBtn.textContent = isCompact ? "Full View" : "Compact View";
      toggleBtn.setAttribute("aria-pressed", String(isCompact));
    }
  }

  function renderAll() {
    syncViewMode();
    renderBeforeCheckIn();
    renderTabs();
    renderActiveQuality();
    renderPentad();
    renderDiagnosticCardsAndReport();
  }

  function bindEvents() {
    const beginBtn = document.getElementById("btn-begin-checkin");
    if (beginBtn) {
      beginBtn.addEventListener("click", () => {
        state.beforeCheckInDismissed = true;
        saveState();
        renderBeforeCheckIn();
      });
    }

    const toggleBtn = document.getElementById("btn-toggle-app-shell");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        state.compactView = !state.compactView;
        saveState();
        syncViewMode();
      });
    }

    const prevBtn = document.getElementById("btn-prev-quality");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        state.beforeCheckInDismissed = true;
        state.activeQualityIndex = (state.activeQualityIndex - 1 + QUALITIES.length) % QUALITIES.length;
        saveState();
        renderAll();
      });
    }

    const nextBtn = document.getElementById("btn-next-quality");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        state.beforeCheckInDismissed = true;
        state.activeQualityIndex = (state.activeQualityIndex + 1) % QUALITIES.length;
        saveState();
        renderAll();
      });
    }

    const resetBtn = document.getElementById("btn-reset-state");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state = createDefaultState();
        saveState();
        renderAll();
      });
    }

    const copyBtn = document.getElementById("btn-copy-report");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const text = buildPlainTextReport();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
      });
    }

    const rtfBtn = document.getElementById("btn-export-rtf");
    if (rtfBtn) {
      rtfBtn.addEventListener("click", downloadWordRtf);
    }

    const pdfBtn = document.getElementById("btn-preview-pdf");
    if (pdfBtn) {
      pdfBtn.addEventListener("click", openPdfPreviewModal);
    }

    const closePdfBtn = document.getElementById("btn-close-pdf");
    if (closePdfBtn) {
      closePdfBtn.addEventListener("click", closePdfPreviewModal);
    }

    const printPdfBtn = document.getElementById("btn-print-pdf");
    if (printPdfBtn) {
      printPdfBtn.addEventListener("click", () => window.print());
    }
  }

  bindEvents();
  renderAll();
})();