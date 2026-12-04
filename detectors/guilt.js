// Dark Pattern Detector — Guilt Trip Detector
// Detects shame-based copy, guilt-trip decline buttons

const GuiltDetector = {
  name: 'Guilt Trip',
  icon: '😢',
  severity: 'medium',

  // Shame / guilt patterns used on decline or opt-out actions
  patterns: [
    /no\s*,?\s*thanks?\s*,?\s*i\s+(don'?t|do not)\s+(want|like|need|care)/i,
    /no\s*,?\s*i\s+(don'?t|do not)\s+(want|like|need)\s+(to\s+)?(save|be|get|improve|grow)/i,
    /i\s+(prefer|choose|want)\s+to\s+(stay|remain|keep|be)\s+(un|in|over|dis)/i,
    /i\s+don'?t\s+(care|mind)\s+about\s+(my|saving|being)/i,
    /no\s*,?\s*i'?m?\s+(not\s+interested|good|fine)\s+(without|with\s+less)/i,
    /i\s+(hate|dislike)\s+(saving|money|discounts|deals|good\s+things)/i,
    /i\s+prefer\s+(paying|spending)\s+(full|more|extra)/i,
    /continue\s+without\s+(saving|protection|security|benefits)/i,
    /i\s+will\s+(risk|take\s+the\s+risk|chance)/i,
    /i\s+don'?t\s+value\s+(my|quality)/i,
    /leave\s+without\s+(claiming|getting|saving)/i,
    /miss\s+out\s+on\s+(this|saving|the\s+deal)/i,
    /reject\s+(this\s+)?(offer|gift|deal|savings?)/i,
    /no\s*,?\s*i'?ll?\s+(pay|spend)\s+(full|more)/i,
  ],

  // Words that flag shame copy in buttons
  shameWords: [
    'stupid', 'dumb', 'foolish', 'silly', 'crazy', 'insane', 'hate',
    'poor', 'broke', 'cheap', 'ugly', 'fat', 'unhealthy', 'lazy',
    'loser', 'boring', 'sad', 'miserable', 'pathetic',
  ],

  scan(root = document.body) {
    const findings = [];
    if (!root) return findings;

    // Check buttons, links, and interactive elements
    const elements = root.querySelectorAll('a, button, [role="button"], label, span, p, div');

    elements.forEach(el => {
      if (el.closest('[data-dpd-scanned]')) return;
      const text = (el.textContent || '').trim();
      if (text.length < 5 || text.length > 200) return;

      // Skip if this element has children that are also being checked
      if (el.querySelector('a, button, [role="button"]')) return;

      // Check guilt-trip patterns
      for (const pattern of this.patterns) {
        if (pattern.test(text)) {
          const match = text.match(pattern);
          findings.push({
            element: el,
            category: this.name,
            type: 'Guilt-Trip Copy',
            description: `This text uses guilt to shame you into accepting: "${match[0]}"`,
            severity: 'medium',
            icon: this.icon,
          });
          return;
        }
      }

      // Check for shame words in decline/reject contexts
      const lowerText = text.toLowerCase();
      const isDeclineContext = /no|decline|skip|reject|cancel|dismiss|opt.?out/i.test(lowerText);
      if (isDeclineContext) {
        for (const word of this.shameWords) {
          if (lowerText.includes(word)) {
            findings.push({
              element: el,
              category: this.name,
              type: 'Shame Language',
              description: `This decline option uses shaming word "${word}" to make you feel bad about saying no.`,
              severity: 'high',
              icon: this.icon,
            });
            return;
          }
        }
      }
    });

    return findings;
  }
};

if (typeof window !== 'undefined') {
  window.DPD_Detectors = window.DPD_Detectors || {};
  window.DPD_Detectors.guilt = GuiltDetector;
}
