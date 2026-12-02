"""
Извлечение фирменных цветов из оригинального логотипа «Астана Шынтас»
и сборка чистой векторной (SVG) и прозрачной (PNG) версий знака.

Запуск (нужны pillow, numpy, scikit-learn, scipy):
    python scripts/brand/extract_logo.py scripts/brand/source/logo-original.png public/brand

Что делает:
1. Отделяет знак от белого фона и чёрной надписи.
2. K-means по пикселям знака -> основные HEX-цвета (brand-palette.json).
3. Измеряет геометрию «этажей» (полос) и «гор» и строит SVG из чистых примитивов
   с градиентами в точных цветах логотипа (logo-mark.svg, logo-full.svg).
4. Сохраняет PNG без белого фона (logo-mark@2x.png, logo-full@2x.png).
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage
from sklearn.cluster import KMeans


def hexc(rgb):
    return '#{:02X}{:02X}{:02X}'.format(*[int(round(c)) for c in rgb])


def main(src: str, out: str):
    out_dir = Path(out)
    out_dir.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    h, w, _ = a.shape
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1)

    # знак: синие пиксели (b доминирует, есть насыщенность); надпись: тёмные ненасыщенные
    blue = (b > r + 18) & (sat > 0.18) & (mx > 60)
    ink = (mx < 90) & (sat < 0.35)

    text_top = int(np.argmax(ink.sum(1) > w * 0.15))  # первая строка с плотной надписью
    mark = blue.copy()
    mark[text_top - 4 :, :] = False

    # --- палитра ---
    px = a[mark]
    km = KMeans(n_clusters=6, n_init=10, random_state=7).fit(px)
    centers = km.cluster_centers_
    counts = np.bincount(km.labels_)
    lum = centers @ np.array([0.2126, 0.7152, 0.0722])
    order = np.argsort(lum)  # от тёмного к светлому
    palette = [{'hex': hexc(centers[i]), 'share': round(float(counts[i] / counts.sum()), 3)} for i in order]
    ink_rgb = a[ink].mean(0)

    # --- геометрия: горы (крупные треугольники внизу знака) и этажи (тонкие полосы) ---
    lab, n = ndimage.label(mark, structure=np.ones((3, 3)))
    objs = ndimage.find_objects(lab)
    floors, mountains = [], []
    for i, sl in enumerate(objs, start=1):
        ys, xs = sl
        hgt, wid = ys.stop - ys.start, xs.stop - xs.start
        area = int((lab[sl] == i).sum())
        if area < 120:
            continue
        comp = lab == i
        if hgt > 30 and wid > 120 and area > 3000:
            mountains.append((i, sl, comp))
        elif wid > 40:
            floors.append((i, sl, comp))

    floors.sort(key=lambda f: f[1][0].start)

    def col_at(comp, x0, x1):
        m = comp.copy()
        m[:, :x0] = False
        m[:, x1:] = False
        sel = a[m]
        return hexc(sel.mean(0)) if len(sel) else None

    floor_geo = []
    for _, sl, comp in floors:
        ys, xs = np.nonzero(comp)
        left_x, right_x = xs.min(), xs.max()
        # «угол» здания — самая нижняя точка полосы
        low_y = ys.max()
        corner_x = int(np.median(xs[ys >= low_y - 1]))
        ly = float(np.median(ys[xs <= left_x + 3]))
        ry = float(np.median(ys[xs >= right_x - 3]))
        thick = float(np.median([np.count_nonzero(comp[:, x]) for x in range(left_x, right_x + 1, 3)]))
        floor_geo.append(
            {
                'l': [int(left_x), ly],
                'c': [corner_x, float(low_y) - thick / 2],
                'r': [int(right_x), ry],
                't': max(2.0, thick * 0.72),
                'cl': col_at(comp, left_x, corner_x) or col_at(comp, left_x, right_x),
                'cr': col_at(comp, corner_x, right_x + 1) or col_at(comp, left_x, right_x),
            }
        )

    # горы касаются друг друга и сливаются в один компонент — режем по «долине»:
    # профиль верхней кромки по столбцам, два пика (вершины) и самая низкая точка между ними
    split = []
    for _, sl, comp in mountains:
        cols = np.nonzero(comp.any(0))[0]
        top = np.array([np.argmax(comp[:, x]) for x in cols], dtype=float)
        top = ndimage.uniform_filter1d(top, 9)
        mid = len(cols) // 2
        p1 = int(np.argmin(top[:mid]))
        p2 = mid + int(np.argmin(top[mid:]))
        valley = cols[p1 + int(np.argmax(top[p1:p2 + 1]))]
        for side in (comp & (np.arange(w)[None, :] < valley), comp & (np.arange(w)[None, :] >= valley)):
            if side.sum() > 500:
                split.append(side)
    mountains = [(i, (slice(0, 0), slice(int(np.nonzero(c)[1].min()), 0)), c) for i, c in enumerate(split)]

    mount_geo = []
    for _, sl, comp in sorted(mountains, key=lambda m: m[1][1].start):
        ys, xs = np.nonzero(comp)
        top = ys.min()
        apex_x = int(np.median(xs[ys <= top + 2]))
        base_y = int(ys.max())
        mount_geo.append(
            {
                'pts': [[int(xs.min()), base_y], [apex_x, int(top)], [int(xs.max()), base_y]],
                'c_hi': hexc(a[comp & (np.arange(h)[:, None] < top + (base_y - top) * 0.35)].mean(0)),
                'c_lo': hexc(a[comp & (np.arange(h)[:, None] > top + (base_y - top) * 0.7)].mean(0)),
            }
        )

    # --- SVG знака ---
    ys_all, xs_all = np.nonzero(mark)
    x0, y0, x1, y1 = xs_all.min() - 6, ys_all.min() - 6, xs_all.max() + 6, ys_all.max() + 6
    vw, vh = x1 - x0, y1 - y0
    defs, body = [], []
    for k, m in enumerate(mount_geo):
        gid = f'm{k}'
        defs.append(
            f'<linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{m["c_hi"]}"/><stop offset="1" stop-color="{m["c_lo"]}"/></linearGradient>'
        )
        pts = ' '.join(f'{p[0] - x0},{p[1] - y0}' for p in m['pts'])
        body.append(f'<polygon points="{pts}" fill="url(#{gid})"/>')
    for k, f in enumerate(floor_geo):
        gid = f'f{k}'
        lx, ly = f['l'][0] - x0, f['l'][1] - y0
        cx, cy = f['c'][0] - x0, f['c'][1] - y0
        rx, ry = f['r'][0] - x0, f['r'][1] - y0
        defs.append(
            f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{lx:.1f}" y1="0" x2="{rx:.1f}" y2="0">'
            f'<stop offset="0" stop-color="{f["cl"]}" stop-opacity=".35"/>'
            f'<stop offset="{(cx - lx) / max(1, rx - lx):.3f}" stop-color="{f["cl"]}"/>'
            f'<stop offset="1" stop-color="{f["cr"]}"/></linearGradient>'
        )
        body.append(
            f'<polyline points="{lx:.1f},{ly:.1f} {cx:.1f},{cy:.1f} {rx:.1f},{ry:.1f}" fill="none" '
            f'stroke="url(#{gid})" stroke-width="{f["t"]:.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
        )
    mark_svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw} {vh}" width="{vw}" height="{vh}">'
        f'<title>Астана Шынтас</title><defs>{"".join(defs)}</defs>{"".join(body)}</svg>'
    )
    (out_dir / 'logo-mark.svg').write_text(mark_svg, encoding='utf-8')

    # --- прозрачные PNG (знак и логотип целиком) ---
    rgba = np.dstack([a, np.zeros((h, w), np.float32)])
    # альфа из «небелизны»: белый фон -> 0, сохраняем мягкие края
    whiteness = a.min(-1)
    alpha = np.clip((255 - whiteness) * 2.2, 0, 255)
    rgba[..., 3] = alpha
    full = Image.fromarray(rgba.astype(np.uint8), 'RGBA')
    bbox = full.getbbox()
    full = full.crop(bbox)
    full.resize((full.width * 2, full.height * 2), Image.LANCZOS).save(out_dir / 'logo-full@2x.png', optimize=True)
    mark_png = Image.fromarray(rgba.astype(np.uint8), 'RGBA').crop((int(x0), int(y0), int(x1), int(y1)))
    mark_png.resize((mark_png.width * 2, mark_png.height * 2), Image.LANCZOS).save(out_dir / 'logo-mark@2x.png', optimize=True)

    report = {
        'source': src,
        'palette_dark_to_light': palette,
        'mountain_left': mount_geo[0] if mount_geo else None,
        'mountain_right': mount_geo[-1] if mount_geo else None,
        'floor_top': floor_geo[0] if floor_geo else None,
        'floor_bottom': floor_geo[-1] if floor_geo else None,
        'wordmark_ink': hexc(ink_rgb),
        'floors': len(floor_geo),
        'mountains': len(mount_geo),
        'mark_viewbox': [int(vw), int(vh)],
    }
    (out_dir / 'brand-palette.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
