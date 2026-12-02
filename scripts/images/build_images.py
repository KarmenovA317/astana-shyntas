"""
Сборка изображений сайта в WebP.

    python scripts/images/build_images.py ../legacy_assets

1. Архитектурные фото (Wikimedia Commons, CC0 / Public domain / CC BY) из <legacy>/arch_sources
   -> public/images/arch/<name>.webp (1920px) и <name>-sm.webp (960px).
2. Фото объектов с оригинального сайта из <legacy>/images
   -> public/img/obj-*.webp (1600px) и *-sm.webp (900px) с мягким улучшением:
      автоуровни по 0.5% гистограммы, лёгкое повышение локального контраста и резкости.
      Апскейл не делаем: он не добавляет деталей, только размывает.
Печатает размеры, чтобы проставить width/height в разметке (CLS = 0).
"""
import glob
import json
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[2]
ARCH_OUT = ROOT / 'public' / 'images' / 'arch'
OBJ_OUT = ROOT / 'public' / 'img'

# Архитектурные фото, которые реально используются на сайте (остальные исходники остаются в legacy_assets).
ARCH_USED = ['glass-tower', 'glass-corner', 'facade-sunrise']

OBJECTS = {
    '3439-3433': 'glass-house-forest',
    '3464-6133': 'obj-business-windows',
    '3561-6430': 'obj-entrance-doors',
    '3761-3239': 'obj-portal-doors',
    '3765-6534': 'obj-sliding-terrace',
    '3934-6433': 'obj-panoramic-cottage',
    '6332-3762': 'obj-vitrage-evening',
    '6535-3035': 'obj-sliding-interior',
    '3436-3932': 'obj-office-partitions',
    '3564-3763': 'obj-shower',
    '3631-3533': 'obj-stair-railing',
    '6462-6336': 'obj-frosted-partition',
    '3535-3930': 'obj-glass-office',
}


def save(im: Image.Image, path: Path, width: int, q: int = 80) -> tuple[int, int]:
    c = im.copy()
    if c.width > width:
        c = c.resize((width, round(c.height * width / c.width)), Image.LANCZOS)
    c.save(path, 'WEBP', quality=q, method=6)
    return c.size


def enhance(im: Image.Image) -> Image.Image:
    im = ImageOps.autocontrast(im, cutoff=0.5, preserve_tone=True)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=3))
    im = ImageEnhance.Contrast(im).enhance(1.04)
    return im


def main(legacy: str):
    legacy_dir = Path(legacy)
    ARCH_OUT.mkdir(parents=True, exist_ok=True)
    sizes = {}
    for name in ARCH_USED:
        src = legacy_dir / 'arch_sources' / f'{name}.jpg'
        im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
        sizes[f'arch/{src.stem}'] = save(im, ARCH_OUT / f'{src.stem}.webp', 1920, 78)
        save(im, ARCH_OUT / f'{src.stem}-sm.webp', 960, 76)
    for key, name in OBJECTS.items():
        src = glob.glob(str(legacy_dir / 'images' / f'tild{key}*'))[0]
        im = enhance(Image.open(src).convert('RGB'))
        sizes[name] = save(im, OBJ_OUT / f'{name}.webp', 1600, 82)
        save(im, OBJ_OUT / f'{name}-sm.webp', 900, 80)
    print(json.dumps(sizes, indent=1))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '../legacy_assets')
