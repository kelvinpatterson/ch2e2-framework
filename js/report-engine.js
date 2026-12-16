/**
 * CH²E² Diagnostic Report Engine (V12)
 * Evaluates assessment metrics, identifies stance asymmetries, and formats outputs.
 */
(function () {
  'use strict';

  function getCopyEngine() {
    if (window.CH2E2_COPY) {
      return window.CH2E2_COPY;
    }
    return {
      THRESHOLDS: { CHRONIC_LOW: 2.2, EMERGING_BALANCED: 3.4, HIGH_PERFORMING: 4.2, SIGNIFICANT_DELTA: 1.2 },
      TEMPLATES: {
        intro: { leadSummary: 'Diagnostic synthesis across organizational qualities.' },
        vantageBalances: {
          insideDominant: { title: 'Internal Focus Outpacing External Calibration', body: 'Operational cadences lead stakeholder calibration.' },
          outsideDominant: { title: 'External Responsiveness Outpacing Internal Grounding', body: 'External focus leads operational capacity.' },
          balanced: { title: 'Calibrated Internal and External Posture', body: 'Balanced operating posture observed.' }
        },
        qualityCards: {
          high: { status: 'Area of Leverage', headline: 'Systemic capability is operating stably.', nextStep: 'Apply proven patterns here to other areas.' },
          moderate: { status: 'Emerging Capability', headline: 'Core practices are emerging with active variance.', nextStep: 'Stabilize daily cadence and decrease process variance.' },
          low: { status: 'Focal Point for Alignment', headline: 'Structural alignment is required.', nextStep: 'Reinforce foundational supports and clarify immediate priorities.' }
        },
        divergence: {
          highDivergence: { tag: 'Pronounced Asymmetry', observation: 'High spread observed across operating stances.', implication: 'Bridge perceptions between operating interfaces.' },
          coherent: { tag: 'Coherent Stance Alignment', observation: 'High consistency across vantage points.', implication: 'Clear, shared visibility across perspectives.' }
        }
      },
      getVantagePhrase: () => 'across assessed perspectives',
      interpolate: (tmpl, vars) => tmpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] || '')
    };
  }

  function analyzeCheckIn(qualities, perspectives, ratings) {
    const copy = getCopyEngine();
    const thresholds = copy.THRESHOLDS;
    let totalScore = 0;
    let totalRatingsCount = 0;
    let insideTotal = 0;
    let insideCount = 0;
    let outsideTotal = 0;
    let outsideCount = 0;

    const qualitySummaries = qualities.map((quality) => {
      const qPerspectives = perspectives.filter((p) => p.qualityId === quality.id);
      let qTotal = 0;
      let qCount = 0;
      let qInsideTotal = 0;
      let qInsideCount = 0;
      let qOutsideTotal = 0;
      let qOutsideCount = 0;
      const perspectiveIdsPresent = [];

      qPerspectives.forEach((p) => {
        const val = Number(ratings[p.id]);
        if (!isNaN(val) && val > 0) {
          qTotal += val;
          qCount++;
          perspectiveIdsPresent.push(p.id);
          if (p.vantage === 'inside') {
            qInsideTotal += val;
            qInsideCount++;
            insideTotal += val;
            insideCount++;
          } else if (p.vantage === 'outside') {
            qOutsideTotal += val;
            qOutsideCount++;
            outsideTotal += val;
            outsideCount++;
          }
        }
      });

      const avg = qCount > 0 ? qTotal / qCount : 0;
      const insideAvg = qInsideCount > 0 ? qInsideTotal / qInsideCount : null;
      const outsideAvg = qOutsideCount > 0 ? qOutsideTotal / qOutsideCount : null;
      let stanceDelta = null;

      if (insideAvg !== null && outsideAvg !== null) {
        stanceDelta = Math.abs(insideAvg - outsideAvg);
      }

      totalScore += qTotal;
      totalRatingsCount += qCount;

      let tier = 'moderate';
      if (avg >= thresholds.HIGH_PERFORMING) {
        tier = 'high';
      } else if (avg <= thresholds.CHRONIC_LOW && avg > 0) {
        tier = 'low';
      }

      return {
        id: quality.id,
        name: quality.name,
        average: Number(avg.toFixed(2)),
        ratedCount: qCount,
        totalPossible: qPerspectives.length,
        tier,
        insideAverage: insideAvg !== null ? Number(insideAvg.toFixed(2)) : null,
        outsideAverage: outsideAvg !== null ? Number(outsideAvg.toFixed(2)) : null,
        stanceDelta: stanceDelta !== null ? Number(stanceDelta.toFixed(2)) : null,
        perspectiveIds: perspectiveIdsPresent
      };
    });

    const overallAverage = totalRatingsCount > 0 ? Number((totalScore / totalRatingsCount).toFixed(2)) : 0;
    const overallInsideAvg = insideCount > 0 ? Number((insideTotal / insideCount).toFixed(2)) : null;
    const overallOutsideAvg = outsideCount > 0 ? Number((outsideTotal / outsideCount).toFixed(2)) : null;

    let balanceProfile = 'balanced';
    if (overallInsideAvg !== null && overallOutsideAvg !== null) {
      const netDelta = overallInsideAvg - overallOutsideAvg;
      if (netDelta >= 0.5) {
        balanceProfile = 'insideDominant';
      } else if (netDelta <= -0.5) {
        balanceProfile = 'outsideDominant';
      }
    }

    return {
      overallAverage,
      totalRatingsCount,
      overallInsideAvg,
      overallOutsideAvg,
      balanceProfile,
      qualitySummaries
    };
  }

  function buildDiagnosticReport(analysisData) {
    const copy = getCopyEngine();
    const balanceCopy = copy.TEMPLATES.vantageBalances[analysisData.balanceProfile] || copy.TEMPLATES.vantageBalances.balanced;

    const cards = analysisData.qualitySummaries.map((qs) => {
      const template = copy.TEMPLATES.qualityCards[qs.tier] || copy.TEMPLATES.qualityCards.moderate;
      const vantagePhrase = copy.getVantagePhrase(qs.perspectiveIds, 'positional');
      const headline = copy.interpolate(template.headline, { vantagePhrase });
      const nextStep = template.nextStep;

      let divergenceNote = null;
      if (qs.stanceDelta !== null) {
        if (qs.stanceDelta >= copy.THRESHOLDS.SIGNIFICANT_DELTA) {
          divergenceNote = {
            tag: copy.TEMPLATES.divergence.highDivergence.tag,
            observation: copy.interpolate(copy.TEMPLATES.divergence.highDivergence.observation, { delta: qs.stanceDelta }),
            implication: copy.TEMPLATES.divergence.highDivergence.implication
          };
        } else {
          divergenceNote = {
            tag: copy.TEMPLATES.divergence.coherent.tag,
            observation: copy.TEMPLATES.divergence.coherent.observation,
            implication: copy.TEMPLATES.divergence.coherent.implication
          };
        }
      }

      return {
        qualityId: qs.id,
        qualityName: qs.name,
        average: qs.average,
        tier: qs.tier,
        status: template.status,
        headline,
        nextStep,
        divergenceNote
      };
    });

    return {
      balanceSection: {
        title: balanceCopy.title,
        body: balanceCopy.body
      },
      cards
    };
  }

  function buildInsightCardsHtml(diagReport) {
    if (!diagReport || !diagReport.cards) return '';
    const balanceHtml = `
      <div class="diagnostic-balance-callout">
        <h4>${diagReport.balanceSection.title}</h4>
        <p>${diagReport.balanceSection.body}</p>
      </div>
    `;

    const cardsHtml = diagReport.cards.map((card) => {
      const divergenceHtml = card.divergenceNote ? `
        <div class="card-divergence-block">
          <span class="divergence-tag">${card.divergenceNote.tag}</span>
          <p class="divergence-text">${card.divergenceNote.observation} ${card.divergenceNote.implication}</p>
        </div>
      ` : '';

      return `
        <article class="diagnostic-card tier-${card.tier}">
          <div class="card-top-row">
            <span class="card-quality-title">${card.qualityName}</span>
            <span class="card-status-badge">${card.status}</span>
          </div>
          <p class="card-headline">${card.headline}</p>
          ${divergenceHtml}
          <div class="card-next-step">
            <strong>Next step:</strong> ${card.nextStep}
          </div>
        </article>
      `;
    }).join('');

    return balanceHtml + '<div class="diagnostic-cards-grid">' + cardsHtml + '</div>';
  }

  function buildSummaryTextBlock(analysisData, diagReport, contextText) {
    const lines = [];
    lines.push('CH²E² (pronounced "Chi") DIAGNOSTIC SUMMARY');
    lines.push('==================================================');
    if (contextText && contextText.trim().length > 0) {
      lines.push('Context: ' + contextText.trim());
      lines.push('--------------------------------------------------');
    }
    lines.push('Overall System Average: ' + analysisData.overallAverage.toFixed(2) + ' / 5.00');
    lines.push('Balance Profile: ' + diagReport.balanceSection.title);
    lines.push(diagReport.balanceSection.body);
    lines.push('--------------------------------------------------');
    lines.push('QUALITY SUMMARIES:');
    diagReport.cards.forEach((c) => {
      lines.push('');
      lines.push('[' + c.qualityName.toUpperCase() + '] — ' + c.average.toFixed(2) + ' / 5.00 (' + c.status + ')');
      lines.push('Observation: ' + c.headline);
      if (c.divergenceNote) {
        lines.push('Stance Analysis: ' + c.divergenceNote.observation + ' ' + c.divergenceNote.implication);
      }
      lines.push('Next step: ' + c.nextStep);
    });
    lines.push('==================================================');
    return lines.join('
');
  }

  function buildPrintReportHtml(analysisData, diagReport, contextText, svgChartHtml) {
    const cardsHtml = buildInsightCardsHtml(diagReport);
    const escapedContext = contextText
      ? String(contextText).replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]))
      : '';

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <title>CH²E² Diagnostic Summary</title>
        <style>
          body { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111315; margin: 2rem; }
          .header { border-bottom: 2px solid #111315; padding-bottom: 0.75rem; margin-bottom: 1.5rem; }
          .header h1 { margin: 0 0 0.25rem 0; font-size: 1.5rem; }
          .header p { margin: 0; color: #4b525a; font-size: 0.95rem; }
          .chart-container { text-align: center; margin: 1.5rem 0; page-break-inside: avoid; }
          .diagnostic-balance-callout { background: #f8f7f4; border-left: 4px solid #111315; padding: 1rem; margin-bottom: 1.5rem; }
          .diagnostic-card { border: 1px solid #e2e0d8; border-radius: 12px; padding: 1rem; margin-bottom: 1rem; page-break-inside: avoid; }
          .card-top-row { display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 0.5rem; }
          .card-status-badge { font-size: 0.85rem; color: #4b525a; }
          .card-divergence-block { margin: 0.5rem 0; font-size: 0.9rem; color: #334155; }
          .divergence-tag { font-weight: 600; font-size: 0.8rem; background: #f1efe9; padding: 2px 6px; border-radius: 6px; }
          .card-next-step { margin-top: 0.5rem; font-size: 0.9rem; border-top: 1px dashed #e2e0d8; padding-top: 0.5rem; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>CH²E² (pronounced "Chi") Diagnostic Summary</h1>
          <p>Readiness Evaluation and Comparative Balance Profile</p>
          ${escapedContext ? '<p style="margin-top:0.5rem;"><strong>Context:</strong> ' + escapedContext + '</p>' : ''}
        </div>
        <div class="chart-container">
          ${svgChartHtml || ''}
        </div>
        <div>
          ${cardsHtml}
        </div>
      </body>
      </html>
    `;
  }

  window.CH2E2_REPORT = {
    analyzeCheckIn,
    buildDiagnosticReport,
    buildInsightCardsHtml,
    buildSummaryTextBlock,
    buildPrintReportHtml
  };
})();