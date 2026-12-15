/**
 * CH²E² Synthesis and Diagnostic Engine (V10)
 */
(function(root) {
  'use strict';

  function calculateAverages(scores, activeQualities, activePerspectives) {
    const qualityAverages = {};
    const perspectiveAverages = {};
    let grandSum = 0;
    let grandCount = 0;

    activeQualities.forEach(q => {
      let qSum = 0;
      let qCount = 0;
      activePerspectives.forEach(p => {
        const val = scores[`${q}_${p}`];
        if (typeof val === 'number' && !isNaN(val)) {
          qSum += val;
          qCount++;
          grandSum += val;
          grandCount++;
        }
      });
      qualityAverages[q] = qCount > 0 ? Number((qSum / qCount).toFixed(2)) : 0;
    });

    activePerspectives.forEach(p => {
      let pSum = 0;
      let pCount = 0;
      activeQualities.forEach(q => {
        const val = scores[`${q}_${p}`];
        if (typeof val === 'number' && !isNaN(val)) {
          pSum += val;
          pCount++;
        }
      });
      perspectiveAverages[p] = pCount > 0 ? Number((pSum / pCount).toFixed(2)) : 0;
    });

    const composite = grandCount > 0 ? Number((grandSum / grandCount).toFixed(2)) : 0;

    return {
      qualityAverages,
      perspectiveAverages,
      composite
    };
  }

  function detectDiscrepancies(scores, activeQualities, activePerspectives, threshold = 1.2) {
    const flags = [];
    activeQualities.forEach(q => {
      const vals = [];
      activePerspectives.forEach(p => {
        const v = scores[`${q}_${p}`];
        if (typeof v === 'number') vals.push({ perspective: p, score: v });
      });
      if (vals.length >= 2) {
        vals.sort((a, b) => b.score - a.score);
        const diff = vals[0].score - vals[vals.length - 1].score;
        if (diff >= threshold) {
          flags.push({
            quality: q,
            delta: Number(diff.toFixed(2)),
            highest: vals[0],
            lowest: vals[vals.length - 1]
          });
        }
      }
    });
    return flags;
  }

  function generateStrategicRecommendations(averages, discrepancies) {
    const copy = root.CH2E2_COPY;
    const recs = [];
    const sortedQualities = Object.entries(averages.qualityAverages).sort((a, b) => a[1] - b[1]);

    if (sortedQualities.length > 0) {
      const lowest = sortedQualities[0];
      const qMeta = copy.getQualityMeta(lowest[0]);
      recs.push({
        type: 'priority_focus',
        title: `Cultivate ${qMeta.label}`,
        description: `${qMeta.label} registered the lowest composite CH²E² score (${lowest[1]}). Recommendation: Focus collective check-ins on ${copy.getQualityDefinition(lowest[0])}`
      });
    }

    if (discrepancies.length > 0) {
      const topGap = discrepancies[0];
      const qMeta = copy.getQualityMeta(topGap.quality);
      const highP = copy.getPerspectiveMeta(topGap.highest.perspective);
      const lowP = copy.getPerspectiveMeta(topGap.lowest.perspective);
      recs.push({
        type: 'perspective_gap',
        title: `Bridge ${qMeta.label} Divergence`,
        description: `A divergence of ${topGap.delta} points was detected between ${highP.label} (${topGap.highest.score}) and ${lowP.label} (${topGap.lowest.score}). Establish structured retrospectives between these viewpoints.`
      });
    }

    return recs;
  }

  function buildInsightCardsHtml(scores, activeQualities, activePerspectives) {
    const copy = root.CH2E2_COPY;
    const analysis = calculateAverages(scores, activeQualities, activePerspectives);
    const discrepancies = detectDiscrepancies(scores, activeQualities, activePerspectives);
    const recommendations = generateStrategicRecommendations(analysis, discrepancies);

    let html = '<div class="insights-grid">';

    recommendations.forEach(r => {
      html += `
        <div class="insight-card ${r.type === 'priority_focus' ? 'priority-card' : 'divergence-card'}">
          <div class="insight-card-header">
            <h4>${r.title}</h4>
            <span class="insight-badge">${r.type === 'priority_focus' ? 'Priority' : 'Gap Alert'}</span>
          </div>
          <p class="insight-card-body">${r.description}</p>
        </div>
      `;
    });

    html += '</div>';
    return html;
  }

  const REPORT = {
    calculateAverages,
    detectDiscrepancies,
    generateStrategicRecommendations,
    buildInsightCardsHtml
  };

  root.CH2E2_REPORT = REPORT;
})(typeof window !== 'undefined' ? window : globalThis);