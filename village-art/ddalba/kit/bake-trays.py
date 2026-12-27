"""Bake seating depth maps aligned to the two supplied tray photographs."""
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt

SOURCE = Path(__file__).resolve().parents[1] / 'gift.js'
ASSETS = SOURCE.parents[2] / 'public/village-ddalba/kit'
WIDTH, HEIGHT, SCALE = 390, 250, 4


def bake():
    slots = json.loads(re.search(r'const moldSlots=(\{.*?\});', SOURCE.read_text(), re.S)[1])
    for variant in ('split', 'set'):
        omitted = {'clothes'} if variant == 'split' else {'top', 'bot'}
        depth = np.zeros((HEIGHT*SCALE, WIDTH*SCALE), np.float32)
        for name, (x, y, width, height, radius) in slots.items():
            if name in omitted:
                continue
            mask = Image.new('L', (width*SCALE, height*SCALE))
            ImageDraw.Draw(mask).rounded_rectangle((1, 1, width*SCALE-2, height*SCALE-2),
                                                  radius=radius*SCALE, fill=255)
            bevel = min(22, max(10, min(width, height)*.27))
            capacity = min(17, 10+min(width, height)*.085)
            slope = np.clip(distance_transform_edt(np.asarray(mask) > 127)/(bevel*SCALE), 0, 1)
            end_x, end_y = min(WIDTH, x+width), min(HEIGHT, y+height)
            pocket = depth[y*SCALE:end_y*SCALE, x*SCALE:end_x*SCALE]
            falloff = capacity*slope*slope*(3-2*slope)
            np.maximum(pocket, falloff[:pocket.shape[0], :pocket.shape[1]], out=pocket)

        packed = Image.fromarray(np.uint8(np.clip(np.round(depth/.08), 0, 255)))
        packed.resize((WIDTH*2, HEIGHT*2), Image.Resampling.BOX).save(Path(__file__).resolve().parent / f'tray-depth-{variant}.png', optimize=True)


if __name__ == '__main__':
    bake()
