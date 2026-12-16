## 5. `js/report-copy.js`

```javascript
/**
 * CH²E² Diagnostic Report Copy & Narrative Templates (V10)
 * Framing Rules:
 * 1. Pronunciation cue 'CH²E² (pronounced "Chi")' on first use; 'CH²E²' thereafter.
 * 2. Zero use of the word "lens" in diagnostic copy.
 * 3. Comparative, score-free guidance for 'Next step' sections.
 */
(function() {
  'use strict';

  const THRESHOLDS = {
    CHRONIC_LOW: 2.2,
    EMERGING_BALANCED: 3.4,
    HIGH_PERFORMING: 4.2,
    SIGNIFICANT_DELTA: 1.2
  };

  const VANTAGE_PHRASES = {
    insideOut: {
      positional: 'from an internal cultural and operational stance',
      adjectival: 'internal cultural and operational',
      directional: 'within internal operating routines'
    },
    outsideIn: {
      positional: 'from an external stakeholder and client-facing stance',
      adjectival: 'external stakeholder-oriented',
      directional: 'toward external relationships and market interfaces'
    },
    composite: {
      positional: 'across both internal and external operating stances',
      adjectival: 'balanced multi-perspective',
      directional: 'across overall organizational interfaces'
    }
  };

  const TEMPLATES = {
    intro: {
      firstMention: 'CH²E² (pronounced "Chi")',
      subsequent: 'CH²E²',
      leadSummary: 'This evaluation reflects systemic readiness across five core qualities. Patterns indicate the balance of attention between internal execution and external responsiveness.'
    },
    vantageBalances: {
      insideDominant: {
        title: 'Internal Focus Outpacing External Calibration',
        body: 'Operational cadence, cultural coherence, and internal delivery currently carry stronger confidence than external client or stakeholder touchpoints. Prioritize closing the feedback loop with outside partners to ensure internal efforts remain aligned with external realities.'
      },
      outsideDominant: {
        title: 'External Responsiveness Outpacing Internal Grounding',
        body: 'Stakeholder responsiveness and market adaptability are rated substantially higher than internal mechanisms. Reinforce internal scaffolding, documentation, and staff capacity to prevent operational friction.'
      },
      balanced: {
        title: 'Calibrated Internal and External Posture',
        body: 'Internal systems and external stakeholder touchpoints demonstrate healthy parity. This dynamic balance supports stability while allowing ongoing adaptation.'
      }
    },
    qualityCards: {
      high: {
        status: 'Area of Distinct Leverage',
        headline: 'Systemic capability is operating with sustained stability {vantagePhrase}.',
        nextStep: 'Leverage the working practices established in this area as a reference template for qualities currently showing lower relative consistency.'
      },
      moderate: {
        status: 'Emerging Capability with Active Variance',
        headline: 'Core competencies are established {vantagePhrase}, with opportunities to normalize practices under strain.',
        nextStep: 'Focus attention on mitigating variance across daily routines before initiating additional complex workflows.'
      },
      low: {
        status: 'Focal Point for Structural Alignment',
        headline: 'Readiness requires immediate structural support and clearer prioritization {vantagePhrase}.',
        nextStep: 'Revisit fundamental cadence and expectations here before committing further resources to mature functional areas.'
      }
    },
    divergence: {
      highDivergence: {
        tag: 'Pronounced Stance Asymmetry',
        observation: 'A marked divergence ({delta} point spread) exists between internal perception and external evaluation in this quality.',
        implication: 'Processes felt to be sound internally may not be translating into commensurate stakeholder confidence, or external demands may be masking internal stress.'
      },
      coherent: {
        tag: 'Coherent Cross-Stance Alignment',
        observation: 'Ratings across perspectives are tightly aligned within this quality.',
        implication: 'Perception is unified across operating vantage points, providing an unambiguous baseline for tactical improvements.'
      }
    }
  };

  function getVantagePhrase(ids, form = 'positional') {
    if (!ids || !Array.isArray(ids)) {
      return VANTAGE_PHRASES.composite[form] || VANTAGE_PHRASES.composite.positional;
    }
    const unique = Array.from(new Set(ids.map(id => String(id).charAt(0).toUpperCase())));
    if (unique.length === 0) {
      return VANTAGE_PHRASES.insideOut[form] || VANTAGE_PHRASES.insideOut.positional;
    }
    if (unique.length === 1) {
      if (unique[0] === 'I') {
        return VANTAGE_PHRASES.insideOut[form] || VANTAGE_PHRASES.insideOut.positional;
      }
      if (unique[0] === 'O') {
        return VANTAGE_PHRASES.outsideIn[form] || VANTAGE_PHRASES.outsideIn.positional;
      }
    }
    return VANTAGE_PHRASES.composite[form] || VANTAGE_PHRASES.composite.positional;
  }

  function interpolate(str, variables) {
    if (typeof str !== 'string') return '';
    return str.replace(/\{(\w+)\}/g, (match, key) => {
      return Object.prototype.hasOwnProperty.call(variables, key) ? variables[key] : match;
    });
  }

  window.CH2E2_COPY = {
    THRESHOLDS,
    VANTAGE_PHRASES,
    TEMPLATES,
    getVantagePhrase,
    interpolate
  };
})();