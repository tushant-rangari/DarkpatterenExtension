// Dark Pattern Detector — Social Media Scam/Phishing Detector
// Detects scams, phishing, impersonation, crypto scams on Twitter/X, Instagram, etc.

const SocialMediaDetector = {
  name: 'Social Media Scam',
  icon: '🚨',
  severity: 'high',

  // Platform detection
  _getPlatform() {
    const host = window.location.hostname;
    if (host.includes('twitter.com') || host.includes('x.com')) return 'twitter';
    if (host.includes('instagram.com')) return 'instagram';
    if (host.includes('facebook.com') || host.includes('fb.com')) return 'facebook';
    if (host.includes('linkedin.com')) return 'linkedin';
    if (host.includes('reddit.com')) return 'reddit';
    if (host.includes('tiktok.com')) return 'tiktok';
    if (host.includes('youtube.com')) return 'youtube';
    return null;
  },

  // ============================================================
  // SCAM / PHISHING PATTERNS
  // ============================================================
  scamPatterns: [
    // ---- Crypto scams ----
    { regex: /send\s+\d*\.?\d+\s*(?:ETH|BTC|SOL|USDT|XRP|SUI|crypto)/i, type: 'Crypto Scam', severity: 'high' },
    { regex: /(?:double|triple|2x|3x|5x|10x|100x)\s+your\s+(?:money|crypto|investment|ETH|BTC|SOL|SUI)/i, type: 'Crypto Scam', severity: 'high' },
    { regex: /connect\s+(?:your\s+)?wallet/i, type: 'Crypto Scam', severity: 'high' },
    { regex: /guaranteed\s+(?:profit|returns?|income|ROI)/i, type: 'Investment Scam', severity: 'high' },
    { regex: /(?:invest|deposit)\s+\$?\d+.*(?:earn|make|get|receive)\s+\$?\d+/i, type: 'Investment Scam', severity: 'high' },

    // ---- Airdrop / Token scams (covers the SUILEND tweet) ----
    { regex: /\bairdrop\b/i, type: 'Airdrop Scam', severity: 'high' },
    { regex: /\ballocation\s+live\b/i, type: 'Airdrop Scam', severity: 'high' },
    { regex: /\bclaim\s+(?:your\s+)?(?:airdrop|tokens?|NFTs?|rewards?|allocation|drop)\b/i, type: 'Airdrop Scam', severity: 'high' },
    { regex: /\beligible\s+users?\b/i, type: 'Airdrop Scam', severity: 'high' },
    { regex: /\bget\s+rewarded\b/i, type: 'Airdrop Scam', severity: 'high' },
    { regex: /\bfree\s+(?:ETH|BTC|SOL|SUI|crypto|NFTs?|airdrop|tokens?|mint)\b/i, type: 'Crypto Scam', severity: 'high' },
    { regex: /\b(?:check|claim)\s+eligibility\b/i, type: 'Airdrop Scam', severity: 'high' },
    { regex: /\btoken\s+(?:distribution|generation|launch|sale)\b/i, type: 'Crypto Scam', severity: 'medium' },
    { regex: /\$[A-Z]{2,10}\s+(?:airdrop|allocation|drop|claim|reward|live|launch)/i, type: 'Airdrop Scam', severity: 'high' },
    { regex: /(?:airdrop|allocation|drop|claim|reward)\s+\$[A-Z]{2,10}/i, type: 'Airdrop Scam', severity: 'high' },
    { regex: /\bbest\s+drop\b/i, type: 'Airdrop Scam', severity: 'medium' },
    { regex: /\b(?:claim|mint|swap)\b.*\b(?:now|here|live|today|fast)\b/i, type: 'Crypto Scam', severity: 'high' },

    // ---- Fake giveaways ----
    { regex: /(?:free|giving\s+away)\s+(?:iPhone|MacBook|PS5|Xbox|Tesla|laptop|iPad)/i, type: 'Fake Giveaway', severity: 'high' },
    { regex: /(?:congratulations|congrats)!?\s+you(?:'ve|\s+have)?\s+(?:been\s+selected|won)/i, type: 'Fake Giveaway', severity: 'high' },
    { regex: /you\s+(?:won|are\s+the\s+winner|have\s+been\s+chosen)/i, type: 'Fake Giveaway', severity: 'high' },
    { regex: /retweet.*(?:win|chance|giveaway)|(?:win|chance|giveaway).*retweet/i, type: 'Engagement Bait', severity: 'low' },
    { regex: /follow\s+(?:and|&|\+)\s+(?:retweet|RT|like|share)\s+to\s+(?:win|enter)/i, type: 'Engagement Bait', severity: 'low' },
    { regex: /\bgiveaway\b.*\bwinner/i, type: 'Fake Giveaway', severity: 'medium' },

    // ---- Phishing ----
    { regex: /(?:verify|confirm)\s+your\s+(?:account|identity|email|phone|wallet)/i, type: 'Phishing Attempt', severity: 'high' },
    { regex: /your\s+account\s+(?:has\s+been|will\s+be|is)\s+(?:suspended|locked|disabled|terminated)/i, type: 'Phishing Attempt', severity: 'high' },
    { regex: /(?:click|tap)\s+(?:here|link|below)\s+(?:to\s+)?(?:verify|confirm|secure|restore|unlock)/i, type: 'Phishing Attempt', severity: 'high' },
    { regex: /(?:unusual|suspicious)\s+(?:activity|login|sign.?in)\s+(?:on|in|detected)/i, type: 'Phishing Attempt', severity: 'medium' },
    { regex: /update\s+your\s+(?:payment|billing|credit\s+card)\s+(?:info|information|details|method)/i, type: 'Phishing Attempt', severity: 'high' },

    // ---- Job/money scams ----
    { regex: /(?:earn|make)\s+\$\d{3,}.*(?:per|a|each|every)\s+(?:day|hour|week)/i, type: 'Money Scam', severity: 'high' },
    { regex: /work\s+from\s+home.*\$\d{3,}/i, type: 'Money Scam', severity: 'medium' },
    { regex: /(?:DM|message|text)\s+me\s+(?:for|to\s+(?:learn|know|get|start))/i, type: 'DM Bait', severity: 'medium' },
    { regex: /(?:financial\s+)?freedom.*(?:DM|message|link)/i, type: 'Money Scam', severity: 'medium' },
    { regex: /passive\s+income.*(?:DM|link|click|tap)/i, type: 'Money Scam', severity: 'medium' },

    // ---- Impersonation signals ----
    { regex: /(?:official|real|verified)\s+(?:account|page|profile)\s+(?:of|for)/i, type: 'Potential Impersonation', severity: 'low' },
    { regex: /(?:tech\s+)?support\s+(?:number|helpline|hotline|call)\s*:?\s*[\d\-\+\(]/i, type: 'Fake Support', severity: 'high' },

    // ---- Suspicious link patterns in text ----
    { regex: /(?:link|url)\s+in\s+(?:bio|profile|description)/i, type: 'Link Redirect', severity: 'low' },
  ],

  // Suspicious URL patterns in links
  suspiciousUrlPatterns: [
    /bit\.ly|tinyurl|t\.co|goo\.gl|ow\.ly|is\.gd|buff\.ly|rebrand\.ly/i,
    /(?:login|signin|verify|account|secure|update).*(?:\.tk|\.ml|\.ga|\.cf|\.gq)/i,
    /(?:free|gift|prize|winner|claim|reward|airdrop|drop).*\.(com|net|org|io)/i,
  ],

  // ============================================================
  // PLATFORM-SPECIFIC POST SELECTORS
  // ============================================================
  postSelectors: {
    twitter: [
      // Main tweet container — catches everything including cards
      'article[data-testid="tweet"]',
      // Tweet text specifically
      '[data-testid="tweetText"]',
      // Card / embedded content (preview cards, community cards, quote tweets)
      '[data-testid="card.wrapper"]',
      '[data-testid="card.layoutLarge.media"]',
      '[data-testid="card.layoutSmall.media"]',
      // Community card content
      'a[href*="/i/communities/"]',
      // Quote tweet content
      '[data-testid="quoteTweet"]',
      // Cell containers in timeline
      '[data-testid="cellInnerDiv"]',
      // Catch-all for any text inside the tweet article
      'article [dir="auto"]',
      // Twitter card titles and descriptions
      '[data-testid="card.layoutLarge.detail"] [dir="auto"]',
      '[data-testid="card.layoutSmall.detail"] [dir="auto"]',
    ],
    instagram: [
      'article',
      '[class*="x1lliihq"]',
      'span[class*="_ap3a"]',
      'div[class*="C4VMK"]',
      'ul[class*="Mr508"] span',
      // Story/reel overlays
      'div[role="dialog"] span',
    ],
    facebook: [
      '[data-ad-preview], [data-testid="post_message"]',
      'div[dir="auto"]',
    ],
    reddit: [
      'div[data-testid="post-container"]',
      'shreddit-post',
      '.Comment',
    ],
    youtube: [
      '#content-text',
      'yt-formatted-string#content-text',
    ],
  },

  // ============================================================
  // SCAN
  // ============================================================
  scan(root = document.body) {
    const findings = [];
    if (!root) return findings;

    const platform = this._getPlatform();
    if (!platform) return findings;

    // Get platform-specific post containers
    const selectors = this.postSelectors[platform] || [];
    let posts = [];
    selectors.forEach(sel => {
      try {
        const elements = root.querySelectorAll(sel);
        posts.push(...elements);
      } catch (e) { /* selector may not match */ }
    });

    // Deduplicate — prefer article-level containers, but keep sub-elements too
    if (posts.length === 0) {
      posts = [...root.querySelectorAll('article, [role="article"], .post, .tweet, .comment')];
    }

    // Scan each element
    const scannedTexts = new Set();
    const flaggedElements = new Set();

    posts.forEach(post => {
      if (post.closest('[data-dpd-scanned]')) return;

      const text = post.textContent.trim();
      if (text.length < 5 || text.length > 5000) return;

      // De-dupe by first 150 chars
      const textKey = text.substring(0, 150);
      if (scannedTexts.has(textKey)) return;
      scannedTexts.add(textKey);

      // --- Check against all scam patterns ---
      let matchCount = 0;
      for (const { regex, type, severity } of this.scamPatterns) {
        if (regex.test(text)) {
          const match = text.match(regex);
          // Find the best element to highlight (closest article or the element itself)
          const highlightEl = post.closest('article[data-testid="tweet"]') || post.closest('article') || post;

          // Avoid duplicate findings on same element for same type
          const findingKey = `${this._getElementPath(highlightEl)}::${type}`;
          if (flaggedElements.has(findingKey)) continue;
          flaggedElements.add(findingKey);

          matchCount++;
          findings.push({
            element: highlightEl,
            category: this.name,
            type: type,
            description: `Potential ${type.toLowerCase()} detected: "${match[0]}"`,
            severity,
            icon: this.icon,
          });
        }
      }

      // --- Multi-signal boost: if 2+ scam signals in one post, elevate severity ---
      if (matchCount >= 2) {
        const lastFinding = findings[findings.length - 1];
        if (lastFinding && lastFinding.severity !== 'high') {
          lastFinding.severity = 'high';
          lastFinding.description += ' [Multiple scam signals detected in this post]';
        }
      }

      // --- Check links ---
      const links = post.querySelectorAll('a[href]');
      links.forEach(link => {
        const href = link.getAttribute('href') || '';
        for (const urlPattern of this.suspiciousUrlPatterns) {
          if (urlPattern.test(href)) {
            const linkKey = `link::${href.substring(0, 60)}`;
            if (flaggedElements.has(linkKey)) return;
            flaggedElements.add(linkKey);

            findings.push({
              element: link.closest('article[data-testid="tweet"]') || link.closest('article') || link,
              category: this.name,
              type: 'Suspicious Link',
              description: `This link may redirect to a phishing or scam site: "${href.substring(0, 80)}"`,
              severity: 'medium',
              icon: this.icon,
            });
            break;
          }
        }
      });
    });

    return findings;
  },

  // Utility: get a simple path for dedup
  _getElementPath(el) {
    if (!el) return Math.random().toString(36);
    const parts = [];
    let c = el;
    let depth = 0;
    while (c && c !== document.body && depth < 4) {
      const idx = c.parentElement ? Array.from(c.parentElement.children).indexOf(c) : 0;
      parts.unshift(`${c.tagName}[${idx}]`);
      c = c.parentElement;
      depth++;
    }
    return parts.join('>');
  },
};

if (typeof window !== 'undefined') {
  window.DPD_Detectors = window.DPD_Detectors || {};
  window.DPD_Detectors.socialMedia = SocialMediaDetector;
}
