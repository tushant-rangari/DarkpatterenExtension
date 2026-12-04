// Quick test to verify the updated social media detector catches the SUILEND scam tweet
// Run with: node test-scam-detection.js

// Simulate the tweet text as it would appear in the DOM
const tweetTexts = [
  "Suilend's Best drop on Sui so far. 👆🫡",
  "🎉 eligible users: @RanjanLTushant @I AM Futuristic @venom09798",
  "SUILEND $SEND ECOSYSTEM AIRDROP",
  "SUI USERS GET REWARDED",
  "CLAIM",
  "$SEND Allocation LIVE",
  "44.7K Members",
  "View Community",
];

// Patterns from the updated detector
const scamPatterns = [
  { regex: /\bairdrop\b/i, type: 'Airdrop Scam' },
  { regex: /\ballocation\s+live\b/i, type: 'Airdrop Scam' },
  { regex: /\bclaim\s+(?:your\s+)?(?:airdrop|tokens?|NFTs?|rewards?|allocation|drop)\b/i, type: 'Airdrop Scam' },
  { regex: /\beligible\s+users?\b/i, type: 'Airdrop Scam' },
  { regex: /\bget\s+rewarded\b/i, type: 'Airdrop Scam' },
  { regex: /\$[A-Z]{2,10}\s+(?:airdrop|allocation|drop|claim|reward|live|launch)/i, type: 'Airdrop Scam' },
  { regex: /(?:airdrop|allocation|drop|claim|reward)\s+\$[A-Z]{2,10}/i, type: 'Airdrop Scam' },
  { regex: /\bbest\s+drop\b/i, type: 'Airdrop Scam' },
  { regex: /\b(?:claim|mint|swap)\b.*\b(?:now|here|live|today|fast)\b/i, type: 'Crypto Scam' },
];

// Combine all tweet text (as it would appear in a Twitter article element)
const fullTweetText = tweetTexts.join(' ');

console.log('=== Testing SUILEND Scam Tweet Detection ===\n');
console.log('Full tweet text:', fullTweetText, '\n');

let matchCount = 0;
for (const { regex, type } of scamPatterns) {
  const match = fullTweetText.match(regex);
  if (match) {
    matchCount++;
    console.log(`✅ DETECTED [${type}]: "${match[0]}"`);
  }
}

console.log(`\n=== Results: ${matchCount} scam signals detected ===`);

if (matchCount >= 1) {
  console.log('🎯 The updated detector WOULD catch this tweet!');
} else {
  console.log('❌ Still not catching — needs more work');
}

// Also test individual fragments (in case Twitter separates them)
console.log('\n=== Testing individual text fragments ===\n');
for (const text of tweetTexts) {
  const matches = [];
  for (const { regex, type } of scamPatterns) {
    const m = text.match(regex);
    if (m) matches.push(`[${type}]: "${m[0]}"`);
  }
  if (matches.length > 0) {
    console.log(`"${text}" → ${matches.join(', ')}`);
  }
}
