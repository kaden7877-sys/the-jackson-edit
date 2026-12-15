#!/usr/bin/env python3
"""Builds the photo pages, field notes and studio pages for The Jackson Edit.

Run from the repo root:  python3 tools/build.py
Edit tools/stories.json (stories), tools/places.json (locations, cameras you
supply by hand) and tools/content.py (notes and studio pages), then re-run.
"""
import json, os, re, html, datetime
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = os.path.join(ROOT, 'tools')
V = open(os.path.join(ROOT, 'index.html')).read()
VER = re.search(r'style\.css\?v=(\d+)', V).group(1)
JSVER = re.search(r'site\.js\?v=(\d+)', V).group(1)
SITE = 'https://thejacksonedit.co'
FAA = 'https://fineartamerica.com/profiles/kaden-jackson'

base = json.load(open(f'{T}/base.json'))
stories = json.load(open(f'{T}/stories.json'))
exif = json.load(open(f'{T}/exif.json'))
places = json.load(open(f'{T}/places.json'))
import importlib.util
spec = importlib.util.spec_from_file_location('content', f'{T}/content.py'); C = importlib.util.module_from_spec(spec); spec.loader.exec_module(C)

e = html.escape

# ---------- photo records ----------
photos = []
for p in base:
    s = stories[p['src']]
    r = dict(p); r.update(s)
    r.setdefault('collection', p.get('collection'))
    over = places.get(r['slug'], {})
    r['orig_title'] = r['title']
    r['title'] = over.get('title', r['title'])
    r['orig_alt'] = r['alt']
    r['alt'] = over.get('alt', r['alt'])
    r['place'] = over.get('place')
    x = exif.get(s.get('orig') or '', None)
    if x: x = dict(x)
    if over.get('camera'):
        x = x or {}
        x['camera'] = over['camera']
        if over.get('lens'): x['lens'] = over['lens']
    r['x'] = x
    r['url'] = f"/photo/{r['slug']}"
    photos.append(r)

# ---------- helpers ----------
def tod(h, m):
    t = h + m / 60
    if t < 7: return 'Around sunrise'
    if t < 8.5: return 'Early morning'
    if t < 10.5: return 'Mid-morning'
    if t < 11.5: return 'Late morning'
    if t < 12.5: return 'High noon'
    if t < 14: return 'Early afternoon'
    if t < 16: return 'Afternoon'
    if t < 17.25: return 'Late afternoon'
    if t < 19.5: return 'Golden hour'
    return 'Evening'

def when(x):
    if not x or not x.get('date'): return None
    d = datetime.datetime.strptime(x['date'], '%Y:%m:%d %H:%M:%S')
    clock = d.strftime('%I:%M %p').lstrip('0').lower()
    return dict(label=tod(d.hour, d.minute), clock=clock, day=d.strftime('%B %-d, %Y'), month=d.strftime('%B'), iso=d.strftime('%Y-%m-%d'), d=d)

def explain(x):
    """Plain-English notes on what the settings did."""
    out = []
    f = x.get('f'); fl35 = x.get('fl35'); sh = x.get('shutter', '')
    den = int(sh.split('/')[1]) if sh.startswith('1/') else 1
    if f and f <= 2.8: out.append(f'At f/{f:g} the lens is wide open, so only a thin slice is sharp and the background melts away.')
    elif f and f >= 14: out.append(f'At f/{f:g} the lens is stopped way down, which keeps more in focus and turns bright points of light into small stars.')
    elif f and f >= 8: out.append(f'f/{f:g} is a classic landscape setting: sharp from near to far without losing detail to softness.')
    if den >= 1000: out.append(f'A {sh} second shutter freezes motion completely, so nothing in the frame is softened by movement or a shaky hand.')
    elif den <= 160: out.append(f'At {sh} second the shutter is slow enough that a steady hand mattered.')
    if fl35 and fl35 >= 200: out.append(f'A {fl35}mm-equivalent view is a long telephoto: it pulls distant subjects close and flattens the space between things.')
    elif fl35 and fl35 <= 30: out.append(f'A {fl35}mm-equivalent view is wide, close to what your eyes take in at a glance.')
    elif fl35 and 45 <= fl35 <= 70: out.append(f'A {fl35}mm-equivalent view is close to natural human perspective, nothing stretched or compressed.')
    if x.get('iso') and x['iso'] <= 100: out.append(f'ISO {x["iso"]} is the camera at its cleanest, with no grain added to make up for low light.')
    return out[:3]

def mp(w, h): return f"{w*h/1e6:.1f}"

NAV = '''<header class="nav" id="nav"><div class="nav-in glass">
 <a class="mark" href="/" aria-label="The Jackson Edit, home">The Jackson Edit</a>
 <nav class="links" id="links" aria-label="Main"><a href="/#portfolio">Portfolio</a><a href="/#prints">Work</a><a href="/photos">Index</a><a href="/notes/">Notes</a><a href="/about">About</a><a href="/contact">Contact</a></nav>
 <a class="btn btn-glass sm" href="/contact">Say hello</a>
 <button class="menu" id="menu" aria-label="Open menu" aria-expanded="false" aria-controls="links"><span></span><span></span></button>
</div></header>'''

FOOT = f'''<footer class="foot"><div class="wrap foot-in">
 <a class="mark" href="/">The Jackson Edit</a>
 <p>Fine art photography by Kaden Jackson · Atlantic Beach, Florida</p>
 <p class="foot-links"><a href="/#prints">Work</a><a href="/photos">Index</a><a href="/colors">Colors</a><a href="/notes/">Notes</a><a href="/about">About</a><a href="/contact">Contact</a><a class="quiet" href="{FAA}" target="_blank" rel="noopener">Prints ↗</a></p>
 <p class="sky" id="sky" hidden><i aria-hidden="true"></i><span></span></p>
 <p class="small">© Kaden Jackson. All photographs are protected by copyright. <a class="u" href="/licensing">Using a photo</a> · <a class="u" href="/faq">FAQ</a> · <a class="u" href="/press">Press</a></p>
</div></footer>'''

def head(title, desc, path, image='/img/share.jpg', ld=None, extra=''):
    full = f'{title} · The Jackson Edit' if title else 'The Jackson Edit'
    img = image if image.startswith('http') else SITE + image
    ldj = f'<script type="application/ld+json">{json.dumps(ld, separators=(",", ":"), ensure_ascii=False)}</script>\n' if ld else ''
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<link rel="canonical" href="{SITE}{path}"><meta property="og:url" content="{SITE}{path}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(full)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(full)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{img}"><meta property="og:type" content="website"><meta property="og:site_name" content="The Jackson Edit"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#F3F1EC"><meta name="color-scheme" content="light only"><meta name="format-detection" content="telephone=no">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="apple-mobile-web-app-title" content="Jackson Edit"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600&display=swap" rel="stylesheet">
{extra}<script>addEventListener('pagereveal',function(e){{if(e.viewTransition)document.documentElement.classList.add('vt')}})</script>\n{ldj}<link rel="stylesheet" href="/style.css?v={VER}"></head><body>
<a class="skip" href="#main">Skip to content</a>
<div class="aura" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
{NAV}
'''

def tail():
    return f'''{FOOT}
<a class="totop glass" id="totop" href="#main" aria-label="Back to top"><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg></a>
<script src="/site.js?v={JSVER}" defer></script></body></html>
'''

def chroma(h):
    """rough CIELAB chroma of a hex color, to spot vivid accents"""
    def lin(v):
        v /= 255; return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    r, g, b = (lin(int(h[i:i + 2], 16)) for i in (1, 3, 5))
    X, Y, Z = (.4124564 * r + .3575761 * g + .1804375 * b) / .95047, .2126729 * r + .7151522 * g + .072175 * b, (.0193339 * r + .119192 * g + .9503041 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
    return ((500 * (f(X) - f(Y))) ** 2 + (200 * (f(Y) - f(Z))) ** 2) ** .5

def swatches(pal, big=False):
    if big:  # the photo page: every color, sized by how much of the frame it covers
        return '<span class="sw big" aria-hidden="true">' + ''.join(f'<i style="background:{c};flex:{max(p, 2)}"></i>' for c, p in pal) + '</span>'
    # small previews (index, pager, related): just the main colors, kept quiet
    top = set(sorted(range(len(pal)), key=lambda k: -pal[k][1])[:7])
    return '<span class="sw" aria-hidden="true">' + ''.join(f'<i style="background:{c};flex:{max(p, 3)}"></i>' for k, (c, p) in enumerate(pal) if k in top) + '</span>'

def pms_count(r):
    """number of distinct Pantone chips matched in a photo (only real, listed Pantone colors)"""
    return len({n for n in r.get('pms', []) if n and str(n).startswith('PANTONE ')})

def pms_label(r):
    k = pms_count(r)
    return f'{k} Pantone color{"s" if k != 1 else ""}'

def chips(r, show=5):
    """main colors as chips (biggest first, plus the strongest accent); the rest behind 'more'"""
    items = sorted(zip(r['palette'], r['pms']), key=lambda t: -t[0][1])
    lead = items[:show]
    acc = [t for t in items[show:] if chroma(t[0][0]) > 30]
    if acc and not any(chroma(t[0][0]) > 30 for t in lead):
        best = max(acc, key=lambda t: chroma(t[0][0])); lead.append(best)
    rest = [t for t in items if t not in lead]
    def chip(t):
        (c, p), nm = t
        return (f'<button class="chipc" data-hex="{e(nm)}" data-c="{c}" aria-haspopup="dialog" aria-label="{e(nm)}, {c.upper()}, about {p}% of the photo. See where else it shows up">'
                f'<i style="background:{c}"></i><span>{e(nm[8:])}<small>{c.upper()}</small></span></button>')
    out = '<div class="pd-chips">' + ''.join(chip(t) for t in lead) + '</div>'
    if rest:
        out += (f'<details class="pd-more"><summary><span class="dots" aria-hidden="true">' + ''.join(f'<i style="background:{t[0][0]}"></i>' for t in rest[:6]) +
                f'</span>{len(rest)} more color{"s" if len(rest) > 1 else ""}</summary><div class="pd-chips">' + ''.join(chip(t) for t in rest) + '</div><button class="pd-less" type="button">Show fewer</button></details>')
    return out

def pms_ok(nm): return bool(nm) and str(nm).startswith('PANTONE ')
def pms_id(nm): return re.sub(r'[^a-z0-9]+', '-', nm[8:].lower()).strip('-')

def top_hex(pal, k=7):
    top = set(sorted(range(len(pal)), key=lambda j: -pal[j][1])[:k])
    return [c for j, (c, p) in enumerate(pal) if j in top]

IPHONE = [(13, '0.5x'), (24, '1x'), (48, '2x'), (100, '4x'), (200, '8x')]  # iPhone 18 Pro rear lenses, 35mm-equivalent (apple.com specs)

def fov_svg(x, w, h):
    """how wide the lens saw, next to the closest iPhone 18 Pro lens for scale"""
    import math
    fl35 = x.get('fl35') or x.get('fl')
    if not fl35: return ''
    # angle across the frame's width; 35mm-equivalent focal lengths share the 43.27mm full-frame diagonal,
    # so a 3:2 camera spans 36x24mm and a 4:3 iPhone spans 34.62x25.96mm
    horiz = w >= h
    def ang(f, four_three):
        L, S = (34.62, 25.96) if four_three else (36.0, 24.0)
        return 2 * math.degrees(math.atan((L if horiz else S) / (2 * f)))
    rf, rz = min(IPHONE, key=lambda t: abs(math.log(fl35 / t[0])))
    a, ref = ang(fl35, 'iPhone' in (x.get('camera') or '')), ang(rf, True)
    cx, cy, R = 120, 112, 100
    def wedge(deg, cls):
        t = math.radians(deg / 2)
        x1, y1 = cx - R * math.sin(t), cy - R * math.cos(t)
        x2, y2 = cx + R * math.sin(t), cy - R * math.cos(t)
        return f'<path class="{cls}" d="M{cx} {cy}L{x1:.1f} {y1:.1f}A{R} {R} 0 0 1 {x2:.1f} {y2:.1f}Z"/>'
    word = 'wide' if fl35 <= 30 else 'normal' if fl35 <= 70 else 'zoomed in'
    if fl35 > 200 * 1.12: cmp = f'Tighter than any iPhone 18 Pro lens. Its longest, the {rz} ({rf}mm), sees {ref:.0f}°.'
    elif abs(a - ref) < 1.5: cmp = f'About the same as the iPhone 18 Pro {rz} lens ({rf}mm, {ref:.0f}°).'
    else: cmp = f'Closest iPhone 18 Pro lens: {rz} ({rf}mm), {ref:.0f}°.'
    return (f'<figure class="fov"><svg viewBox="0 0 240 122" role="img" aria-label="The lens saw {a:.0f} degrees across. {e(cmp)}">'
            f'{wedge(ref, "fov-ref")}{wedge(a, "fov-lens")}<circle cx="{cx}" cy="{cy}" r="3.5"/></svg>'
            f'<figcaption><b>{a:.0f}°</b> across the frame, {word}<span><i class="k-lens"></i>This lens <i class="k-ref"></i>iPhone 18 Pro {rz}</span><em class="fov-cmp">{e(cmp)}</em></figcaption></figure>')

MAPS = json.load(open(f'{T}/maps.json'))
SPOT = {'Atlantic Beach, FL': ('nefl', (-81.3987, 30.3344)), 'Mayport, FL': ('nefl', (-81.432, 30.3936)),
        'Jacksonville, FL': ('nefl', (-81.6557, 30.3322)), 'Northeast Florida': ('nefl', None),
        'U.S. Virgin Islands': ('usvi', None), 'St. John, U.S. Virgin Islands': ('usvi', (-64.73, 18.335)),
        'Manitou Springs, CO': ('co', (-104.917, 38.857))}
CTX = {  # nearby places for context: (label, lon, lat, kind) kind: town | water | peak
 'nefl': [('Atlantic Beach', -81.3987, 30.3344, 'town'), ('Mayport', -81.432, 30.3936, 'town'), ('Jacksonville', -81.6557, 30.3322, 'town'),
          ('Jacksonville Beach', -81.3931, 30.2858, 'town'), ('St. Johns River', -81.585, 30.392, 'water')],
 'usvi': [('St. Thomas', -64.95, 18.392, 'isle'), ('St. John', -64.735, 18.375, 'isle'), ('Charlotte Amalie', -64.931, 18.3419, 'town'), ('Cruz Bay', -64.7945, 18.3307, 'town')],
 'co':   [('Denver', -104.9903, 39.7392, 'town'), ('Pikes Peak', -105.0442, 38.8409, 'peak'), ('Grand Junction', -108.5506, 39.0639, 'town'),
          ('Durango', -107.8801, 37.2753, 'town'), ('Fort Collins', -105.0844, 40.5853, 'town')],
}
SEA = {'nefl': ('Atlantic Ocean', .965, .9), 'usvi': ('Caribbean Sea', .5, .9)}

def where_map(place):
    """a small drawn map: real coastline, one dot (or none, when the place is a whole area)"""
    import math
    if place not in SPOT: return ''
    reg, pt = SPOT[place]; m = MAPS[reg]
    x0, y0, x1, y1 = m['bb']; k = math.cos(math.radians((y0 + y1) / 2)); s = m['w'] / ((x1 - x0) * k)
    f = lambda x, y: ((x - x0) * k * s, (y1 - y) * s)
    w, h = m['w'], m['h']; sea = reg in SEA
    g = [f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="Map of {e(m["name"])}{", marking " + e(place) if pt else ""}">',
         '<defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 3.5H7" class="wm-h"/></pattern></defs>']
    if sea: g.append(f'<rect width="{w}" height="{h}" class="wm-sea"/><rect width="{w}" height="{h}" fill="url(#hatch)"/>')
    g.append(f'<path class="wm-land{" solo" if not sea else ""}" d="{m["land"]}"/>')
    if sea:
        t, fx, fy = SEA[reg]; g.append(f'<text x="{w*fx:.0f}" y="{h*fy:.0f}" class="wm-t"{" text-anchor=\"end\"" if fx > .7 else ""}>{t}</text>')
    for nm, lo, la, kind in CTX.get(reg, []):
        if place.startswith(nm): continue
        px, py = f(lo, la)
        if pt:
            sx, sy = f(*pt)
            if kind != 'peak' and abs(px - sx) < 18 and abs(py - sy) < 12: continue
        right = px < w * .62 and not (kind == 'peak' and pt)
        tx = px + (7 if right else -7); anc = '' if right else ' text-anchor="end"'
        if kind == 'town': g.append(f'<circle class="wm-c" cx="{px:.1f}" cy="{py:.1f}" r="2.4"/><text class="wm-l" x="{tx:.1f}" y="{py + 4:.1f}"{anc}>{e(nm)}</text>')
        elif kind == 'peak': g.append(f'<path class="wm-pk" d="M{px:.1f} {py - 5:.1f}l5 8h-10z"/><text class="wm-l" x="{tx:.1f}" y="{py + 4:.1f}"{anc}>{e(nm)}</text>')
        elif kind == 'isle': g.append(f'<text class="wm-l wm-isle" x="{px:.1f}" y="{py:.1f}" text-anchor="middle">{e(nm)}</text>')
        else: g.append(f'<text class="wm-l wm-w" x="{px:.1f}" y="{py:.1f}" text-anchor="middle">{e(nm)}</text>')
    if pt:
        cx, cy = f(*pt); g.append(f'<circle class="wm-ring" cx="{cx:.1f}" cy="{cy:.1f}" r="9"/><circle class="wm-dot" cx="{cx:.1f}" cy="{cy:.1f}" r="4.5"/>')
    g.append('</svg>')
    lat, lon = pt[1] if pt else None, pt[0] if pt else None
    coord = f'{abs(lat):.2f}° {"N" if lat >= 0 else "S"}, {abs(lon):.2f}° {"W" if lon < 0 else "E"}' if pt else 'Somewhere in here'
    credit = '<small>Map data © OpenStreetMap contributors</small>' if m['osm'] else ''
    return (f'<section class="pd-map rv"><p class="eyebrow">Where it was shot</p><figure class="wm">{"".join(g)}'
            f'<figcaption><b>{e(place)}</b><span>{coord}</span>{credit}</figcaption></figure></section>')

def write(rel, s):
    p = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(s)

# ---------- photo pages ----------
order = photos  # portfolio first, then work, as on the home page
n = len(order)
# color thread: every Pantone chip -> the photos it shows up in
thread = {}
for r in order:
    for (c, p), nm in zip(r['palette'], r['pms']):
        if not pms_ok(nm): continue
        lst = thread.setdefault(nm, {'hex': c, 'ph': []})
        if any(q[0] == r['url'] for q in lst['ph']): lst['ph'][[q[0] for q in lst['ph']].index(r['url'])][2] += p; continue
        lst['ph'].append([r['url'], r['title'], p, top_hex(r['palette'])])
for v in thread.values(): v['ph'].sort(key=lambda q: -q[2])
def jattr(o): return json.dumps(o, separators=(',', ':'), ensure_ascii=False).replace('</', '<\\/')
for i, r in enumerate(order):
    prv, nxt = order[i - 1], order[(i + 1) % n]
    x = r['x']; w = when(x) if x else None
    rows = []
    if x:
        rows.append(('Camera', x.get('camera')))
        if x.get('lens'): rows.append(('Lens', x['lens']))
        if x.get('fl'):
            eq = f" <small>({x['fl35']}mm full-frame equiv.)</small>" if x.get('fl35') and x['fl35'] != x['fl'] else ''
            rows.append(('Focal length', f"{x['fl']}mm{eq}"))
        if x.get('f'): rows.append(('Aperture', f"f/{x['f']:g}"))
        if x.get('shutter'): rows.append(('Shutter', f"{x['shutter']} sec"))
        if x.get('iso'): rows.append(('ISO', str(x['iso'])))
    if w:
        rows.append(('Time of day', w['label']))
        rows.append(('Month', w['month']))
    if r.get('place'): rows.append(('Place', e(r['place'])))
    rows.append(('Collection', e(r['collection'])))
    orient = 'Square' if abs(r['w'] - r['h']) < 20 else ('Vertical' if r['h'] > r['w'] else 'Horizontal')
    rows.append(('Format', orient))
    spec = ''.join(f'<div><dt>{k}</dt><dd>{v if k in ("Focal length","Month","Place","Collection") else e(str(v)) if v else "—"}</dd></div>' for k, v in rows)
    notes = []
    expl = ''
    if notes:
        expl = '<section class="pd-why rv"><p class="eyebrow">The settings, in plain English</p><ul>' + ''.join(f'<li>{e(t)}</li>' for t in notes) + '</ul></section>'
    pal = chips(r)
    related = [q for q in order if q is not r and q['collection'] == r['collection']][:4]
    rel = ''.join(f'<li><a href="{q["url"]}">{swatches(q["palette"])}<b>{e(q["title"])}</b></a></li>' for q in related)
    buy = ''
    if r.get('faa'):
        buy = f'<p class="pd-print"><a class="u" href="{e(r["faa"])}" target="_blank" rel="noopener">Available as a print ↗</a></p>'
    ld = {"@context": "https://schema.org", "@type": "Photograph", "name": r['title'], "description": r['story'],
          "url": SITE + r['url'], "image": SITE + r['src'], "creator": {"@type": "Person", "name": "Kaden Jackson", "url": SITE + "/"},
          "copyrightHolder": {"@type": "Person", "name": "Kaden Jackson"}, "creditText": "Kaden Jackson / The Jackson Edit",
          "license": SITE + "/licensing", "acquireLicensePage": SITE + "/licensing", "genre": r['collection']}
    if r.get('place'): ld["contentLocation"] = {"@type": "Place", "name": r['place']}
    if x and x.get('camera'):
        ld["exifData"] = [{"@type": "PropertyValue", "name": k, "value": v} for k, v in
                          [("Camera", x.get('camera')), ("Lens", x.get('lens')), ("Aperture", f"f/{x['f']:g}" if x.get('f') else None),
                           ("Exposure", x.get('shutter')), ("ISO", x.get('iso')), ("Focal length", f"{x['fl']}mm" if x.get('fl') else None)] if v]
    desc = r['story'] + ' Photo by Kaden Jackson.'
    pv = ';'.join(f'--p{j+1}:{c}' for j, (c, _) in enumerate(sorted(r['palette'], key=lambda t: -t[1])[:3]))
    tags = ' · '.join(e(t) for t in filter(None, [r.get('place'), w['month'] if w else None, (x or {}).get('camera')]))
    page = head(r['title'], desc, r['url'], r['src'], ld, f'<link rel="preload" as="image" href="{r["src"]}" fetchpriority="high">\n').replace('<body>', f'<body class="pd-page" style="{pv}">') + f'''<main id="main" class="pd">
<figure class="pd-hero" id="pdh"><img src="{r['src']}" width="{r['w']}" height="{r['h']}" alt="{e(r['alt'])}" fetchpriority="high" decoding="async"><p class="tidbit" id="tbh" aria-hidden="true">{e(r['story'])}</p></figure>
<div class="wrap pd-body">
 <div class="pd-main">
  <p class="eyebrow pd-in" style="--k:0"><a href="/photos">Index</a> · {e(r['collection'])} · {i+1:02d} / {n}</p>
  <h1 class="pd-in" style="--k:1">{e(r['title'])}</h1>
  {f'<p class="pd-tags glass pd-in" style="--k:2">{tags}</p>' if tags else ''}
  <p class="pd-story pd-in" style="--k:3">{e(r['story'])}</p>
  {buy}
  {expl}
  <section class="pd-pal rv"><div class="pd-pal-h"><p class="eyebrow">Palette</p><p class="pd-lib"><b class="pd-count">{pms_label(r)}</b> · Solid Coated</p></div>{swatches(r['palette'], True)}{pal}<p class="pd-hint" aria-live="polite">Tap a color to see where else it shows up, or to copy its number. <a class="u" href="/colors">Every color on the site</a></p><script type="application/json" id="cthread">{jattr({nm: {'hex': thread[nm]['hex'], 'ph': thread[nm]['ph']} for nm in set(r['pms']) if pms_ok(nm)})}</script><p class="pd-note">Each color is matched to the closest chip in the Pantone Solid Coated guide. Screens show color differently, so check a physical Pantone guide before printing.</p></section>
  {where_map(r.get('place'))}
 </div>
 <aside class="pd-spec glass rv" aria-label="Photo details"><p class="eyebrow">{'The shot' if x else 'Details'}</p><dl>{spec}</dl>{fov_svg(x, r['w'], r['h']) if x else ''}</aside>
</div>
<nav class="wrap pd-pager" aria-label="More photographs">
 <a class="pg prev" href="{prv['url']}" rel="prev"><span class="eyebrow">Previous</span>{swatches(prv['palette'])}<b>{e(prv['title'])}</b></a>
 <a class="pg next" href="{nxt['url']}" rel="next"><span class="eyebrow">Next</span>{swatches(nxt['palette'])}<b>{e(nxt['title'])}</b></a>
</nav>
{'<section class="wrap pd-rel"><p class="eyebrow">More from ' + e(r['collection']) + '</p><ul>' + rel + '</ul></section>' if rel else ''}
</main>
''' + tail()
    write(f"photo/{r['slug']}.html", page)

# ---------- index of every photograph ----------
cols = Counter(r['collection'] for r in order)
items = []
for i, r in enumerate(order):
    x = r['x']; w = when(x) if x else None
    meta = ' · '.join(filter(None, [r['collection'], r.get('place'), (x or {}).get('camera'), w['month'] if w else None, pms_label(r)]))
    items.append(f'<li class="rv"><a href="{r["url"]}"><span class="ix-n">{i+1:02d}</span><span class="ix-t"><b>{e(r["title"])}</b><i>{e(meta)}</i></span>{swatches(r["palette"])}</a></li>')
cams = Counter((r['x'] or {}).get('camera') for r in order if r['x'])
dated = [when(r['x']) for r in order if r['x'] and r['x'].get('date')]
early = sum(1 for w in dated if w['d'].hour < 10)
idx = head('Index of photographs', f'Every photo on The Jackson Edit, with where it was taken and what it was shot on.', '/photos') + f'''<main id="main" class="wrap lst">
<header class="lst-head"><p class="eyebrow">Index</p><h1>All the <em>photos</em>.</h1>
<p>Every photo on the site in one list. Tap one for the story and the camera details. Or look through them <a class="u" href="/colors">by color</a>.</p></header>
<ol class="ix">{''.join(items)}</ol>
</main>
''' + tail()
write('photos.html', idx)

# ---------- every color ----------
import colorsys
def hls(hx): return colorsys.rgb_to_hls(*(int(hx[i:i + 2], 16) / 255 for i in (1, 3, 5)))
FAM = [('Reds', 0, 18), ('Oranges & browns', 18, 45), ('Yellows', 45, 70), ('Greens', 70, 170), ('Blues', 170, 255), ('Purples & pinks', 255, 345), ('Reds', 345, 361)]
fams = {}
for nm, v in thread.items():
    h, l, s = hls(v['hex'])
    if chroma(v['hex']) < 7 or l < .08 or l > .95: fam = 'Grays, blacks & whites'
    else:
        hd = h * 360; fam = next(f for f, a, b in FAM if a <= hd < b)
    fams.setdefault(fam, []).append((nm, v, h, l))
order_f = ['Reds', 'Oranges & browns', 'Yellows', 'Greens', 'Blues', 'Purples & pinks', 'Grays, blacks & whites']
secs = []
for f in order_f:
    if f not in fams: continue
    lst = sorted(fams[f], key=lambda t: (round(t[2] * 36) if f != 'Grays, blacks & whites' else 0, -t[3]))
    dots = ''.join(f'<li style="--i:{min(k, 40)}"><button class="cdot{' lt' if l > .62 else ''}" id="{pms_id(nm)}" data-hex="{e(nm)}" data-c="{v["hex"]}" style="--c:{v["hex"]}" data-k="{len(v["ph"])}" aria-haspopup="dialog" aria-label="{e(nm)}, in {len(v["ph"])} photo{"s" if len(v["ph"]) > 1 else ""}">'
                   f'{"<b>" + str(len(v["ph"])) + "</b>" if len(v["ph"]) > 1 else ""}</button></li>' for k, (nm, v, h, l) in enumerate(lst))
    secs.append(f'<section class="cf rv"><div class="cf-h"><h2>{e(f)}</h2><p>{len(lst)}</p></div><ul class="cdots">{dots}</ul></section>')
shared = sum(1 for v in thread.values() if len(v['ph']) > 1)
top = max(thread.items(), key=lambda t: len(t[1]['ph']))
cpage = head('Every color', f'All {len(thread)} Pantone colors matched across the photos on The Jackson Edit, and which photos each one shows up in.', '/colors') + f'''<main id="main" class="wrap lst">
<header class="lst-head"><p class="eyebrow">Colors</p><h1>Every <em>color</em>.</h1>
<p>Each photo's colors get matched to the closest Pantone chip. Put them all together and you get {len(thread)} colors. Tap one to see which photos it's in.</p>
<ul class="facts"><li><b>{len(thread)}</b><span>Pantone colors</span></li><li><b>{shared}</b><span>show up in more than one photo</span></li><li><b>{len(top[1]['ph'])}</b><span>photos with {e(top[0][8:])}, the most common one</span></li></ul></header>
{''.join(secs)}
<p class="pd-note cf-note">Bigger dots are in more photos. Screens show color differently, so check a physical Pantone guide before printing.</p>
<script type="application/json" id="cthread">{jattr(thread)}</script>
</main>
''' + tail()
write('colors.html', cpage)
write('offline.html', head('Offline', 'You are offline.', '/offline').replace('<head>', '<head><meta name="robots" content="noindex">', 1) + '''<main id="main" class="page wrap">
<div class="page-txt"><p class="eyebrow">Offline</p><h1>No <em>signal.</em></h1><p>Looks like you're offline. Any page and photo you've already looked at still opens, so try going back, or head home.</p>
<p class="btns"><a class="btn btn-ink" href="/">Home</a><a class="btn btn-glass" href="/photos">All the photos</a></p></div></main>
''' + tail())

# ---------- notes ----------
facts = dict(n=n, early=early, dated=len(dated), photos={r['slug']: r for r in order})
posts = C.notes(facts)
cards = []
for p in posts:
    feat = facts['photos'][p['photo']]
    fig = f'<figure class="nt-fig"><a href="{feat["url"]}"><img src="{feat["src"]}" width="{feat["w"]}" height="{feat["h"]}" alt="{e(feat["alt"])}" decoding="async"></a><figcaption><a href="{feat["url"]}">{e(feat["title"])} →</a></figcaption></figure>'
    ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p['title'], "description": p['dek'],
          "author": {"@type": "Person", "name": "Kaden Jackson", "url": SITE + "/"}, "image": SITE + feat['src'], "url": f"{SITE}/notes/{p['slug']}"}
    body = head(p['title'], p['dek'], f"/notes/{p['slug']}", feat['src'], ld) + f'''<main id="main" class="wrap nt">
<article>
<header class="nt-head"><p class="eyebrow"><a href="/notes/">Notes</a></p>
<h1>{p['title_html']}</h1><p class="nt-dek">{e(p['dek'])}</p></header>
{fig}
<div class="nt-txt">{p['body']}</div>
</article>
<nav class="nt-more" aria-label="More notes"><p class="eyebrow">More notes</p><ul>{''.join(f'<li><a href="/notes/{q["slug"]}"><b>{e(q["title"])}</b><i>{e(q["dek"])}</i></a></li>' for q in posts if q is not p)}</ul></nav>
</main>
''' + tail()
    write(f"notes/{p['slug']}.html", body)
    cards.append(f'<li class="rv"><a href="/notes/{p["slug"]}"><span class="ph" style="aspect-ratio:4/3"><img src="{feat["src"]}" alt="" loading="lazy" decoding="async"></span><span class="nl-t"><b>{e(p["title"])}</b><span>{e(p["dek"])}</span></span></a></li>')
write('notes/index.html', head('Notes', 'A few short write-ups about how some of these photos happened.', '/notes/') + f'''<main id="main" class="wrap lst">
<header class="lst-head"><p class="eyebrow">Notes</p><h1><em>Notes</em></h1>
<p>A few short write-ups about how some of these photos happened.</p></header>
<ul class="nl">{''.join(cards)}</ul>
</main>
''' + tail())

# ---------- studio pages ----------
for pg in C.pages(facts, order, cams):
    write(pg['file'], head(pg['title'], pg['desc'], pg['path'], ld=pg.get('ld')) + f'<main id="main" class="wrap st">\n{pg["body"]}\n</main>\n' + tail())

# ---------- sitemap ----------
urls = [('/', '1.0', 'monthly'), ('/photos', '0.8', 'monthly'), ('/colors', '0.6', 'monthly'),('/notes/', '0.7', 'monthly'), ('/about', '0.7', 'yearly'),
        ('/faq', '0.5', 'yearly'), ('/licensing', '0.4', 'yearly'), ('/press', '0.4', 'yearly'), ('/contact', '0.5', 'yearly')]
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
for u, pr, cf in urls: sm.append(f'  <url><loc>{SITE}{u}</loc><changefreq>{cf}</changefreq><priority>{pr}</priority></url>')
for p in posts: sm.append(f'  <url><loc>{SITE}/notes/{p["slug"]}</loc><lastmod>{p["date"]}</lastmod><priority>0.6</priority></url>')
for r in order:
    sm.append(f'  <url><loc>{SITE}{r["url"]}</loc><priority>0.6</priority><image:image><image:loc>{SITE}{r["src"]}</image:loc><image:title>{e(r["title"])}</image:title><image:caption>{e(r["alt"])}</image:caption></image:image></url>')
sm.append('</urlset>')
write('sitemap.xml', '\n'.join(sm) + '\n')

# ---------- links from the home page and shared nav/footer ----------
s = V
for r in order:
    if r['set'] == 'portfolio':
        s, k = re.subn(r'(<figure class="slide[^"]*"(?: data-mstart)? data-t=")(?:' + re.escape(e(r['orig_title'], quote=True)) + '|' + re.escape(e(r['title'], quote=True)) + r')("[^>]*?)(?: data-p="[^"]*")?(?: data-s="[^"]*")?( aria-hidden)', lambda m: m.group(1) + e(r['title'], quote=True) + m.group(2) + f' data-p="{r["url"]}" data-s="{e(r["story"], quote=True)}"' + m.group(3), s, count=1)
        assert k == 1, r['title']
        s = s.replace(f'alt="{e(r["orig_alt"], quote=True)}"', f'alt="{e(r["alt"], quote=True)}"', 1)
    else:
        s, k = re.subn(r'(<li class="card" data-tags="[^"]+")(?: data-p="[^"]*")?><a href="(?:' + re.escape(e(r['faa'], quote=True)) + '|' + re.escape(r['url']) + r')"[^>]*>',
                       lambda m: f'{m.group(1)} data-p="{r["url"]}"><a href="{r["url"]}" aria-label="{e(r["title"])}: story and details">', s, count=1)
        assert k == 1, r['title']
        s = s.replace(f'alt="{e(r["orig_alt"], quote=True)}"', f'alt="{e(r["alt"], quote=True)}"', 1)
        s = re.sub(r'(data-p="' + re.escape(r['url']) + r'"><a [^>]*>\s*<span class="ph[^"]*"[^>]*><img [^>]*?alt=")[^"]*(")', lambda m: m.group(1) + e(r['alt'], quote=True) + m.group(2), s, count=1)
        s = re.sub(r'(data-p="' + re.escape(r['url']) + r'">.*?<span class="cap"><span><b>)[^<]*(</b>)', lambda m: m.group(1) + e(r['title'], quote=False) + m.group(2), s, count=1, flags=re.S)
s = s.replace('<p id="rt" class="title"', '<p id="rt" class="title"')
s = re.sub(r'<p class="title" id="rt" aria-live="polite">(?:<a[^>]*>)?([^<]*)(?:</a>)?</p>', lambda m: f'<p class="title" id="rt" aria-live="polite"><a id="rtl" href="{order[0]["url"]}">{m.group(1)}</a></p>', s, count=1)
s = s.replace('Tap any photograph to see it larger.', 'Tap any photo for the story behind it.')
open(os.path.join(ROOT, 'index.html'), 'w').write(s)
for f in ['index.html', 'contact.html', 'thanks.html', '404.html']:
    p = os.path.join(ROOT, f); t = open(p).read()
    t = re.sub(r'<header class="nav" id="nav">.*?</header>', lambda m: NAV, t, count=1, flags=re.S)
    t = re.sub(r'<footer class="foot">.*?</footer>', lambda m: FOOT, t, count=1, flags=re.S)
    open(p, 'w').write(t)
print(f'built {n} photo pages, {len(posts)} notes, index, studio pages, sitemap')
