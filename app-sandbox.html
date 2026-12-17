<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CH²E² (pronounced “Chi”) Check-In</title>
  <!-- Tailwind CSS for clean, responsive layout -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts: Inter & JetBrains Mono -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600&display=swap"
    rel="stylesheet"
  />
  <!-- Extracted Styles -->
  <link rel="stylesheet" href="./css/styles.css" />
</head>
<body class="min-h-screen flex flex-col">

  <!-- Top Header Bar -->
  <header id="app-header" class="bg-white border-b border-[#e2e0d8] sticky top-0 z-30 no-print">
    <div id="app-header-main" class="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
      <a href="#top" class="flex items-center gap-2 sm:gap-2.5 group min-w-0 flex-1 sm:flex-initial">
        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold tracking-wide bg-[#111315] text-white shrink-0">
          CH²E²
        </span>
        <span style="font-size: clamp(0.6875rem, 1.9vw, 0.875rem);" class="font-medium tracking-tight leading-snug text-[#4a4f57] group-hover:text-[#111315] transition">
          (pronounced “Chi”) — <h1 class="inline font-bold text-[#111315]">Check-In</h1><span id="app-header-tagline"> for seeing whether stated values match how work gets done day to day.</span>
        </span>
      </a>

      <!-- Action Toolbar -->
      <div class="flex flex-wrap items-center gap-2">
        <a
          href="./index.html"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#111315] bg-[#f8f7f4] hover:bg-[#efede6] border border-[#e2e0d8] transition"
        >
          ← About CH²E²
        </a>
        <button
          id="btn-reset"
          type="button"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#4a4f57] bg-[#f4f3ef] hover:bg-[#e9e7e0] border border-[#e2e0d8] transition"
        >
          Start Over
        </button>
        <button
          id="btn-print"
          type="button"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#111315] bg-white hover:bg-[#f4f3ef] border border-[#d4d1c7] transition cursor-pointer"
        >
          Print / PDF
        </button>
        <button
          id="btn-doc"
          type="button"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#111315] bg-white hover:bg-[#f4f3ef] border border-[#d4d1c7] transition cursor-pointer"
        >
          Word (.rtf)
        </button>
        <button
          id="btn-copy"
          type="button"
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#111315] hover:bg-[#2a2e33] transition shadow-sm cursor-pointer"
        >
          Copy Summary
        </button>
        <button
          id="btn-toggle-app-shell"
          type="button"
          aria-expanded="true"
          aria-controls="app-header-progress-wrap app-footer"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#111315] bg-[#f8f7f4] hover:bg-[#efede6] border border-[#d4d1c7] transition cursor-pointer shrink-0 whitespace-nowrap"
        >
          Collapse Shell
        </button>
      </div>
    </div>

    <!-- Step Progress Bar -->
    <div id="app-header-progress-strip" class="bg-[#faf9f6] border-t border-[#eceae2]">
      <div id="app-header-progress-wrap" class="max-w-4xl mx-auto px-4 sm:px-6 py-2 grid grid-cols-4 gap-1.5 transition-all">
        <!-- Populated by JS -->
      </div>
    </div>
  </header>

  <!-- Toast Notification Banner -->
  <div
    id="toast-banner"
    role="status"
    aria-live="polite"
    class="fixed bottom-5 right-5 left-5 sm:left-auto z-50 hidden bg-[#111315] text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg border border-white/10 max-w-md"
  ></div>

  <!-- Print-Only Header -->
  <div class="hidden print-only max-w-4xl mx-auto px-6 pt-6 pb-2 border-b border-gray-300">
    <h1 class="text-2xl font-extrabold">CH²E² (pronounced “Chi”) Check-In Report</h1>
    <p class="text-xs text-gray-600 mt-1" id="print-timestamp"></p>
  </div>

  <!-- Print / Save PDF Preview Modal -->
  <div
    id="pdf-preview-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="pdf-modal-title"
    class="fixed inset-0 z-50 hidden bg-black/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto no-print"
  >
    <div class="max-w-3xl mx-auto bg-white border border-[#e2e0d8] rounded-3xl shadow-2xl overflow-hidden my-auto">
      <div class="px-5 sm:px-7 py-4 bg-[#faf9f6] border-b border-[#e2e0d8] flex flex-wrap items-center justify-between gap-3">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#15803d]">
            PDF &amp; Print Preview
          </span>
          <h2 id="pdf-modal-title" class="text-lg sm:text-xl font-extrabold text-[#111315]">
            CH²E² (pronounced “Chi”) Check-In Report
          </h2>
        </div>
        <div class="flex items-center gap-2">
          <button
            id="btn-modal-print-now"
            type="button"
            class="px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-[#111315] hover:bg-[#2a2e33] transition cursor-pointer shadow-sm"
          >
            Print / Save as PDF
          </button>
          <button
            id="btn-modal-close"
            type="button"
            class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#111315] bg-white hover:bg-[#efede6] border border-[#d4d1c7] transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>

      <div id="pdf-modal-body" class="p-5 sm:p-7 space-y-5 max-h-[75vh] overflow-y-auto text-sm text-[#111315]">
        <!-- Populated dynamically when opened -->
      </div>

      <div class="px-5 sm:px-7 py-3.5 bg-[#faf9f6] border-t border-[#e2e0d8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4a4f57]">
        <span>Tip: On GitHub Pages or a full browser tab, <strong>Print / Save as PDF</strong> opens your system print/PDF save dialog. In embedded previews, you can review or download Word (.rtf) anytime.</span>
        <button
          id="btn-modal-download-rtf"
          type="button"
          class="font-bold text-[#111315] underline cursor-pointer"
        >
          Download Word (.rtf)
        </button>
      </div>
    </div>
  </div>

  <!-- Main Wizard Container -->
  <main id="top" class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 min-w-0">

    <!-- STAGE 0: WELCOME / START HERE -->
    <section id="stage-welcome" class="bg-white border border-[#e2e0d8] rounded-3xl p-6 sm:p-9 shadow-sm space-y-6 no-print">
      <div class="space-y-3">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f8f7f4] border border-[#e2e0d8] text-xs font-bold text-[#111315]">
          <span>Start Here · CH²E² (pronounced “Chi”)</span>
        </div>
        <h2 class="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111315] leading-tight">
          Welcome to Your CH²E² Check-In
        </h2>
        <p class="text-base sm:text-lg text-[#32363c] leading-relaxed">
          <strong>CH²E²</strong> (pronounced “Chi”) helps you check whether what you, your team, your department, or your organization says it values actually matches how work gets done day to day—so you can spot where priorities pull apart and decide what to address first.
        </p>
        <p class="text-xs sm:text-sm text-[#4a4f57] leading-relaxed bg-[#f8f7f4] border border-[#e2e0d8] rounded-2xl p-4">
          <strong class="text-[#111315]">What CH²E² measures:</strong> Five everyday qualities of strong working relationships—<strong>Cooperation</strong>, <strong>Honour</strong>, <strong>Harmony</strong>, <strong>Endurance</strong>, and <strong>Enthusiasm</strong>. This is a practical check-in from your seat, not a blame game or a personal scorecard.
        </p>
      </div>

      <!-- What to Expect (Light, Compact 3-Step Strip) -->
      <div class="border-t border-[#e2e0d8] pt-4">
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <h3 class="text-xs font-bold uppercase tracking-wider text-[#4a4f57]">
            3 Quick Steps (~3 Minutes)
          </h3>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div class="bg-[#faf9f6] border border-[#e2e0d8] rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
            <span class="shrink-0 w-6 h-6 rounded-full bg-[#111315] text-white text-xs font-extrabold flex items-center justify-center">1</span>
            <div class="min-w-0">
              <div class="text-xs font-bold text-[#111315]">Pick Your Lenses</div>
              <div class="text-[11px] text-[#4a4f57] truncate">You, team, dept, or org</div>
            </div>
          </div>
          <div class="bg-[#faf9f6] border border-[#e2e0d8] rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
            <span class="shrink-0 w-6 h-6 rounded-full bg-[#111315] text-white text-xs font-extrabold flex items-center justify-center">2</span>
            <div class="min-w-0">
              <div class="text-xs font-bold text-[#111315]">Rate 5 Qualities</div>
              <div class="text-[11px] text-[#4a4f57] truncate">Quick 1–5 sync check</div>
            </div>
          </div>
          <div class="bg-[#faf9f6] border border-[#e2e0d8] rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
            <span class="shrink-0 w-6 h-6 rounded-full bg-[#111315] text-white text-xs font-extrabold flex items-center justify-center">3</span>
            <div class="min-w-0">
              <div class="text-xs font-bold text-[#111315]">See Map &amp; Next Steps</div>
              <div class="text-[11px] text-[#4a4f57] truncate">Spot gaps &amp; save report</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Optional Context Input -->
      <div class="bg-[#f8f7f4] border border-[#e2e0d8] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label for="context-input" class="text-xs font-bold uppercase tracking-wider text-[#111315] block">
            What are you checking in on today? (Optional)
          </label>
          <p class="text-xs text-[#4a4f57] mt-0.5">
            e.g., Customer Handoffs, Team Priorities, or Daily Workflows
          </p>
        </div>
        <input
          id="context-input"
          type="text"
          placeholder="Name a workflow, team, or situation..."
          class="w-full sm:w-72 px-3.5 py-2.5 text-sm bg-white border border-[#d4d1c7] rounded-xl focus:outline-none focus:border-[#111315] transition"
        />
      </div>

      <div class="pt-2 flex items-center justify-end">
        <button
          id="btn-start-checkin"
          type="button"
          class="w-full sm:w-auto px-7 py-3.5 rounded-full text-sm sm:text-base font-bold text-white bg-[#111315] hover:bg-[#262a2f] transition shadow-sm cursor-pointer"
        >
          Begin Check-In: Choose Your Lenses →
        </button>
      </div>
    </section>

    <!-- STAGE 1: STEP 1 — SELECT YOUR LENSES -->
    <section id="stage-lenses" class="hidden bg-white border border-[#e2e0d8] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 no-print">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-[#4a4f57]">
          Step 1 of 3 · Choose Your Viewpoints
        </span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-[#111315] mt-1">
          Which Lenses Do You Want to Compare?
        </h2>
        <p class="text-sm text-[#4a4f57] mt-2 leading-relaxed">
          Tap one, several, or all of the lenses below. You will rate the same five qualities through each lens you choose—framed for that role—so you can see where expectations and daily reality line up or pull apart.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          id="btn-select-all-lenses"
          type="button"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#f8f7f4] hover:bg-[#efede6] text-[#111315] border border-[#e2e0d8] transition cursor-pointer"
        >
          Select All 4 Lenses
        </button>
        <button
          id="btn-select-you-org"
          type="button"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#f8f7f4] hover:bg-[#efede6] text-[#111315] border border-[#e2e0d8] transition cursor-pointer"
        >
          Just You vs. Organization
        </button>
      </div>

      <div id="step1-lens-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <!-- Populated by JS -->
      </div>

      <div class="pt-4 border-t border-[#e2e0d8] flex items-center justify-between gap-3">
        <button
          id="btn-back-to-welcome"
          type="button"
          class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#111315] bg-[#f4f3ef] hover:bg-[#e8e6de] transition cursor-pointer"
        >
          ← Back to Welcome
        </button>
        <button
          id="btn-go-to-qualities"
          type="button"
          class="px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-[#111315] hover:bg-[#262a2f] transition shadow-sm cursor-pointer"
        >
          Next: Rate the 5 Qualities →
        </button>
      </div>
    </section>

    <!-- STAGE 2: STEP 2 — RATE THE 5 QUALITIES -->
    <section id="stage-qualities" class="hidden space-y-5 no-print">
      <div class="bg-white border border-[#e2e0d8] rounded-2xl p-4 sm:p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-[#4a4f57]">
              Step 2 of 3 · Rate the Five Qualities
            </span>
            <p class="text-xs sm:text-sm text-[#4a4f57] mt-1 leading-relaxed">
              These five qualities combine into your overall CH²E² check-in picture, while your map highlights where gaps or friction appear across the lenses you selected. Tap any quality below or move step by step.
            </p>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-5 gap-1.5" id="quality-tabs" role="tablist" aria-label="CH2E2 Qualities">
          <!-- Populated by JS -->
        </div>
      </div>

      <div id="active-quality-card" class="bg-white border border-[#e2e0d8] rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
        <div class="pb-4 border-b border-[#e2e0d8]">
          <div class="flex flex-wrap items-center gap-2">
            <span id="quality-step-badge" class="text-xs font-bold uppercase tracking-wider text-[#4a4f57]">
              Quality 1 of 5
            </span>
            <span
              id="quality-anchor-badge"
              class="hidden px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#fef3c7] text-[#92400e] border border-[#fde68a]"
            >
              Foundation · 1.5×
            </span>
          </div>
          <h2 id="quality-title" class="text-2xl font-extrabold text-[#111315] mt-1">
            Cooperation (C)
          </h2>
          <p id="quality-subtitle" class="text-sm text-[#4a4f57] mt-1 leading-relaxed">
            Helping each other solve problems rather than passing delays or extra work onto the next person.
          </p>
          <div id="quality-step-cue" class="mt-3 text-xs font-medium text-[#15803d] bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl px-3 py-2">
            Quality 1 of 5 · Rate each selected lens below, then tap Next Quality.
          </div>
        </div>

        <div class="bg-[#f8f7f4] border border-[#e2e0d8] rounded-xl p-3">
          <div class="flex flex-wrap items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#4a4f57] mb-2 gap-1">
            <span>How to Score (1 to 5)</span>
            <span>1 = Wide Gap · 3 = Mixed · 5 = Strong Sync</span>
          </div>
          <div class="grid grid-cols-5 gap-1.5 text-center text-[11px]">
            <div class="bg-white rounded-lg p-1.5 border border-[#e2e0d8]">
              <div class="font-mono-num font-bold text-[#111315]">1</div>
              <div class="text-[#4a4f57] leading-tight mt-0.5">Rarely true</div>
            </div>
            <div class="bg-white rounded-lg p-1.5 border border-[#e2e0d8]">
              <div class="font-mono-num font-bold text-[#111315]">2</div>
              <div class="text-[#4a4f57] leading-tight mt-0.5">Inconsistent</div>
            </div>
            <div class="bg-white rounded-lg p-1.5 border border-[#e2e0d8]">
              <div class="font-mono-num font-bold text-[#111315]">3</div>
              <div class="text-[#4a4f57] leading-tight mt-0.5">Mixed / Often</div>
            </div>
            <div class="bg-white rounded-lg p-1.5 border border-[#e2e0d8]">
              <div class="font-mono-num font-bold text-[#111315]">4</div>
              <div class="text-[#4a4f57] leading-tight mt-0.5">Consistently</div>
            </div>
            <div class="bg-white rounded-lg p-1.5 border border-[#e2e0d8]">
              <div class="font-mono-num font-bold text-[#111315]">5</div>
              <div class="text-[#4a4f57] leading-tight mt-0.5">Deeply in sync</div>
            </div>
          </div>
        </div>

        <div id="perspectives-container" class="space-y-4">
          <!-- Populated by JS -->
        </div>

        <div class="pt-4 border-t border-[#e2e0d8] flex items-center justify-between gap-3">
          <button
            id="btn-prev-quality"
            type="button"
            class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#111315] bg-[#f4f3ef] hover:bg-[#e8e6de] transition cursor-pointer"
          >
            ← Previous
          </button>

          <button
            id="btn-next-quality"
            type="button"
            class="px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-[#111315] hover:bg-[#262a2f] transition shadow-sm cursor-pointer"
          >
            Next Quality →
          </button>
        </div>
      </div>
    </section>

    <!-- STAGE 2.5: ALL 5 QUALITIES COMPLETE -->
    <section id="stage-generating" class="hidden bg-white border border-[#e2e0d8] rounded-3xl p-8 sm:p-12 shadow-sm text-center space-y-5 no-print">
      <div class="w-16 h-16 mx-auto rounded-full bg-[#15803d] text-white flex items-center justify-center font-extrabold text-xl shadow-sm">
        ✓
      </div>
      <div class="space-y-2 max-w-md mx-auto">
        <span class="text-xs font-bold uppercase tracking-wider text-[#15803d]">
          All 5 Qualities Rated
        </span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-[#111315]">
          Your Check-In Is Ready to Map
        </h2>
        <p class="text-sm text-[#4a4f57] leading-relaxed">
          You have rated Cooperation, Honour, Harmony, Endurance, and Enthusiasm across your selected lenses. Ready to see where expectations and daily work line up or pull apart?
        </p>
      </div>

      <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          id="btn-back-to-last-quality"
          type="button"
          class="w-full sm:w-auto px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold text-[#111315] bg-[#f4f3ef] hover:bg-[#e8e6de] transition cursor-pointer"
        >
          ← Review Last Quality
        </button>
        <button
          id="btn-view-my-results"
          type="button"
          class="w-full sm:w-auto px-7 py-3.5 rounded-full text-sm sm:text-base font-bold text-white bg-[#111315] hover:bg-[#262a2f] transition shadow-sm cursor-pointer"
        >
          View My Results →
        </button>
      </div>
    </section>

    <!-- STAGE 3: STEP 3 — RESULTS -->
    <section id="stage-results" class="hidden space-y-6 min-w-0">
      <div class="bg-white border border-[#e2e0d8] rounded-3xl p-5 sm:p-7 shadow-sm print-card">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-[#15803d]">
              Step 3 of 3 · Your Check-In Results
            </span>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-[#111315] mt-1">
              Where Expectations and Daily Work Stand
            </h2>
            <p id="results-subtitle" class="text-xs sm:text-sm text-[#4a4f57] mt-1">
              Side-by-side scores across your selected lenses—overlaps show alignment and wide gaps show where friction is building.
            </p>
          </div>
          <div class="flex items-center gap-2 no-print">
            <button
              id="btn-edit-lenses"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f8f7f4] hover:bg-[#efede6] text-[#111315] border border-[#e2e0d8] transition cursor-pointer"
            >
              Edit Lenses
            </button>
            <button
              id="btn-edit-scores"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f8f7f4] hover:bg-[#efede6] text-[#111315] border border-[#e2e0d8] transition cursor-pointer"
            >
              Adjust Scores
            </button>
          </div>
        </div>

        <div class="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="bg-[#f8f7f4] border border-[#e2e0d8] rounded-2xl p-3.5">
            <div class="text-[11px] font-bold uppercase tracking-wider text-[#4a4f57]">CH²E² Score</div>
            <div id="metric-weighted-avg" class="font-mono-num text-xl font-extrabold text-[#111315] mt-0.5">
              3.0 / 5
            </div>
            <div class="text-[11px] text-[#4a4f57] mt-0.5">Weighted across 5 qualities</div>
          </div>
          <div class="bg-[#f8f7f4] border border-[#e2e0d8] rounded-2xl p-3.5">
            <div class="text-[11px] font-bold uppercase tracking-wider text-[#4a4f57]">Biggest Gap</div>
            <div id="metric-max-gap" class="font-mono-num text-xl font-extrabold text-[#111315] mt-0.5">
              0.0 pts
            </div>
            <div id="metric-max-gap-name" class="text-[11px] text-[#4a4f57] mt-0.5">Where views differ most</div>
          </div>
          <div class="bg-[#f8f7f4] border border-[#e2e0d8] rounded-2xl p-3.5">
            <div class="text-[11px] font-bold uppercase tracking-wider text-[#4a4f57]">Strongest Sync</div>
            <div id="metric-top-quality" class="text-lg font-extrabold text-[#111315] mt-0.5 truncate">
              Balanced
            </div>
            <div class="text-[11px] text-[#4a4f57] mt-0.5">Highest shared score</div>
          </div>
        </div>
      </div>

      <!-- PRIMARY FRAME / CARD: MAP <-> NUMBERS FLIP + PIN CONTROL -->
      <div id="pentad-map-card" class="bg-white border border-[#e2e0d8] rounded-3xl p-5 sm:p-7 shadow-sm print-card min-w-0">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#e2e0d8]">
          <div class="min-w-0">
            <h3 id="primary-card-title" class="text-lg font-extrabold text-[#111315]">
              Your Alignment Map
            </h3>
            <p id="primary-card-desc" class="text-xs text-[#4a4f57] mt-0.5">
              Gaps show friction; overlaps show alignment. Toggle layers below or switch to the numbers table.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 no-print shrink-0">
            <button
              id="btn-flip-view"
              type="button"
              aria-pressed="false"
              class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-[#f8f7f4] border-[#d4d1c7] text-[#111315] hover:bg-[#efede6]"
            >
              <span id="flip-eye-icon"></span>
              <span id="flip-label">Numbers Table</span>
              <span id="flip-badge" class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#e6e3da] text-[#4a4f57]">
                Show
              </span>
            </button>

            <button
              id="btn-pin-table"
              type="button"
              aria-pressed="false"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-white border-[#d4d1c7] text-[#111315] hover:bg-[#f4f3ef]"
            >
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="12" y1="17" x2="12" y2="22" />
                <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" />
              </svg>
              <span id="pin-label">Pin Table Below</span>
            </button>
          </div>
        </div>

        <div
          id="pin-notice-banner"
          role="status"
          class="hidden mt-3 px-3.5 py-2 rounded-xl bg-[#fefce8] border border-[#fde047] text-xs text-[#854d0e] font-medium flex items-center justify-between gap-2 no-print"
        >
          <span id="pin-notice-text">
            Numbers table is pinned below the map. Unpin to flip between Map and Numbers in the same frame.
          </span>
          <button
            id="btn-unpin-inline"
            type="button"
            class="underline font-bold shrink-0 cursor-pointer"
          >
            Unpin
          </button>
        </div>

        <div class="mt-4 no-print">
          <div class="text-[11px] font-bold uppercase tracking-wider text-[#4a4f57] mb-2">
            Tap a Lens to Show or Hide Its Layer:
          </div>
          <div id="legend-toggles" class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <!-- Populated by JS -->
          </div>
        </div>

        <!-- FRAME CONTENT: MAP VIEW -->
        <div id="frame-map-view" class="mt-4 min-w-0 print-show-both">
          <div id="pentad-map-frame" class="w-full min-w-0 flex items-center justify-center bg-[#faf9f6] border border-[#eceae2] rounded-2xl p-3 sm:p-5 overflow-visible">
            <svg
              id="pentad-svg"
              viewBox="0 0 560 440"
              class="block w-full max-w-[460px] sm:max-w-[560px] lg:max-w-[620px] max-h-[72vh] h-auto select-none overflow-visible"
              role="img"
              aria-label="CH²E² Five-Quality Alignment Map"
            >
              <!-- Rendered dynamically by JS -->
            </svg>
          </div>
        </div>

        <!-- FRAME CONTENT: NUMBERS TABLE VIEW -->
        <div id="frame-table-view" class="hidden mt-4 pt-4 border-t border-[#e2e0d8] min-w-0 print-show-both">
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <div>
              <h4 class="text-sm font-extrabold text-[#111315]">
                Check-In by the Numbers
              </h4>
              <p class="text-xs text-[#4a4f57]">
                Side-by-side scores across your selected lenses across each quality (1–5 scale).
              </p>
            </div>
          </div>
          <div class="overflow-x-auto bg-[#faf9f6] border border-[#e2e0d8] rounded-2xl p-3">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead id="score-matrix-head">
                <!-- Populated by JS -->
              </thead>
              <tbody id="score-matrix-body" class="divide-y divide-[#e8e6de] font-mono-num">
                <!-- Populated by JS -->
              </tbody>
            </table>
          </div>
        </div>

        <div id="numbers-accordion-bar" class="mt-4 pt-3 border-t border-[#eceae2] flex items-center justify-between gap-2 no-print">
          <button
            id="btn-accordion-toggle"
            type="button"
            class="inline-flex items-center gap-2 text-xs font-bold text-[#111315] hover:opacity-75 transition cursor-pointer"
          >
            <span id="accordion-chevron" class="inline-block transition-transform">▸</span>
            <span id="accordion-label">Expand Check-In by the Numbers Below Map</span>
          </button>
          <span class="text-[11px] text-[#4a4f57] hidden sm:inline">
            Locks table beneath chart
          </span>
        </div>
      </div>

      <!-- PLAIN-LANGUAGE CHECK-IN REVIEW & NEXT STEPS -->
      <div class="bg-white border border-[#e2e0d8] rounded-3xl p-5 sm:p-7 shadow-sm print-card space-y-4">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-[#4a4f57]">
            What This Means &amp; What to Do Next
          </span>
          <h3 class="text-xl font-extrabold text-[#111315] mt-1">
            Your Check-In Review
          </h3>
          <p class="text-xs sm:text-sm text-[#4a4f57] mt-0.5">
            Plain-language takeaways on where you are aligned, where friction lives, and one practical fix to test.
          </p>
        </div>

        <div id="insights-container" class="space-y-3 text-xs sm:text-sm text-[#111315] leading-relaxed">
          <!-- Populated dynamically by JS -->
        </div>

        <div class="pt-4 border-t border-[#e2e0d8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <div>
            <div class="text-xs font-bold text-[#111315]">Save or Share Your Check-In</div>
            <div class="text-[11px] text-[#4a4f57]">Preview &amp; print/save as PDF, download Word (.rtf), or copy summary.</div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              id="btn-results-print"
              type="button"
              class="px-4 py-2 rounded-full text-xs font-bold text-white bg-[#111315] hover:bg-[#2a2e33] transition cursor-pointer shadow-sm"
            >
              Print / Save PDF
            </button>
            <button
              id="btn-results-doc"
              type="button"
              class="px-3 py-2 rounded-xl text-xs font-semibold text-[#111315] bg-[#f8f7f4] hover:bg-[#efede6] border border-[#d4d1c7] transition cursor-pointer"
            >
              Word (.rtf)
            </button>
            <button
              id="btn-results-copy"
              type="button"
              class="px-3 py-2 rounded-xl text-xs font-semibold text-[#111315] bg-[#f8f7f4] hover:bg-[#efede6] border border-[#d4d1c7] transition cursor-pointer"
            >
              Copy Summary
            </button>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer id="app-footer" class="border-t border-[#e2e0d8] bg-white mt-auto no-print">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4a4f57]">
      <p>CH²E² (pronounced “Chi”) · Check whether stated values match how work gets done day to day</p>
      <a href="./index.html" class="font-semibold text-[#111315] hover:underline">← About CH²E²</a>
    </div>
  </footer>

  <!-- Extracted Wizard Logic -->
  <script src="./js/app.js"></script>
</body>
</html>