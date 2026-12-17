(function () {
  const STORAGE_KEY = 'ch2e2-final-5files';
  const LEGACY_STORAGE_KEYS = [
    'ch2e2_strict_structure',
    'ch2e2_checkin_state_v8',
    'ch2e2_checkin_state_v7',
    'ch2e2_checkin_state_v6',
    'ch2e2_checkin_state_v5',
    'ch2e2_checkin_state_v4',
    'ch2e2_checkin_state_v3',
    'ch2e2_checkin_state_v2',
    'ch2e2_checkin_state_v1',
    'ch2e2_checkin_state',
  ];

  const COMPACT_ENTER_Y = 80;
  const COMPACT_EXIT_Y = 24;

  const PERSPECTIVES = [
    {
      id: 'insideOut',
      primaryTitle: 'You',
      roleLabel: 'Personally · Doing the Work Day to Day',
      shortLabel: 'You',
      color: '#c2410c',
      fill: 'rgba(194, 65, 12, 0.16)',
      chipBg: '#fff7ed',
      chipBorder: '#fdba74',
      description: 'What is visible personally about daily work, projects, duties, and responsibilities.',
    },
    {
      id: 'insiderSeam',
      primaryTitle: 'Your Team',
      roleLabel: 'Within Your Team · Shared Steps & Follow-Through',
      shortLabel: 'Your Team',
      color: '#15803d',
      fill: 'rgba(21, 128, 61, 0.16)',
      chipBg: '#f0fdf4',
      chipBorder: '#86efac',
      description: 'How shared work, steps, duties, and mutual follow-through hold up within your team.',
    },
    {
      id: 'outsideIn',
      primaryTitle: 'Your Department',
      roleLabel: 'Within Your Department · Priorities & Shared Commitments',
      shortLabel: 'Your Department',
      color: '#1d4ed8',
      fill: 'rgba(29, 78, 216, 0.14)',
      chipBg: '#eff6ff',
      chipBorder: '#93c5fd',
      description: 'How priorities, rules, and shared commitments line up with daily work within your department.',
    },
    {
      id: 'leadership',
      primaryTitle: 'Leadership / Organization',
      roleLabel: 'Within Your Organization · Stated Promises & Direction',
      shortLabel: 'Organization',
      color: '#6d28d9',
      fill: 'rgba(109, 40, 217, 0.14)',
      chipBg: '#f5f3ff',
      chipBorder: '#c4b5fd',
      description: 'How stated promises, priorities, and follow-through show up within your organization.',
    },
  ];

  // Five CH2E2 Qualities in CH2E2 spelling order (C -> H -> H -> E -> E)
  const FACTORS = [
    {
      id: 'cooperation',
      code: 'C',
      name: 'Cooperation',
      weight: 1.0,
      isAnchor: false,
      subtitle: 'Sharing the work and coordinating steps cleanly rather than passing delays or extra duties along.',
      twoWeekHabit: 'Name one shared project or recurring step each week and confirm ownership and follow-through together before work begins.',
      nextStepPrompt: 'Where would clarifying shared steps early prevent unnecessary rework or delays?',
      prompts: {
        insideOut: 'Personally: Do work, projects, and duties get the cooperation needed to finish steps cleanly?',
        insiderSeam: 'Within your team: Are responsibilities shared and followed through on instead of passing delays along?',
        outsideIn: 'Within your department: Do different groups coordinate steps smoothly around shared commitments?',
        leadership: 'Within your organization: Do priorities and direction support shared follow-through on projects and duties?',
      },
    },
    {
      id: 'honour',
      code: 'H',
      name: 'Honour',
      weight: 1.5,
      isAnchor: true,
      subtitle: 'Matching everyday decisions and actions to shared commitments—even when shortcuts look faster on paper.',
      twoWeekHabit: 'Pause before closing a task or project to confirm that what was delivered matches the commitment that was actually promised.',
      nextStepPrompt: 'Which shared commitment feels hardest to keep in practice right now?',
      prompts: {
        insideOut: 'Personally: Can everyday work, duties, and responsibilities stay aligned with what was promised without cutting corners?',
        insiderSeam: 'Within your team: Do everyday decisions match the shared commitments made on projects and duties?',
        outsideIn: 'Within your department: Does daily work follow through on stated promises and responsibilities in practice?',
        leadership: 'Within your organization: Do everyday actions and direction match stated values and shared commitments?',
      },
    },
    {
      id: 'harmony',
      code: 'H',
      name: 'Harmony',
      weight: 1.0,
      isAnchor: false,
      subtitle: 'Working through disagreements and tricky steps smoothly without rigid rules or gridlock getting in the way.',
      twoWeekHabit: 'Run a 5-minute "clear the air early" check whenever priorities collide or a shared step feels stuck.',
      nextStepPrompt: 'Where would a quick conversation surface friction before it builds into gridlock?',
      prompts: {
        insideOut: 'Personally: Can questions or tricky responsibilities be raised early without getting stuck in gridlock?',
        insiderSeam: 'Within your team: Are disagreements and edge cases worked through constructively across shared duties?',
        outsideIn: 'Within your department: Do steps leave room to solve real issues smoothly instead of creating bottlenecks?',
        leadership: 'Within your organization: Do clear standards balance practical problem-solving across projects and duties?',
      },
    },
    {
      id: 'endurance',
      code: 'E',
      name: 'Endurance',
      weight: 1.5,
      isAnchor: true,
      subtitle: 'Holding up under steady pressure over time without relying on late nights, burnout, or constant heroics.',
      twoWeekHabit: 'Protect one realistic boundary per week by dropping or rescheduling low-value duties before adding new work.',
      nextStepPrompt: 'What recurring strain or overloaded schedule would need to shift to keep the pace sustainable?',
      prompts: {
        insideOut: 'Personally: Is the day-to-day pace of work, projects, and duties sustainable without constant strain?',
        insiderSeam: 'Within your team: Can quality follow-through hold up over time without relying on last-minute heroics?',
        outsideIn: 'Within your department: Do daily responsibilities stay manageable across busy stretches and shifting demands?',
        leadership: 'Within your organization: Do timelines and expectations support a sustainable pace over time?',
      },
    },
    {
      id: 'enthusiasm',
      code: 'E',
      name: 'Enthusiasm',
      weight: 1.0,
      isAnchor: false,
      subtitle: 'Bringing genuine care and constructive energy to work rather than just checking boxes or going through the motions.',
      twoWeekHabit: 'Start one weekly check-in by naming a concrete piece of work or follow-through that made a real difference.',
      nextStepPrompt: 'What part of the work still energizes effort—and what feels purely mechanical?',
      prompts: {
        insideOut: 'Personally: Does day-to-day work invite genuine care and constructive energy?',
        insiderSeam: 'Within your team: Is genuine care and energy visible in shared projects rather than going through the motions?',
        outsideIn: 'Within your department: Does everyday work feel attentive and engaged across duties and responsibilities?',
        leadership: 'Within your organization: Does the environment encourage genuine care and constructive energy?',
      },
    },
  ];

  function createDefaultState() {
    const scores = {};
    FACTORS.forEach((f) => {
      scores[f.id] = {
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

  function loadAndMigrateState() {
    const defaults = createDefaultState();
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      let migratedFromLegacy = false;

      if (!raw) {
        for (const legacyKey of LEGACY_STORAGE_KEYS) {
          const candidate = localStorage.getItem(legacyKey);
          if (candidate) {
            raw = candidate;
            migratedFromLegacy = true;
            break;
          }
        }
      }

      if (!raw) return defaults;

      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.scores) return defaults;

      const migratedIndex =
        typeof parsed.activeQualityIndex === 'number'
          ? parsed.activeQualityIndex
          : typeof parsed.activeFactorIndex === 'number'
          ? parsed.activeFactorIndex
          : 0;

      const migratedCompleted =
        parsed.completedQualities && typeof parsed.completedQualities === 'object'
          ? parsed.completedQualities
          : parsed.completedFactors && typeof parsed.completedFactors === 'object'
          ? parsed.completedFactors
          : {};

      const merged = {
        ...defaults,
        ...parsed,
        activeQualityIndex: Math.max(0, Math.min(FACTORS.length - 1, migratedIndex)),
        completedQualities: { ...migratedCompleted },
        selectedLenses: {
          ...defaults.selectedLenses,
          ...(parsed.selectedLenses || {}),
        },
        visiblePerspectives: {
          ...defaults.visiblePerspectives,
          ...(parsed.visiblePerspectives || {}),
        },
      };

      // Remove deprecated legacy keys from the normalized state object
      delete merged.activeFactorIndex;
      delete merged.completedFactors;

      if (
        migratedFromLegacy ||
        typeof parsed.activeFactorIndex === 'number' ||
        (parsed.completedFactors && !parsed.completedQualities)
      ) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }

      return merged;
    } catch (e) {
      return defaults;
    }
  }

  let state = loadAndMigrateState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getActiveLenses() {
    const chosen = PERSPECTIVES.filter((p) => state.selectedLenses[p.id]);
    return chosen.length > 0 ? chosen : [PERSPECTIVES[0]];
  }

  // DOM References
  const appHeader = document.getElementById('app-header');
  const appHeaderProgressStrip = document.getElementById('app-header-progress-strip');
  const appFooter = document.getElementById('app-footer');
  const btnToggleAppShell = document.getElementById('btn-toggle-app-shell');
  const wizardProgressBar = document.getElementById('app-header-progress-wrap');
  const stageWelcome = document.getElementById('stage-welcome');
  const stageLenses = document.getElementById('stage-lenses');
  const stageFactors = document.getElementById('stage-factors');
  const stageGenerating = document.getElementById('stage-generating');
  const stageResults = document.getElementById('stage-results');
  const contextInput = document.getElementById('context-input');
  const step1LensGrid = document.getElementById('step1-lens-grid');
  const factorTabsEl = document.getElementById('factor-tabs');
  const activeFactorCard = document.getElementById('active-factor-card');
  const factorStepBadge = document.getElementById('factor-step-badge');
  const factorAnchorBadge = document.getElementById('factor-anchor-badge');
  const factorTitle = document.getElementById('factor-title');
  const factorSubtitle = document.getElementById('factor-subtitle');
  const qualityInstructionCue = document.getElementById('quality-instruction-cue');
  const perspectivesContainer = document.getElementById('perspectives-container');
  const factorStepCue = document.getElementById('quality-step-cue');
  const btnPrevFactor = document.getElementById('btn-prev-factor');
  const btnNextFactor = document.getElementById('btn-next-factor');
  const legendTogglesEl = document.getElementById('legend-toggles');
  const pentadSvg = document.getElementById('pentad-svg');
  const metricWeightedAvg = document.getElementById('metric-weighted-avg');
  const metricMaxGap = document.getElementById('metric-max-gap');
  const metricMaxGapName = document.getElementById('metric-max-gap-name');
  const metricTopFactor = document.getElementById('metric-top-factor');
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

    if (wizardProgressBar) {
      wizardProgressBar.classList.toggle('is-collapsed', state.shellCollapsed);
    }
    if (appHeaderProgressStrip) {
      appHeaderProgressStrip.classList.toggle('is-collapsed', state.shellCollapsed);
    }
    if (appFooter) {
      appFooter.classList.toggle('is-collapsed', state.shellCollapsed);
    }
    if (btnToggleAppShell) {
      btnToggleAppShell.setAttribute('aria-expanded', String(!state.shellCollapsed));
      btnToggleAppShell.textContent = state.shellCollapsed ? 'Full View' : 'Compact View';
    }

    if (state.shellCollapsed && isHeaderCompact && appHeader) {
      isHeaderCompact = false;
      appHeader.classList.remove('is-compact');
    } else if (!state.shellCollapsed) {
      updateHeaderCompactOnScroll();
    }

    syncHeaderToken();

    if (notify) {
      showToast(state.shellCollapsed ? 'Switched to Compact View' : 'Switched to Full View');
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

  if (btnToggleAppShell) {
    btnToggleAppShell.addEventListener('click', () => {
      applyShellCollapseState(!state.shellCollapsed, true);
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(() => {
          updateHeaderCompactOnScroll();
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    () => {
      syncHeaderToken();
      if (state.stage === 'results') {
        renderPentadChart();
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'orientationchange',
    () =>
      setTimeout(() => {
        syncHeaderToken();
        if (state.stage === 'results') {
          renderPentadChart();
        }
      }, 120),
    { passive: true }
  );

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
      { id: 'lenses', label: '1. Viewpoints' },
      { id: 'factors', label: '2. 5 Qualities' },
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
    stageFactors.classList.add('hidden');
    stageGenerating.classList.add('hidden');
    stageResults.classList.add('hidden');

    if (state.stage === 'welcome') {
      stageWelcome.classList.remove('hidden');
    } else if (state.stage === 'lenses') {
      renderStep1Lenses();
      stageLenses.classList.remove('hidden');
    } else if (state.stage === 'factors') {
      renderFactorTabs();
      renderActiveFactor();
      stageFactors.classList.remove('hidden');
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
    stageFactors.classList.add('hidden');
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
          showToast('Keep at least one viewpoint selected for your check-in');
          return;
        }
        state.selectedLenses[id] = !state.selectedLenses[id];
        state.visiblePerspectives[id] = state.selectedLenses[id];
        saveState();
        renderStep1Lenses();
      });
    });
  }

  function renderFactorTabs() {
    const activeLenses = getActiveLenses();
    factorTabsEl.innerHTML = FACTORS.map((f, idx) => {
      const isActive = idx === state.activeQualityIndex;
      const isDone = !!state.completedQualities[f.id];
      const sum = activeLenses.reduce((acc, p) => acc + state.scores[f.id][p.id], 0);
      const avg = (sum / activeLenses.length).toFixed(1);
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive}"
          data-factor-index="${idx}"
          class="px-1.5 py-2 rounded-xl text-center transition border cursor-pointer ${
            isActive
              ? 'bg-[#111315] text-white border-[#111315] shadow-sm'
              : isDone
              ? 'bg-[#f0fdf4] text-[#111315] border-[#bbf7d0]'
              : 'bg-[#f8f7f4] text-[#111315] border-transparent hover:bg-[#efede6]'
          }"
        >
          <div class="text-[11px] sm:text-xs font-extrabold truncate">
            ${isDone && !isActive ? '✓ ' : ''}${f.name}
          </div>
          <div class="font-mono-num text-[10px] mt-0.5 ${isActive ? 'text-gray-300' : 'text-[#4a4f57]'}">
            ${avg} / 5${f.isAnchor ? ' · 1.5×' : ''}
          </div>
        </button>
      `;
    }).join('');

    factorTabsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetIdx = Number(btn.getAttribute('data-factor-index'));
        if (targetIdx === state.activeQualityIndex) return;
        const previousQuality = FACTORS[state.activeQualityIndex];
        state.completedQualities[previousQuality.id] = true;
        state.activeQualityIndex = targetIdx;
        saveState();
        renderFactorTabs();
        renderActiveFactor(previousQuality.name);
      });
    });
  }

  function renderActiveFactor(justCompletedName = null) {
    const factor = FACTORS[state.activeQualityIndex];
    const activeLenses = getActiveLenses();

    factorStepBadge.textContent = `Quality ${state.activeQualityIndex + 1} of ${FACTORS.length}`;
    factorTitle.textContent = `${factor.name} (${factor.code})`;
    factorSubtitle.textContent = factor.subtitle;

    if (qualityInstructionCue) {
      qualityInstructionCue.textContent = `Quality ${state.activeQualityIndex + 1} of ${FACTORS.length} · Rate each selected viewpoint below, then tap Next Quality.`;
    }

    if (factor.isAnchor) {
      factorAnchorBadge.classList.remove('hidden');
    } else {
      factorAnchorBadge.classList.add('hidden');
    }

    if (justCompletedName && justCompletedName !== factor.name) {
      factorStepCue.textContent = `✓ Completed ${justCompletedName} — Now on ${factor.name} (${state.activeQualityIndex + 1} of ${FACTORS.length})`;
      factorStepCue.classList.remove('hidden');
      activeFactorCard.classList.remove('factor-card-flash');
      void activeFactorCard.offsetWidth;
      activeFactorCard.classList.add('factor-card-flash');
    } else {
      factorStepCue.textContent = '';
      factorStepCue.classList.add('hidden');
    }

    perspectivesContainer.innerHTML = activeLenses
      .map((p) => {
        const val = state.scores[factor.id][p.id];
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
                  ${factor.prompts[p.id]}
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
                aria-label="${factor.name} - ${p.primaryTitle}"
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
        state.scores[factor.id][pId] = newVal;
        const badge = document.getElementById(`val-badge-${pId}`);
        if (badge) badge.textContent = `${newVal} / 5`;
        saveState();
        renderFactorTabs();
      });
    });

    btnPrevFactor.textContent =
      state.activeQualityIndex === 0 ? '← Back to Viewpoints' : '← Previous Quality';
    btnNextFactor.textContent =
      state.activeQualityIndex === FACTORS.length - 1 ? 'Finish 5 Qualities →' : 'Next Quality →';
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
          'Side-by-side scores across your selected viewpoints. Tap Hide or switch back to see the map.';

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
    const activeLenses = getActiveLenses();
    legendTogglesEl.innerHTML = activeLenses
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
            <span
              class="text-[10px] font-bold uppercase tracking-wider shrink-0 px-1.5 py-0.5 rounded-md ${
                isVisible ? 'bg-white/85 text-[#111315]' : 'bg-[#e6e3da] text-[#4a4f57]'
              }"
            >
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

  // Expanded pentad sizing inside 560x440 viewBox with clamped label bounds and card padding
  function renderPentadChart() {
    const isNarrowPortrait = window.innerWidth < 480;
    const cx = 280;
    const cy = 236;
    const baseMaxRadius = isNarrowPortrait ? 108 : 122;
    const labelOffset = isNarrowPortrait ? 20 : 24;
    const totalVertices = FACTORS.length;
    const activeLenses = getActiveLenses();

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
      const ringPoints = FACTORS.map((f, idx) => {
        const r = (level / 5) * baseMaxRadius * f.weight;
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

    FACTORS.forEach((f, idx) => {
      const outerRadius = baseMaxRadius * f.weight;
      const endPt = polarToCartesian(idx, outerRadius);
      const labelPt = polarToCartesian(idx, outerRadius + labelOffset);

      svgParts.push(`
        <line
          x1="${cx}"
          y1="${cy}"
          x2="${endPt.x.toFixed(1)}"
          y2="${endPt.y.toFixed(1)}"
          stroke="${f.isAnchor ? '#d97706' : '#dcd9ce'}"
          stroke-width="${f.isAnchor ? '1.5' : '1'}"
        />
      `);

      if (f.isAnchor) {
        svgParts.push(`
          <circle cx="${endPt.x.toFixed(1)}" cy="${endPt.y.toFixed(1)}" r="3.5" fill="#d97706" />
        `);
      }

      let textAnchor = 'middle';
      if (labelPt.x < cx - 18) textAnchor = 'end';
      if (labelPt.x > cx + 18) textAnchor = 'start';

      const clampedX = Math.max(32, Math.min(528, labelPt.x));
      const clampedY = Math.max(24, Math.min(416, labelPt.y));

      svgParts.push(`
        <g>
          <text
            x="${clampedX.toFixed(1)}"
            y="${(clampedY - 2).toFixed(1)}"
            text-anchor="${textAnchor}"
            font-size="${isNarrowPortrait ? '12' : '12.5'}"
            font-weight="700"
            fill="#111315"
          >
            ${f.name}
          </text>
          <text
            x="${clampedX.toFixed(1)}"
            y="${(clampedY + 11).toFixed(1)}"
            text-anchor="${textAnchor}"
            font-size="10.5"
            font-weight="600"
            fill="${f.isAnchor ? '#b45309' : '#4a4f57'}"
          >
            ${f.isAnchor ? 'Foundation · 1.5×' : f.code}
          </text>
        </g>
      `);
    });

    activeLenses.forEach((p) => {
      if (!state.visiblePerspectives[p.id]) return;
      const coords = FACTORS.map((f, idx) => {
        const score = state.scores[f.id][p.id];
        const radius = (score / 5) * baseMaxRadius * f.weight;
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
          <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="4" fill="${p.color}" stroke="#ffffff" stroke-width="1.5" />
        `);
      });
    });

    svgParts.push(`<circle cx="${cx}" cy="${cy}" r="3" fill="#111315" />`);
    pentadSvg.innerHTML = svgParts.join('');
  }

  function computeDiagnostics() {
    const activeLenses = getActiveLenses();
    let weightedSum = 0;
    let totalWeight = 0;

    const factorStats = FACTORS.map((f) => {
      const s = state.scores[f.id];
      const vals = activeLenses.map((p) => s[p.id]);
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      const maxVal = Math.max(...vals);
      const minVal = Math.min(...vals);
      const spread = maxVal - minVal;

      let highestLens = activeLenses[0];
      let lowestLens = activeLenses[0];
      activeLenses.forEach((p) => {
        if (s[p.id] > s[highestLens.id]) highestLens = p;
        if (s[p.id] < s[lowestLens.id]) lowestLens = p;
      });

      weightedSum += avg * f.weight;
      totalWeight += f.weight;

      return {
        factor: f,
        scores: s,
        avg,
        spread,
        highestLens,
        lowestLens,
      };
    });

    const overallWeightedIndex = weightedSum / totalWeight;
    const sortedBySpread = [...factorStats].sort((a, b) => b.spread - a.spread);
    const sortedByAvg = [...factorStats].sort((a, b) => b.avg - a.avg);

    return {
      activeLenses,
      overallWeightedIndex,
      factorStats,
      largestGapFactor: sortedBySpread[0],
      strongestFactor: sortedByAvg[0],
      weakestFactor: sortedByAvg[sortedByAvg.length - 1],
    };
  }

  function buildInsightCardsHtml(diag) {
    const insights = [];
    const focusItem =
      diag.activeLenses.length > 1 && diag.largestGapFactor.spread >= 2
        ? diag.largestGapFactor
        : diag.weakestFactor;

    if (diag.activeLenses.length === 1) {
      const solo = diag.activeLenses[0];
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#f8f7f4] border border-[#e2e0d8]">
          <div class="font-bold text-[#111315] text-xs uppercase tracking-wider mb-1">
            Single-Viewpoint Snapshot · ${solo.primaryTitle}
          </div>
          <p>
            This check-in reflects <strong>${solo.primaryTitle}</strong> (${solo.roleLabel}). <strong>${diag.strongestFactor.factor.name}</strong> reads strongest right now, while <strong>${diag.weakestFactor.factor.name}</strong> shows the most room to strengthen shared commitments and daily follow-through.
          </p>
        </div>
      `);
    } else if (diag.largestGapFactor.spread >= 2) {
      const item = diag.largestGapFactor;
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#fff7ed] border border-[#fed7aa]">
          <div class="font-bold text-[#9a3412] text-xs uppercase tracking-wider mb-1">
            Where Friction Lives · ${item.factor.name}
          </div>
          <p>
            Expectations and daily experience differ most on <strong>${item.factor.name}</strong> between <strong>${item.highestLens.primaryTitle}</strong> and <strong>${item.lowestLens.primaryTitle}</strong>. <strong>Next step:</strong> ${item.factor.nextStepPrompt}
          </p>
        </div>
      `);
    } else {
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0]">
          <div class="font-bold text-[#166534] text-xs uppercase tracking-wider mb-1">
            Consistent Picture Across Selected Viewpoints
          </div>
          <p>
            The selected viewpoints tell a closely aligned story across work, projects, duties, and responsibilities right now.
          </p>
        </div>
      `);
    }

    const honourStat = diag.factorStats.find((x) => x.factor.id === 'honour');
    const enduranceStat = diag.factorStats.find((x) => x.factor.id === 'endurance');
    if (honourStat.avg < 3.0 || enduranceStat.avg < 3.0) {
      const strained = [];
      if (honourStat.avg < 3.0) strained.push('Honour (1.5×)');
      if (enduranceStat.avg < 3.0) strained.push('Endurance (1.5×)');
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#fefce8] border border-[#fde047]">
          <div class="font-bold text-[#854d0e] text-xs uppercase tracking-wider mb-1">
            Foundation Check · ${strained.join(' & ')}
          </div>
          <p>
            Because keeping shared commitments (<em>Honour</em>) and maintaining a sustainable pace (<em>Endurance</em>) carry <strong>1.5×</strong> priority weight and anchor the other qualities, stabilize promises and daily workload here before taking on extra duties.
          </p>
        </div>
      `);
    }

    insights.push(`
      <div class="p-4 rounded-2xl bg-[#f8f7f4] border border-[#e2e0d8]">
        <div class="font-bold text-[#111315] text-xs uppercase tracking-wider mb-1">
          Suggested Next Move · 2-Week Test Habit for ${focusItem.factor.name}
        </div>
        <p class="mb-2">
          <strong>Next step:</strong> ${focusItem.factor.nextStepPrompt}
        </p>
        <p>
          <strong>2-week test habit:</strong> ${focusItem.factor.twoWeekHabit}
        </p>
      </div>
    `);

    insights.push(`
      <div class="p-4 rounded-2xl bg-[#faf9f6] border border-[#e2e0d8]">
        <div class="font-bold text-[#111315] text-xs uppercase tracking-wider mb-2">
          All Five 2-Week Test Habits
        </div>
        <ul class="space-y-1.5 text-xs sm:text-sm text-[#32363c]">
          ${FACTORS.map(
            (f) => `<li><strong>${f.name}${f.isAnchor ? ' (1.5×)' : ''}:</strong> ${f.twoWeekHabit}</li>`
          ).join('')}
        </ul>
      </div>
    `);

    return insights.join('');
  }

  function renderResultsStage() {
    const diag = computeDiagnostics();
    metricWeightedAvg.textContent = `${diag.overallWeightedIndex.toFixed(1)} / 5`;
    metricMaxGap.textContent = `${diag.largestGapFactor.spread} pt${diag.largestGapFactor.spread === 1 ? '' : 's'}`;
    metricMaxGapName.textContent =
      diag.largestGapFactor.spread > 0
        ? `Widest on ${diag.largestGapFactor.factor.name}`
        : 'All selected viewpoints match';
    metricTopFactor.textContent = diag.strongestFactor.factor.name;

    insightsContainer.innerHTML = buildInsightCardsHtml(diag);

    scoreMatrixHead.innerHTML = `
      <tr class="border-b border-[#e2e0d8] text-[#4a4f57] text-xs">
        <th class="py-2 pr-2 font-bold">Quality</th>
        ${diag.activeLenses
          .map(
            (p) =>
              `<th class="py-2 px-1.5 font-bold text-center" style="color:${p.color}">${p.shortLabel}</th>`
          )
          .join('')}
        <th class="py-2 pl-2 font-bold text-right">Gap</th>
      </tr>
    `;

    scoreMatrixBody.innerHTML = diag.factorStats
      .map((item) => {
        const { factor, scores, spread } = item;
        return `
          <tr>
            <td class="py-2 pr-2 font-sans font-semibold text-[#111315]">
              ${factor.name}${factor.isAnchor ? ' <span class="text-[10px] text-[#b45309]">(1.5×)</span>' : ''}
            </td>
            ${diag.activeLenses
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
      `CH²E² Score: ${diag.overallWeightedIndex.toFixed(1)} / 5.0 (Honour & Endurance weighted 1.5×)`,
      `Biggest Gap: ${diag.largestGapFactor.factor.name} (${diag.largestGapFactor.spread} pts)`,
      '',
      `QUALITY SCORES (${diag.activeLenses.map((p) => p.primaryTitle).join(' | ')}):`,
    ];

    diag.factorStats.forEach((item) => {
      const { factor, scores, spread } = item;
      const lensBreakdown = diag.activeLenses
        .map((p) => `${p.shortLabel}=${scores[p.id]}`)
        .join(', ');
      lines.push(`- ${factor.name}${factor.isAnchor ? ' (1.5×)' : ''}: ${lensBreakdown} (Gap: ${spread})`);
    });

    lines.push('');
    lines.push('NEXT STEP PROMPTS (SCORE-FREE):');
    FACTORS.forEach((f) => {
      lines.push(`- ${f.name}: ${f.nextStepPrompt}`);
    });

    lines.push('');
    lines.push('2-WEEK TEST HABITS:');
    FACTORS.forEach((f) => {
      lines.push(`- ${f.name}${f.isAnchor ? ' (1.5×)' : ''}: ${f.twoWeekHabit}`);
    });

    return lines.join('\n');
  }

  function downloadWordRtf() {
    const diag = computeDiagnostics();
    const contextLine = (state.context.trim() || 'General CH2E2 Check-In').replace(/[\\{}]/g, '');
    const dateStr = new Date().toLocaleDateString();

    const rowsRtf = diag.factorStats
      .map((item) => {
        const { factor, scores, spread } = item;
        const lensBreakdown = diag.activeLenses
          .map((p) => `${p.primaryTitle} = ${scores[p.id]}/5`)
          .join(', ');
        return `\\b ${factor.name}${factor.isAnchor ? ' (1.5x)' : ''}\\b0 : ${lensBreakdown} (Gap: ${spread})\\par `;
      })
      .join('');

    const promptsRtf = FACTORS.map(
      (f) => `\\b ${f.name}:\\b0 ${f.nextStepPrompt.replace(/[\\{}]/g, '')}\\par `
    ).join('');

    const habitsRtf = FACTORS.map(
      (f) =>
        `\\b ${f.name}${f.isAnchor ? ' (1.5x)' : ''}:\\b0 ${f.twoWeekHabit.replace(/[\\{}]/g, '')}\\par `
    ).join('');

    const rtfContent =
      `{\\rtf1\\ansi\\deff0` +
      `{\\fonttbl{\\f0 Helvetica;}}` +
      `\\fs32\\b CH2E2 (pronounced "Chi") Check-In Report\\b0\\fs22\\par ` +
      `\\par ` +
      `\\b Context:\\b0 ${contextLine}\\par ` +
      `\\b Date:\\b0 ${dateStr}\\par ` +
      `\\b CH2E2 Score:\\b0 ${diag.overallWeightedIndex.toFixed(1)} / 5.0 (Honour & Endurance weighted 1.5x)\\par ` +
      `\\b Biggest Gap:\\b0 ${diag.largestGapFactor.factor.name} (${diag.largestGapFactor.spread} pts)\\par ` +
      `\\par ` +
      `\\fs24\\b Check-In by the Numbers\\b0\\fs22\\par ` +
      `\\par ` +
      rowsRtf +
      `\\par ` +
      `\\fs24\\b Next Step Prompts (Score-Free)\\b0\\fs22\\par ` +
      `\\par ` +
      promptsRtf +
      `\\par ` +
      `\\fs24\\b 2-Week Test Habits\\b0\\fs22\\par ` +
      `\\par ` +
      habitsRtf +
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

    const tableRows = diag.factorStats
      .map((item) => {
        const { factor, scores, spread } = item;
        return `
          <tr class="border-b border-[#e5e3dc]">
            <td class="py-2 pr-2 font-semibold text-[#111315]">${factor.name}${factor.isAnchor ? ' <span class="text-[10px] text-[#b45309]">(1.5×)</span>' : ''}</td>
            ${diag.activeLenses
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
          <div class="font-mono-num text-lg font-extrabold text-[#111315]">${diag.largestGapFactor.spread} pt${diag.largestGapFactor.spread === 1 ? '' : 's'}</div>
        </div>
        <div class="bg-[#faf9f6] border border-[#e2e0d8] rounded-xl p-3">
          <div class="text-[11px] font-bold uppercase text-[#4a4f57]">Strongest Sync</div>
          <div class="text-base font-extrabold text-[#111315] truncate">${diag.strongestFactor.factor.name}</div>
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
              ${diag.activeLenses.map((p) => `<th class="py-1.5 px-2 text-center">${p.shortLabel}</th>`).join('')}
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
    if (contextInput) {
      state.context = contextInput.value;
    }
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

  document.getElementById('btn-go-to-factors').addEventListener('click', () => {
    state.stage = 'factors';
    saveState();
    renderStage();
  });

  btnPrevFactor.addEventListener('click', () => {
    if (state.activeQualityIndex > 0) {
      const prevName = FACTORS[state.activeQualityIndex].name;
      state.activeQualityIndex -= 1;
      saveState();
      renderFactorTabs();
      renderActiveFactor(prevName);
    } else {
      state.stage = 'lenses';
      saveState();
      renderStage();
    }
  });

  btnNextFactor.addEventListener('click', () => {
    const currentFactor = FACTORS[state.activeQualityIndex];
    state.completedQualities[currentFactor.id] = true;
    if (state.activeQualityIndex < FACTORS.length - 1) {
      state.activeQualityIndex += 1;
      saveState();
      renderFactorTabs();
      renderActiveFactor(currentFactor.name);
    } else {
      saveState();
      showCompletionScreen();
    }
  });

  document.getElementById('btn-back-to-last-factor').addEventListener('click', () => {
    state.activeQualityIndex = FACTORS.length - 1;
    state.stage = 'factors';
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
    state.stage = 'factors';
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