// Icon generation script - converts SVG to PNG at different sizes
// Run: node generate-icons.js

const fs = require('fs');
const path = require('path');

// Note: This script provides instructions for manual conversion
// since Node.js doesn't have native SVG-to-PNG conversion without external libraries

console.log('🎨 Privacy Analyzer Icon Generator\n');
console.log('The icon.svg file has been created in the icons/ directory.\n');

console.log('To convert SVG to PNG, you have several options:\n');

console.log('Option 1: Online Converter (Easiest)');
console.log('  1. Visit: https://svgtopng.com/ or https://cloudconvert.com/svg-to-png');
console.log('  2. Upload icons/icon.svg');
console.log('  3. Convert to sizes: 16x16, 48x48, 128x128');
console.log('  4. Download and rename as icon-16.png, icon-48.png, icon-128.png\n');

console.log('Option 2: Using ImageMagick (Command line)');
console.log('  Install: https://imagemagick.org/');
console.log('  Commands:');
console.log('    convert -background none icons/icon.svg -resize 16x16 icons/icon-16.png');
console.log('    convert -background none icons/icon.svg -resize 48x48 icons/icon-48.png');
console.log('    convert -background none icons/icon.svg -resize 128x128 icons/icon-128.png\n');

console.log('Option 3: Using Inkscape (GUI)');
console.log('  Install: https://inkscape.org/');
console.log('  1. Open icon.svg in Inkscape');
console.log('  2. File > Export PNG Image');
console.log('  3. Set sizes and export each\n');

console.log('Option 4: Using sharp npm package (Node.js)');
console.log('  Run these commands:');
console.log('    npm install sharp --save-dev');
console.log('    node convert-with-sharp.js\n');

// Create a helper script for sharp conversion
const sharpScript = `// Auto-generated helper script for SVG to PNG conversion with sharp
const sharp = require('sharp');
const fs = require('fs');

async function convertIcon() {
  const svg = fs.readFileSync('icons/icon.svg');
  
  // Convert to different sizes
  await sharp(svg).resize(16, 16).png().toFile('icons/icon-16.png');
  console.log('✓ Created icon-16.png');
  
  await sharp(svg).resize(48, 48).png().toFile('icons/icon-48.png');
  console.log('✓ Created icon-48.png');
  
  await sharp(svg).resize(128, 128).png().toFile('icons/icon-128.png');
  console.log('✓ Created icon-128.png');
  
  console.log('\\n✨ All icons generated successfully!');
}

convertIcon().catch(console.error);
`;

fs.writeFileSync(path.join(__dirname, 'convert-with-sharp.js'), sharpScript);
console.log('✓ Created convert-with-sharp.js helper script\n');

console.log('For testing without conversion:');
console.log('  - Chrome/Edge can use SVG icons directly');
console.log('  - Update manifest.json to use icon.svg temporarily\n');

console.log('Choose any option above to generate the PNG files! 🚀');
