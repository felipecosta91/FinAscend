import sys
import os
try:
    from PIL import Image, ImageChops
except ImportError:
    print("Please install Pillow")
    sys.exit(1)

def trim(im):
    # Get bounding box of non-white content
    # First, make sure we have a white background comparison
    bg = Image.new(im.mode, im.size, (255, 255, 255, 255))
    diff = ImageChops.difference(im, bg)
    # Amplify difference
    diff = ImageChops.add(diff, diff, 2.0, -100)
    bbox = diff.getbbox()
    if bbox:
        return im.crop(bbox)
    return im

def generate():
    if not os.path.exists('assets/splash.png'):
        print("assets/splash.png not found")
        return

    print("Opening splash.png...")
    # Load original
    img = Image.open('assets/splash.png').convert('RGBA')
    
    # 1. Clean Logo (Crop)
    print("Isolating logo...")
    logo = trim(img)
    
    # 2. Generate Icon (1024x1024 White BG)
    print("Generating icon.png...")
    icon_size = 1024
    icon_bg = Image.new('RGBA', (icon_size, icon_size), (255, 255, 255, 255))
    
    # Resize logo to 70% of icon width
    target_w = int(icon_size * 0.7)
    ratio = target_w / max(logo.width, logo.height)
    new_size = (int(logo.width * ratio), int(logo.height * ratio))
    logo_resized = logo.resize(new_size, Image.Resampling.LANCZOS)
    
    # Center paste
    pos = ((icon_size - new_size[0]) // 2, (icon_size - new_size[1]) // 2)
    icon_bg.paste(logo_resized, pos, logo_resized)
    icon_bg.save('assets/icon.png')
    
    # 3. Generate Adaptive Fore (1024x1024 Transparent BG)
    print("Generating adaptive-icon.png...")
    adaptive_bg = Image.new('RGBA', (icon_size, icon_size), (255, 255, 255, 0))
    
    # Resize logo to 50% (smaller for safe zone)
    target_w = int(icon_size * 0.5)
    ratio = target_w / max(logo.width, logo.height)
    new_size = (int(logo.width * ratio), int(logo.height * ratio))
    logo_resized = logo.resize(new_size, Image.Resampling.LANCZOS)
    
    pos = ((icon_size - new_size[0]) // 2, (icon_size - new_size[1]) // 2)
    adaptive_bg.paste(logo_resized, pos, logo_resized)
    adaptive_bg.save('assets/adaptive-icon.png')

    # 4. Generate Clean Splash (Original Size, White BG)
    print("Generating splash-clean.png...")
    splash_bg = Image.new('RGBA', img.size, (255, 255, 255, 255))
    
    # Center logo on white canvas of original size
    pos = ((img.width - logo.width) // 2, (img.height - logo.height) // 2)
    splash_bg.paste(logo, pos, logo)
    splash_bg.save('assets/splash-clean.png')
    
    print("Done.")

if __name__ == '__main__':
    generate()
