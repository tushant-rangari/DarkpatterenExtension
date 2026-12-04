// Dark Pattern Detector — Content Script (Main Orchestrator)
// Coordinates all detectors, manages findings, injects UI elements

(function () {
  'use strict';

  // Avoid running multiple times
  if (window.__DPD_INITIALIZED) return;
  window.__DPD_INITIALIZED = true;

  const DPD = {
    findings: [],
    isHighlightEnabled: true,
    badge: null,
    tooltip: null,
    scanTimeout: null,

    init() {
      // Wait a tick for detectors to register
      setTimeout(() => {
        this.runScan();
        this.observeDOM();
        this.createBadge();
        this.createTooltip();
        this.listenForMessages();
      }, 500);
    },

    // Run all registered detectors
    runScan() {
      const detectors = window.DPD_Detectors || {};
      const newFindings = [];

      // Clear old scan markers
      document.querySelectorAll('[data-dpd-scanned]').forEach(el => {
        el.removeAttribute('data-dpd-scanned');
      });

      // Remove old highlights
      this.clearHighlights();
      this.findings = [];

      for (const [key, detector] of Object.entries(detectors)) {
        try {
          const results = detector.scan(document.body);
          newFindings.push(...results);
        } catch (err) {
          console.warn(`[DPD] Detector "${key}" error:`, err);
        }
      }

      // Deduplicate by element
      const seen = new Set();
      newFindings.forEach(finding => {
        const id = this.getElementId(finding.element);
        if (!seen.has(id)) {
          seen.add(id);
          this.findings.push(finding);
        }
      });

      // Apply highlights
      if (this.isHighlightEnabled) {
        this.applyHighlights();
      }

      // Update badge
      this.updateBadge();

      // Send to background
      this.sendFindings();
    },

    // Watch for DOM changes (SPA support)
    observeDOM() {
      const observer = new MutationObserver((mutations) => {
        let shouldRescan = false;
        for (const mutation of mutations) {
          if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
            for (const node of mutation.addedNodes) {
              if (node.nodeType === Node.ELEMENT_NODE && !node.closest('.dpd-ui')) {
                shouldRescan = true;
                break;
              }
            }
          }
          if (shouldRescan) break;
        }

        if (shouldRescan) {
          clearTimeout(this.scanTimeout);
          this.scanTimeout = setTimeout(() => this.runScan(), 1000);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    },

    // Generate a unique identifier for a DOM element
    getElementId(el) {
      if (!el) return Math.random().toString(36);
      const path = [];
      let current = el;
      while (current && current !== document.body) {
        const index = current.parentElement
          ? Array.from(current.parentElement.children).indexOf(current)
          : 0;
        path.unshift(`${current.tagName}[${index}]`);
        current = current.parentElement;
      }
      return path.join('>');
    },

    // Apply visual highlights to detected elements
    applyHighlights() {
      this.findings.forEach((finding, index) => {
        const el = finding.element;
        if (!el || !el.isConnected) return;

        el.setAttribute('data-dpd-scanned', 'true');
        el.setAttribute('data-dpd-index', index);

        // Add severity-based class
        el.classList.add('dpd-highlight');
        el.classList.add(`dpd-severity-${finding.severity}`);

        // Add hover listener for tooltip
        el.addEventListener('mouseenter', (e) => this.showTooltip(e, finding));
        el.addEventListener('mouseleave', () => this.hideTooltip());
      });
    },

    clearHighlights() {
      document.querySelectorAll('.dpd-highlight').forEach(el => {
        el.classList.remove('dpd-highlight', 'dpd-severity-high', 'dpd-severity-medium', 'dpd-severity-low');
        el.removeAttribute('data-dpd-scanned');
        el.removeAttribute('data-dpd-index');
      });
    },

    // Floating badge
    createBadge() {
      if (this.badge) return;
      const badge = document.createElement('div');
      badge.className = 'dpd-ui dpd-badge';
      badge.innerHTML = `
        <div class="dpd-badge-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </div>
        <span class="dpd-badge-count">0</span>
      `;
      document.body.appendChild(badge);
      this.badge = badge;

      // Toggle highlights on click
      badge.addEventListener('click', () => {
        this.isHighlightEnabled = !this.isHighlightEnabled;
        if (this.isHighlightEnabled) {
          this.applyHighlights();
          badge.classList.remove('dpd-badge-disabled');
        } else {
          this.clearHighlights();
          badge.classList.add('dpd-badge-disabled');
        }
      });
    },

    updateBadge() {
      if (!this.badge) return;
      const count = this.findings.length;
      const countEl = this.badge.querySelector('.dpd-badge-count');
      countEl.textContent = count;

      this.badge.classList.remove('dpd-badge-safe', 'dpd-badge-warning', 'dpd-badge-danger');
      if (count === 0) {
        this.badge.classList.add('dpd-badge-safe');
      } else if (count <= 5) {
        this.badge.classList.add('dpd-badge-warning');
      } else {
        this.badge.classList.add('dpd-badge-danger');
      }
    },

    // Tooltip on hover
    createTooltip() {
      if (this.tooltip) return;
      const tooltip = document.createElement('div');
      tooltip.className = 'dpd-ui dpd-tooltip';
      tooltip.style.display = 'none';
      document.body.appendChild(tooltip);
      this.tooltip = tooltip;
    },

    showTooltip(event, finding) {
      if (!this.tooltip) return;
      this.tooltip.innerHTML = `
        <div class="dpd-tooltip-header dpd-tooltip-${finding.severity}">
          <span class="dpd-tooltip-icon">${finding.icon}</span>
          <span class="dpd-tooltip-type">${finding.type}</span>
          <span class="dpd-tooltip-severity">${finding.severity.toUpperCase()}</span>
        </div>
        <div class="dpd-tooltip-body">
          <p>${finding.description}</p>
          <div class="dpd-tooltip-category">${finding.category}</div>
        </div>
      `;

      const rect = finding.element.getBoundingClientRect();
      const tooltipWidth = 320;
      let left = rect.left + window.scrollX;
      let top = rect.bottom + window.scrollY + 8;

      // Keep tooltip in viewport
      if (left + tooltipWidth > window.innerWidth) {
        left = window.innerWidth - tooltipWidth - 16;
      }
      if (left < 8) left = 8;

      this.tooltip.style.left = left + 'px';
      this.tooltip.style.top = top + 'px';
      this.tooltip.style.display = 'block';
    },

    hideTooltip() {
      if (this.tooltip) {
        this.tooltip.style.display = 'none';
      }
    },

    // Calculate manipulation score (0-100)
    calculateScore() {
      if (this.findings.length === 0) return 0;

      let score = 0;
      const weights = { high: 15, medium: 8, low: 3 };

      this.findings.forEach(f => {
        score += weights[f.severity] || 5;
      });

      return Math.min(100, score);
    },

    // Get category counts
    getCategoryCounts() {
      const counts = {};
      this.findings.forEach(f => {
        counts[f.category] = (counts[f.category] || 0) + 1;
      });
      return counts;
    },

    // Send findings to background worker
    sendFindings() {
      const data = {
        type: 'DPD_FINDINGS',
        findings: this.findings.map(f => ({
          category: f.category,
          type: f.type,
          description: f.description,
          severity: f.severity,
          icon: f.icon,
        })),
        score: this.calculateScore(),
        categoryCounts: this.getCategoryCounts(),
        url: window.location.href,
        hostname: window.location.hostname,
      };

      try {
        chrome.runtime.sendMessage(data);
      } catch (e) {
        // Extension context may be invalidated
      }
    },

    // Listen for messages from popup/background
    listenForMessages() {
      chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
        if (msg.type === 'DPD_GET_FINDINGS') {
          sendResponse({
            findings: this.findings.map(f => ({
              category: f.category,
              type: f.type,
              description: f.description,
              severity: f.severity,
              icon: f.icon,
            })),
            score: this.calculateScore(),
            categoryCounts: this.getCategoryCounts(),
            url: window.location.href,
            hostname: window.location.hostname,
          });
        } else if (msg.type === 'DPD_TOGGLE_HIGHLIGHTS') {
          this.isHighlightEnabled = msg.enabled;
          if (this.isHighlightEnabled) {
            this.applyHighlights();
            this.badge?.classList.remove('dpd-badge-disabled');
          } else {
            this.clearHighlights();
            this.badge?.classList.add('dpd-badge-disabled');
          }
        } else if (msg.type === 'DPD_RESCAN') {
          this.runScan();
        }
        return true;
      });
    },
  };

  // Initialize
  DPD.init();
})();
