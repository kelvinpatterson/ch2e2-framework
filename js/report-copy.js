/**
 * CH²E² Diagnostic Copy Library (V10)
 * Contextual commentary, archetypal profiles, lens reflections, and vantage synthesis.
 */
(function() {
  'use strict';

  const copy = {
    qualities: {
      cooperation: {
        name: 'Cooperation',
        shortDescription: 'Collective synergy, shared intent, and active coordination across organizational lines.',
        leadInsightHigh: 'Cooperation functions as a robust foundational pillar, enabling seamless fluid cross-functional agility.',
        leadInsightLow: 'Cooperation exhibits signs of friction, indicating silos, transactional barriers, or misaligned priorities.'
      },
      honour: {
        name: 'Honour',
        shortDescription: 'Ethical consistency, psychological safety, and mutual dignity held under pressure.',
        leadInsightHigh: 'Honour is deeply internalized, generating exceptional baseline psychological safety and ethical resilience.',
        leadInsightLow: 'Honour reflects vulnerability, suggesting fragile psychological safety or compromised mutual respect.'
      },
      excellence: {
        name: 'Excellence',
        shortDescription: 'Uncompromising rigor, mastery of execution, and continuous deliberate craft improvement.',
        leadInsightHigh: 'Excellence drives standards upward through organic pursuit of mastery and relentless discipline.',
        leadInsightLow: 'Excellence remains inconsistent, indicating trade-offs favoring short-term convenience over sustainable quality.'
      },
      equity: {
        name: 'Equity',
        shortDescription: 'Fairness in distribution, procedural justice, and accessible opportunities across voices.',
        leadInsightHigh: 'Equity operates with transparency, building deep systemic legitimacy and institutional trust.',
        leadInsightLow: 'Equity demonstrates critical gaps, creating perceived disparities in recognition, workload, or opportunity.'
      },
      enthusiasm: {
        name: 'Enthusiasm',
        shortDescription: 'Intrinsic vitality, purposeful collective energy, and forward-propelling momentum.',
        leadInsightHigh: 'Enthusiasm injects dynamic vigor into initiatives, turning collective intent into inspiring momentum.',
        leadInsightLow: 'Enthusiasm reveals cognitive exhaustion or apathy, where energy output is purely compliance-driven.'
      }
    },

    lenses: {
      executive: 'Executive & Strategic Direction',
      operational: 'Operational Delivery & Execution',
      relational: 'Relational Dynamics & Culture',
      external: 'External Market & Stakeholder Alignment'
    },

    getVantagePhrase: function(vantages) {
      if (!Array.isArray(vantages) || vantages.length === 0) {
        return 'Balanced Single-Lens Perspective';
      }
      const unique = Array.from(new Set(vantages));
      if (unique.length === 0) {
        return 'Standard Organizational Baseline';
      }
      if (unique.length === 1) {
        return `Dedicated ${this.lenses[unique[0]] || unique[0]} Vantage`;
      }
      if (unique.length === 2) {
        return `Dual Vantage (${unique.map(k => this.lenses[k] || k).join(' + ')})`;
      }
      return `Holistic Multi-Lens Synthesis (${unique.length} Vantages Integrated)`;
    },

    getQualitySummary: function(qualityKey, score) {
      const q = this.qualities[qualityKey];
      if (!q) return 'Quality assessment unavailable.';
      if (score >= 4.0) {
        return `${q.name} is assessed at a distinguished level (${score.toFixed(1)}/5.0). ${q.leadInsightHigh}`;
      } else if (score >= 3.0) {
        return `${q.name} is assessed at a functional operational level (${score.toFixed(1)}/5.0), demonstrating sound fundamentals with targeted growth vectors.`;
      } else {
        return `${q.name} reflects structural strain (${score.toFixed(1)}/5.0). ${q.leadInsightLow}`;
      }
    }
  };

  window.CH2E2_COPY = copy;
})();