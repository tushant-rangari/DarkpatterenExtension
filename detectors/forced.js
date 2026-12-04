// Dark Pattern Detector — Forced Continuity Detector
// Detects pre-checked checkboxes, sneaky add-ons, confusing double-negatives

const ForcedDetector = {
  name: 'Forced Continuity',
  icon: '🔒',
  severity: 'high',

  // Checkbox text patterns that suggest opt-in traps
  sneakyCheckboxPatterns: [
    /send\s+me\s+(emails?|offers?|updates?|newsletters?|promotions?)/i,
    /keep\s+me\s+(updated|informed|in\s+the\s+loop)/i,
    /sign\s+me\s+up\s+for/i,
    /i\s+(agree|consent)\s+to\s+receive/i,
    /subscribe\s+(me\s+)?to/i,
    /add\s+(insurance|protection|warranty|coverage)/i,
    /include\s+(gift\s+wrap|donation|tip|gratuity)/i,
    /opt.?in\s+to/i,
    /share\s+my\s+(data|information|details)/i,
    /allow\s+(partners?|third.?part)/i,
    /automatically\s+renew/i,
    /recurring\s+(charge|billing|payment)/i,
    /free\s+trial.*(auto|convert|become)/i,
  ],

  // Double-negative confusion patterns
  doubleNegativePatterns: [
    /don'?t\s+not\s+/i,
    /un(check|select|tick)\s+.*(don'?t|not)\s/i,
    /opt\s+out.*(un|not|don'?t)/i,
    /not\s+un/i,
    /disable\s+not/i,
    /deselect.*(no|not|don'?t)/i,
  ],

  scan(root = document.body) {
    const findings = [];
    if (!root) return findings;

    // 1) Find pre-checked checkboxes near forms
    const checkboxes = root.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
      if (cb.closest('[data-dpd-scanned]')) return;
      if (!cb.checked) return;

      // Get associated label text
      const labelText = this._getCheckboxLabel(cb);
      if (!labelText) return;

      for (const pattern of this.sneakyCheckboxPatterns) {
        if (pattern.test(labelText)) {
          const match = labelText.match(pattern);
          findings.push({
            element: cb.closest('label') || cb.parentElement || cb,
            category: this.name,
            type: 'Pre-checked Opt-in',
            description: `This checkbox is pre-checked to enroll you: "${match[0]}". You'll be opted in unless you manually uncheck it.`,
            severity: 'high',
            icon: this.icon,
          });
          break;
        }
      }
    });

    // 2) Detect confusing double-negative text near forms/checkboxes
    const formElements = root.querySelectorAll('label, .form-group, .form-check, [class*="checkbox"], [class*="option"]');
    formElements.forEach(el => {
      if (el.closest('[data-dpd-scanned]')) return;
      const text = el.textContent.trim();
      if (text.length < 5 || text.length > 300) return;

      for (const pattern of this.doubleNegativePatterns) {
        if (pattern.test(text)) {
          findings.push({
            element: el,
            category: this.name,
            type: 'Confusing Double-Negative',
            description: `This option uses confusing double-negative language that makes it hard to understand what you're agreeing to.`,
            severity: 'medium',
            icon: this.icon,
          });
          break;
        }
      }
    });

    // 3) Detect sneaky add-ons in cart/checkout
    const cartSelectors = '[class*="cart"], [class*="checkout"], [class*="order"], [class*="basket"], [class*="summary"]';
    const cartContainers = root.querySelectorAll(cartSelectors);
    cartContainers.forEach(cart => {
      if (cart.closest('[data-dpd-scanned]')) return;
      const addOnPatterns = [
        /added?\s+(to\s+your\s+)?(cart|order|basket)/i,
        /protection\s+plan/i,
        /extended\s+warranty/i,
        /gift\s+wrap/i,
        /priority\s+(shipping|handling|processing)/i,
        /donation\s+to/i,
        /suggested?\s+tip/i,
      ];
      const items = cart.querySelectorAll('[class*="item"], [class*="product"], [class*="line"], li, tr');
      items.forEach(item => {
        const text = item.textContent.trim();
        for (const pattern of addOnPatterns) {
          if (pattern.test(text)) {
            // Check if this looks like it was auto-added
            const hasRemove = item.querySelector('[class*="remove"], [class*="delete"], button');
            if (hasRemove || item.querySelector('input[type="checkbox"]:checked')) {
              findings.push({
                element: item,
                category: this.name,
                type: 'Sneaky Add-on',
                description: `This item may have been automatically added to your order: "${text.substring(0, 60)}..."`,
                severity: 'medium',
                icon: this.icon,
              });
              break;
            }
          }
        }
      });
    });

    return findings;
  },

  _getCheckboxLabel(checkbox) {
    // Check for wrapping label
    const parentLabel = checkbox.closest('label');
    if (parentLabel) return parentLabel.textContent.trim();

    // Check for id-linked label
    const id = checkbox.id;
    if (id) {
      const label = document.querySelector(`label[for="${id}"]`);
      if (label) return label.textContent.trim();
    }

    // Check sibling text
    const parent = checkbox.parentElement;
    if (parent) return parent.textContent.trim();

    return '';
  },
};

if (typeof window !== 'undefined') {
  window.DPD_Detectors = window.DPD_Detectors || {};
  window.DPD_Detectors.forced = ForcedDetector;
}
