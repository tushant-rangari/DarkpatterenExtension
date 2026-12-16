# Dark Pattern Detector

A Chrome/Edge extension that scans the page you are viewing for **dark patterns**, the manipulative interface tricks that push you into choices you would not otherwise make. It outlines what it finds, explains why it was flagged, and gives the page a **0–100 manipulation score**.

> **A score of 0 or an “All Clear!” message does not guarantee that a page is safe.**
> The extension can miss dark patterns or fail to retrieve scan results. Check the site address, charges and renewal terms yourself. Read the [security policy](SECURITY.md) for limitations and private reporting instructions.

## What it detects

| Category | What it looks for | Severity |
|---|---|---|
| **Fake urgency** | Countdown timers, "Only 3 left!", "Ends in 10 min", "12 people are viewing this", "Last chance" | High |
| **Hidden actions** | Unsubscribe, cancel, opt-out and decline controls that are tiny, low-contrast, translucent, buried far down the page or inside hidden containers | High |
| **Guilt trips** | Shame-based decline wording such as "No, I don't like saving money", and insulting words in decline buttons | Medium, High |
| **Misdirection** | Accept buttons made much larger, brighter or bolder than the decline option in pop-ups, cookie banners and consent dialogs | Low to High |
| **Forced continuity** | Pre-checked boxes that sign you up for newsletters, data sharing, add-ons or auto-renewal; confusing double negatives | Medium, High |
| **Social-media scams** | Airdrop and crypto scams, phishing prompts, money scams, fake support numbers, suspicious links in posts (Twitter/X, Instagram, Facebook, LinkedIn, Reddit, TikTok, YouTube) | Low to High |

## Install

The extension is not on the Chrome Web Store yet, so load it as an unpacked extension.

1. Clone or download this repository.
   ```bash
   git clone https://github.com/tushant-rangari/DarkpatterenExtension.git
   ```
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the repository folder.
5. Pin the extension from the puzzle-piece menu so the icon is always visible.

It works on Chromium browsers that support Manifest V3 (Chrome, Edge, and similar).

## Using it

- **On the page.** Flagged elements get a coloured outline. Hover over one to see the pattern type, severity and an explanation. A floating shield badge shows the number of findings; click it to switch highlighting on or off.
- **Toolbar icon.** The badge shows the number of findings, coloured by score.
- **Popup.** Click the icon to see the score gauge, a breakdown by category and the full list of findings. **Highlights On/Off** toggles the outlines and **Rescan** re-runs the scan.

Pages that change after loading (single-page apps, infinite scroll) are rescanned automatically.

## How the score works

Each finding adds points based on its severity, and the total is capped at 100:

| Severity | Points |
|---|---|
| High | 15 |
| Medium | 8 |
| Low | 3 |

| Score | Label in the popup |
|---|---|
| 0 | Clean page |
| 1–24 | Minor concerns |
| 25–54 | Moderately manipulative |
| 55–100 | Highly manipulative |

The score is a rough indicator. It is not calibrated against real user harm and it reaches 100 after seven high-severity findings. Treat it as a prompt to look closer, not a verdict.

## How it works

```
page loads ──► content scripts injected (6 detectors + content.js)
                      │
                      ▼
          wait 500 ms, then runScan()
                      │
     every detector scans document.body
                      │
         deduplicate findings by DOM path
            │                         │
            ▼                         ▼
  outline elements + tooltips    compute score
                                      │
                                      ▼
                      background service worker
                (per-tab store, toolbar badge colour)
                                      │
                                      ▼
                                popup UI
```

A `MutationObserver` watches for newly added elements and triggers a rescan after a one-second debounce.

### Project structure

```
├── manifest.json            Manifest V3 configuration
├── content.js               Orchestrator: runs detectors, highlights, tooltips, scoring
├── content.css              Highlight, badge and tooltip styles
├── background.js            Service worker: per-tab findings and toolbar badge
├── popup.html / .js / .css  Popup UI
├── detectors/
│   ├── urgency.js           Fake urgency and scarcity
│   ├── hidden.js            Hidden or obscured actions
│   ├── guilt.js             Guilt-trip and shame copy
│   ├── misdirection.js      Accept/decline visual asymmetry
│   ├── forced.js            Pre-checked opt-ins and double negatives
│   └── social-media.js      Scam and phishing detection on social platforms
├── icons/                   Extension icons
├── generate-icons.js        Regenerates PNG icons from SVG (uses sharp)
└── test-scam-detection.js   Quick check of the scam patterns
```

## Privacy and permissions

- Scans run locally in your browser. The popup may contact Google Fonts to load its typeface.
- **`activeTab`** lets the popup read the current tab's URL and talk to it.
- **`storage`** is declared in the manifest but not used by the current version.
- The extension requests access to `<all_urls>`, but browser restrictions can prevent it from scanning some pages.

## Development

No build step is needed. Edit the files, then click the reload icon on the extension's card at `chrome://extensions` and refresh the page you are testing.

```bash
# Quick check of the social-media scam patterns
node test-scam-detection.js

# Regenerate the icons (only needed if you change them)
npm install
node generate-icons.js
```

### Adding a detector

1. Create `detectors/your-detector.js` that registers itself and exposes `scan(root)`:
   ```js
   const YourDetector = {
     name: 'Your Category',
     icon: '🔎',
     scan(root = document.body) {
       const findings = [];
       // ... inspect the DOM ...
       findings.push({
         element,                       // the DOM element to highlight
         category: this.name,
         type: 'Short pattern name',
         description: 'Why this is flagged.',
         severity: 'medium',            // 'low' | 'medium' | 'high'
         icon: this.icon,
       });
       return findings;
     },
   };

   window.DPD_Detectors = window.DPD_Detectors || {};
   window.DPD_Detectors.yours = YourDetector;
   ```
2. Add the file to the `content_scripts.js` list in `manifest.json`, **before** `content.js`.
3. Add the category to `categoryMeta` in `popup.js` so it appears in the breakdown.

## Known limitations

- **Heuristic, not proof.** The rules can flag legitimate content (for example a real limited-stock notice) and miss unusual designs. Detection is rule-based, so deliberately obfuscated pages can evade it.
- **English only.** Keyword and phrase rules are written for English text.
- **Keyword matching is simple.** Some short keywords are matched as substrings and can cause false positives.
- **Social-media support is uneven.** Post selectors are tailored to Twitter/X; other platforms use generic article selectors.
- **Whole-page rescans.** Every rescan re-examines the whole document, which can add cost on very large or fast-changing pages.
- **Chromium only.** There is no Firefox or Safari build yet.

A flag means "look closer". It is not a legal finding about the site.

## Roadmap

- Whole-word keyword matching to reduce false positives
- Remove unused permissions and render tooltips without `innerHTML`
- Per-site allowlist and severity filter
- Automated tests and a labelled benchmark of real pages
- Firefox support
- More languages

## Contributing

Found a missed pattern or a false alarm? See the [contributing guide](CONTRIBUTING.md) for how to report it or propose a fix.

## Background

The term "dark patterns" was coined by Harry Brignull; see [Dark Patterns: Deception vs. Honesty in UI Design](https://alistapart.com/article/dark-patterns-deception-vs-honesty-in-ui-design/) (A List Apart, 2011).

## License

Dark Pattern Detector is licensed under the [MIT License](LICENSE).
