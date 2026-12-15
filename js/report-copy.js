/**
 * CH²E² Report Narrative & Copy Dictionary (V10)
 * Pronounced "Chi"
 */
(function(root) {
  'use strict';

  const QUALITIES = [
    { id: 'cooperation', label: 'Cooperation', short: 'C' },
    { id: 'honour', label: 'Honour', short: 'H' },
    { id: 'empathy', label: 'Empathy', short: 'E' },
    { id: 'excellence', label: 'Excellence', short: 'Ex' },
    { id: 'energy', label: 'Energy', short: 'En' }
  ];

  const PERSPECTIVES = [
    { id: 'self', label: 'Self', vantage: 'internal self-awareness' },
    { id: 'colleague', label: 'Colleague', vantage: 'peer collaboration' },
    { id: 'leadership', label: 'Leadership', vantage: 'strategic alignment' },
    { id: 'community', label: 'Community', vantage: 'external impact' }
  ];

  function getQualityMeta(id) {

    return QUALITIES.find(q => q.id === id) || { id, label: id, short: id.slice(0, 2).toUpperCase() };
|---|

  function getPerspectiveMeta(id) {
    return PERSPECTIVES.find(p => p.id === id) || { id, label: id, vantage: id };
  }

  function getScoreBand(score) {
    if (score >= 4.2) return { band: 'exceptional', label: 'Exemplary Resonance', action: 'Amplify & Mentor' };
    if (score >= 3.4) return { band: 'strong', label: 'Stable Cohesion', action: 'Sustain & Deepen' };
    if (score >= 2.6) return { band: 'moderate', label: 'Emergent Alignment', action: 'Target & Cultivate' };
    return { band: 'priority', label: 'Immediate Opportunity', action: 'Intervene & Rebuild' };
  }

  function getVantagePhrase(perspectiveId) {
    switch (perspectiveId) {
      case 'self':
        return 'From an internal personal assessment';
      case 'colleague':
        return 'Across immediate peer collaborations';
      case 'leadership':
        return 'Through leadership guidance and systemic expectations';
      case 'community':
        return 'Relative to outer community stakeholder impact';
      default:
        return 'Across standard relational angles';
    }
  }

  function getQualityDefinition(qualityId) {
    switch (qualityId) {
      case 'cooperation':
        return 'Mutual alignment, psychological safety, and shared generative workflows.';
      case 'honour':
        return 'Integrity, mutual respect, accountability, and ethical follow-through.';
      case 'empathy':
        return 'Compassionate listening, emotional attunement, and perspective-taking.';
      case 'excellence':
        return 'Rigour, continuous craft refinement, and setting durable standards.';
      case 'energy':
        return 'Sustained vitality, engagement vigor, and resilience under strain.';
      default:
        return 'Dynamic dimension of collective human potential.';
    }
  }

  const COPY = {
    framework: 'CH²E²',
    fullName: 'CH²E² (pronounced "Chi")',
    scoreLabel: 'CH²E² score',
    qualities: QUALITIES,
    perspectives: PERSPECTIVES,
    getQualityMeta,
    getPerspectiveMeta,
    getScoreBand,
    getVantagePhrase,
    getQualityDefinition
  };

  root.CH2E2_COPY = COPY;
})(typeof window !== 'undefined' ? window : globalThis);