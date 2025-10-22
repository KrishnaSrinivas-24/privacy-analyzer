# Icon Generation Guide

This directory contains the extension icons for Privacy Analyzer.

## Design Concept

The icon combines three privacy/security elements:
- **Shield**: Represents protection and security
- **Magnifying Glass**: Represents analysis and detection
- **Eye with Slash**: Represents privacy and tracking prevention

**Color Scheme:**
- Primary Blue (#2196F3): Trust and security
- Accent Green (#4CAF50): Safety and verification
- Red (#f44336): Alert/blocking indicator

## Files

- `icon.svg`: Source SVG file (scalable vector graphic)
- `icon-16.png`: 16x16 pixels - Browser toolbar icon
- `icon-48.png`: 48x48 pixels - Extension management page
- `icon-128.png`: 128x128 pixels - Chrome Web Store listing

## Converting SVG to PNG

### Option 1: Online Converter (Easiest)

1. Visit [SVG to PNG Converter](https://svgtopng.com/) or [CloudConvert](https://cloudconvert.com/svg-to-png)
2. Upload `icon.svg`
3. Convert to sizes: 16x16, 48x48, and 128x128
4. Download and rename as `icon-16.png`, `icon-48.png`, `icon-128.png`
5. Place files in this directory

### Option 2: Using ImageMagick (Command Line)

Install [ImageMagick](https://imagemagick.org/), then run:

```bash
magick convert -background none icon.svg -resize 16x16 icon-16.png
magick convert -background none icon.svg -resize 48x48 icon-48.png
magick convert -background none icon.svg -resize 128x128 icon-128.png
```

### Option 3: Using Inkscape (GUI)

1. Install [Inkscape](https://inkscape.org/)
2. Open `icon.svg` in Inkscape
3. File → Export PNG Image
4. Set width/height to 16, 48, or 128 pixels
5. Export each size

### Option 4: Using Python Script

```bash
# Install dependencies
pip install cairosvg pillow

# Run from project root
python generate-icons.py
```

### Option 5: Using Node.js (if sharp works)

```bash
# From extension directory
node generate-icons.js
```

## Testing Icons

1. Load the extension in Chrome:
   - Go to `chrome://extensions`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `extension/` folder

2. Check icon appearance:
   - Browser toolbar (16x16)
   - Extensions page (48x48)
   - Extension details (128x128)

## Design Guidelines

According to [Chrome Extension Icon Guidelines](https://developer.chrome.com/docs/extensions/mv3/user_interface/#icons):

- Use PNG format with transparency
- Keep designs simple and recognizable
- Test at all sizes for clarity
- Use consistent colors across sizes
- Avoid text in small icons (16x16)

## Customization

To modify the icon design:

1. Edit `icon.svg` in any vector editor (Inkscape, Adobe Illustrator, Figma)
2. Keep the 128x128 viewBox
3. Maintain good contrast for visibility
4. Re-generate PNG files using one of the methods above

## Current Status

✅ SVG source file created  
⏳ PNG files need to be generated (see options above)  
⏳ Need to test in browser

## Next Steps

1. Generate PNG files using any method above
2. Test the extension with the new icons
3. Verify icons look good at all sizes
4. Consider creating light/dark theme variants (bonus)
