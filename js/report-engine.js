/**
 * CH²E² Diagnostic Report Engine (V10)
 * Aggregation logic, diagnostic pentad synthesis, and DOM rendering.
 */
(function() {
  'use strict';

  const engine = {
    calculateScores: function(assessmentData) {
      const qualities = ['cooperation', 'honour', 'excellence', 'equity', 'enthusiasm'];
      const results = {};

      qualities.forEach(q => {
        const lensScores = assessmentData[q] || {};
        const values = Object.values(lensScores).filter(v => typeof v === 'number');
        const avg = values.length ? (values.reduce((a, b) => a + b, 0) / values.length) : 0;
        results[q] = {
          score: avg,
          ratingsCount: values.length,
          raw: lensScores
        };
      });

      return results;
    },

    generateSvgPentad: function(scores, size = 400) {
      const qualities = ['cooperation', 'honour', 'excellence', 'equity', 'enthusiasm'];
      const center = size / 2;
      const radius = size * 0.38;
      const angleStep = (2 * Math.PI) / 5;
      const startAngle = -Math.PI / 2;

      // Coordinate helper
      const getCoord = (value, index) => {
        const r = (value / 5.0) * radius;
        const angle = startAngle + index * angleStep;
        return {
          x: center + r * Math.cos(angle),
          y: center + r * Math.sin(angle)
        };
      };

      // Grid Rings
      let ringsSvg = '';
      [1, 2, 3, 4, 5].forEach(level => {
        const pts = qualities.map((_, i) => {
          const pt = getCoord(level, i);
          return `${pt.x},${pt.y}`;
        }).join(' ');
        ringsSvg += `<polygon points="${pts}" fill="none" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="${level === 5 ? 'none' : '3,3'}" />`;
      });

      // Axis lines
      let axesSvg = '';
      qualities.forEach((_, i) => {
        const pt = getCoord(5, i);
        axesSvg += `<line x1="${center}" y1="${center}" x2="${pt.x}" y2="${pt.y}" stroke="#94A3B8" stroke-width="1.2" />`;
      });

      // Active score polygon
      const dataPoints = qualities.map((q, i) => {
        const score = scores[q] ? scores[q].score : 0;
        return getCoord(score, i);
      });
      const polyStr = dataPoints.map(p => `${p.x},${p.y}`).join(' ');

      const dataPolygon = `<polygon points="${polyStr}" fill="rgba(30, 41, 59, 0.18)" stroke="#1E293B" stroke-width="2.5" />`;

      // Data dots & labels
      let dotsSvg = '';
      dataPoints.forEach((p, i) => {
        dotsSvg += `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#0F172A" />`;
      });

      let labelsSvg = '';
      qualities.forEach((q, i) => {
        const labelCoord = getCoord(5.7, i);
        const qName = q.charAt(0).toUpperCase() + q.slice(1);
        const scoreVal = scores[q] ? scores[q].score.toFixed(1) : '0.0';
        labelsSvg += `<text x="${labelCoord.x}" y="${labelCoord.y}" text-anchor="middle" dominant-baseline="central" font-family="Inter, sans-serif" font-size="11" font-weight="600" fill="#334155">${qName} (${scoreVal})</text>`;
      });

      return `
        <svg viewBox="0 0 ${size} ${size}" width="100%" height="100%" class="pentad-radar-svg">
          ${ringsSvg}
          ${axesSvg}
          ${dataPolygon}
          ${dotsSvg}
          ${labelsSvg}
        </svg>
      `;
    },

    buildInsightCardsHtml: function(diagnostics) {
      if (!diagnostics || !window.CH2E2_COPY) {
        return '<p class="error-text">Diagnostic copy engine is unavailable.</p>';
      }

      const qualities = ['cooperation', 'honour', 'excellence', 'equity', 'enthusiasm'];
      let html = '<div class="insights-grid">';

      qualities.forEach(qKey => {
        const qDiag = diagnostics[qKey] || { score: 0 };
        const summary = window.CH2E2_COPY.getQualitySummary(qKey, qDiag.score);
        const meta = window.CH2E2_COPY.qualities[qKey] || { name: qKey };

        html += `
          <div class="insight-card">
            <div class="card-header">
              <span class="badge">${meta.name}</span>
              <span class="score-display">${qDiag.score.toFixed(1)} / 5.0</span>
            </div>
            <p class="summary-body">${summary}</p>
          </div>
        `;
      });

      html += '</div>';
      return html;
    }
  };

  window.CH2E2_REPORT = engine;
})();