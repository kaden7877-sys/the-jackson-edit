#!/usr/bin/env python3
"""Find every distinct color in each photo and match it to Pantone.

Library: Pantone Solid Coated (Formula Guide), about 2,370 colors: the
1,341 Plus Series colors plus the newer chips added since (2000-, 3000-,
4000- and 6000-series), using Pantone's published sRGB values
(tools/pantone-solid-coated.json). Metallic, neon and pastel mixing-base inks
are left out because a screen can't show them and a flat photo color
shouldn't be matched to one.

How it works:
- converts each photo from its own color profile (many are Display P3) to
  sRGB, then reads it in CIELAB, so color differences match what people see
- splits it into many color groups, plus a separate pass for small vivid
  details (a red boat, an orange flower) so they can't get swallowed
- matches each group to the closest Pantone color by CIEDE2000 (the industry
  standard color-difference formula), merging groups that land on the same
  or a near-identical Pantone chip
- keeps every color that covers a visible part of the frame, and every vivid
  accent even if it's tiny, up to MAX_SWATCHES
- measures how much of the whole image each Pantone color accounts for

Writes r['palette'] = [[pantone_hex, share%], ...] and r['pms'] = [name, ...]
(same order) into tools/base.json. Run from the repo root:
    python3 tools/palette.py   then   python3 tools/build.py
"""
import json, os, numpy as np
import io
from PIL import Image, ImageCms
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MAX_SWATCHES = 16
MIN_SHARE = .006       # a plain color has to cover at least 0.6% of the frame
ACCENT_CHROMA = 22     # ...unless it's a clearly saturated color,
ACCENT_SHARE = .0002   # which only needs 0.02% of the frame (a small but visible detail)
MERGE_DE = 4.0         # Pantone chips closer than this (ΔE00) count as one color


def srgb_to_lab(rgb):
    c = np.asarray(rgb, float) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def de2000(a, b):
    """CIEDE2000 between Lab arrays a (...,3) and b (...,3), broadcasting."""
    L1, a1, b1 = a[..., 0], a[..., 1], a[..., 2]
    L2, a2, b2 = b[..., 0], b[..., 1], b[..., 2]
    C1, C2 = np.hypot(a1, b1), np.hypot(a2, b2)
    Cm = (C1 + C2) / 2
    G = .5 * (1 - np.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)))
    a1p, a2p = a1 * (1 + G), a2 * (1 + G)
    C1p, C2p = np.hypot(a1p, b1), np.hypot(a2p, b2)
    h1p = np.degrees(np.arctan2(b1, a1p)) % 360
    h2p = np.degrees(np.arctan2(b2, a2p)) % 360
    dLp, dCp = L2 - L1, C2p - C1p
    dh = h2p - h1p
    dh = np.where(dh > 180, dh - 360, np.where(dh < -180, dh + 360, dh))
    dh = np.where(C1p * C2p == 0, 0, dh)
    dHp = 2 * np.sqrt(C1p * C2p) * np.sin(np.radians(dh / 2))
    Lpm, Cpm = (L1 + L2) / 2, (C1p + C2p) / 2
    hs = h1p + h2p
    hpm = np.where(C1p * C2p == 0, hs, np.where(np.abs(h1p - h2p) <= 180, hs / 2, np.where(hs < 360, (hs + 360) / 2, (hs - 360) / 2)))
    T = 1 - .17 * np.cos(np.radians(hpm - 30)) + .24 * np.cos(np.radians(2 * hpm)) + .32 * np.cos(np.radians(3 * hpm + 6)) - .2 * np.cos(np.radians(4 * hpm - 63))
    dth = 30 * np.exp(-((hpm - 275) / 25) ** 2)
    Rc = 2 * np.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7))
    SL = 1 + .015 * (Lpm - 50) ** 2 / np.sqrt(20 + (Lpm - 50) ** 2)
    SC, SH = 1 + .045 * Cpm, 1 + .015 * Cpm * T
    RT = -np.sin(np.radians(2 * dth)) * Rc
    return np.sqrt((dLp / SL) ** 2 + (dCp / SC) ** 2 + (dHp / SH) ** 2 + RT * (dCp / SC) * (dHp / SH))


_lib = json.load(open(os.path.join(ROOT, 'tools', 'pantone-solid-coated.json')))
# leave out metallics (871–877 C), neons (801–807 C) and the pastel mixing bases (0131 C etc.)
_skip = {f'{n} C' for n in list(range(871, 878)) + list(range(801, 808))}
_lib['colors'] = [c for c in _lib['colors'] if c[0] not in _skip and not __import__('re').search(r' 0\d{3} C$', c[0])]
PMS_NAME = ['PANTONE ' + n for n, _ in _lib['colors']]
PMS_HEX = [h for _, h in _lib['colors']]
PMS_LAB = srgb_to_lab(np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in PMS_HEX]))


def nearest_pms(lab):
    d = de2000(np.asarray(lab)[:, None], PMS_LAB[None])
    j = d.argmin(1)
    return j, d[np.arange(len(j)), j]


def kmeans(X, k, rng, it=40):
    C = [X[rng.integers(len(X))]]
    for _ in range(k - 1):
        d = np.min(((X[:, None] - np.array(C)[None]) ** 2).sum(2), 1)
        C.append(X[rng.choice(len(X), p=d / d.sum())])
    C = np.array(C)
    for _ in range(it):
        lab = ((X[:, None] - C[None]) ** 2).sum(2).argmin(1)
        N = np.array([X[lab == j].mean(0) if (lab == j).any() else C[j] for j in range(k)])
        if np.allclose(N, C, atol=.05): break
        C = N
    return C, lab


def shares(Lf, idx):
    """Assign every pixel to the closest of the chosen Pantone colors."""
    P = PMS_LAB[idx]
    g = np.concatenate([((Lf[s:s + 200000, None] - P[None]) ** 2).sum(2).argmin(1) for s in range(0, len(Lf), 200000)])
    return np.bincount(g, minlength=len(idx)) / len(Lf)


def palette(path):
    im = Image.open(path)
    if im.format == 'JPEG': im.draft('RGB', (1600, 1600))
    icc = im.info.get('icc_profile')
    im = im.convert('RGB'); im.thumbnail((1100, 1100), Image.LANCZOS)
    if icc:  # e.g. Display P3 photos: convert to sRGB, the space Pantone's values are in
        im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'),
                                       renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC, outputMode='RGB')
    Lf = srgb_to_lab(np.asarray(im, float).reshape(-1, 3))
    rng = np.random.default_rng(7)
    S = Lf[rng.choice(len(Lf), min(len(Lf), 80000), replace=False)]

    # 1) the broad colors: many small groups so nothing visible gets averaged away
    cand = []
    C, lab = kmeans(S, 28, rng)
    for j in range(len(C)):
        m = np.where(lab == j)[0]
        if not len(m): continue
        near = m[np.argsort(((S[m] - C[j]) ** 2).sum(1))[:max(1, len(m) // 5)]]
        cand.append(np.median(S[near], 0))

    # 2) small vivid details, found by hue, so a tiny
    #    red boat can't get lumped in with a big blue sky
    pc = np.hypot(Lf[:, 1], Lf[:, 2]); V = np.where(pc > ACCENT_CHROMA)[0]
    if len(V):
        hue = (np.degrees(np.arctan2(Lf[V, 2], Lf[V, 1])) % 360 // 15).astype(int)
        for b in range(24):
            m = V[hue == b]
            if len(m) / len(Lf) < ACCENT_SHARE: continue
            cand.append(np.median(Lf[m], 0))
            if len(m) > 2000:  # a big vivid area may hold a light and a dark version
                Lm = Lf[m, 0]
                for part in (m[Lm < np.percentile(Lm, 30)], m[Lm > np.percentile(Lm, 70)]):
                    cand.append(np.median(Lf[part], 0))

    # 3) every pixel goes to its closest photo color; each photo color is
    #    matched to its closest Pantone chip (CIEDE2000)
    cand = np.array(cand)
    chip, err = nearest_pms(cand)
    vivid = np.hypot(cand[:, 1], cand[:, 2])  # judged on the photo's color, not the chip's

    def tally(alive):
        """share of the frame and vividness per Pantone chip, using only live photo colors"""
        a = np.where(alive)[0]
        g = np.concatenate([((Lf[s:s + 200000, None] - cand[a][None]) ** 2).sum(2).argmin(1) for s in range(0, len(Lf), 200000)])
        per = np.bincount(g, minlength=len(a)) / len(Lf)
        sh, vv = {}, {}
        for k, c in enumerate(a):
            sh[chip[c]] = sh.get(chip[c], 0) + per[k]; vv[chip[c]] = max(vv.get(chip[c], 0), vivid[c])
        return sh, vv

    alive = np.ones(len(cand), bool)
    sh, vv = tally(alive)

    # 4) chips that are practically the same color fold into the bigger one
    keep = []
    for j in sorted(sh, key=lambda j: -sh[j]):
        twin = next((k for k in keep if de2000(PMS_LAB[j], PMS_LAB[k]) < MERGE_DE), None)
        if twin is None: keep.append(j)
        else: chip[chip == j] = twin
    sh, vv = tally(alive)

    # 5) keep what's actually visible: real coverage, or a vivid accent
    def visible(j): return sh[j] >= MIN_SHARE or (vv[j] >= ACCENT_CHROMA and sh[j] >= ACCENT_SHARE)
    alive &= np.array([visible(chip[c]) for c in range(len(cand))])
    sh, vv = tally(alive)

    # 6) too many? drop the smallest plain color closest to a neighbor, keep accents
    while len(sh) > MAX_SWATCHES:
        js = list(sh)
        def cost(j):
            near = min(de2000(PMS_LAB[j], PMS_LAB[o]) for o in js if o != j)
            return near * (1 + 30 * sh[j]) * (3 if vv[j] >= ACCENT_CHROMA else 1)
        alive &= chip != min(js, key=cost)
        sh, vv = tally(alive)

    out = sorted(sh.items(), key=lambda t: PMS_LAB[t[0], 0])
    palette.err = float(np.median(err[alive]))  # typical ΔE00 between photo color and its Pantone match
    return [[PMS_HEX[j], max(1, int(round(s * 100))), PMS_NAME[j]] for j, s in out]


if __name__ == '__main__':
    p = os.path.join(ROOT, 'tools', 'base.json'); base = json.load(open(p))
    for r in base:
        pal = palette(os.path.join(ROOT, r['src'].lstrip('/')))
        r['palette'] = [[h, s] for h, s, _ in pal]
        r['pms'] = [n for _, _, n in pal]
        print(f"{r['title'][:26]:26s} {len(pal):2d} ΔE {palette.err:4.1f}  " + ' | '.join(f"{n[8:]} {s}%" for _, s, n in pal))
    json.dump(base, open(p, 'w'), indent=0)
