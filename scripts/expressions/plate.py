"""Clean skin plate: erase eyes, brows and mouth from the front-projected bake.
usage: plate.py bake4k.png outdir   (bake: 4096px ortho render, "unit" = 1/1024 of its width)"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.sparse import lil_matrix, csr_matrix
from scipy.sparse.linalg import spsolve
X0, Y0, W, H = 47, 390, 800, 500          # face window in units
TW, TH = 2048, 1280
mx = lambda pts: [(894 - x, y) for x, y in pts]
EYE = [(80,600),(82,630),(105,645),(112,680),(135,725),(150,745),(180,760),(260,764),(300,752),(335,728),(360,690),(364,630),(345,580),(300,542),(250,528),(200,526),(150,530),(120,543),(90,578)]
BROW = [(106,500),(122,482),(155,455),(220,443),(300,443),(330,468),(330,494),(240,488),(180,490),(140,512),(112,516)]
MOUTH = [(447 + 76*np.cos(t), 819 + 45*np.sin(t)) for t in np.linspace(0, 2*np.pi, 40)]

def inpaint(img, mask):
    idx = -np.ones(mask.shape, int); ys, xs = np.nonzero(mask); idx[ys, xs] = np.arange(len(ys))
    r, c, v = [np.arange(len(ys))], [np.arange(len(ys))], [np.full(len(ys), 4.)]
    b = np.zeros((len(ys), img.shape[2]))
    for dy, dx in ((0,1),(0,-1),(1,0),(-1,0)):
        n = idx[ys+dy, xs+dx]; k = n >= 0
        r.append(np.nonzero(k)[0]); c.append(n[k]); v.append(np.full(k.sum(), -1.))
        b[~k] += img[ys[~k]+dy, xs[~k]+dx]
    A = csr_matrix((np.concatenate(v), (np.concatenate(r), np.concatenate(c))))
    out = img.copy(); out[ys, xs] = spsolve(A, b).reshape(len(ys), -1); return out

if __name__ == '__main__':
    bake, out = sys.argv[1:3]
    crop = Image.open(bake).convert('RGB').crop((X0*4, Y0*4, (X0+W)*4, (Y0+H)*4))
    full = crop.resize((TW, TH), Image.LANCZOS); full.save(out + '/neutral.png')
    small = np.asarray(crop.resize((W, H), Image.BOX)).astype(float)
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
    for p in (EYE, mx(EYE), BROW, mx(BROW), MOUTH): d.polygon([(x-X0, y-Y0) for x, y in p], fill=255)
    fill = inpaint(small, np.asarray(m) > 0)
    fill = Image.fromarray(fill.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(2)).resize((TW, TH), Image.BICUBIC)
    a = m.resize((TW, TH), Image.BICUBIC).filter(ImageFilter.GaussianBlur(5))
    Image.composite(fill, full, a).save(out + '/plate.png')
