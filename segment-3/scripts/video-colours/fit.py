# Usage: see scripts/video-colours/measure.mjs.
# Fit a colour correction (video -> still) from pixel pairs measured in Chrome, and write it as a .cube 3D LUT.
# The fit: a robust 3x3 colour matrix + offset (iteratively dropping pixels that differ because the
# characters move or edges are slightly off), then a smooth per-channel curve for what is left.
import json, sys, numpy as np
pairs_file, outdir = sys.argv[1], sys.argv[2]
names = json.loads(sys.argv[3])          # {"video/bus-clear.mp4": "bus-reply", ...}
prev = json.loads(sys.argv[4]) if len(sys.argv) > 4 else {}   # earlier LUT to compose with (second pass)
P = {}
for f in pairs_file.split(','):
    for k, v in json.load(open(f)).items():
        P.setdefault(k, []).extend(v)
N = 33
g = np.linspace(0, 1, N)
B, G_, R = np.meshgrid(g, g, g, indexing='ij')   # .cube order: red fastest
grid = np.stack([R.ravel(), G_.ravel(), B.ravel()], 1)

def read_cube(path):
    v = [l.split() for l in open(path) if l.strip() and l[0] in '0123456789.-']
    return np.array(v, float)

def fit(X, Y):
    A = np.c_[X, np.ones(len(X))]
    keep = np.ones(len(X), bool)
    for _ in range(4):
        M, *_ = np.linalg.lstsq(A[keep], Y[keep], rcond=None)
        r = np.abs(A @ M - Y).sum(1)
        keep = r <= np.quantile(r, 0.7)
    pred = A @ M
    curves = []
    for c in range(3):
        bins = np.linspace(0, 1, 17)
        idx = np.clip(np.digitize(pred[keep, c], bins) - 1, 0, 15)
        res = np.array([np.median((Y[keep, c] - pred[keep, c])[idx == k]) if (idx == k).sum() > 40 else 0 for k in range(16)])
        res = np.convolve(np.pad(res, 1, mode='edge'), [0.25, 0.5, 0.25], 'valid')
        curves.append((0.5 * (bins[:-1] + bins[1:]), res))
    def apply(Z):
        out = np.c_[Z, np.ones(len(Z))] @ M
        for c, (x, r) in enumerate(curves):
            out[:, c] += np.interp(out[:, c], x, r)
        return np.clip(out, 0, 1)
    return apply, keep

for key, name in names.items():
    a = np.array(P[key], float).reshape(-1, 6) / 255
    X, Y = a[:, :3], a[:, 3:]
    apply, keep = fit(X, Y)
    before = np.abs(X - Y)[keep].mean() * 255
    after = np.abs(apply(X) - Y)[keep].mean() * 255
    lut = apply(grid)
    if name in prev:   # compose: the earlier correction first, then this one (fitted on its result)
        first = read_cube(prev[name])
        lut = apply(first)
    with open(f'{outdir}/{name}.cube', 'w') as f:
        f.write(f'TITLE "{name}: video colours to the scene picture"\nLUT_3D_SIZE {N}\n')
        for r in lut: f.write(f'{r[0]:.6f} {r[1]:.6f} {r[2]:.6f}\n')
    print(f'{name:16s} mean |diff| on matching pixels: {before:5.2f} -> {after:5.2f} (of 255)')
