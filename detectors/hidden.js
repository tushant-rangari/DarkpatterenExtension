// Dark Pattern Detector — Hidden Actions Detector
// Detects hidden/obscured unsubscribe links, cancel buttons, opt-out elements

const HiddenDetector = {
  name: 'Hidden Actions',
  icon: '👁️‍🗨️',
  severity: 'high',

  // Keywords that indicate important user actions
  actionKeywords: [
    'unsubscribe', 'cancel', 'opt out', 'opt-out', 'decline', 'reject',
    'no thanks', 'skip', 'close', 'dismiss', 'not now', 'maybe later',
    'remove', 'delete account', 'deactivate', 'unregister',
    'manage preferences', 'email preferences', 'notification settings',
    'do not sell', 'privacy choices',
  ],

  scan(root = document.body) {
    const findings = [];
    if (!root) return findings;

    // Scan all links and buttons
    const interactiveEls = root.querySelectorAll('a, button, [role="button"], input[type="submit"], input[type="button"]');

    interactiveEls.forEach(el => {
      if (el.closest('[data-dpd-scanned]')) return;
      const text = (el.textContent || el.value || el.getAttribute('aria-label') || '').trim().toLowerCase();

      const isActionElement = this.actionKeywords.some(kw => text.includes(kw));
      if (!isActionElement) return;

      const style = window.getComputedStyle(el);
      const issues = [];

      // Check if element is visually hidden or extremely small
      const rect = el.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 10) {
        issues.push('Element is extremely small (hard to click)');
      }

      // Check for low contrast text
      const color = style.color;
      const bgColor = this._getEffectiveBgColor(el);
      if (color && bgColor) {
        const contrast = this._getContrastRatio(color, bgColor);
        if (contrast < 3) {
          issues.push(`Very low contrast text (ratio: ${contrast.toFixed(1)}:1) making it hard to read`);
        }
      }

      // Check tiny font size
      const fontSize = parseFloat(style.fontSize);
      if (fontSize < 10) {
        issues.push(`Tiny font size (${fontSize}px) making the text hard to read`);
      }

      // Check low opacity
      const opacity = parseFloat(style.opacity);
      if (opacity < 0.5) {
        issues.push(`Low opacity (${(opacity * 100).toFixed(0)}%) making the element nearly invisible`);
      }

      // Check if buried deep in the page (far from viewport)
      if (rect.top > window.innerHeight * 3) {
        issues.push('Element is buried far down the page away from related content');
      }

      // Check display:none on parent containers (for opt-out options)
      let parent = el.parentElement;
      let depth = 0;
      while (parent && depth < 5) {
        const parentStyle = window.getComputedStyle(parent);
        if (parentStyle.display === 'none' || parentStyle.visibility === 'hidden') {
          issues.push('Element or its container is hidden from view');
          break;
        }
        parent = parent.parentElement;
        depth++;
      }

      if (issues.length > 0) {
        findings.push({
          element: el,
          category: this.name,
          type: 'Hidden/Obscured Action',
          description: `The "${text}" action has been made hard to find or use: ${issues.join('; ')}.`,
          severity: issues.length >= 2 ? 'high' : 'medium',
          icon: this.icon,
        });
      }
    });

    return findings;
  },

  _getEffectiveBgColor(el) {
    let current = el;
    while (current) {
      const bg = window.getComputedStyle(current).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        return bg;
      }
      current = current.parentElement;
    }
    return 'rgb(255, 255, 255)';
  },

  _parseColor(color) {
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (match) return { r: parseInt(match[1]), g: parseInt(match[2]), b: parseInt(match[3]) };
    return null;
  },

  _luminance(r, g, b) {
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  },

  _getContrastRatio(fg, bg) {
    const fgC = this._parseColor(fg);
    const bgC = this._parseColor(bg);
    if (!fgC || !bgC) return 21;
    const l1 = this._luminance(fgC.r, fgC.g, fgC.b);
    const l2 = this._luminance(bgC.r, bgC.g, bgC.b);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  },
};

if (typeof window !== 'undefined') {
  window.DPD_Detectors = window.DPD_Detectors || {};
  window.DPD_Detectors.hidden = HiddenDetector;
}
