const sharp = require('sharp');
const path = require('path');

// SVG icon source
const createSvg = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#EC4899"/>
    </linearGradient>
  </defs>
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="url(#g)"/>
  <circle cx="12" cy="11" r="3" fill="none" stroke="#fff" stroke-width="1.5"/>
  <circle cx="12" cy="11" r="1" fill="#fff"/>
</svg>`;

async function generateIcons() {
  const sizes = [16, 48, 128];
  for (const size of sizes) {
    const svg = Buffer.from(createSvg(size));
    await sharp(svg)
      .resize(size, size)
      .png()
      .toFile(path.join(__dirname, 'icons', `icon${size}.png`));
    console.log(`Generated icon${size}.png`);
  }
}

generateIcons().catch(console.error);
