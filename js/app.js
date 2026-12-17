(function () {
  const STORAGE_KEY = 'ch2e2_checkin_state_v8';
  const COMPACT_ENTER_Y = 80;
  const COMPACT_EXIT_Y = 24;

  // Priority order for tie-breaking: 1.5x qualities first, then remaining CH2E2 order
  const PRIORITY_ORDER = ['honour', 'endurance', 'cooperation', 'harmony', 'enthusiasm'];

  const PERSPECTIVES = [
    {
      id: 'insideOut',
      primaryTitle: 'You',
      roleLabel: 'Doing the Work · Your Day-to-Day Reality',
      shortLabel: 'You',
      spatialPhrase: 'from where you sit',
      color: '#c2410c',
      fill: 'rgba(194, 65, 12, 0.16)',
      chipBg: '#fff7ed',
      chipBorder: '#fdba74',
      description: 'What you see from your seat about daily workflows, support, and getting real work done.',
    },
    {
      id: 'insiderSeam',
      primaryTitle: 'Your Team',
      roleLabel: 'Working Together · Immediate Handoffs & Support',
      shortLabel: 'Your Team',
      spatialPhrase: 'within your team',
      color: '#15803d',
      fill: 'rgba(21, 128, 61, 0.16)',
      chipBg: '#f0fdf4',
      chipBorder: '#86efac',
      description: 'How your immediate team shares the load, handles handoffs, and backs each other up.',
    },
    {
      id: 'outsideIn',
      primaryTitle: 'Your Department',
      roleLabel: 'Working in the Middle · Rules, Metrics & Service',
      shortLabel: 'Your Department',
      spatialPhrase: 'across your department',
      color: '#1d4ed8',
      fill: 'rgba(29, 78, 216, 0.14)',
      chipBg: '#eff6ff',
      chipBorder: '#93c5fd',
      description: 'Where department priorities, metrics, and everyday service meet across teams and customers.',
    },
    {
      id: 'leadership',
      primaryTitle: 'Leadership / Organization',
      roleLabel: 'Stated Promise · Targets, Policy & Public Image',
      shortLabel: 'Organization',
      spatialPhrase: 'across the broader organization',
      color: '#6d28d9',
      fill: 'rgba(109, 40, 217, 0.14)',
      chipBg: '#f5f3ff',
      chipBorder: '#c4b5fd',
      description: 'What leadership and the organization state as priorities, policies, and outward promises.',
    },
  ];

  // Five CH2E2 Qualities in CH2E2 spelling order (C -> H -> H -> E -> E)
  const QUALITIES = [
    {
      id: 'cooperation',
      code: 'C',
      name: 'Cooperation',
      weight: 1.0,
      isAnchor: false,
      subtitle: 'Helping each other solve problems rather than passing delays or extra work onto the next person.',
      prompts: {
        insideOut: 'From your seat: Do you get the help and cooperation you need to get work done cleanly?',
        insiderSeam: 'With your team: Do teammates step in and share the load instead of passing delays along?',
        outsideIn: 'Across your department: Do different groups coordinate smoothly rather than pushing friction onto others?',
        leadership: 'Across leadership / organization: Are priorities and incentives set up to support shared follow-through?',
      },
    },
    {
      id: 'honour',
      code: 'H',
      name: 'Honour',
      weight: 1.5,
      isAnchor: true,
      subtitle: 'Matching everyday decisions and actions to what is promised—even when chasing numbers on paper looks better.',
      prompts: {
        insideOut: 'From your seat: Can you stand behind what is promised without cutting corners?',
        insiderSeam: 'With your team: Do everyday team decisions match the commitments made to others?',
        outsideIn: 'Across your department: Does daily work follow through on what is promised in practice?',
        leadership: 'Across leadership / organization: Do everyday actions and decisions match stated values and promises?',
      },
    },
    {
      id: 'harmony',
      code: 'H',
      name: 'Harmony',
      weight: 1.0,
      isAnchor: false,
      subtitle: 'Resolving disagreements and tricky cases smoothly without rigid rules or gridlock getting in the way.',
      prompts: {
        insideOut: 'From your seat: Can you raise questions or tricky cases early without getting stuck in gridlock?',
        insiderSeam: 'With your team: Can your team work through disagreements and edge cases constructively?',
        outsideIn: 'Across your department: Do processes leave room to solve real issues smoothly instead of creating bottlenecks?',
        leadership: 'Across leadership / organization: Does leadership balance clear standards with practical problem-solving?',
      },
    },
    {
      id: 'endurance',
      code: 'E',
      name: 'Endurance',
      weight: 1.5,
      isAnchor: true,
      subtitle: 'Holding up under steady pressure over time without relying on late nights, burning out, or constant heroics.',
      prompts: {
        insideOut: 'From your seat: Is your day-to-day pace sustainable without constant strain?',
        insiderSeam: 'With your team: Can your team sustain good work over time without relying on last-minute heroics?',
        outsideIn: 'Across your department: Does daily work hold up steadily across busy stretches and shifting demands?',
        leadership: 'Across leadership / organization: Do timelines and expectations support a sustainable pace over time?',
      },
    },
    {
      id: 'enthusiasm',
      code: 'E',
      name: 'Enthusiasm',
      weight: 1.0,
      isAnchor: false,
      subtitle: 'Bringing real care and constructive energy to the work rather than just checking boxes or going through the motions.',
      prompts: {
        insideOut: 'From your seat: Do you bring real care and constructive energy to your day-to-day work?',
        insiderSeam: 'With your team: Does your team bring genuine care and energy rather than just going through the motions?',
        outsideIn: 'Across your department: Does everyday work feel attentive and engaged rather than purely mechanical?',
        leadership: 'Across leadership / organization: Does the work environment encourage genuine care and constructive energy?',
      },
    },
  ];

  function createDefaultState() {
    const scores = {};
    QUALITIES.forEach((q) => {
      scores[q.id] = {
        insideOut: 3,
        insiderSeam: 3,
        outsideIn: 3,
        leadership: 3,
      };
    });
    return {
      stage: 'welcome',
      context: '',
      activeQualityIndex: 0,
      completedQualities: {},
      selectedLenses: {
        insideOut: true,
        insiderSeam: true,
        outsideIn: true,
        leadership: true,
      },
      visiblePerspectives: {
        insideOut: true,
        insiderSeam: true,
        outsideIn: true,
        leadership: true,
      },
      shellCollapsed: false,
      tableFlipped: false,
      tablePinned: false,
      scores,
    };
  }

  function migrateLoadedState(parsed) {
    const defaults = createDefaultState();
    if (!parsed || typeof parsed !== 'object' || !parsed.scores) {
      return defaults;
    }

    const migratedScores = {};
    QUALITIES.forEach((q) => {
      const incomingRow = parsed.scores[q.id] || {};
      migratedScores[q.id] = {
        insideOut: Number(incomingRow.insideOut) || 3,
        insiderSeam: Number(incomingRow.insiderSeam) || 3,
        outsideIn: Number(incomingRow.outsideIn) || 3,
        leadership: Number(incomingRow.leadership) || 3,
      };
    });

    const activeIdx =
      typeof parsed.activeQualityIndex === 'number'
        ? parsed.activeQualityIndex
        : typeof parsed.activeFactorIndex === 'number'
        ? parsed.activeFactorIndex
        : 0;

    const completedMap =
      parsed.completedQualities && typeof parsed.completedQualities === 'object'
        ? parsed.completedQualities
        : parsed.completedFactors && typeof parsed.completedFactors === 'object'
        ? parsed.completedFactors
        : {};

    return {
      ...defaults,
      ...parsed,
      activeQualityIndex: Math.max(0, Math.min(QUALITIES.length - 1, activeIdx)),
      completedQualities: { ...completedMap },
      selectedLenses: {
        ...defaults.selectedLenses,
        ...(parsed.selectedLenses || {}),
      },
      visiblePerspectives: {
        ...defaults.visiblePerspectives,
        ...(parsed.visiblePerspectives || {}),
      },
      scores: migratedScores,
    };
  }

  let state = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      state = migrateLoadedState(JSON.parse(raw));
    }
  } catch (e) {
    state = createDefaultState();
  }

  function saveState() {
    try {
      const payload = {
        ...state,
        activeFactorIndex: state.activeQualityIndex,
        completedFactors: state.completedQualities,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function getActiveCircles() {
    const chosen = PERSPECTIVES.filter((p) => state.selectedLenses[p.id]);
    return chosen.length > 0 ? chosen : [PERSPECTIVES[0]];
  }

  function formatSpatialPhraseList(circles) {
    if (!circles || circles.length === 0) return 'from where you sit';
    const phrases = circles.map((c) => c.spatialPhrase);
    if (phrases.length === 1) return phrases[0];
    if (phrases.length === 2) return `${phrases[0]} and ${phrases[1]}`;
    return `${phrases.slice(0, -1).join(', ')}, and ${phrases[phrases.length - 1]}`;
  }

  function priorityRank(qualityId) {
    const idx = PRIORITY_ORDER.indexOf(qualityId);
    return idx === -1 ? PRIORITY_ORDER.length : idx;
  }

  // DOM References
  const appHeader = document.getElementById('app-header');
  const appHeaderProgressStrip = document.getElementById('app-header-progress-strip');
  const appFooter = document.getElementById('app-footer');
  const btnToggleCompactView = document.getElementById('btn-toggle-compact-view');
  const wizardProgressBar = document.getElementById('app-header-progress-wrap');
  const stageWelcome = document.getElementById('stage-welcome');
  const stageLenses = document.getElementById('stage-lenses');
  const stageQualities = document.getElementById('stage-qualities');
  const stageGenerating = document.getElementById('stage-generating');
  const stageResults = document.getElementById('stage-results');

  const contextInput = document.getElementById('context-input');
  const step1LensGrid = document.getElementById('step1-lens-grid');
  const qualityTabsEl = document.getElementById('quality-tabs');
  const activeQualityCard = document.getElementById('active-quality-card');
  const qualityStepBadge = document.getElementById('quality-step-badge');
  const qualityAnchorBadge = document.getElementById('quality-anchor-badge');
  const qualityTitle = document.getElementById('quality-title');
  const qualitySubtitle = document.getElementById('quality-subtitle');
  const qualityTopCue = document.getElementById('quality-top-cue');
  const qualityStepCue = document.getElementById('quality-step-cue');
  const perspectivesContainer = document.getElementById('perspectives-container');
  const btnPrevQuality = document.getElementById('btn-prev-quality');
  const btnNextQuality = document.getElementById('btn-next-quality');

  const legendTogglesEl = document.getElementById('legend-toggles');
  const pentadSvg = document.getElementById('pentad-svg');
  const metricWeightedAvg = document.getElementById('metric-weighted-avg');
  const metricMaxGap = document.getElementById('metric-max-gap');
  const metricMaxGapName = document.getElementById('metric-max-gap-name');
  const metricTopQuality = document.getElementById('metric-top-quality');
  const insightsContainer = document.getElementById('insights-container');
  const scoreMatrixHead = document.getElementById('score-matrix-head');
  const scoreMatrixBody = document.getElementById('score-matrix-body');

  const primaryCardTitle = document.getElementById('primary-card-title');
  const primaryCardDesc = document.getElementById('primary-card-desc');
  const btnFlipView = document.getElementById('btn-flip-view');
  const flipEyeIcon = document.getElementById('flip-eye-icon');
  const flipLabel = document.getElementById('flip-label');
  const flipBadge = document.getElementById('flip-badge');
  const btnPinTable = document.getElementById('btn-pin-table');
  const pinLabel = document.getElementById('pin-label');
  const pinNoticeBanner = document.getElementById('pin-notice-banner');
  const pinNoticeText = document.getElementById('pin-notice-text');
  const frameMapView = document.getElementById('frame-map-view');
  const frameTableView = document.getElementById('frame-table-view');
  const btnAccordionToggle = document.getElementById('btn-accordion-toggle');
  const accordionChevron = document.getElementById('accordion-chevron');
  const accordionLabel = document.getElementById('accordion-label');
  const toastBanner = document.getElementById('toast-banner');

  const pdfModal = document.getElementById('pdf-preview-modal');
  const pdfModalBody = document.getElementById('pdf-modal-body');

  let isHeaderCompact = false;
  let scrollTicking = false;

  function syncHeaderToken() {
    if (!appHeader) return;
    const h = Math.ceil(appHeader.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--app-header-height', `${h}px`);
  }

  function applyShellCollapseState(collapsed, notify = false) {
    state.shellCollapsed = !!collapsed;
    saveState();

    if (appHeaderProgressStrip) {
      appHeaderProgressStrip.classList.toggle('hidden', state.shellCollapsed);
    }
    if (appFooter) {
      appFooter.classList.toggle('hidden', state.shellCollapsed);
    }
    if (btnToggleCompactView) {
      btnToggleCompactView.setAttribute('aria-pressed', String(!!state.shellCollapsed));
      btnToggleCompactView.textContent = state.shellCollapsed ? 'Full View' : 'Compact View';
    }

    if (state.shellCollapsed && isHeaderCompact && appHeader) {
      isHeaderCompact = false;
      appHeader.classList.remove('is-compact');
    } else if (!state.shellCollapsed) {
      updateHeaderCompactOnScroll();
    }

    syncHeaderToken();
    if (notify) {
      showToast(
        state.shellCollapsed
          ? 'Compact View enabled for extra vertical screen space'
          : 'Full View restored'
      );
    }
  }

  function updateHeaderCompactOnScroll() {
    if (!appHeader || state.shellCollapsed) return;
    const y = window.scrollY || 0;
    if (!isHeaderCompact && y > COMPACT_ENTER_Y) {
      isHeaderCompact = true;
      appHeader.classList.add('is-compact');
      syncHeaderToken();
    } else if (isHeaderCompact && y < COMPACT_EXIT_Y) {
      isHeaderCompact = false;
      appHeader.classList.remove('is-compact');
      syncHeaderToken();
    }
  }

  if (btnToggleCompactView) {
    btnToggleCompactView.addEventListener('click', () => {
      applyShellCollapseState(!state.shellCollapsed, true);
    });
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(() => {
        updateHeaderCompactOnScroll();
        scrollTicking = false;
      });
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    syncHeaderToken();
    if (state.stage === 'results') {
      renderPentadChart();
    }
  }, { passive: true });

  window.addEventListener('orientationchange', () => setTimeout(() => {
    syncHeaderToken();
    if (state.stage === 'results') {
      renderPentadChart();
    }
  }, 120), { passive: true });

  if (appHeader && 'ResizeObserver' in window) {
    new ResizeObserver(syncHeaderToken).observe(appHeader);
  }

  let toastTimer = null;
  function showToast(message) {
    toastBanner.textContent = message;
    toastBanner.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastBanner.classList.add('hidden');
    }, 3200);
  }

  function getEyeIconSvg(isOpen, color) {
    if (isOpen) {
      return `
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      `;
    }
    return `
      <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="#4a4f57" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.4 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
        <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3.6 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
        <line x1="2" y1="2" x2="22" y2="22"/>
      </svg>
    `;
  }

  function renderWizardProgress() {
    const steps = [
      { id: 'welcome', label: '0. Welcome' },
      { id: 'lenses', label: '1. Lenses' },
      { id: 'qualities', label: '2. 5 Qualities' },
      { id: 'results', label: '3. Results' },
    ];
    const currentIdx = steps.findIndex((s) => s.id === state.stage);

    wizardProgressBar.innerHTML = steps
      .map((s, idx) => {
        const isCurrent = s.id === state.stage;
        const isPast = idx < currentIdx;
        return `
          <button
            type="button"
            data-jump-stage="${s.id}"
            class="py-1.5 px-2 rounded-lg text-[11px] font-bold text-center truncate transition cursor-pointer ${
              isCurrent
                ? 'bg-[#111315] text-white'
                : isPast
                ? 'bg-[#e8e6de] text-[#111315] hover:bg-[#dedbd0]'
                : 'bg-white text-[#4a4f57] border border-[#e2e0d8]'
            }"
          >
            ${s.label}
          </button>
        `;
      })
      .join('');

    wizardProgressBar.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-jump-stage');
        state.stage = target;
        saveState();
        renderStage();
      });
    });
  }

  function renderStage() {
    renderWizardProgress();
    stageWelcome.classList.add('hidden');
    stageLenses.classList.add('hidden');
    stageQualities.classList.add('hidden');
    stageGenerating.classList.add('hidden');
    stageResults.classList.add('hidden');

    if (state.stage === 'welcome') {
      stageWelcome.classList.remove('hidden');
    } else if (state.stage === 'lenses') {
      renderStep1Lenses();
      stageLenses.classList.remove('hidden');
    } else if (state.stage === 'qualities') {
      renderQualityTabs();
      renderActiveQuality();
      stageQualities.classList.remove('hidden');
    } else if (state.stage === 'results') {
      renderResultsStage();
      stageResults.classList.remove('hidden');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(syncHeaderToken, 60);
  }

  function showCompletionScreen() {
    stageWelcome.classList.add('hidden');
    stageLenses.classList.add('hidden');
    stageQualities.classList.add('hidden');
    stageResults.classList.add('hidden');
    stageGenerating.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderStep1Lenses() {
    step1LensGrid.innerHTML = PERSPECTIVES.map((p) => {
      const isSelected = !!state.selectedLenses[p.id];
      return `
        <button
          type="button"
          role="switch"
          aria-checked="${isSelected}"
          data-select-lens="${p.id}"
          style="${isSelected ? `background-color:${p.chipBg}; border-color:${p.chipBorder};` : ''}"
          class="p-4 rounded-2xl border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
            isSelected ? 'shadow-sm' : 'bg-[#faf9f6] border-[#e2e0d8] hover:bg-[#f2f0e8]'
          }"
        >
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full shrink-0" style="background:${p.color}"></span>
              <span class="text-base font-extrabold text-[#111315]">${p.primaryTitle}</span>
            </div>
            <div class="text-xs font-medium text-[#4a4f57]">
              ${p.roleLabel}
            </div>
            <p class="text-xs text-[#4a4f57] pt-1 leading-relaxed">
              ${p.description}
            </p>
          </div>
          <span
            class="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold border ${
              isSelected
                ? 'bg-[#111315] text-white border-[#111315]'
                : 'bg-white text-transparent border-[#cbd5e1]'
            }"
          >
            ✓
          </span>
        </button>
      `;
    }).join('');

    step1LensGrid.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-select-lens');
        const currentlySelected = Object.values(state.selectedLenses).filter(Boolean).length;
        if (state.selectedLenses[id] && currentlySelected <= 1) {
          showToast('Keep at least one lens selected for your check-in');
          return;
        }
        state.selectedLenses[id] = !state.selectedLenses[id];
        state.visiblePerspectives[id] = state.selectedLenses[id];
        saveState();
        renderStep1Lenses();
      });
    });
  }

  function renderQualityTabs() {
    const activeCircles = getActiveCircles();
    qualityTabsEl.innerHTML = QUALITIES.map((q, idx) => {
      const isActive = idx === state.activeQualityIndex;
      const isDone = !!state.completedQualities[q.id];
      const sum = activeCircles.reduce((acc, p) => acc + state.scores[q.id][p.id], 0);
      const avg = (sum / activeCircles.length).toFixed(1);

      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive}"
          data-quality-index="${idx}"
          class="px-1.5 py-2 rounded-xl text-center transition border cursor-pointer ${
            isActive
              ? 'bg-[#111315] text-white border-[#111315] shadow-sm'
              : isDone
              ? 'bg-[#f0fdf4] text-[#111315] border-[#bbf7d0]'
              : 'bg-[#f8f7f4] text-[#111315] border-transparent hover:bg-[#efede6]'
          }"
        >
          <div class="text-[11px] sm:text-xs font-extrabold truncate">
            ${isDone && !isActive ? '✓ ' : ''}${q.name}
          </div>
          <div class="font-mono-num text-[10px] mt-0.5 ${isActive ? 'text-gray-300' : 'text-[#4a4f57]'}">
            ${avg} / 5${q.isAnchor ? ' · 1.5×' : ''}
          </div>
        </button>
      `;
    }).join('');

    qualityTabsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.completedQualities[QUALITIES[state.activeQualityIndex].id] = true;
        state.activeQualityIndex = Number(btn.getAttribute('data-quality-index'));
        saveState();
        renderQualityTabs();
        renderActiveQuality(QUALITIES[state.activeQualityIndex].name);
      });
    });
  }

  function renderActiveQuality(justCompletedName = null) {
    const quality = QUALITIES[state.activeQualityIndex];
    const activeCircles = getActiveCircles();

    qualityStepBadge.textContent = `Quality ${state.activeQualityIndex + 1} of ${QUALITIES.length}`;
    qualityTitle.textContent = `${quality.name} (${quality.code})`;
    qualitySubtitle.textContent = quality.subtitle;

    if (quality.isAnchor) {
      qualityAnchorBadge.classList.remove('hidden');
    } else {
      qualityAnchorBadge.classList.add('hidden');
    }

    if (qualityTopCue) {
      qualityTopCue.textContent = `Quality ${state.activeQualityIndex + 1} of ${QUALITIES.length} · Rate each selected lens below, then tap Next Quality.`;
    }

    if (justCompletedName) {
      if (qualityStepCue) {
        qualityStepCue.textContent = `✓ Completed ${justCompletedName} — Now on ${quality.name} (${state.activeQualityIndex + 1} of ${QUALITIES.length})`;
        qualityStepCue.classList.remove('hidden');
      }
      activeQualityCard.classList.remove('factor-card-flash');
      void activeQualityCard.offsetWidth;
      activeQualityCard.classList.add('factor-card-flash');
    } else if (qualityStepCue) {
      qualityStepCue.textContent = '';
      qualityStepCue.classList.add('hidden');
    }

    perspectivesContainer.innerHTML = activeCircles
      .map((p) => {
        const val = state.scores[quality.id][p.id];
        return `
          <div class="bg-[#faf9f6] border border-[#e2e0d8] rounded-2xl p-4 transition hover:border-[#cfcbb8]">
            <div class="flex items-start justify-between gap-3 mb-1.5">
              <div>
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full inline-block" style="background:${p.color}"></span>
                  <span class="text-sm font-extrabold text-[#111315]">${p.primaryTitle}</span>
                  <span class="text-xs font-normal text-[#4a4f57]">· ${p.roleLabel}</span>
                </div>
                <p class="text-xs sm:text-sm text-[#32363c] mt-1.5 leading-relaxed">
                  ${quality.prompts[p.id]}
                </p>
              </div>
              <div
                class="font-mono-num text-sm font-extrabold px-2.5 py-1 rounded-lg bg-white border border-[#e2e0d8] shrink-0"
                style="color:${p.color}"
                id="val-badge-${p.id}"
              >
                ${val} / 5
              </div>
            </div>

            <div class="mt-3 flex items-center gap-3">
              <span class="text-[11px] font-mono-num text-[#4a4f57]">1</span>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value="${val}"
                aria-label="${quality.name} - ${p.primaryTitle}"
                data-perspective-id="${p.id}"
                style="--thumb-color:${p.color}"
                class="pentad-slider flex-1"
              />
              <span class="text-[11px] font-mono-num text-[#4a4f57]">5</span>
            </div>
          </div>
        `;
      })
      .join('');

    perspectivesContainer.querySelectorAll('input[type="range"]').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        const pId = e.target.getAttribute('data-perspective-id');
        const newVal = Number(e.target.value);
        state.scores[quality.id][pId] = newVal;
        const badge = document.getElementById(`val-badge-${pId}`);
        if (badge) badge.textContent = `${newVal} / 5`;
        saveState();
        renderQualityTabs();
      });
    });

    btnPrevQuality.textContent =
      state.activeQualityIndex === 0 ? '← Back to Lenses' : '← Previous Quality';
    btnNextQuality.textContent =
      state.activeQualityIndex === QUALITIES.length - 1
        ? 'Finish 5 Qualities →'
        : 'Next Quality →';
  }

  function syncCardAndTableLayout() {
    const isPinned = !!state.tablePinned;
    const isFlipped = !!state.tableFlipped;

    if (isPinned) {
      frameMapView.classList.remove('hidden');
      frameTableView.classList.remove('hidden');
      pinNoticeBanner.classList.remove('hidden');

      primaryCardTitle.textContent = 'Your Alignment Map & Numbers';
      primaryCardDesc.textContent =
        'Table is pinned below the map so you can compare shapes and scores together.';

      btnFlipView.setAttribute('aria-pressed', 'true');
      btnFlipView.className =
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-not-allowed bg-[#f1efe9] border-[#d4d1c7] text-[#4a4f57] opacity-75';
      flipEyeIcon.innerHTML = getEyeIconSvg(true, '#4a4f57');
      flipLabel.textContent = 'Numbers Table';
      flipBadge.textContent = 'Pinned';
      flipBadge.className =
        'text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#fef3c7] text-[#92400e]';

      btnPinTable.setAttribute('aria-pressed', 'true');
      btnPinTable.className =
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-[#111315] border-[#111315] text-white';
      pinLabel.textContent = 'Unpin Table';

      accordionChevron.style.transform = 'rotate(90deg)';
      accordionLabel.textContent = 'Collapse Numbers Table Below Map';
    } else {
      pinNoticeBanner.classList.add('hidden');

      if (isFlipped) {
        frameMapView.classList.add('hidden');
        frameTableView.classList.remove('hidden');
        primaryCardTitle.textContent = 'Check-In by the Numbers';
        primaryCardDesc.textContent =
          'Side-by-side scores across your selected lenses. Tap Hide or switch back to see the map.';

        btnFlipView.setAttribute('aria-pressed', 'true');
        btnFlipView.className =
          'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-[#eff6ff] border-[#93c5fd] text-[#111315]';
        flipEyeIcon.innerHTML = getEyeIconSvg(true, '#1d4ed8');
        flipLabel.textContent = 'Numbers Table';
        flipBadge.textContent = 'Hide';
        flipBadge.className =
          'text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white text-[#111315]';
      } else {
        frameMapView.classList.remove('hidden');
        frameTableView.classList.add('hidden');
        primaryCardTitle.textContent = 'Your Alignment Map';
        primaryCardDesc.textContent =
          'Gaps show friction; overlaps show alignment. Flip to Numbers or pin the table below.';

        btnFlipView.setAttribute('aria-pressed', 'false');
        btnFlipView.className =
          'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-[#f8f7f4] border-[#d4d1c7] text-[#111315] hover:bg-[#efede6]';
        flipEyeIcon.innerHTML = getEyeIconSvg(false, '#4a4f57');
        flipLabel.textContent = 'Numbers Table';
        flipBadge.textContent = 'Show';
        flipBadge.className =
          'text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#e6e3da] text-[#4a4f57]';
      }

      btnPinTable.setAttribute('aria-pressed', 'false');
      btnPinTable.className =
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-white border-[#d4d1c7] text-[#111315] hover:bg-[#f4f3ef]';
      pinLabel.textContent = 'Pin Table Below';

      accordionChevron.style.transform = 'rotate(0deg)';
      accordionLabel.textContent = 'Expand Check-In by the Numbers Below Map';
    }
  }

  function togglePinState() {
    state.tablePinned = !state.tablePinned;
    if (state.tablePinned) {
      state.tableFlipped = false;
    }
    saveState();
    syncCardAndTableLayout();
  }

  btnFlipView.addEventListener('click', () => {
    if (state.tablePinned) {
      pinNoticeBanner.classList.remove('hidden');
      pinNoticeText.textContent =
        'Flip is paused while the table is pinned below the map. Unpin first to switch views in one frame.';
      showToast('Table is pinned below the map — unpin to flip views');
      return;
    }
    state.tableFlipped = !state.tableFlipped;
    saveState();
    syncCardAndTableLayout();
  });

  btnPinTable.addEventListener('click', togglePinState);
  btnAccordionToggle.addEventListener('click', togglePinState);
  document.getElementById('btn-unpin-inline').addEventListener('click', () => {
    state.tablePinned = false;
    saveState();
    syncCardAndTableLayout();
  });

  function renderLegendToggles() {
    const activeCircles = getActiveCircles();
    legendTogglesEl.innerHTML = activeCircles
      .map((p) => {
        const isVisible = state.visiblePerspectives[p.id];
        const chipStyle = isVisible
          ? `background-color:${p.chipBg}; border-color:${p.chipBorder}; color:#111315;`
          : `background-color:#f1efe9; border-color:#d4d1c7; color:#4a4f57;`;

        return `
          <button
            type="button"
            aria-pressed="${isVisible}"
            data-toggle-perspective="${p.id}"
            style="${chipStyle}"
            class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer hover:brightness-[0.98]"
          >
            <span class="flex items-center gap-2 min-w-0">
              ${getEyeIconSvg(isVisible, p.color)}
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${isVisible ? p.color : '#8c9199'}"></span>
              <span class="text-xs font-bold truncate">${p.primaryTitle}</span>
            </span>
            <span class="text-[10px] font-bold uppercase tracking-wider shrink-0 px-1.5 py-0.5 rounded-md ${
              isVisible ? 'bg-white/85 text-[#111315]' : 'bg-[#e6e3da] text-[#4a4f57]'
            }">
              ${isVisible ? 'Shown' : 'Hidden'}
            </span>
          </button>
        `;
      })
      .join('');

    legendTogglesEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pId = btn.getAttribute('data-toggle-perspective');
        state.visiblePerspectives[pId] = !state.visiblePerspectives[pId];
        saveState();
        renderLegendToggles();
        renderPentadChart();
      });
    });
  }

  // Centered pentad geometry inside 560x440 viewBox with refined baseMaxRadius
  function renderPentadChart() {
    const isNarrowPortrait = window.innerWidth < 480;
    const cx = 280;
    const cy = 236;
    const baseMaxRadius = isNarrowPortrait ? 108 : 122;
    const labelOffset = isNarrowPortrait ? 18 : 22;
    const totalVertices = QUALITIES.length;
    const activeCircles = getActiveCircles();

    function getAngle(index) {
      return -Math.PI / 2 + (index * 2 * Math.PI) / totalVertices;
    }

    function polarToCartesian(index, radius) {
      const angle = getAngle(index);
      return {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
      };
    }

    let svgParts = [];

    for (let level = 1; level <= 5; level++) {
      const ringPoints = QUALITIES.map((q, idx) => {
        const r = (level / 5) * baseMaxRadius * q.weight;
        const pt = polarToCartesian(idx, r);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      }).join(' ');

      svgParts.push(`
        <polygon
          points="${ringPoints}"
          fill="${level === 5 ? '#ffffff' : 'none'}"
          stroke="${level === 5 ? '#cfcbb8' : '#e5e3dc'}"
          stroke-width="${level === 5 ? '1.5' : '1'}"
          stroke-dasharray="${level < 5 ? '3,3' : 'none'}"
        />
      `);
    }

    QUALITIES.forEach((q, idx) => {
      const outerRadius = baseMaxRadius * q.weight;
      const endPt = polarToCartesian(idx, outerRadius);
      const labelPt = polarToCartesian(idx, outerRadius + labelOffset + (q.isAnchor ? 4 : 0));

      svgParts.push(`
        <line
          x1="${cx}"
          y1="${cy}"
          x2="${endPt.x.toFixed(1)}"
          y2="${endPt.y.toFixed(1)}"
          stroke="${q.isAnchor ? '#d97706' : '#dcd9ce'}"
          stroke-width="${q.isAnchor ? '1.6' : '1'}"
        />
      `);

      if (q.isAnchor) {
        svgParts.push(`
          <circle cx="${endPt.x.toFixed(1)}" cy="${endPt.y.toFixed(1)}" r="4" fill="#d97706" />
        `);
      }

      let textAnchor = 'middle';
      if (labelPt.x < cx - 20) textAnchor = 'end';
      if (labelPt.x > cx + 20) textAnchor = 'start';

      const clampedX = Math.max(32, Math.min(528, labelPt.x));
      const clampedY = Math.max(28, Math.min(412, labelPt.y));

      svgParts.push(`
        <g>
          <text
            x="${clampedX.toFixed(1)}"
            y="${(clampedY - 2).toFixed(1)}"
            text-anchor="${textAnchor}"
            font-size="${isNarrowPortrait ? '11.5' : '12.5'}"
            font-weight="700"
            fill="#111315"
          >
            ${q.name}
          </text>
          <text
            x="${clampedX.toFixed(1)}"
            y="${(clampedY + 11).toFixed(1)}"
            text-anchor="${textAnchor}"
            font-size="10.5"
            font-weight="600"
            fill="${q.isAnchor ? '#b45309' : '#4a4f57'}"
          >
            ${q.isAnchor ? 'Foundation · 1.5×' : q.code}
          </text>
        </g>
      `);
    });

    activeCircles.forEach((p) => {
      if (!state.visiblePerspectives[p.id]) return;

      const coords = QUALITIES.map((q, idx) => {
        const score = state.scores[q.id][p.id];
        const radius = (score / 5) * baseMaxRadius * q.weight;
        return polarToCartesian(idx, radius);
      });

      const pointsAttr = coords.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');

      svgParts.push(`
        <polygon
          points="${pointsAttr}"
          fill="${p.fill}"
          stroke="${p.color}"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
      `);

      coords.forEach((pt) => {
        svgParts.push(`
          <circle
            cx="${pt.x.toFixed(1)}"
            cy="${pt.y.toFixed(1)}"
            r="4"
            fill="${p.color}"
            stroke="#ffffff"
            stroke-width="1.5"
          />
        `);
      });
    });

    svgParts.push(`<circle cx="${cx}" cy="${cy}" r="3" fill="#111315" />`);
    pentadSvg.innerHTML = svgParts.join('');
  }

  function computeDiagnostics() {
    const activeCircles = getActiveCircles();
    let weightedSum = 0;
    let totalWeight = 0;

    const qualityStats = QUALITIES.map((q) => {
      const s = state.scores[q.id];
      const vals = activeCircles.map((p) => s[p.id]);
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      const maxVal = Math.max(...vals);
      const minVal = Math.min(...vals);
      const spread = maxVal - minVal;

      const highestCircles = activeCircles.filter((p) => s[p.id] === maxVal);
      const lowestCircles = activeCircles.filter((p) => s[p.id] === minVal);

      weightedSum += avg * q.weight;
      totalWeight += q.weight;

      return {
        quality: q,
        scores: s,
        avg,
        maxVal,
        minVal,
        spread,
        highestCircles,
        lowestCircles,
      };
    });

    const overallWeightedIndex = weightedSum / totalWeight;
    const maxSpreadAcrossAll = Math.max(...qualityStats.map((item) => item.spread));

    const sortedBySpread = [...qualityStats].sort((a, b) => {
      if (b.spread !== a.spread) return b.spread - a.spread;
      if (b.quality.weight !== a.quality.weight) return b.quality.weight - a.quality.weight;
      return priorityRank(a.quality.id) - priorityRank(b.quality.id);
    });

    const sortedByAvgDesc = [...qualityStats].sort((a, b) => {
      if (Math.abs(b.avg - a.avg) > 1e-6) return b.avg - a.avg;
      if (b.quality.weight !== a.quality.weight) return b.quality.weight - a.quality.weight;
      return priorityRank(a.quality.id) - priorityRank(b.quality.id);
    });

    const sortedByAvgAsc = [...qualityStats].sort((a, b) => {
      if (Math.abs(a.avg - b.avg) > 1e-6) return a.avg - b.avg;
      if (b.quality.weight !== a.quality.weight) return b.quality.weight - a.quality.weight;
      return priorityRank(a.quality.id) - priorityRank(b.quality.id);
    });

    return {
      activeCircles,
      overallWeightedIndex,
      maxSpreadAcrossAll,
      qualityStats,
      largestGapQuality: sortedBySpread[0],
      strongestQuality: sortedByAvgDesc[0],
      weakestQuality: sortedByAvgAsc[0],
    };
  }

  function getAltitudeBand(avg) {
    if (avg >= 4.0) return 'high';
    if (avg >= 2.6) return 'middle';
    return 'low';
  }

  function buildInsightCardsHtml(diag) {
    const insights = [];
    const circlePhrase = formatSpatialPhraseList(diag.activeCircles);
    const scopeLabel =
      diag.activeCircles.length === PERSPECTIVES.length
        ? 'across all four lenses'
        : diag.activeCircles.length === 1
        ? diag.activeCircles[0].spatialPhrase
        : `across your ${diag.activeCircles.length} selected lenses`;

    if (diag.activeCircles.length === 1) {
      const solo = diag.activeCircles[0];
      const topName = diag.strongestQuality.quality.name;
      const lowName = diag.weakestQuality.quality.name;

      insights.push(`
        <div class="p-4 rounded-2xl bg-[#f8f7f4] border border-[#e2e0d8]">
          <div class="font-bold text-[#111315] text-xs uppercase tracking-wider mb-1">
            Single-Circle View · ${solo.primaryTitle}
          </div>
          <p>
            Checking in <strong>${solo.spatialPhrase}</strong>, <strong>${topName}</strong> reads strongest while <strong>${lowName}</strong> feels most strained. <strong>Next step:</strong> Add another circle such as your team or the broader organization to compare how daily work and stated priorities line up.
          </p>
        </div>
      `);
    } else if (diag.maxSpreadAcrossAll <= 1) {
      const band = getAltitudeBand(diag.overallWeightedIndex);
      let bandHeading = 'Steady Middle Ground Across Circles';
      let bandBody = `Your views ${scopeLabel} sit close together in a mixed middle range. <strong>Next step:</strong> Pick one quality where daily friction shows up most often and talk through what a clearer shared standard looks like.`;

      if (band === 'high') {
        bandHeading = 'Strong Alignment Across Selected Circles';
        bandBody = `Your views ${scopeLabel} sit close together at a high level, showing steady alignment between daily practice and stated expectations. <strong>Next step:</strong> Protect what is working well—especially around keeping promises and sustainable pace—as priorities shift.`;
      } else if (band === 'low') {
        bandHeading = 'Shared Strain Across Selected Circles';
        bandBody = `Your views ${scopeLabel} sit close together under shared strain, pointing to systemic pressure rather than a single isolated blind spot. <strong>Next step:</strong> Focus on one practical relief point together so day-to-day execution has room to breathe.`;
      }

      insights.push(`
        <div class="p-4 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0]">
          <div class="font-bold text-[#166534] text-xs uppercase tracking-wider mb-1">
            ${bandHeading}
          </div>
          <p>${bandBody}</p>
        </div>
      `);
    } else {
      const item = diag.largestGapQuality;
      const highPhrase = formatSpatialPhraseList(item.highestCircles);
      const lowPhrase = formatSpatialPhraseList(item.lowestCircles);
      const seamNote = item.quality.isAnchor
        ? ' Because this is a foundational 1.5× quality, a split here can ripple into how other qualities hold up.'
        : '';

      insights.push(`
        <div class="p-4 rounded-2xl bg-[#fff7ed] border border-[#fed7aa]">
          <div class="font-bold text-[#9a3412] text-xs uppercase tracking-wider mb-1">
            Where Friction Lives · ${item.quality.name} (${item.spread}-Point Spread)
          </div>
          <p>
            Your reading on <strong>${item.quality.name}</strong> pulls apart most noticeably—stronger <strong>${highPhrase}</strong> and lower <strong>${lowPhrase}</strong>.${seamNote} <strong>Next step:</strong> Compare what feels assumed ${highPhrase} with what happens day to day ${lowPhrase}, then test one small adjustment.
          </p>
        </div>
      `);
    }

    const honourStat = diag.qualityStats.find((x) => x.quality.id === 'honour');
    const enduranceStat = diag.qualityStats.find((x) => x.quality.id === 'endurance');
    const strainedFoundations = [];
    if (honourStat && honourStat.avg < 3.0) strainedFoundations.push('Honour');
    if (enduranceStat && enduranceStat.avg < 3.0) strainedFoundations.push('Endurance');

    if (strainedFoundations.length > 0) {
      const joined = strainedFoundations.join(' and ');
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#fefce8] border border-[#fde047]">
          <div class="font-bold text-[#854d0e] text-xs uppercase tracking-wider mb-1">
            Foundation Check · ${strainedFoundations.join(' & ')}
          </div>
          <p>
            <strong>${joined}</strong> sits below the midpoint ${scopeLabel}. Because keeping promises and sustaining a realistic pace hold the other qualities together, <strong>Next step:</strong> Ease pressure on <strong>${joined}</strong> first before adding extra commitments.
          </p>
        </div>
      `);
    } else {
      const nextQualityName = diag.weakestQuality.quality.name;
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#f8f7f4] border border-[#e2e0d8]">
          <div class="font-bold text-[#111315] text-xs uppercase tracking-wider mb-1">
            Practical Focus · ${nextQualityName}
          </div>
          <p>
            Looking ${scopeLabel}, <strong>${nextQualityName}</strong> has the lightest score relative to the other qualities. <strong>Next step:</strong> Choose one concrete habit or handoff tweak for <strong>${nextQualityName}</strong> to test over the next couple of weeks, then check in again.
          </p>
        </div>
      `);
    }

    return insights.join('');
  }

  function renderResultsStage() {
    const diag = computeDiagnostics();
    const activeCircles = diag.activeCircles;

    metricWeightedAvg.textContent = `${diag.overallWeightedIndex.toFixed(1)} / 5`;
    metricMaxGap.textContent = `${diag.largestGapQuality.spread} pt${diag.largestGapQuality.spread === 1 ? '' : 's'}`;
    metricMaxGapName.textContent =
      diag.largestGapQuality.spread > 0
        ? `Widest on ${diag.largestGapQuality.quality.name}`
        : 'All selected circles match';
    metricTopQuality.textContent = diag.strongestQuality.quality.name;

    insightsContainer.innerHTML = buildInsightCardsHtml(diag);

    scoreMatrixHead.innerHTML = `
      <tr class="border-b border-[#e2e0d8] text-[#4a4f57] text-xs">
        <th class="py-2 pr-2 font-bold">Quality</th>
        ${activeCircles
          .map(
            (p) =>
              `<th class="py-2 px-1.5 font-bold text-center" style="color:${p.color}">${p.shortLabel}</th>`
          )
          .join('')}
        <th class="py-2 pl-2 font-bold text-right">Gap</th>
      </tr>
    `;

    scoreMatrixBody.innerHTML = diag.qualityStats
      .map((item) => {
        const { quality, scores, spread } = item;
        return `
          <tr>
            <td class="py-2 pr-2 font-sans font-semibold text-[#111315]">
              ${quality.name}${quality.isAnchor ? ' <span class="text-[10px] text-[#b45309]">(1.5×)</span>' : ''}
            </td>
            ${activeCircles
              .map((p) => `<td class="py-2 px-1.5 text-center">${scores[p.id]}</td>`)
              .join('')}
            <td class="py-2 pl-2 text-right font-bold ${spread >= 2 ? 'text-[#c2410c]' : 'text-[#4a4f57]'}">
              ${spread}
            </td>
          </tr>
        `;
      })
      .join('');

    renderLegendToggles();
    renderPentadChart();
    syncCardAndTableLayout();
  }

  function buildPlainTextReport() {
    const diag = computeDiagnostics();
    const contextLine = state.context.trim() ? state.context.trim() : 'General CH²E² Check-In';
    const dateStr = new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    const lines = [
      'CH²E² (pronounced “Chi”) CHECK-IN SUMMARY',
      `Context: ${contextLine}`,
      `Date: ${dateStr}`,
      `CH²E² Score: ${diag.overallWeightedIndex.toFixed(1)} / 5.0`,
      `Biggest Gap: ${diag.largestGapQuality.quality.name} (${diag.largestGapQuality.spread} pts)`,
      '',
      `QUALITY SCORES (${diag.activeCircles.map((p) => p.primaryTitle).join(' | ')}):`,
    ];

    diag.qualityStats.forEach((item) => {
      const { quality, scores, spread } = item;
      const circleBreakdown = diag.activeCircles
        .map((p) => `${p.shortLabel}=${scores[p.id]}`)
        .join(', ');
      lines.push(`- ${quality.name}: ${circleBreakdown} (Gap: ${spread})`);
    });

    return lines.join('\n');
  }

  function downloadWordRtf() {
    const diag = computeDiagnostics();
    const contextLine = (state.context.trim() || 'General CH2E2 Check-In').replace(/[\\{}]/g, '');
    const dateStr = new Date().toLocaleDateString();

    const rowsRtf = diag.qualityStats
      .map((item) => {
        const { quality, scores, spread } = item;
        const circleBreakdown = diag.activeCircles
          .map((p) => `${p.primaryTitle} = ${scores[p.id]}/5`)
          .join(', ');
        return `\\b ${quality.name}\\b0 : ${circleBreakdown} (Gap: ${spread})\\par `;
      })
      .join('');

    const rtfContent =
      `{\\rtf1\\ansi\\deff0` +
      `{\\fonttbl{\\f0 Helvetica;}}` +
      `\\fs32\\b CH2E2 (pronounced "Chi") Check-In Report\\b0\\fs22\\par ` +
      `\\par ` +
      `\\b Context:\\b0  ${contextLine}\\par ` +
      `\\b Date:\\b0  ${dateStr}\\par ` +
      `\\b CH2E2 Score:\\b0  ${diag.overallWeightedIndex.toFixed(1)} / 5.0\\par ` +
      `\\b Biggest Gap:\\b0  ${diag.largestGapQuality.quality.name} (${diag.largestGapQuality.spread} pts)\\par ` +
      `\\par ` +
      `\\fs24\\b Check-In by the Numbers\\b0\\fs22\\par ` +
      `\\par ` +
      rowsRtf +
      `}`;

    const blob = new Blob([rtfContent], { type: 'application/rtf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'CH2E2-Check-In-Report.rtf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Downloaded Word-compatible report (.rtf)');
  }

  function openPdfPreviewModal() {
    const diag = computeDiagnostics();
    const contextLine = state.context.trim() ? state.context.trim() : 'General CH²E² Check-In';
    const dateStr = new Date().toLocaleString();
    const svgMarkup = pentadSvg.innerHTML;

    const tableRows = diag.qualityStats
      .map((item) => {
        const { quality, scores, spread } = item;
        return `
          <tr class="border-b border-[#e5e3dc]">
            <td class="py-2 pr-2 font-semibold text-[#111315]">${quality.name}</td>
            ${diag.activeCircles
              .map((p) => `<td class="py-2 px-2 text-center font-mono-num">${scores[p.id]} / 5</td>`)
              .join('')}
            <td class="py-2 pl-2 text-right font-mono-num font-bold">${spread}</td>
          </tr>
        `;
      })
      .join('');

    pdfModalBody.innerHTML = `
      <div class="bg-[#f8f7f4] border border-[#e2e0d8] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4a4f57]">
        <div><strong class="text-[#111315]">Context:</strong> ${contextLine}</div>
        <div><strong class="text-[#111315]">Date:</strong> ${dateStr}</div>
      </div>

      <div class="grid grid-cols-3 gap-3 text-center">
        <div class="bg-[#faf9f6] border border-[#e2e0d8] rounded-xl p-3">
          <div class="text-[11px] font-bold uppercase text-[#4a4f57]">CH²E² Score</div>
          <div class="font-mono-num text-lg font-extrabold text-[#111315]">${diag.overallWeightedIndex.toFixed(1)} / 5</div>
        </div>
        <div class="bg-[#faf9f6] border border-[#e2e0d8] rounded-xl p-3">
          <div class="text-[11px] font-bold uppercase text-[#4a4f57]">Biggest Gap</div>
          <div class="font-mono-num text-lg font-extrabold text-[#111315]">${diag.largestGapQuality.spread} pt${diag.largestGapQuality.spread === 1 ? '' : 's'}</div>
        </div>
        <div class="bg-[#faf9f6] border border-[#e2e0d8] rounded-xl p-3">
          <div class="text-[11px] font-bold uppercase text-[#4a4f57]">Strongest Sync</div>
          <div class="text-base font-extrabold text-[#111315] truncate">${diag.strongestQuality.quality.name}</div>
        </div>
      </div>

      <div class="bg-[#faf9f6] border border-[#e2e0d8] rounded-2xl p-3 flex justify-center">
        <svg viewBox="0 0 560 440" class="w-full max-w-[440px] h-auto overflow-visible" role="img" aria-label="Alignment Map Preview">
          ${svgMarkup}
        </svg>
      </div>

      <div class="overflow-x-auto border border-[#e2e0d8] rounded-2xl p-3">
        <div class="text-xs font-extrabold uppercase tracking-wider text-[#4a4f57] mb-2">Check-In by the Numbers</div>
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-[#e2e0d8] text-[#4a4f57]">
              <th class="py-1.5 pr-2">Quality</th>
              ${diag.activeCircles.map((p) => `<th class="py-1.5 px-2 text-center">${p.shortLabel}</th>`).join('')}
              <th class="py-1.5 pl-2 text-right">Gap</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>

      <div class="space-y-2.5">
        <div class="text-xs font-extrabold uppercase tracking-wider text-[#4a4f57]">Check-In Review &amp; Next Steps</div>
        ${buildInsightCardsHtml(diag)}
      </div>
    `;

    pdfModal.classList.remove('hidden');
  }

  function closePdfPreviewModal() {
    pdfModal.classList.add('hidden');
  }

  // Wire Up Navigation & Controls
  contextInput.value = state.context || '';
  contextInput.addEventListener('input', (e) => {
    state.context = e.target.value;
    saveState();
  });

  document.getElementById('btn-start-checkin').addEventListener('click', () => {
    state.stage = 'lenses';
    saveState();
    renderStage();
  });

  document.getElementById('btn-select-all-lenses').addEventListener('click', () => {
    PERSPECTIVES.forEach((p) => {
      state.selectedLenses[p.id] = true;
      state.visiblePerspectives[p.id] = true;
    });
    saveState();
    renderStep1Lenses();
  });

  document.getElementById('btn-select-you-org').addEventListener('click', () => {
    PERSPECTIVES.forEach((p) => {
      const keep = p.id === 'insideOut' || p.id === 'leadership';
      state.selectedLenses[p.id] = keep;
      state.visiblePerspectives[p.id] = keep;
    });
    saveState();
    renderStep1Lenses();
  });

  document.getElementById('btn-back-to-welcome').addEventListener('click', () => {
    state.stage = 'welcome';
    saveState();
    renderStage();
  });

  document.getElementById('btn-go-to-qualities').addEventListener('click', () => {
    state.stage = 'qualities';
    saveState();
    renderStage();
  });

  btnPrevQuality.addEventListener('click', () => {
    if (state.activeQualityIndex > 0) {
      const prevName = QUALITIES[state.activeQualityIndex].name;
      state.activeQualityIndex -= 1;
      saveState();
      renderQualityTabs();
      renderActiveQuality(prevName);
    } else {
      state.stage = 'lenses';
      saveState();
      renderStage();
    }
  });

  btnNextQuality.addEventListener('click', () => {
    const currentQuality = QUALITIES[state.activeQualityIndex];
    state.completedQualities[currentQuality.id] = true;
    if (state.activeQualityIndex < QUALITIES.length - 1) {
      state.activeQualityIndex += 1;
      saveState();
      renderQualityTabs();
      renderActiveQuality(currentQuality.name);
    } else {
      saveState();
      showCompletionScreen();
    }
  });

  document.getElementById('btn-back-to-last-quality').addEventListener('click', () => {
    state.activeQualityIndex = QUALITIES.length - 1;
    state.stage = 'qualities';
    saveState();
    renderStage();
  });

  document.getElementById('btn-view-my-results').addEventListener('click', () => {
    state.stage = 'results';
    saveState();
    renderStage();
  });

  document.getElementById('btn-edit-lenses').addEventListener('click', () => {
    state.stage = 'lenses';
    saveState();
    renderStage();
  });

  document.getElementById('btn-edit-scores').addEventListener('click', () => {
    state.stage = 'qualities';
    saveState();
    renderStage();
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    const keepShellCollapsed = !!state.shellCollapsed;
    state = createDefaultState();
    state.shellCollapsed = keepShellCollapsed;
    contextInput.value = '';
    saveState();
    applyShellCollapseState(state.shellCollapsed, false);
    renderStage();
    showToast('Check-in reset to Start Here');
  });

  function handlePrintPdfAction() {
    if (state.stage !== 'results') {
      state.stage = 'results';
      saveState();
      renderStage();
    }
    const tsEl = document.getElementById('print-timestamp');
    const ctx = state.context.trim() ? `Context: ${state.context.trim()} · ` : '';
    tsEl.textContent = `${ctx}Generated ${new Date().toLocaleString()}`;
    openPdfPreviewModal();
  }

  document.getElementById('btn-modal-print-now').addEventListener('click', () => {
    try {
      window.print();
    } catch (err) {
      showToast('Use your browser or device share/print menu to save PDF');
    }
  });

  document.getElementById('btn-modal-close').addEventListener('click', closePdfPreviewModal);
  document.getElementById('btn-modal-download-rtf').addEventListener('click', downloadWordRtf);
  pdfModal.addEventListener('click', (e) => {
    if (e.target === pdfModal) closePdfPreviewModal();
  });

  async function triggerCopySummary() {
    const summary = buildPlainTextReport();
    try {
      await navigator.clipboard.writeText(summary);
      showToast('Check-in summary copied to clipboard');
    } catch (err) {
      showToast('Unable to access clipboard — use Word (.rtf)');
    }
  }

  document.getElementById('btn-print').addEventListener('click', handlePrintPdfAction);
  document.getElementById('btn-results-print').addEventListener('click', handlePrintPdfAction);

  document.getElementById('btn-doc').addEventListener('click', downloadWordRtf);
  document.getElementById('btn-results-doc').addEventListener('click', downloadWordRtf);

  document.getElementById('btn-copy').addEventListener('click', triggerCopySummary);
  document.getElementById('btn-results-copy').addEventListener('click', triggerCopySummary);

  applyShellCollapseState(!!state.shellCollapsed, false);
  syncHeaderToken();
  renderStage();
})();