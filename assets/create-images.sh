#!/bin/bash

# Create simple placeholder images using Python
python3 << 'PYTHON'
from PIL import Image, ImageDraw

# Create icon.png (192x192)
icon = Image.new('RGBA', (192, 192), (7, 7, 13, 255))
draw = ImageDraw.Draw(icon)
draw.text((50, 80), "L", fill=(242, 201, 76, 255))
icon.save('/Users/admin/Downloads/lumina-app/assets/icon.png')

# Create splash.png (1080x1920)
splash = Image.new('RGBA', (1080, 1920), (7, 7, 13, 255))
draw = ImageDraw.Draw(splash)
draw.text((400, 850), "Lumina", fill=(242, 201, 76, 255))
splash.save('/Users/admin/Downloads/lumina-app/assets/splash.png')

# Create adaptive-icon.png (108x108 - will be scaled)
adaptive = Image.new('RGBA', (108, 108), (7, 7, 13, 255))
draw = ImageDraw.Draw(adaptive)
draw.text((35, 38), "L", fill=(242, 201, 76, 255))
adaptive.save('/Users/admin/Downloads/lumina-app/assets/adaptive-icon.png')

print("Images created successfully!")
PYTHON
