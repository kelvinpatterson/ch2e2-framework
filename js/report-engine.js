/**
 * CH²E² (pronounced "Chi") — Diagnostic Scoring, Report Cards & Export Engine
 * Exposes window.CH2E2_REPORT (requires window.CH2E2_COPY loaded first)
 */
(function (global) {
  'use strict';

  function getCopy() {
    return global.CH2E2_COPY;
  }

  function getPriorityRank(qualityId) {
    const copy = getCopy();
    if (copy && copy.PRIORITY_RANK && copy.PRIORITY_RANK[qualityId] !== undefined) {
      return copy.PRIORITY_RANK[qualityId];
    }
    const fallback = { honour: 1, endurance: 2, cooperation: 3, harmony: 4, enthusiasm: 5 };
    return fallback[qualityId] || 99;
  }

  function classifyGapDirection(highVantages, lowVantages) {
    const highIds = highVantages.map((v) => v.id);
    const lowIds = lowVantages.map((v) => v.id);

    const hasSelfHigh = highIds.includes('insideOut');
    const hasTeamHigh = highIds.includes('insiderSeam');
    const hasDeptHigh = highIds.includes('outsideIn');
    const hasOrgHigh = highIds.includes('leadership');

    const hasSelfLow = lowIds.includes('insideOut');
    const hasTeamLow = lowIds.includes('insiderSeam');
    const hasDeptLow = lowIds.includes('outsideIn');
    const hasOrgLow = lowIds.includes('leadership');

    if (highIds.length === 1 && lowIds.length === 1) {
      if (hasSelfHigh && hasTeamLow) return 'selfVsTeam';
      if (hasTeamHigh && hasSelfLow) return 'teamVsSelf';
    }

    if (hasSelfLow && (hasOrgHigh || hasDeptHigh)) {
      return 'orgHigherThanSelf';
    }

    if ((hasSelfHigh || hasTeamHigh) && (hasOrgLow || hasDeptLow)) {
      return 'localHigherThanOrg';
    }

    return 'generalSeam';
  }

  function computeDiagnostics(state, qualities, activeVantages) {
    let weightedSum = 0;
    let totalWeight = 0;

    const qualityStats = qualities.map((quality) => {
      const s = state.scores[quality.id] || {};
      const vals = activeVantages.map((v) => Number(s[v.id] ?? 3));
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      const maxVal = Math.max(...vals);
      const minVal = Math.min(...vals);
      const spread = maxVal - minVal;

      const highestVantages = activeVantages.filter((v) => Number(s[v.id] ?? 3) === maxVal);
      const lowestVantages = activeVantages.filter((v) => Number(s[v.id] ?? 3) === minVal);

      weightedSum += avg * quality.weight;
      totalWeight += quality.weight;

      return {
        quality,
        scores: s,
        avg,
        spread,
        maxVal,
        minVal,
        highestVantages,
        lowestVantages,
        highestVantage: highestVantages[0] || activeVantages[0],
        lowestVantage: lowestVantages[0] || activeVantages[0],
      };
    });

    const overallWeightedIndex = totalWeight > 0 ? weightedSum / totalWeight : 3.0;

    const sortedBySpread = [...qualityStats].sort((a, b) => {
      if (Math.abs(b.spread - a.spread) > 1e-6) return b.spread - a.spread;
      return getPriorityRank(a.quality.id) - getPriorityRank(b.quality.id);
    });

    const sortedByAvgDesc = [...qualityStats].sort((a, b) => {
      if (Math.abs(b.avg - a.avg) > 1e-6) return b.avg - a.avg;
      return getPriorityRank(a.quality.id) - getPriorityRank(b.quality.id);
    });

    const sortedByAvgAsc = [...qualityStats].sort((a, b) => {
      if (Math.abs(a.avg - b.avg) > 1e-6) return a.avg - b.avg;
      return getPriorityRank(a.quality.id) - getPriorityRank(b.quality.id);
    });

    const largestGapQuality = sortedBySpread[0];
    const strongestQuality = sortedByAvgDesc[0];
    const weakestQuality = sortedByAvgAsc[0];

    const tiedWeakestQualities = sortedByAvgAsc.filter(
      (item) => Math.abs(item.avg - weakestQuality.avg) < 0.05
    );

    return {
      activeVantages,
      overallWeightedIndex,
      qualityStats,
      largestGapQuality,
      strongestQuality,
      weakestQuality,
      tiedWeakestQualities,
    };
  }

  function buildDiagnosticReport(diag) {
    const copy = getCopy();
    const { THRESHOLDS, TEMPLATES, getVantagePhrase, interpolate } = copy;
    const cards = [];

    if (diag.activeVantages.length === 1) {
      const solo = diag.activeVantages[0];
      const suggestedOtherId = solo.id === 'leadership' ? 'insideOut' : 'leadership';
      const vars = {
        vantageTitle: solo.primaryTitle,
        positionalPhrase: getVantagePhrase([solo.id], 'positional'),
        strongestLabel: diag.strongestQuality.quality.name,
        strongestAvg: diag.strongestQuality.avg.toFixed(1),
        weakestLabel: diag.weakestQuality.quality.name,
        weakestAvg: diag.weakestQuality.avg.toFixed(1),
        suggestedOtherPhrase: getVantagePhrase([suggestedOtherId], 'comparative'),
      };

      cards.push({
        tone: 'neutral',
        badge: interpolate(TEMPLATES.singleVantage.badge, vars),
        observation: interpolate(TEMPLATES.singleVantage.observation, vars),
        nextStep: interpolate(TEMPLATES.singleVantage.nextStep, vars),
      });
    } else if (diag.largestGapQuality.spread >= THRESHOLDS.gapModerate) {
      const item = diag.largestGapQuality;
      const isHighGap = item.spread >= THRESHOLDS.gapHigh;
      const gapTpl = isHighGap ? TEMPLATES.gapHigh : TEMPLATES.gapModerate;

      const highIds = item.highestVantages.map((v) => v.id);
      const lowIds = item.lowestVantages.map((v) => v.id);
      const dirKey = classifyGapDirection(item.highestVantages, item.lowestVantages);
      const dirTpl = TEMPLATES.directions[dirKey] || TEMPLATES.directions.generalSeam;

      const baseVars = {
        qualityLabel: item.quality.name,
        spread: item.spread,
        highScore: item.maxVal,
        lowScore: item.minVal,
        highPositionalPhrase: getVantagePhrase(highIds, 'positional'),
        lowPositionalPhrase: getVantagePhrase(lowIds, 'positional'),
        highSubjectPhrase: getVantagePhrase(highIds, 'subject'),
        lowSubjectPhrase: getVantagePhrase(lowIds, 'subject'),
      };

      const directionNote = interpolate(dirTpl.directionNote, baseVars);
      const directionNextStep = interpolate(dirTpl.directionNextStep, baseVars);

      const fullVars = {
        ...baseVars,
        directionNote,
        directionNextStep,
      };

      cards.push({
        tone: isHighGap ? 'alert' : 'warm',
        badge: interpolate(gapTpl.badge, fullVars),
        observation: interpolate(gapTpl.observation, fullVars),
        nextStep: interpolate(gapTpl.nextStep, fullVars),
      });
    } else {
      const activeIds = diag.activeVantages.map((v) => v.id);
      const maxSpread = diag.largestGapQuality.spread;
      const overall = diag.overallWeightedIndex;

      let bandKey = 'alignedMiddle';
      let tone = 'neutral';
      if (overall >= THRESHOLDS.alignedHighMin) {
        bandKey = 'alignedHigh';
        tone = 'positive';
      } else if (overall < THRESHOLDS.alignedMiddleMin) {
        bandKey = 'alignedLow';
        tone = 'warm';
      }

      const bandTpl = TEMPLATES[bandKey];
      const vars = {
        vantageListPhrase: getVantagePhrase(activeIds, 'positional'),
        maxSpread,
        pointWord: maxSpread === 1 ? 'point' : 'points',
        strongestLabel: diag.strongestQuality.quality.name,
        weakestLabel: diag.weakestQuality.quality.name,
      };

      cards.push({
        tone,
        badge: interpolate(bandTpl.badge, vars),
        observation: interpolate(bandTpl.observation, vars),
        nextStep: interpolate(bandTpl.nextStep, vars),
      });
    }

    const honourStat = diag.qualityStats.find((x) => x.quality.id === 'honour');
    const enduranceStat = diag.qualityStats.find((x) => x.quality.id === 'endurance');

    const anchors = [honourStat, enduranceStat].filter(Boolean);
    const lowestAnchor = [...anchors].sort((a, b) => {
      if (Math.abs(a.avg - b.avg) > 1e-6) return a.avg - b.avg;
      return getPriorityRank(a.quality.id) - getPriorityRank(b.quality.id);
    })[0];

    const otherAnchor = anchors.find((a) => a.quality.id !== lowestAnchor.quality.id);
    const anchorsTied = otherAnchor && Math.abs(otherAnchor.avg - lowestAnchor.avg) < 0.05;

    if (lowestAnchor && lowestAnchor.avg < THRESHOLDS.foundationCritical) {
      const tieNote = anchorsTied
        ? ` (${otherAnchor.quality.name} sits at the same mark)`
        : '';
      const vars = {
        qualityLabel: lowestAnchor.quality.name,
        avg: lowestAnchor.avg.toFixed(1),
        tieNote,
      };

      cards.push({
        tone: 'alert',
        badge: interpolate(TEMPLATES.foundationCritical.badge, vars),
        observation: interpolate(TEMPLATES.foundationCritical.observation, vars),
        nextStep: interpolate(TEMPLATES.foundationCritical.nextStep, vars),
      });
    } else if (lowestAnchor && lowestAnchor.avg < THRESHOLDS.foundationWatch) {
      const qCopy = TEMPLATES.qualities[lowestAnchor.quality.id] || TEMPLATES.qualities.honour;
      const tieNote = anchorsTied
        ? ` (alongside ${otherAnchor.quality.name} at the same level)`
        : '';
      const vars = {
        qualityLabel: lowestAnchor.quality.name,
        avg: lowestAnchor.avg.toFixed(1),
        tieNote,
        qualityNextStep: qCopy.nextStep,
      };

      cards.push({
        tone: 'watch',
        badge: interpolate(TEMPLATES.foundationWatch.badge, vars),
        observation: interpolate(TEMPLATES.foundationWatch.observation, vars),
        nextStep: interpolate(TEMPLATES.foundationWatch.nextStep, vars),
      });
    } else {
      const target = diag.weakestQuality;
      const qCopy = TEMPLATES.qualities[target.quality.id] || TEMPLATES.qualities.cooperation;
      const otherTied = (diag.tiedWeakestQualities || []).filter(
        (x) => x.quality.id !== target.quality.id
      );
      const tieNote =
        otherTied.length > 0
          ? ` (tied with ${otherTied.map((x) => x.quality.name).join(' and ')})`
          : '';

      const vars = {
        qualityLabel: target.quality.name,
        avg: target.avg.toFixed(1),
        tieNote,
        qualityObservation: qCopy.observation,
        qualityNextStep: qCopy.nextStep,
      };

      cards.push({
        tone: 'neutral',
        badge: interpolate(TEMPLATES.generalLowestQuality.badge, vars),
        observation: interpolate(TEMPLATES.generalLowestQuality.observation, vars),
        nextStep: interpolate(TEMPLATES.generalLowestQuality.nextStep, vars),
      });
    }

    return cards;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getToneClasses(tone) {
    switch (tone) {
      case 'alert':
        return {
          wrap: 'bg-[#fff7ed] border-[#fed7aa]',
          badge: 'text-[#9a3412]',
        };
      case 'warm':
        return {
          wrap: 'bg-[#fffbeb] border-[#fde68a]',
          badge: 'text-[#92400e]',
        };
      case 'watch':
        return {
          wrap: 'bg-[#fefce8] border-[#fde047]',
          badge: 'text-[#854d0e]',
        };
      case 'positive':
        return {
          wrap: 'bg-[#f0fdf4] border-[#bbf7d0]',
          badge: 'text-[#166534]',
        };
      default:
        return {
          wrap: 'bg-[#f8f7f4] border-[#e2e0d8]',
          badge: 'text-[#111315]',
        };
    }
  }

  function buildInsightCardsHtml(diag) {
    const cards = buildDiagnosticReport(diag);
    return cards
      .map((card) => {
        const cls = getToneClasses(card.tone);
        return `
          <div class="p-4 rounded-2xl border ${cls.wrap} space-y-2">
            <div class="font-bold ${cls.badge} text-xs uppercase tracking-wider">
              ${escapeHtml(card.badge)}
            </div>
            <p class="text-[#111315]">
              <strong class="font-semibold">What stands out:</strong> ${escapeHtml(card.observation)}
            </p>
            <p class="text-[#32363c]">
              <strong class="font-semibold text-[#111315]">Next step:</strong> ${escapeHtml(card.nextStep)}
            </p>
          </div>
        `;
      })
      .join('');
  }

  function buildPlainTextReport(diag, contextText) {
    const contextLine = (contextText || '').trim() || 'General CH²E² Check-In';
    const dateStr = new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    const lines = [
      'CH²E² (pronounced "Chi") CHECK-IN SUMMARY',
      `Context: ${contextLine}`,
      `Date: ${dateStr}`,
      `CH²E² Score: ${diag.overallWeightedIndex.toFixed(1)} / 5.0`,
      `Biggest Gap: ${diag.largestGapQuality.quality.name} (${diag.largestGapQuality.spread} ${diag.largestGapQuality.spread === 1 ? 'pt' : 'pts'})`,
      `Strongest Sync: ${diag.strongestQuality.quality.name}`,
      '',
      `QUALITY SCORES (${diag.activeVantages.map((v) => v.primaryTitle).join(' | ')}):`,
    ];

    diag.qualityStats.forEach((item) => {
      const { quality, scores, spread } = item;
      const weightTag = quality.isAnchor ? ' [1.5×]' : '';
      const breakdown = diag.activeVantages
        .map((v) => `${v.shortLabel}=${scores[v.id]}/5`)
        .join(', ');
      lines.push(`- ${quality.name}${weightTag}: ${breakdown} (Gap: ${spread})`);
    });

    lines.push('', 'YOUR CHECK-IN REVIEW & NEXT STEPS:');
    const cards = buildDiagnosticReport(diag);
    cards.forEach((card, index) => {
      lines.push('');
      lines.push(`${index + 1}. ${card.badge}`);
      lines.push(`What stands out: ${card.observation}`);
      lines.push(`Next step: ${card.nextStep}`);
    });

    return lines.join('\n');
  }

  function escapeRtf(str) {
    return String(str)
      .replace(/\\/g, '\\\\')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/[^\x00-\x7F]/g, (ch) => {
        const code = ch.charCodeAt(0);
        return `\\u${code}?`;
      });
  }

  function buildWordRtfContent(diag, contextText) {
    const contextLine = escapeRtf((contextText || '').trim() || 'General CH²E² Check-In');
    const dateStr = escapeRtf(new Date().toLocaleDateString());

    const rowsRtf = diag.qualityStats
      .map((item) => {
        const { quality, scores, spread } = item;
        const weightNote = quality.isAnchor ? ' (1.5\\u215? Foundation)' : '';
        const breakdown = diag.activeVantages
          .map((v) => `${escapeRtf(v.primaryTitle)} = ${scores[v.id]}/5`)
          .join(', ');
        return `\\b ${escapeRtf(quality.name)}${weightNote}\\b0 : ${breakdown} (Gap: ${spread})\\par `;
      })
      .join('');

    const cards = buildDiagnosticReport(diag);
    const reviewRtf = cards
      .map((card) => {
        return (
          `\\b ${escapeRtf(card.badge)}\\b0\\par ` +
          `\\b What stands out:\\b0  ${escapeRtf(card.observation)}\\par ` +
          `\\b Next step:\\b0  ${escapeRtf(card.nextStep)}\\par ` +
          `\\par `
        );
      })
      .join('');

    return (
      `{\\rtf1\\ansi\\deff0` +
      `{\\fonttbl{\\f0 Helvetica;}}` +
      `\\fs32\\b CH\\u178?E\\u178? (pronounced "Chi") Check-In Report\\b0\\fs22\\par ` +
      `\\par ` +
      `\\b Context:\\b0  ${contextLine}\\par ` +
      `\\b Date:\\b0  ${dateStr}\\par ` +
      `\\b CH\\u178?E\\u178? Score:\\b0  ${diag.overallWeightedIndex.toFixed(1)} / 5.0\\par ` +
      `\\b Biggest Gap:\\b0  ${escapeRtf(diag.largestGapQuality.quality.name)} (${diag.largestGapQuality.spread} ${diag.largestGapQuality.spread === 1 ? 'pt' : 'pts'})\\par ` +
      `\\b Strongest Sync:\\b0  ${escapeRtf(diag.strongestQuality.quality.name)}\\par ` +
      `\\par ` +
      `\\fs24\\b Check-In by the Numbers\\b0\\fs22\\par ` +
      `\\par ` +
      rowsRtf +
      `\\par ` +
      `\\fs24\\b Your Check-In Review & Next Steps\\b0\\fs22\\par ` +
      `\\par ` +
      reviewRtf +
      `}`
    );
  }

  global.CH2E2_REPORT = {
    computeDiagnostics,
    buildDiagnosticReport,
    buildInsightCardsHtml,
    buildPlainTextReport,
    buildWordRtfContent,
  };
})(window);