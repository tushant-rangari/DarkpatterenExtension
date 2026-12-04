// Dark Pattern Detector — Background Service Worker
// Manages per-tab findings, updates badge, serves data to popup

const tabData = {};

// Listen for findings from content script
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'DPD_FINDINGS' && sender.tab) {
    const tabId = sender.tab.id;
    tabData[tabId] = {
      findings: msg.findings,
      score: msg.score,
      categoryCounts: msg.categoryCounts,
      url: msg.url,
      hostname: msg.hostname,
      timestamp: Date.now(),
    };

    // Update badge
    updateBadge(tabId, msg.findings.length, msg.score);
    sendResponse({ success: true });
  }

  if (msg.type === 'DPD_GET_TAB_DATA') {
    // Popup requesting data for current tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        const data = tabData[tabs[0].id];
        sendResponse(data || null);
      } else {
        sendResponse(null);
      }
    });
    return true; // async response
  }

  return true;
});

// Update the extension badge
function updateBadge(tabId, count, score) {
  const text = count > 0 ? count.toString() : '';
  let color;

  if (count === 0) {
    color = '#10b981'; // green
  } else if (score < 30) {
    color = '#f59e0b'; // amber
  } else if (score < 60) {
    color = '#f97316'; // orange
  } else {
    color = '#ef4444'; // red
  }

  chrome.action.setBadgeText({ text, tabId });
  chrome.action.setBadgeBackgroundColor({ color, tabId });
}

// Clean up when tab closes
chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabData[tabId];
});

// Reset when tab navigates
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    delete tabData[tabId];
    chrome.action.setBadgeText({ text: '', tabId });
  }
});
