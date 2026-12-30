#!/usr/bin/env python3
"""Redraw every stretch illustration in one consistent house style.

The raw pictures in images/stretches/ come from different generation runs, so
their paper tint, line colour, line weight, blue and framing all differ. This
keeps each drawing but re-inks it with the same look as the body map
(js/body-map.js) and writes a small, web-sized copy to images/illustrations/.

    pip install pillow numpy scipy scikit-image
    python3 tools/normalize_stretches.py               # everything
    python3 tools/normalize_stretches.py cobra-pose    # just one
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from skimage.morphology import disk, remove_small_objects, skeletonize

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'images' / 'stretches'
OUTPUT = ROOT / 'images' / 'illustrations'

# House style - keep in step with the --figure-* colours in css/styles.css
INK = np.array([47, 58, 69], float)
BLUE = np.array([188, 213, 234], float)
PAPER = np.array([255, 255, 255], float)

SIZE = (960, 720)       # output pixels
MARGIN = 0.05           # clear space around the figure
STROKE = 4.0            # line weight, output pixels
SCALE = 2               # work at this multiple of SIZE, then downsample

# The figure wears her hair in a bun, but some raw drawings came back bald.
# Output-pixel coordinates: bun = centre x, y, radius, arc start and end in
# degrees clockwise from 3 o'clock; hairline = points on a smooth curve.
FRONT_ARC = (145, 395)
HAIR = {
    'doorway-bicep-stretch': ((483, 105, 13, *FRONT_ARC), [(459, 150), (463, 133), (471, 127), (483, 128), (495, 127), (503, 133), (507, 150)]),
    'doorway-lat-stretch': ((449, 121, 13, *FRONT_ARC), [(424, 166), (428, 149), (437, 143), (449, 144), (461, 143), (470, 149), (474, 164)]),
    'eccentric-heel-drops': ((460, 106, 13, *FRONT_ARC), [(436, 151), (440, 134), (448, 128), (460, 129), (472, 128), (480, 134), (484, 151)]),
    'hip-hike': ((464, 28, 14, *FRONT_ARC), [(437, 80), (441, 60), (450, 53), (464, 54), (478, 53), (487, 60), (491, 80)]),
    'overhead-tricep-stretch': (None, [(453, 115), (457, 96), (466, 86), (479, 87), (492, 86), (501, 96), (505, 114)]),
    'heel-walking': ((435, 38, 13, 88, 360), [(445, 78), (450, 68), (462, 64), (472, 52), (490, 52)]),
    'kneeling-quad-stretch': ((495, 37, 18, 178, 452), [(484, 92), (474, 84), (468, 66), (450, 56), (424, 58)]),
    'kneeling-shin-stretch': ((497, 38, 18, 178, 452), [(488, 95), (478, 86), (470, 68), (452, 58), (424, 60)]),
    'lateral-neck-stretch': (None, [(521, 146), (528, 122), (522, 98), (505, 82), (482, 78), (462, 84), (447, 98)]),
    'scm-stretch': ((575, 35, 22, 170, 418), [(568, 148), (578, 122), (574, 92), (552, 68), (522, 62), (500, 72), (482, 92)]),
    'prone-quad-stretch': ((902, 356, 17, 174, 460), [(854, 394), (868, 398), (874, 416), (888, 428), (890, 440)]),
    'prayer-stretch': ((304, 322, 15, 100, 335), []),
}


def flatten_paper(rgb):
    """Divide out the paper tint and any vignette, leaving pure white paper."""
    h, w, _ = rgb.shape
    yy, xx = np.mgrid[0:h, 0:w]
    x, y = xx / w - .5, yy / h - .5
    basis = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1)
    small = (slice(None, None, 8), slice(None, None, 8))
    luma = rgb.mean(-1)[small]
    paper = luma > np.percentile(luma, 40)
    out = np.empty_like(rgb)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(basis[small][paper], rgb[..., c][small][paper], rcond=None)
        out[..., c] = rgb[..., c] / (basis @ coef)
    return np.clip(out, 0, 1)


def separate(rgb):
    """Split a drawing into line strength (0..1) and a blue-clothing mask."""
    luma = rgb.mean(-1)
    # Lines are thin dark features: whatever a small closing removes.
    ink = ndi.grey_closing(luma, footprint=disk(9)) - luma
    core = ink[ink > .12]
    ink = np.clip(ink / np.percentile(core, 80), 0, 1)
    blue = ndi.gaussian_filter(rgb[..., 2] - rgb[..., 0], 2) > .07
    return ink, blue


def frame(ink, blue):
    """Crop to the drawing and centre it on the working canvas."""
    solid = remove_small_objects(ink > .5, max_size=60)
    ys, xs = np.where(solid)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    W, H = SIZE[0] * SCALE, SIZE[1] * SCALE
    k = min(W * (1 - 2 * MARGIN) / (x1 - x0), H * (1 - 2 * MARGIN) / (y1 - y0))
    size = round((x1 - x0) * k), round((y1 - y0) * k)
    left, top = (W - size[0]) // 2, (H - size[1]) // 2

    def place(layer):
        crop = Image.fromarray(layer[y0:y1, x0:x1].astype(np.float32))
        canvas = np.zeros((H, W), np.float32)
        canvas[top:top + size[1], left:left + size[0]] = np.asarray(crop.resize(size, Image.BICUBIC))
        return canvas

    return place(ink), place(blue)


def even_stroke(ink):
    """Thicken or thin all lines so their typical weight is STROKE."""
    # Tiny islands are stray ticks left by the image generator, not drawing.
    solid = remove_small_objects(ink > .42, max_size=30 * SCALE ** 2)
    inside, outside = ndi.distance_transform_edt(solid), ndi.distance_transform_edt(~solid)
    half = np.median(inside[skeletonize(solid)])
    return inside - outside + (STROKE * SCALE / 2 - half)


def smooth(points, steps=16):
    """Catmull-Rom curve through the points."""
    p = np.array([points[0], *points, points[-1]], float)
    t = np.linspace(0, 1, steps)[:, None]
    return np.concatenate([
        .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3)
        for a, b, c, d in zip(p, p[1:], p[2:], p[3:])
    ])


def draw_hair(bun, hairline):
    """Line mask of the added hair, on the working canvas."""
    zoom = 2 * SCALE
    layer = Image.new('L', (SIZE[0] * zoom, SIZE[1] * zoom))
    pen = ImageDraw.Draw(layer)
    curves = [smooth(hairline)] if hairline else []
    if bun:
        x, y, r, start, end = bun
        a = np.radians(np.linspace(start, end, 90))
        curves.append(np.stack([x + r * np.cos(a), y + r * np.sin(a)], -1))
    dot = STROKE * zoom / 2
    for curve in curves:
        curve = curve * zoom
        pen.line([tuple(q) for q in curve], fill=255, width=round(dot * 2), joint='curve')
        for x, y in (curve[0], curve[-1]):
            pen.ellipse((x - dot, y - dot, x + dot, y + dot), fill=255)
    return np.asarray(layer.resize((SIZE[0] * SCALE, SIZE[1] * SCALE), Image.LANCZOS)) / 255


def render(name):
    rgb = np.asarray(Image.open(SOURCE / f'{name}.png').convert('RGB'), float) / 255
    ink, blue = frame(*separate(flatten_paper(rgb)))

    distance = even_stroke(ink)
    line = np.clip(distance + .5, 0, 1)
    if name in HAIR:
        line = np.maximum(line, draw_hair(*HAIR[name]))
    fill = remove_small_objects(blue > .5, max_size=400 * SCALE ** 2)
    fill = ndi.binary_dilation(fill, disk(2)) & ~ndi.binary_erosion(line > .9, disk(2))
    fill = ndi.gaussian_filter(fill.astype(float), 1)

    image = PAPER + fill[..., None] * (BLUE - PAPER)
    image = image + line[..., None] * (INK - image)
    out = Image.fromarray(image.round().astype(np.uint8)).resize(SIZE, Image.LANCZOS)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    out.quantize(48, dither=Image.Dither.NONE).save(OUTPUT / f'{name}.png', optimize=True)


if __name__ == '__main__':
    names = sys.argv[1:] or sorted(p.stem for p in SOURCE.glob('*.png'))
    with ProcessPoolExecutor() as pool:
        for name, _ in zip(names, pool.map(render, names)):
            print(name)
