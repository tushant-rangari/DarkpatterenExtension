// Dark Pattern Detector — Urgency Detector
// Detects fake urgency: countdown timers, "Only X left!", scarcity language

const UrgencyDetector = {
  name: 'Fake Urgency',
  icon: '⏰',
  severity: 'high',

  // Patterns for urgency/scarcity text
  patterns: [
    /only\s+\d+\s+(left|remaining|available|in stock)/i,
    /hurry[!,.\s]/i,
    /limited\s+(time|offer|stock|availability|deal|supply)/i,
    /act\s+(now|fast|quickly|immediately)/i,
    /don'?t\s+miss\s+(out|this)/i,
    /offer\s+(ends|expires|closing)\s*(soon|today|tonight|in)/i,
    /last\s+chance/i,
    /while\s+(supplies|stocks?)\s+last/i,
    /selling\s+(out\s+)?fast/i,
    /flash\s+sale/i,
    /deal\s+of\s+the\s+day/i,
    /ends?\s+in\s+\d/i,
    /\d+\s*(hours?|minutes?|mins?|seconds?|secs?)\s*(left|remaining)/i,
    /countdown/i,
    /(?:today|tonight)\s+only/i,
    /before\s+it'?s?\s+(too\s+late|gone)/i,
    /\d+\s+people\s+(are\s+)?(viewing|watching|looking)/i,
    /\d+\s+(bought|sold|ordered)\s+(in\s+the\s+last|recently|today)/i,
    /someone\s+(just\s+)?(bought|purchased|ordered)/i,
    /high\s+demand/i,
    /almost\s+(sold\s+out|gone)/i,
    /low\s+stock/i,
    /going\s+fast/i,
    /price\s+(goes\s+up|increases?|rising)/i,
  ],

  scan(root = document.body) {
    const findings = [];
    if (!root) return findings;

    // 1) Detect countdown timer elements
    const timerSelectors = [
      '[class*="countdown"]', '[class*="timer"]', '[class*="clock"]',
      '[id*="countdown"]', '[id*="timer"]', '[id*="clock"]',
      '[data-countdown]', '[data-timer]', '[data-expire]',
    ];
    const timerElements = root.querySelectorAll(timerSelectors.join(','));
    timerElements.forEach(el => {
      if (el.closest('[data-dpd-scanned]')) return;
      findings.push({
        element: el,
        category: this.name,
        type: 'Countdown Timer',
        description: 'This countdown timer creates a false sense of urgency to pressure quick decisions.',
        severity: 'high',
        icon: this.icon,
      });
    });

    // 2) Detect urgency text in visible elements
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
        if (parent.closest('[data-dpd-scanned]')) return NodeFilter.FILTER_REJECT;
        const text = node.textContent.trim();
        if (text.length < 5 || text.length > 500) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    let textNode;
    while ((textNode = walker.nextNode())) {
      const text = textNode.textContent.trim();
      for (const pattern of this.patterns) {
        if (pattern.test(text)) {
          const el = textNode.parentElement;
          const match = text.match(pattern);
          findings.push({
            element: el,
            category: this.name,
            type: 'Urgency Language',
            description: `Detected urgency phrase: "${match[0]}". This language is designed to pressure you into acting quickly.`,
            severity: text.match(/only\s+\d+\s+left|last\s+chance|selling\s+out/i) ? 'high' : 'medium',
            icon: this.icon,
          });
          break;
        }
      }
    }

    return findings;
  }
};

// Export for content.js
if (typeof window !== 'undefined') {
  window.DPD_Detectors = window.DPD_Detectors || {};
  window.DPD_Detectors.urgency = UrgencyDetector;
}
