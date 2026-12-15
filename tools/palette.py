#!/usr/bin/env python3
"""Recompute each photo's color palette, more accurately.

Works in CIELAB (how people actually see color differences), uses real pixel
colors instead of averaged ones, keeps small but striking accent colors (a red
buoy, an orange flower), and measures each color's share of the whole image.
Run from the repo root: python3 tools/palette.py  (then tools/build.py)
"""
import json, os, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def srgb_to_lab(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)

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

def palette(path, n=5, min_chroma=40, min_share=.0003, red=False, max_acc=2):
    im = Image.open(path)
    if im.format == 'JPEG': im.draft('RGB', (1600, 1600))
    im = im.convert('RGB'); im.thumbnail((1100, 1100), Image.LANCZOS)
    rgb = np.asarray(im, float).reshape(-1, 3)
    rng = np.random.default_rng(7)
    S = rgb[rng.choice(len(rgb), min(len(rgb), 60000), replace=False)]
    L = srgb_to_lab(S)
    C, lab = kmeans(L, 16, rng)
    w = np.bincount(lab, minlength=len(C)) / len(L)
    # a real pixel near each cluster centre, so swatches are colors that actually appear
    reps = []
    for j in range(len(C)):
        idx = np.where(lab == j)[0]
        if not len(idx): reps.append(None); continue
        d = ((L[idx] - C[j]) ** 2).sum(1)
        near = idx[np.argsort(d)[:max(1, len(idx) // 20)]]
        reps.append((S[near].mean(0), L[near].mean(0)))
    chroma = np.hypot(C[:, 1], C[:, 2])
    if chroma.max() < 4:  # black and white: five tones from shadows to highlights
        Lv = srgb_to_lab(rgb)[:, 0]
        q = np.percentile(Lv, np.linspace(1, 99, 10))
        for _ in range(40):
            g = np.abs(Lv[:, None] - q[None]).argmin(1)
            q = np.array([np.median(Lv[g == k]) if (g == k).any() else q[k] for k in range(len(q))])
        wt = np.bincount(g, minlength=len(q)) / len(Lv)
        ok = [k for k in range(len(q)) if wt[k] >= .004]
        keep = [min(ok, key=lambda k: q[k]), max(ok, key=lambda k: q[k])]  # deepest shadow and brightest highlight
        for k in sorted(ok, key=lambda k: -wt[k]):
            if len(keep) >= 5: break
            if all(abs(q[k] - q[o]) >= 7 for o in keep): keep.append(k)
        for k in sorted(ok, key=lambda k: -wt[k]):
            if len(keep) >= 5: break
            if k not in keep and all(abs(q[k] - q[o]) >= 4 for o in keep): keep.append(k)
        q = q[keep]; g = np.abs(Lv[:, None] - q[None]).argmin(1)
        share = np.bincount(g, minlength=len(q)) / len(Lv)
        def l2hex(l):
            y = ((l + 16) / 116) ** 3 if l > 8 else l / 903.3
            v = 12.92 * y if y <= .0031308 else 1.055 * y ** (1 / 2.4) - .055
            return '#%02x%02x%02x' % ((int(round(np.clip(v, 0, 1) * 255)),) * 3)
        return [(l2hex(l), max(1, int(round(sh * 100)))) for l, sh in sorted(zip(q, share))]
    order = [j for j in np.argsort(-w) if reps[j] is not None and w[j] > 0.004]
    pick = []
    # 1) a striking accent if the photo has one (strong colour, at least ~0.5% of the frame)
    acc = [j for j in range(len(C)) if reps[j] is not None and (chroma[j] > 35 and w[j] >= .0015) or (chroma[j] > 55 and w[j] >= .0006)]
    gray = chroma.max() < 10
    # 2) the main colours, skipping near-duplicates (ΔE < 10)
    def de(a, b): return np.sqrt(((reps[a][1] - reps[b][1]) ** 2).sum())
    for j in order:
        if len(pick) >= n: break
        if all(de(j, q) > (7 if gray else 10) for q in pick): pick.append(j)
    # look for small, vivid details separately so they can't get lost in a big cluster
    Lf = srgb_to_lab(rgb); pc = np.hypot(Lf[:, 1], Lf[:, 2]); V = np.where((Lf[:, 1] > 26) if red else (pc > min_chroma))[0]
    extra = []
    if len(V) / len(Lf) >= min_share and not gray:
        k = min(4, max(1, len(V) // 60))
        CV, lv = kmeans(Lf[V], k, rng, 25)
        for q in range(k):
            m = V[lv == q]
            if len(m) / len(Lf) < min_share: continue
            d = ((Lf[m] - CV[q]) ** 2).sum(1); near = m[np.argsort(d)[:max(1, len(m) // 10)]]
            reps.append((rgb[near].mean(0), Lf[near].mean(0))); w = np.append(w, len(m) / len(Lf))
            chroma = np.append(chroma, np.hypot(*reps[-1][1][1:])); extra.append(len(reps) - 1)
    cands = sorted(set(extra) | set(acc), key=lambda j: -chroma[j] * w[j] ** .35)
    if red: cands = sorted(extra, key=lambda j: -reps[j][1][1]) + [c for c in cands if c not in extra]
    added = 0
    for a in cands:
        if added >= max_acc: break
        if a in pick or not all(de(a, q) > (22 if q in extra or chroma[q] > 35 else 18) for q in pick): continue
        if len(pick) >= n:
            base_ = [q for q in pick if chroma[q] <= 35]
            if len(base_) <= 3: break
            # drop the main color that's closest to another one, so every swatch stays distinct
            pick.remove(min(base_, key=lambda q: min(de(q, o) for o in pick if o != q) * (1 + w[q])))
        pick.append(a); added += 1
    # make sure the brightest and darkest notable tones are there (a white wing, a deep shadow)
    for ext in (max,):
        cand = [j for j in range(len(C)) if reps[j] is not None and w[j] >= .005]
        if not cand: continue
        e_ = ext(cand, key=lambda j: reps[j][1][0])
        if e_ in pick or not all(de(e_, q) > 15 for q in pick): continue
        base_ = [q for q in pick if chroma[q] <= 35 and q not in extra]
        if len(pick) >= n and len(base_) > 3:
            pick.remove(min(base_, key=lambda q: min(de(q, o) for o in pick if o != q) * (1 + w[q])))
        if len(pick) < n: pick.append(e_)
    for j in order:  # top up if duplicates left us short
        if len(pick) >= n: break
        if j not in pick and all(de(j, q) > 5 for q in pick): pick.append(j)
    # share of the whole image each picked colour accounts for
    P = np.array([reps[j][1] for j in pick])
    share = np.bincount(((L[:, None] - P[None]) ** 2).sum(2).argmin(1), minlength=len(P)) / len(L)
    out = sorted(zip([reps[j][0] for j in pick], share, [reps[j][1][0] for j in pick]), key=lambda t: t[2])
    return [('#%02x%02x%02x' % tuple(int(round(v)) for v in np.clip(c, 0, 255)), max(1, int(round(s * 100)))) for c, s, _ in out]

if __name__ == '__main__':
    p = os.path.join(ROOT, 'tools', 'base.json'); base = json.load(open(p))
    # photos whose standout color is a tiny detail (a small boat far away) need a lower bar
    tune = {'/img/pf/ferry-full.jpg': dict(red=True, min_share=.00005, max_acc=1)}
    for r in base:
        r['palette'] = palette(os.path.join(ROOT, r['src'].lstrip('/')), **tune.get(r['src'], {}))
        print(f"{r['title'][:28]:28s}", ' '.join(f'{c}:{s}' for c, s in r['palette']))
    json.dump(base, open(p, 'w'), indent=0)
