# Icon generator - Creates PNG icons from SVG using Python
# Requires: pip install cairosvg pillow

import os
try:
    import cairosvg
    from PIL import Image
    import io
    
    sizes = [16, 48, 128]
    svg_path = 'extension/icons/icon.svg'
    
    print('🎨 Generating PNG icons from SVG...\n')
    
    for size in sizes:
        output_path = f'extension/icons/icon-{size}.png'
        
        # Convert SVG to PNG at specified size
        png_data = cairosvg.svg2png(
            url=svg_path,
            output_width=size,
            output_height=size
        )
        
        # Save the PNG
        with open(output_path, 'wb') as f:
            f.write(png_data)
        
        print(f'✓ Created icon-{size}.png ({size}x{size})')
    
    print('\n✨ All icons generated successfully!')
    print('\nNext steps:')
    print('  1. Load the extension in Chrome (chrome://extensions)')
    print('  2. Enable Developer mode')
    print('  3. Click "Load unpacked" and select the extension/ folder')
    print('  4. Check that icons appear correctly')
    
except ImportError:
    print('⚠️  Required packages not installed.')
    print('\nTo generate PNG icons, run:')
    print('  pip install cairosvg pillow')
    print('\nThen run this script again:')
    print('  python generate-icons.py')
    print('\n' + '='*60)
    print('\nAlternatively, you can convert manually:')
    print('\n1. Online: Visit https://svgtopng.com/')
    print('   - Upload extension/icons/icon.svg')
    print('   - Convert to 16x16, 48x48, 128x128')
    print('   - Save as icon-16.png, icon-48.png, icon-128.png')
    print('\n2. ImageMagick: Install and run:')
    print('   convert -background none extension/icons/icon.svg -resize 16x16 extension/icons/icon-16.png')
    print('   convert -background none extension/icons/icon.svg -resize 48x48 extension/icons/icon-48.png')
    print('   convert -background none extension/icons/icon.svg -resize 128x128 extension/icons/icon-128.png')
