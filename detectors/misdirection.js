// Dark Pattern Detector — Misdirection Detector
// Detects visual misdirection: button size/color asymmetry, prominent accept vs tiny decline

const MisdirectionDetector = {
  name: 'Misdirection',
  icon: '🎯',
  severity: 'medium',

  // Keywords that indicate "accept" type actions
  acceptKeywords: [
    'accept', 'agree', 'yes', 'continue', 'proceed', 'confirm', 'ok', 'okay',
    'subscribe', 'sign up', 'sign me up', 'get started', 'start', 'buy',
    'purchase', 'add to cart', 'checkout', 'upgrade', 'enable', 'allow',
    'i agree', 'got it', 'sounds good', 'submit', 'join', 'try',
    'activate', 'claim', 'get', 'unlock', 'download',
  ],

  // Keywords that indicate "decline" type actions
  declineKeywords: [
    'decline', 'reject', 'no', 'cancel', 'skip', 'close', 'dismiss',
    'not now', 'maybe later', 'no thanks', 'not interested', 'opt out',
    'unsubscribe', 'disable', 'deny', 'refuse',
  ],

  scan(root = document.body) {
    const findings = [];
    if (!root) return findings;

    // Find modal dialogs, cookie banners, popups
    const containers = root.querySelectorAll(
      '[class*="modal"], [class*="popup"], [class*="banner"], [class*="dialog"], ' +
      '[class*="cookie"], [class*="consent"], [class*="overlay"], [class*="notification"], ' +
      '[role="dialog"], [role="alertdialog"], [class*="subscribe"], [class*="newsletter"]'
    );

    // Also check the body itself for full-page patterns
    const allContainers = [...containers];
    if (allContainers.length === 0) allContainers.push(root);

    allContainers.forEach(container => {
      if (container.closest('[data-dpd-scanned]')) return;

      const buttons = container.querySelectorAll('a, button, [role="button"], input[type="submit"], input[type="button"]');
      if (buttons.length < 2) return;

      const categorized = { accept: [], decline: [] };

      buttons.forEach(btn => {
        const text = (btn.textContent || btn.value || btn.getAttribute('aria-label') || '').trim().toLowerCase();
        if (text.length > 50 || text.length === 0) return;

        if (this.acceptKeywords.some(kw => text.includes(kw))) {
          categorized.accept.push(btn);
        } else if (this.declineKeywords.some(kw => text.includes(kw))) {
          categorized.decline.push(btn);
        }
      });

      // Compare accept vs decline buttons
      if (categorized.accept.length > 0 && categorized.decline.length > 0) {
        categorized.accept.forEach(acceptBtn => {
          categorized.decline.forEach(declineBtn => {
            const issues = this._compareButtons(acceptBtn, declineBtn);
            if (issues.length > 0) {
              findings.push({
                element: declineBtn,
                category: this.name,
                type: 'Visual Misdirection',
                description: `The decline option is intentionally made less visible: ${issues.join('; ')}.`,
                severity: issues.length >= 2 ? 'high' : 'medium',
                icon: this.icon,
              });
              findings.push({
                element: acceptBtn,
                category: this.name,
                type: 'Emphasized Accept',
                description: `This button is made visually dominant compared to the alternative option to guide your choice.`,
                severity: 'low',
                icon: this.icon,
              });
            }
          });
        });
      }
    });

    return findings;
  },

  _compareButtons(acceptBtn, declineBtn) {
    const issues = [];
    const aStyle = window.getComputedStyle(acceptBtn);
    const dStyle = window.getComputedStyle(declineBtn);
    const aRect = acceptBtn.getBoundingClientRect();
    const dRect = declineBtn.getBoundingClientRect();

    // Size comparison
    const aArea = aRect.width * aRect.height;
    const dArea = dRect.width * dRect.height;
    if (aArea > 0 && dArea > 0 && aArea / dArea > 2) {
      issues.push(`Accept button is ${(aArea / dArea).toFixed(1)}x larger than decline`);
    }

    // Font size comparison
    const aFontSize = parseFloat(aStyle.fontSize);
    const dFontSize = parseFloat(dStyle.fontSize);
    if (aFontSize > 0 && dFontSize > 0 && aFontSize / dFontSize > 1.3) {
      issues.push(`Accept text is ${(aFontSize / dFontSize).toFixed(1)}x larger`);
    }

    // Check if decline is styled as plain text (no background/border)
    const dBg = dStyle.backgroundColor;
    const aBg = aStyle.backgroundColor;
    const dIsPlain = (dBg === 'rgba(0, 0, 0, 0)' || dBg === 'transparent') && dStyle.borderStyle === 'none';
    const aIsStyled = aBg !== 'rgba(0, 0, 0, 0)' && aBg !== 'transparent';
    if (dIsPlain && aIsStyled) {
      issues.push('Decline option is styled as plain text while accept has a prominent button style');
    }

    // Color vibrancy - check if accept has much more saturated color
    const aColor = aStyle.backgroundColor;
    const dColor = dStyle.color;
    if (aColor && this._isSaturated(aColor) && dColor && !this._isSaturated(dColor)) {
      issues.push('Accept uses vibrant colors while decline uses muted/grey text');
    }

    return issues;
  },

  _isSaturated(colorStr) {
    const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) return false;
    const [r, g, b] = [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    return saturation > 0.3;
  },
};

if (typeof window !== 'undefined') {
  window.DPD_Detectors = window.DPD_Detectors || {};
  window.DPD_Detectors.misdirection = MisdirectionDetector;
}
