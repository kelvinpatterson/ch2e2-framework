(function() => {
  const STORAGE_KEY = 'ch2e2-final-5files';
  const FALLBACK_STORAGE_KEY = 'ch2e2_strict_structure';
  const DENSITY_STORAGE_KEY = 'ch2e2-shell-compact';

  const VANTAGES = {
    self: {
      id: 'self',
      label: 'Self — Direct Day-to-Day Vantage',
      description: 'Reflects how consistently you experience and practice each quality in your own daily work.',
    },
    collaborator: {
      id: 'collaborator',
      label: 'Collaborator — Shared Working Vantage',
      description: 'Reflects how each quality shows up across shared deliverables, reviews, and joint commitments.',
    },
    lead: {
      id: 'lead',
      label: 'Team Lead — Cross-Workflow Vantage',
      description: 'Reflects how each quality holds up across team coordination, pacing, and stakeholder alignment.',
    },
  };

  const VIEWPOINTS = [
    {
      id: 'daily_execution',
      label: 'Daily Execution',
      prompt: 'How reliably does this quality appear during routine tasks and active work?',
    },
    {
      id: 'decision_friction',
      label: 'Decision Friction',
      prompt: 'How well does this quality hold when priorities compete or trade-offs are unclear?',
    },
    {
      id: 'shared_accountability',
      label: 'Shared Accountability',
      prompt: 'How clear and dependable is follow-through across team members and stakeholders?',
    },
  ];

  const QUALITIES = [
    {
      id: 'cooperation',
      name: 'Cooperation',
      weight: 1.0,
      subtitle: 'Shared ownership, transparent dependencies, and reliable follow-through across work.',
      habit: 'Confirm shared next steps and owners before closing any sync.',
    },
    {
      id: 'honour',
      name: 'Honour',
      weight: 1.5,
      subtitle: 'Integrity under pressure, keeping commitments visible, and crediting contributions openly.',
      habit: 'Flag scope or commitment changes within 24 hours of noticing risk.',
    },
    {
      id: 'harmony',
      name: 'Harmony',
      weight: 1.0,
      subtitle: 'Constructive pacing, psychological safety, and resolving friction before tension builds.',
      habit: 'Run a 5-minute "clear the air early" check whenever friction surfaces.',
    },
    {
      id: 'endurance',
      name: 'Endurance',
      weight: 1.5,
      subtitle: 'Sustainable cadence, steady follow-through over long cycles, and protected focus.',
      habit: 'Cap daily deep-work blocks and protect one recovery buffer each day.',
    },
    {
      id: 'enthusiasm',
      name: 'Enthusiasm',
      weight: 1.0,
      subtitle: 'Constructive curiosity, momentum on meaningful problems, and shared energy.',
      habit: 'Share one concrete win or learning in every weekly check-in.',
    },
  ];

  function createDefaultScores() {
    const scores = {};
    QUALITIES.forEach((q) => {
      scores[q.id] = {};
      VIEWPOINTS.forEach((vp) => {
        scores[q.id][vp.id] = 3;
      });
    });
    return scores;
  }

  function createDefaultState() {
    return {
      vantage: 'self',
      activeViewpoints: VIEWPOINTS.map((vp) => vp.id),
      activeQualityIndex: 0,
      completedQualities: [],
      scores: createDefaultScores(),
      isCompact: false,
    };
  }

  function sanitizeNumber(val, fallback = 3) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(5, Math.max(1, Math.round(num)));
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') {
      return base;
    }

    const vantage = VANTAGES[raw.vantage] ? raw.vantage : base.vantage;

    const validVpIds = VIEWPOINTS.map((v) => v.id);
    let activeViewpoints = Array.isArray(raw.activeViewpoints)
      ? raw.activeViewpoints.filter((id) => validVpIds.includes(id))
      : base.activeViewpoints.slice();
    if (activeViewpoints.length === 0) {
      activeViewpoints = validVpIds.slice();
    }

    const rawIdx =
      typeof raw.activeQualityIndex === 'number'
        ? raw.activeQualityIndex
        : typeof raw.activeFactorIndex === 'number'
        ? raw.activeFactorIndex
        : 0;
    const activeQualityIndex = Math.min(
      QUALITIES.length - 1,
      Math.max(0, Math.floor(Number.isFinite(rawIdx) ? rawIdx : 0))
    );

    const validQualityIds = QUALITIES.map((q) => q.id);
    const rawCompleted = Array.isArray(raw.completedQualities)
      ? raw.completedQualities
      : Array.isArray(raw.completedFactors)
      ? raw.completedFactors
      : [];
    const completedQualities = Array.from(
      new Set(rawCompleted.filter((id) => validQualityIds.includes(id)))
    );

    const scores = createDefaultScores();
    if (raw.scores && typeof raw.scores === 'object') {
      QUALITIES.forEach((q) => {
        const qScoreObj = raw.scores[q.id];
        if (qScoreObj && typeof qScoreObj === 'object') {
          VIEWPOINTS.forEach((vp) => {
            scores[q.id][vp.id] = sanitizeNumber(qScoreObj[vp.id], 3);
          });
        }
      });
    }

    let isCompact = Boolean(raw.isCompact);
    try {
      const densityPref = localStorage.getItem(DENSITY_STORAGE_KEY);
      if (densityPref === 'true' || densityPref === 'false') {
        isCompact = densityPref === 'true';
      }
    } catch (_) {
      // Ignore storage read errors
    }

    return {
      vantage,
      activeViewpoints,
      activeQualityIndex,
      completedQualities,
      scores,
      isCompact,
    };
  }

  function loadState() {
    try {
      const primaryRaw = localStorage.getItem(STORAGE_KEY);
      if (primaryRaw) {
        return normalizeState(JSON.parse(primaryRaw));
      }
    } catch (_) {
      // Fall through to fallback key
    }

    try {
      const fallbackRaw = localStorage.getItem(FALLBACK_STORAGE_KEY);
      if (fallbackRaw) {
        const migrated = normalizeState(JSON.parse(fallbackRaw));
        saveState(migrated);
        return migrated;
      }
    } catch (_) {
      // Fall through to default state
    }

    return createDefaultState();
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      localStorage.setItem(DENSITY_STORAGE_KEY, String(Boolean(nextState.isCompact)));
    } catch (_) {
      // Ignore storage write errors
    }
  }

  let state = loadState();
  let completionBanner = null;

  function getQualityAverage(qualityId) {
    const activeIds = state.activeViewpoints.length > 0
      ? state.activeViewpoints
      : VIEWPOINTS.map((v) => v.id);
    const qScores = state.scores[qualityId] || {};
    const sum = activeIds.reduce((acc, vpId) => acc + sanitizeNumber(qScores[vpId], 3), 0);
    return Number((sum / activeIds.length).toFixed(2));
  }

  function getWeightedIndex() {
    let weightedSum = 0;
    let totalWeight = 0;
    QUALITIES.forEach((q) => {
      const avg = getQualityAverage(q.id);
      weightedSum += avg * q.weight;
      totalWeight += q.weight;
    });
    return Number((weightedSum / totalWeight).toFixed(2));
  }

  function getRatingLabel(score) {
    if (score >= 4.5) return 'Exemplified';
    if (score >= 3.75) return 'Consistent';
    if (score >= 2.75) return 'Developing';
    if (score >= 1.75) return 'Inconsistent';
    return 'Needs Attention';
  }

  function applyShellDensity() {
    const shell = document.getElementById('app-shell');
    const header = document.getElementById('app-header');
    const btn = document.getElementById('btn-toggle-shell-density');

    if (shell) {
      shell.classList.toggle('is-compact', state.isCompact);
    }
    if (header) {
      header.classList.toggle('is-compact', state.isCompact);
    }
    if (btn) {
      btn.setAttribute('aria-pressed', String(state.isCompact));
      btn.textContent = state.isCompact ? 'Full View' : 'Compact View';
    }
  }

  function setCompletionBanner(previousQualityName, currentQuality, currentIndex) {
    if (!previousQualityName || !currentQuality || currentQuality.name === previousQualityName) {
      completionBanner = null;
      return;
    }
    completionBanner = `✓ Completed ${previousQualityName} — Now on ${currentQuality.name} (${currentIndex + 1} of ${QUALITIES.length})`;
  }

  function clearCompletionBanner() {
    completionBanner = null;
  }

  function navigateToQuality(targetIndex) {
    const boundedIndex = Math.min(QUALITIES.length - 1, Math.max(0, targetIndex));
    const currentIndex = state.activeQualityIndex;

    if (boundedIndex === currentIndex) {
      clearCompletionBanner();
      renderAll();
      return;
    }

    const previousQuality = QUALITIES[currentIndex];
    const nextQuality = QUALITIES[boundedIndex];

    if (!state.completedQualities.includes(previousQuality.id)) {
      state.completedQualities.push(previousQuality.id);
    }

    state.activeQualityIndex = boundedIndex;
    setCompletionBanner(previousQuality.name, nextQuality, boundedIndex);
    saveState(state);
    renderAll();
  }

  function renderVantageAndViewpoints() {
    const select = document.getElementById('observer-vantage-select');
    const desc = document.getElementById('vantage-description');
    const filtersContainer = document.getElementById('viewpoint-filters');

    if (select) {
      select.value = state.vantage;
    }
    if (desc && VANTAGES[state.vantage]) {
      desc.textContent = VANTAGES[state.vantage].description;
    }

    if (filtersContainer) {
      filtersContainer.innerHTML = '';
      VIEWPOINTS.forEach((vp) => {
        const isActive = state.activeViewpoints.includes(vp.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(isActive));
        btn.className = isActive
          ? 'px-3 py-1.5 rounded-full text-xs font-semibold bg-[#1E4F4C] text-white border border-[#1E4F4C] cursor-pointer transition-colors'
          : 'px-3 py-1.5 rounded-full text-xs font-medium bg-[#FAF9F5] text-[#526069] border border-[#D8D5CB] hover:border-[#1E4F4C] cursor-pointer transition-colors';
        btn.textContent = isActive ? `✓ ${vp.label}` : vp.label;

        btn.addEventListener('click', () => {
          if (state.activeViewpoints.includes(vp.id)) {
            if (state.activeViewpoints.length === 1) {
              return;
            }
            state.activeViewpoints = state.activeViewpoints.filter((id) => id !== vp.id);
          } else {
            state.activeViewpoints = VIEWPOINTS
              .map((item) => item.id)
              .filter((id) => state.activeViewpoints.includes(id) || id === vp.id);
          }
          clearCompletionBanner();
          saveState(state);
          renderAll();
        });

        filtersContainer.appendChild(btn);
      });
    }
  }

  function renderQualityTabs() {
    const tabBar = document.getElementById('quality-tab-bar');
    if (!tabBar) return;

    tabBar.innerHTML = '';
    QUALITIES.forEach((q, idx) => {
      const isCurrent = idx === state.activeQualityIndex;
      const isCompleted = state.completedQualities.includes(q.id);
      const avg = getQualityAverage(q.id);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(isCurrent));
      btn.className = isCurrent
        ? 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#172026] text-white shadow-2xs cursor-pointer transition-colors'
        : 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white text-[#3E4C54] border border-[#D8D5CB] hover:border-[#1E4F4C] cursor-pointer transition-colors';

      const statusMark = isCompleted ? ' ✓' : '';
      btn.textContent = `${idx + 1}. ${q.name} (${avg.toFixed(1)})${statusMark}`;

      btn.addEventListener('click', () => {
        navigateToQuality(idx);
      });

      tabBar.appendChild(btn);
    });
  }

  function renderActiveQualityCard() {
    const idx = state.activeQualityIndex;
    const quality = QUALITIES[idx] || QUALITIES[0];
    const avg = getQualityAverage(quality.id);

    const titleEl = document.getElementById('active-quality-title');
    const weightBadge = document.getElementById('active-quality-weight-badge');
    const avgBadge = document.getElementById('active-quality-average-badge');
    const subtitleEl = document.getElementById('active-quality-subtitle');
    const topCueEl = document.getElementById('top-instructional-cue');
    const slidersContainer = document.getElementById('quality-viewpoint-sliders');
    const habitEl = document.getElementById('active-quality-habit');
    const stepCueEl = document.getElementById('quality-step-cue');
    const prevBtn = document.getElementById('btn-prev-quality');
    const nextBtn = document.getElementById('btn-next-quality');

    if (titleEl) {
      titleEl.textContent = `${idx + 1}. ${quality.name}`;
    }

    if (weightBadge) {
      const isPriority = quality.weight > 1.0;
      weightBadge.textContent = isPriority ? `${quality.weight.toFixed(1)}× Priority Weight` : '1.0× Standard Weight';
      weightBadge.className = isPriority
        ? 'text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#EAF2F1] text-[#1E4F4C] border border-[#C6DDD9]'
        : 'text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#F6F5F0] text-[#526069] border border-[#E2DFD5]';
    }

    if (avgBadge) {
      avgBadge.textContent = `Average: ${avg.toFixed(2)} / 5.00 · ${getRatingLabel(avg)}`;
    }

    if (subtitleEl) {
      subtitleEl.textContent = quality.subtitle;
    }

    if (topCueEl) {
      topCueEl.textContent = `Quality ${idx + 1} of ${QUALITIES.length} · Rate each selected viewpoint below, then tap Next Quality.`;
    }

    if (slidersContainer) {
      slidersContainer.innerHTML = '';
      const activeVps = VIEWPOINTS.filter((vp) => state.activeViewpoints.includes(vp.id));
      activeVps.forEach((vp) => {
        const currentScore = sanitizeNumber(state.scores[quality.id]?.[vp.id], 3);
        const row = document.createElement('div');
        row.className = 'rounded-xl border border-[#EAE7DE] bg-[#FAF9F5] p-3.5 space-y-2';

        const header = document.createElement('div');
        header.className = 'flex items-center justify-between gap-2';

        const labelGroup = document.createElement('div');
        const vpTitle = document.createElement('div');
        vpTitle.className = 'text-sm font-semibold text-[#172026]';
        vpTitle.textContent = vp.label;
        const vpPrompt = document.createElement('p');
        vpPrompt.className = 'text-xs text-[#526069]';
        vpPrompt.textContent = vp.prompt;
        labelGroup.appendChild(vpTitle);
        labelGroup.appendChild(vpPrompt);

        const valBadge = document.createElement('span');
        valBadge.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-white border border-[#D8D5CB] text-[#1E4F4C] shrink-0';
        valBadge.textContent = `${currentScore} / 5`;

        header.appendChild(labelGroup);
        header.appendChild(valBadge);

        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '1';
        slider.max = '5';
        slider.step = '1';
        slider.value = String(currentScore);
        slider.setAttribute('aria-label', `${quality.name} — ${vp.label}`);
        slider.className = 'w-full accent-[#1E4F4C] cursor-pointer';

        slider.addEventListener('input', (e) => {
          const nextVal = sanitizeNumber(e.target.value, 3);
          state.scores[quality.id][vp.id] = nextVal;
          clearCompletionBanner();
          saveState(state);
          renderSummaryAndPentad();
          renderQualityTabs();
          valBadge.textContent = `${nextVal} / 5`;
          if (avgBadge) {
            const updatedAvg = getQualityAverage(quality.id);
            avgBadge.textContent = `Average: ${updatedAvg.toFixed(2)} / 5.00 · ${getRatingLabel(updatedAvg)}`;
          }
        });

        row.appendChild(header);
        row.appendChild(slider);
        slidersContainer.appendChild(row);
      });
    }

    if (habitEl) {
      habitEl.textContent = quality.habit;
    }

    if (stepCueEl) {
      if (completionBanner) {
        stepCueEl.textContent = completionBanner;
        stepCueEl.classList.remove('hidden');
      } else {
        stepCueEl.textContent = '';
        stepCueEl.classList.add('hidden');
      }
    }

    if (prevBtn) {
      prevBtn.disabled = idx === 0;
    }
    if (nextBtn) {
      const isLast = idx === QUALITIES.length - 1;
      nextBtn.textContent = isLast ? 'Complete & Review →' : 'Next Quality →';
    }
  }

  function renderPentadChart() {
    const svg = document.getElementById('pentad-svg');
    if (!svg) return;

    const cx = 280;
    const cy = 236;
    const outerMaxRadius = 122;
    const innerMaxRadius = 108;
    const minX = 32;
    const maxX = 528;

    const clampX = (x) => Math.min(maxX, Math.max(minX, x));

    const getPoint = (index, radius) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / QUALITIES.length;
      const rawX = cx + radius * Math.cos(angle);
      const rawY = cy + radius * Math.sin(angle);
      return {
        x: Number(clampX(rawX).toFixed(2)),
        y: Number(rawY.toFixed(2)),
      };
    };

    const ringLevels = [0.2, 0.4, 0.6, 0.8, 1.0];
    const gridPolygons = ringLevels
      .map((ratio) => {
        const pts = QUALITIES.map((_, i) => {
          const p = getPoint(i, outerMaxRadius * ratio);
          return `${p.x},${p.y}`;
        }).join(' ');
        return `<polygon points="${pts}" fill="none" stroke="#DCD8CE" stroke-width="1" stroke-dasharray="${ratio === 1 ? 'none' : '3 3'}" />`;
      })
      .join('');

    const axes = QUALITIES.map((_, i) => {
      const p = getPoint(i, outerMaxRadius);
      return `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="#E3DFD5" stroke-width="1" />`;
    }).join('');

    const valuePoints = QUALITIES.map((q, i) => {
      const avg = getQualityAverage(q.id);
      const ratio = Math.min(1, Math.max(0.08, avg / 5));
      return getPoint(i, innerMaxRadius * ratio);
    });

    const valuePolygonStr = valuePoints.map((p) => `${p.x},${p.y}`).join(' ');

    const valueDots = valuePoints
      .map((p, i) => {
        const q = QUALITIES[i];
        const avg = getQualityAverage(q.id);
        return `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#1E4F4C" stroke="#FFFFFF" stroke-width="1.5"><title>${q.name}: ${avg.toFixed(2)} / 5.00</title></circle>`;
      })
      .join('');

    const labels = QUALITIES.map((q, i) => {
      const avg = getQualityAverage(q.id);
      const labelRadius = outerMaxRadius + 30;
      const p = getPoint(i, labelRadius);
      let anchor = 'middle';
      if (p.x < cx - 14) anchor = 'end';
      else if (p.x > cx + 14) anchor = 'start';

      const weightTag = q.weight > 1.0 ? ' (1.5×)' : '';
      return `
        <text x="${p.x}" y="${p.y}" text-anchor="${anchor}" dominant-baseline="central" fill="#172026" font-size="11.5" font-weight="600">
          ${q.name}${weightTag}
          <tspan x="${p.x}" dy="14" fill="#1E4F4C" font-size="11" font-weight="700">${avg.toFixed(2)}</tspan>
        </text>
      `;
    }).join('');

    svg.innerHTML = `
      ${gridPolygons}
      ${axes}
      <polygon points="${valuePolygonStr}" fill="rgba(30, 79, 76, 0.22)" stroke="#1E4F4C" stroke-width="2.25" />
      ${valueDots}
      ${labels}
    `;
  }

  function renderDiagnosticCards() {
    const grid = document.getElementById('diagnostic-cards-grid');
    const headline = document.getElementById('diagnostic-headline');
    const weightedBadge = document.getElementById('overall-weighted-score-badge');
    const completedBadge = document.getElementById('completed-qualities-badge');

    const weightedIndex = getWeightedIndex();
    if (weightedBadge) {
      weightedBadge.textContent = `Weighted Index: ${weightedIndex.toFixed(2)} / 5.00`;
    }
    if (completedBadge) {
      completedBadge.textContent = `${state.completedQualities.length} of ${QUALITIES.length} Completed`;
    }
    if (headline) {
      const vantageLabel = VANTAGES[state.vantage]?.label.split('—')[0].trim() || 'Self';
      headline.textContent = `Vantage: ${vantageLabel} · Weighted Index ${weightedIndex.toFixed(2)} / 5.00 (${getRatingLabel(weightedIndex)})`;
    }

    if (!grid) return;
    grid.innerHTML = '';

    QUALITIES.forEach((q) => {
      const avg = getQualityAverage(q.id);
      const status = getRatingLabel(avg);
      const weightLabel = q.weight > 1.0 ? `${q.weight.toFixed(1)}× Priority` : '1.0× Standard';

      const card = document.createElement('div');
      card.className = 'rounded-xl border border-[#E5E2D7] bg-[#FAF9F5] p-3.5 space-y-1.5';

      card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-semibold text-[#172026]">${q.name}</span>
          <span class="text-xs font-bold text-[#1E4F4C]">${avg.toFixed(2)} / 5.00</span>
        </div>
        <div class="flex items-center justify-between text-[11px] text-[#526069]">
          <span>Status: ${status}</span>
          <span>${weightLabel}</span>
        </div>
        <p class="text-xs text-[#3E4C54] leading-snug pt-0.5">
          2-Week Habit: ${q.habit}
        </p>
      `;

      grid.appendChild(card);
    });
  }

  function renderSummaryAndPentad() {
    renderPentadChart();
    renderDiagnosticCards();
  }

  function renderAll() {
    applyShellDensity();
    renderVantageAndViewpoints();
    renderQualityTabs();
    renderActiveQualityCard();
    renderSummaryAndPentad();
  }

  function buildPlainTextReport() {
    const weightedIndex = getWeightedIndex();
    const vantageName = VANTAGES[state.vantage]?.label || state.vantage;
    const activeVpLabels = VIEWPOINTS
      .filter((vp) => state.activeViewpoints.includes(vp.id))
      .map((vp) => vp.label)
      .join(', ');

    const lines = [
      'CH²E² (CHI) VALUES-ALIGNMENT DIAGNOSTIC REPORT',
      '=============================================',
      `Observer Vantage: ${vantageName}`,
      `Active Viewpoints: ${activeVpLabels}`,
      `Weighted Alignment Index: ${weightedIndex.toFixed(2)} / 5.00 (${getRatingLabel(weightedIndex)})`,
      `Completed Qualities: ${state.completedQualities.length} of ${QUALITIES.length}`,
      '',
      'QUALITY SCORES & TWO-WEEK HABITS',
      '--------------------------------',
    ];

    QUALITIES.forEach((q, idx) => {
      const avg = getQualityAverage(q.id);
      const weightNote = q.weight > 1.0 ? `${q.weight.toFixed(1)}x Priority` : '1.0x Standard';
      lines.push(`${idx + 1}. ${q.name} — Average: ${avg.toFixed(2)} / 5.00 (${getRatingLabel(avg)}) [${weightNote}]`);
      VIEWPOINTS.filter((vp) => state.activeViewpoints.includes(vp.id)).forEach((vp) => {
        const sc = sanitizeNumber(state.scores[q.id]?.[vp.id], 3);
        lines.push(`   - ${vp.label}: ${sc} / 5`);
      });
      lines.push(`   - 2-Week Habit: ${q.habit}`);
      lines.push('');
    });

    return lines.join('\n');
  }

  function escapeRtf(text) {
    return String(text)
      .replace(/\\/g, '\\\\')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/\n/g, '\\par\n');
  }

  function downloadWordRtf() {
    const plain = buildPlainTextReport();
    const rtfContent = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\f0\\fs22 ${escapeRtf(plain)}}`;
    const blob = new Blob([rtfContent], { type: 'application/rtf;charset=utf-8' });
    triggerDownload(blob, 'ch2e2-diagnostic-report.rtf');
  }

  function exportPlainText() {
    const plain = buildPlainTextReport();
    const blob = new Blob([plain], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, 'ch2e2-diagnostic-report.txt');
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openPdfPreviewModal() {
    const modal = document.getElementById('pdf-preview-modal');
    const body = document.getElementById('pdf-preview-body');
    if (!modal || !body) return;
    body.textContent = buildPlainTextReport();
    modal.classList.remove('hidden');
  }

  function closePdfPreviewModal() {
    const modal = document.getElementById('pdf-preview-modal');
    if (!modal) return;
    modal.classList.add('hidden');
  }

  function bindEvents() {
    const densityBtn = document.getElementById('btn-toggle-shell-density');
    if (densityBtn) {
      densityBtn.addEventListener('click', () => {
        state.isCompact = !state.isCompact;
        clearCompletionBanner();
        saveState(state);
        applyShellDensity();
      });
    }

    const resetBtn = document.getElementById('btn-reset-checkin');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state = createDefaultState();
        clearCompletionBanner();
        saveState(state);
        renderAll();
      });
    }

    const vantageSelect = document.getElementById('observer-vantage-select');
    if (vantageSelect) {
      vantageSelect.addEventListener('change', (e) => {
        const nextVantage = e.target.value;
        if (VANTAGES[nextVantage]) {
          state.vantage = nextVantage;
          clearCompletionBanner();
          saveState(state);
          renderVantageAndViewpoints();
          renderSummaryAndPentad();
        }
      });
    }

    const prevBtn = document.getElementById('btn-prev-quality');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        navigateToQuality(state.activeQualityIndex - 1);
      });
    }

    const nextBtn = document.getElementById('btn-next-quality');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.activeQualityIndex < QUALITIES.length - 1) {
          navigateToQuality(state.activeQualityIndex + 1);
        } else {
          const currentQ = QUALITIES[state.activeQualityIndex];
          if (currentQ && !state.completedQualities.includes(currentQ.id)) {
            state.completedQualities.push(currentQ.id);
          }
          clearCompletionBanner();
          saveState(state);
          renderAll();
          const diagEl = document.getElementById('diagnostic-cards-grid');
          if (diagEl) {
            diagEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      });
    }

    const txtBtn = document.getElementById('btn-export-txt');
    if (txtBtn) txtBtn.addEventListener('click', exportPlainText);

    const rtfBtn = document.getElementById('btn-export-rtf');
    if (rtfBtn) rtfBtn.addEventListener('click', downloadWordRtf);

    const pdfBtn = document.getElementById('btn-preview-pdf');
    if (pdfBtn) pdfBtn.addEventListener('click', openPdfPreviewModal);

    const closePdfBtn = document.getElementById('btn-close-pdf-modal');
    if (closePdfBtn) closePdfBtn.addEventListener('click', closePdfPreviewModal);

    const printBtn = document.getElementById('btn-print-report');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }

    const modal = document.getElementById('pdf-preview-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          closePdfPreviewModal();
        }
      });
    }
  }

  function initApp() {
    bindEvents();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();