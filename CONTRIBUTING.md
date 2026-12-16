# Contributing to Dark Pattern Detector

We welcome reports of missed patterns, false alarms and improvements to the extension. For security flaws, use the [private reporting instructions](SECURITY.md#reporting-a-vulnerability).

## Report a detection problem

Search existing issues first. If you open a new issue, include what you expected, what the extension showed, and how to reproduce it. Mention your browser version, extension version and the affected detection category.

A short example often helps more than an entire page. For example, if a clock was flagged as a countdown, describe where it appeared and what it showed. Share a public URL only if it contains no private information. Remove account details and personal messages from screenshots.

## Propose a change

1. Create a branch for one focused change.
2. Follow the [installation instructions](README.md#install) to load the extension locally.
3. After editing, reload the extension and refresh the test page. For detection changes, check both a case that should trigger a warning and a similar case that should stay unflagged.
4. Check the page highlights, popup findings and score. For social media rules, `node test-scam-detection.js` also checks sample phrases against a separate set of expressions.
5. Open a pull request describing the problem, your change and what you tested. Include redacted screenshots for visible changes.

See [Development](README.md#development) for the project workflow and instructions for adding a detector.
