"""
Фавиконки и Open Graph-картинка из знака логотипа.

    python scripts/brand/make_icons.py

Читает public/brand/logo-mark.svg, public/brand/logo-mark@2x.png и public/images/arch/glass-tower.webp,
пишет public/favicon.svg, public/apple-touch-icon.png, public/og-image.jpg.
"""
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / 'public'
INK = (10, 13, 18)
FONT_BOLD = '/System/Library/Fonts/Supplemental/Arial Bold.ttf'
FONT_REG = '/System/Library/Fonts/Supplemental/Arial.ttf'


def favicon_svg():
    svg = (PUB / 'brand' / 'logo-mark.svg').read_text()
    m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', svg)
    w, h = float(m.group(1)), float(m.group(2))
    side = max(w, h) * 1.08
    vb = f'{-(side - w) / 2:.1f} {-(side - h) / 2:.1f} {side:.1f} {side:.1f}'
    svg = re.sub(r'viewBox="[^"]+" width="[^"]+" height="[^"]+"', f'viewBox="{vb}"', svg, count=1)
    (PUB / 'favicon.svg').write_text(svg)


def mark(size: int) -> Image.Image:
    im = Image.open(PUB / 'brand' / 'logo-mark@2x.png').convert('RGBA')
    im.thumbnail((size, size), Image.LANCZOS)
    return im


def apple_touch():
    bg = Image.new('RGB', (180, 180), INK)
    m = mark(132)
    bg.paste(m, ((180 - m.width) // 2, (180 - m.height) // 2), m)
    bg.save(PUB / 'apple-touch-icon.png', optimize=True)


def og_image():
    W, H = 1200, 630
    photo = Image.open(PUB / 'images' / 'arch' / 'glass-tower.webp').convert('RGB')
    s = max(W / photo.width, H / photo.height)
    photo = photo.resize((round(photo.width * s), round(photo.height * s)), Image.LANCZOS)
    x0 = (photo.width - W) // 2
    y0 = (photo.height - H) // 2
    img = photo.crop((x0, y0, x0 + W, y0 + H))
    shade = Image.new('L', (W, H))
    d = ImageDraw.Draw(shade)
    for x in range(W):
        d.line([(x, 0), (x, H)], fill=int(235 - 175 * min(1, x / (W * 0.85))))
    img = Image.composite(Image.new('RGB', (W, H), INK), img, shade)
    m = mark(150)
    img.paste(m, (72, 72), m)
    d = ImageDraw.Draw(img)
    d.text((72, 270), 'Астана Шынтас', font=ImageFont.truetype(FONT_BOLD, 76), fill=(228, 234, 242))
    d.text((72, 370), 'Алюминиевые окна, двери и фасады', font=ImageFont.truetype(FONT_REG, 40), fill=(159, 225, 233))
    d.text((72, 430), 'Собственное производство. Астана и до 300 км', font=ImageFont.truetype(FONT_REG, 30), fill=(154, 167, 184))
    img.save(PUB / 'og-image.jpg', quality=84, optimize=True, progressive=True)


if __name__ == '__main__':
    favicon_svg()
    apple_touch()
    og_image()
    print('ok')
