// Dark Pattern Detector — Popup Script
// Fetches findings from content script and renders the UI

document.addEventListener('DOMContentLoaded', () => {
  const scoreNumber = document.getElementById('scoreNumber');
  const scoreCircle = document.getElementById('scoreCircle');
  const scoreRing = document.getElementById('scoreRing');
  const scoreStatus = document.getElementById('scoreStatus');
  const scoreDesc = document.getElementById('scoreDesc');
  const siteUrl = document.getElementById('siteUrl');
  const categoryGrid = document.getElementById('categoryGrid');
  const findingsList = document.getElementById('findingsList');
  const findingsCount = document.getElementById('findingsCount');
  const categoriesSection = document.getElementById('categoriesSection');
  const findingsSection = document.getElementById('findingsSection');
  const emptyState = document.getElementById('emptyState');
  const toggleBtn = document.getElementById('toggleBtn');
  const toggleText = document.getElementById('toggleText');
  const rescanBtn = document.getElementById('rescanBtn');

  let highlightsEnabled = true;

  // Category metadata
  const categoryMeta = {
    'Fake Urgency': { icon: '⏰', cssClass: 'cat-urgency', label: 'Urgency' },
    'Hidden Actions': { icon: '👁️‍🗨️', cssClass: 'cat-hidden', label: 'Hidden' },
    'Guilt Trip': { icon: '😢', cssClass: 'cat-guilt', label: 'Guilt Trip' },
    'Misdirection': { icon: '🎯', cssClass: 'cat-misdirection', label: 'Misdirection' },
    'Forced Continuity': { icon: '🔒', cssClass: 'cat-forced', label: 'Forced' },
    'Social Media Scam': { icon: '🚨', cssClass: 'cat-social', label: 'Scam/Phish' },
  };

  // Fetch findings from the content script
  function fetchFindings() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]) return;

      const tab = tabs[0];
      siteUrl.textContent = new URL(tab.url || 'about:blank').hostname || 'Unknown site';

      chrome.tabs.sendMessage(tab.id, { type: 'DPD_GET_FINDINGS' }, (response) => {
        if (chrome.runtime.lastError || !response) {
          // Try getting from background
          chrome.runtime.sendMessage({ type: 'DPD_GET_TAB_DATA' }, (bgData) => {
            if (bgData) {
              renderFindings(bgData);
            } else {
              renderEmpty();
            }
          });
          return;
        }
        renderFindings(response);
      });
    });
  }

  function renderFindings(data) {
    const { findings, score, categoryCounts } = data;

    if (!findings || findings.length === 0) {
      renderEmpty();
      return;
    }

    // Show sections
    categoriesSection.style.display = 'block';
    findingsSection.style.display = 'block';
    emptyState.style.display = 'none';

    // Animate score
    animateScore(score);

    // Render categories
    renderCategories(categoryCounts);

    // Render findings list
    renderFindingsList(findings);

    // Update count
    findingsCount.textContent = findings.length;
  }

  function renderEmpty() {
    categoriesSection.style.display = 'none';
    findingsSection.style.display = 'none';
    emptyState.style.display = 'block';

    animateScore(0);
    scoreStatus.textContent = 'Clean Page';
    scoreDesc.textContent = 'No dark patterns or scam content detected!';
  }

  function animateScore(score) {
    const circumference = 2 * Math.PI * 52; // r=52

    // Animate number
    let current = 0;
    const step = Math.max(1, Math.floor(score / 30));
    const interval = setInterval(() => {
      current += step;
      if (current >= score) {
        current = score;
        clearInterval(interval);
      }
      scoreNumber.textContent = current;
    }, 30);

    // Animate ring
    const offset = circumference - (score / 100) * circumference;
    setTimeout(() => {
      scoreCircle.style.strokeDashoffset = offset;
    }, 100);

    // Set color state
    scoreRing.className = 'score-ring';
    if (score === 0) {
      scoreRing.classList.add('score-safe');
      scoreStatus.textContent = 'Clean Page';
      scoreDesc.textContent = 'No dark patterns or scam content detected!';
    } else if (score < 25) {
      scoreRing.classList.add('score-low');
      scoreStatus.textContent = 'Minor Concerns';
      scoreDesc.textContent = 'A few subtle manipulative patterns detected.';
    } else if (score < 55) {
      scoreRing.classList.add('score-medium');
      scoreStatus.textContent = 'Moderately Manipulative';
      scoreDesc.textContent = 'This site uses several dark patterns. Be cautious.';
    } else {
      scoreRing.classList.add('score-high');
      scoreStatus.textContent = 'Highly Manipulative';
      scoreDesc.textContent = 'Warning: heavy manipulation detected. Proceed with extreme caution.';
    }
  }

  function renderCategories(counts) {
    categoryGrid.innerHTML = '';
    for (const [name, meta] of Object.entries(categoryMeta)) {
      const count = counts[name] || 0;
      const card = document.createElement('div');
      card.className = `category-card ${meta.cssClass}`;
      card.innerHTML = `
        <div class="category-icon">${meta.icon}</div>
        <div class="category-info">
          <div class="category-name">${meta.label}</div>
          <div class="category-count">${count}</div>
        </div>
      `;
      categoryGrid.appendChild(card);
    }
  }

  function renderFindingsList(findings) {
    findingsList.innerHTML = '';

    // Sort by severity
    const order = { high: 0, medium: 1, low: 2 };
    const sorted = [...findings].sort((a, b) => (order[a.severity] || 2) - (order[b.severity] || 2));

    sorted.forEach((finding, index) => {
      const item = document.createElement('div');
      item.className = `finding-item finding-${finding.severity}`;
      item.style.animationDelay = `${index * 0.05}s`;
      item.innerHTML = `
        <div class="finding-icon">${finding.icon}</div>
        <div class="finding-content">
          <div class="finding-type">
            ${finding.type}
            <span class="severity-badge severity-${finding.severity}">${finding.severity}</span>
          </div>
          <div class="finding-desc">${finding.description}</div>
        </div>
      `;
      findingsList.appendChild(item);
    });
  }

  // Toggle highlights
  toggleBtn.addEventListener('click', () => {
    highlightsEnabled = !highlightsEnabled;
    toggleText.textContent = highlightsEnabled ? 'Highlights On' : 'Highlights Off';
    toggleBtn.classList.toggle('toggle-off', !highlightsEnabled);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: 'DPD_TOGGLE_HIGHLIGHTS',
          enabled: highlightsEnabled,
        });
      }
    });
  });

  // Rescan
  rescanBtn.addEventListener('click', () => {
    rescanBtn.classList.add('rescan-spin');
    setTimeout(() => rescanBtn.classList.remove('rescan-spin'), 800);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'DPD_RESCAN' }, () => {
          setTimeout(fetchFindings, 1500);
        });
      }
    });
  });

  // Init
  fetchFindings();
});
