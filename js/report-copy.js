/**
 * CH²E² (pronounced "Chi") — Diagnostic Report Copy & Phrase Mappings
 * Exposes window.CH2E2_COPY
 *
 * Editorial rules:
 * - Single observer looking across concentric vantage points (never treat vantage points as voters).
 * - Zero "lens" jargon inside diagnostic report text; use humanized spatial phrases.
 * - Observation ("What stands out") + completely score-free comparative "Next step".
 * - Always write CH²E² and CH²E² score (never CHI or Chi score).
 */
(function (global) {
  'use strict';

  const VANTAGE_PHRASES = {
    insideOut: {
      positional: 'from where you sit',
      subject: 'your own day-to-day',
      comparative: 'your own day-to-day',
    },
    insiderSeam: {
      positional: 'within your team',
      subject: 'your immediate team',
      comparative: 'your immediate team',
    },
    outsideIn: {
      positional: 'across your department',
      subject: 'your wider department',
      comparative: 'your wider department',
    },
    leadership: {
      positional: 'across the broader organization',
      subject: 'leadership and the broader organization',
      comparative: 'the broader organization',
    },
    'insideOut+insiderSeam': {
      positional: 'from where you sit and within your team',
      subject: 'your day-to-day and immediate team',
      comparative: 'your immediate working sphere',
    },
    'insiderSeam+outsideIn': {
      positional: 'within your team and across your department',
      subject: 'your team and wider department',
      comparative: 'your team and departmental circle',
    },
    'leadership+outsideIn': {
      positional: 'across your department and the broader organization',
      subject: 'departmental and organizational leadership',
      comparative: 'broader organizational circles',
    },
    'insiderSeam+leadership+outsideIn': {
      positional: 'within your team, across your department, and across the broader organization',
      subject: 'your surrounding team and organizational circles',
      comparative: 'your wider organizational environment',
    },
    'insideOut+outsideIn': {
      positional: 'from where you sit and across your department',
      subject: 'your day-to-day and wider department',
      comparative: 'your day-to-day and departmental circles',
    },
    'insideOut+leadership': {
      positional: 'from where you sit and across the broader organization',
      subject: 'your own day-to-day and the broader organization',
      comparative: 'your daily work and broader organizational expectations',
    },
    'insideOut+insiderSeam+outsideIn': {
      positional: 'from where you sit, within your team, and across your department',
      subject: 'your local and departmental working circles',
      comparative: 'your immediate and departmental circles',
    },
    'insideOut+insiderSeam+leadership': {
      positional: 'from where you sit, within your team, and across the broader organization',
      subject: 'your immediate circle and broader organizational leadership',
      comparative: 'your immediate circle and organizational leadership',
    },
    'insideOut+leadership+outsideIn': {
      positional: 'from where you sit, across your department, and across the broader organization',
      subject: 'your personal seat and wider organizational circles',
      comparative: 'your day-to-day and wider organizational circles',
    },
    'insideOut+insiderSeam+leadership+outsideIn': {
      positional: 'across every vantage point you rated',
      subject: 'all four working circles',
      comparative: 'all selected vantage points',
    },
  };

  const VANTAGE_ORDER = ['insideOut', 'insiderSeam', 'outsideIn', 'leadership'];

  function getVantagePhrase(ids, form = 'positional') {
    const unique = Array.from(new Set(Array.isArray(ids) ? ids : [ids])).filter(Boolean);
    if (unique.length === 0) {

      return VANTAGE_PHRASES.insideOut[form] || VANTAGE_PHRASES.insideOut.positional;
|---|

    const sortedKey = [...unique].sort().join('+');
    if (VANTAGE_PHRASES[sortedKey] && VANTAGE_PHRASES[sortedKey][form]) {
      return VANTAGE_PHRASES[sortedKey][form];
    }

    const ordered = VANTAGE_ORDER.filter((id) => unique.includes(id));
    const parts = ordered.map((id) => (VANTAGE_PHRASES[id] ? VANTAGE_PHRASES[id][form] : id));
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
    return `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
  }

  const THRESHOLDS = {
    gapModerate: 2.0,
    gapHigh: 3.0,
    foundationWatch: 3.5,
    foundationCritical: 2.25,
    alignedHighMin: 4.0,
    alignedMiddleMin: 2.6,
  };

  const PRIORITY_RANK = {
    honour: 1,
    endurance: 2,
    cooperation: 3,
    harmony: 4,
    enthusiasm: 5,
  };

  const TEMPLATES = {
    singleVantage: {
      badge: 'Single Vantage Point · {vantageTitle}',
      observation:
        'You checked in strictly {positionalPhrase}. From this vantage point, {strongestLabel} ({strongestAvg}/5) feels strongest right now, while {weakestLabel} ({weakestAvg}/5) sits lowest. Adding another perspective later—like {suggestedOtherPhrase}—can show whether this pattern is unique to your seat or shared wider.',
      nextStep:
        'Compare what gives you a clear anchor in {strongestLabel} with what feels stretched or routine in {weakestLabel}, and notice what shifts when you move from one to the other.',
    },

    alignedHigh: {
      badge: 'Strong Alignment Near Top of Scale',
      observation:
        'Across {vantageListPhrase}, your ratings stay right near the top of the scale and close to each other (within {maxSpread} {pointWord}). From where you sit, everyday habits and broader expectations are reinforcing each other nicely right now.',
      nextStep:
        'Compare what feels easiest to sustain in {strongestLabel} with what still takes a little extra effort in {weakestLabel}—what small habit keeps things steady when the week gets busy?',
    },

    alignedMiddle: {
      badge: 'Steady Middle Baseline Across Vantage Points',
      observation:
        'Your ratings across {vantageListPhrase} sit in a fairly close middle band (within {maxSpread} {pointWord} of each other). Instead of one area standing out sharply from the rest, it reads like a shared baseline where some things flow and others feel stretched.',
      nextStep:
        'Compare how {strongestLabel} shows up on a good day versus how {weakestLabel} looks when pressure builds, and notice what shifts in between.',
    },

    alignedLow: {
      badge: 'Shared Strain Across Vantage Points',
      observation:
        'Your ratings across {vantageListPhrase} stay closely grouped near the lower end of the scale (within {maxSpread} {pointWord} of each other). Rather than one circle feeling out of step with another, the weight—especially around {weakestLabel}—shows up everywhere you look right now.',
      nextStep:
        'Compare the single heaviest part of your week with one small moment that still feels manageable, and consider comparing notes with someone you trust who is seeing the same stretch.',
    },

    gapModerate: {
      badge: 'Where Friction Lives · {qualityLabel} ({spread}-Point Gap)',
      observation:
        'In your check-in, {qualityLabel} sits at {highScore}/5 {highPositionalPhrase}, then dips to {lowScore}/5 {lowPositionalPhrase}. {directionNote}',
      nextStep: '{directionNextStep}',
    },

    gapHigh: {
      badge: 'Wide Divide · {qualityLabel} ({spread}-Point Gap)',
      observation:
        'On {qualityLabel}, your ratings tell two noticeably different stories—sitting at {highScore}/5 {highPositionalPhrase} while dropping to {lowScore}/5 {lowPositionalPhrase}. {directionNote}',
      nextStep: '{directionNextStep}',
    },

    directions: {
      localHigherThanOrg: {
        directionNote:
          "That shift doesn't mean one view is wrong—it usually means {qualityLabel} feels clear and steady close to home, while broader organizational signals feel harder to read from where you sit.",
        directionNextStep:
          'Compare what makes {qualityLabel} feel reliable inside your immediate circle with what feels vague or unspoken across the broader organization—and notice where a low-pressure conversation could clarify expectations.',
      },
      orgHigherThanSelf: {
        directionNote:
          'When outward views look balanced but your personal rating dips, it often signals that you are quietly absorbing extra load behind the scenes to keep things running smoothly.',
        directionNextStep:
          "Compare how {qualityLabel} looks for the people around you versus what your own week actually demands—where are you carrying extra weight that others don't see?",
      },
      selfVsTeam: {
        directionNote:
          'Your own habits feel steadier than what you are experiencing inside your immediate team, pointing to friction in shared routines or handoffs.',
        directionNextStep:
          'Compare what feels clear in your own day-to-day against where things get muddy in team handoffs or shared routines.',
      },
      teamVsSelf: {
        directionNote:
          'Your immediate team looks cohesive from the outside, while your personal day-to-day feels noticeably more stretched.',
        directionNextStep:
          'Compare what is working smoothly for the team as a whole with the specific pressure you are carrying individually right now.',
      },
      generalSeam: {
        directionNote:
          "That shift doesn't mean one view is wrong—it usually means you are seeing two different parts of the same system depending on where you look.",
        directionNextStep:
          'Reflect on the specific moments behind these ratings, and compare what helps {qualityLabel} hold steady in one circle with what gets in the way in the other.',
      },
    },

    foundationCritical: {
      badge: 'Foundational Strain · {qualityLabel} (1.5×)',
      observation:
        '{qualityLabel} sits at {avg}/5 across the perspectives you rated.{tieNote} Because {qualityLabel} carries 1.5× foundational weight in your CH²E² score, sustained strain here makes it much harder for cooperation, harmony, or enthusiasm to get traction—no matter how much people care.',
      nextStep:
        'Compare what feels truly essential this week against what is running purely on habit or momentum, and ask what could safely wait until breathing room returns.',
    },

    foundationWatch: {
      badge: 'Foundation Watch · {qualityLabel} (1.5×)',
      observation:
        'Because {qualityLabel} carries 1.5× foundational weight in your CH²E² score, an average of {avg}/5{tieNote} is worth keeping an eye on. Even when daily cooperation or energy feels healthy, uneven footing here can quietly color everything else.',
      nextStep: '{qualityNextStep}',
    },

    generalLowestQuality: {
      badge: 'Suggested Next Move · Focus on {qualityLabel}',
      observation:
        '{qualityLabel} is your lowest rating in this check-in at {avg}/5.{tieNote} {qualityObservation}',
      nextStep: '{qualityNextStep}',
    },

    qualities: {
      honour: {
        observation:
          'When Honour dips, promises, follow-through, or unspoken expectations can start feeling uneven—even with good intentions.',
        nextStep:
          'Compare a commitment that stayed solid recently with one that quietly slipped or changed late, and notice what made the difference upfront.',
      },
      endurance: {
        observation:
          'A lower Endurance rating often points to pace and recovery stretching thinner than the week allows.',
        nextStep:
          'Compare a routine week that felt sustainable with a week that left you drained, and notice which boundary or recovery habit got crowded out first.',
      },
      cooperation: {
        observation:
          "When Cooperation feels lower, people may be working hard in parallel without quite catching each other's handoffs or context.",
        nextStep:
          'Compare how smooth handoffs feel inside your immediate circle versus across adjacent steps where work passes along.',
      },
      harmony: {
        observation:
          'A dip in Harmony often shows up as quiet friction, awkwardness, or unspoken tension around how decisions or differences are handled.',
        nextStep:
          'Compare moments where different styles or disagreements led to clarity against moments where things stayed unsaid to keep the peace.',
      },
      enthusiasm: {
        observation:
          'When Enthusiasm is lower, energy and spark can feel muted—often when day-to-day mechanics crowd out why the work matters.',
        nextStep:
          'Compare a recent task that felt purely mechanical with one that still sparked genuine interest—what was present in the second one that was missing in the first?',
      },
    },
  };

  function interpolate(template, vars) {
    if (!template) return '';
    return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) => {
      return Object.prototype.hasOwnProperty.call(vars, key) && vars[key] !== undefined
        ? String(vars[key])
        : match;
    });
  }

  global.CH2E2_COPY = {
    VANTAGE_PHRASES,
    VANTAGE_ORDER,
    THRESHOLDS,
    PRIORITY_RANK,
    TEMPLATES,
    getVantagePhrase,
    interpolate,
  };
})(window);