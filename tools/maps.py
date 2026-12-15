import json,math,sys
from shapely.geometry import shape,box,LineString,MultiLineString,Polygon,MultiPolygon,mapping
from shapely.ops import unary_union,polygonize,split
G='/tmp/claude-0/s/880819664540/scratchpad/geo/'
def topo(path,obj):
    t=json.load(open(path));sc,tr=t['transform']['scale'],t['transform']['translate']
    arcs=[]
    for a in t['arcs']:
        x=y=0;o=[]
        for dx,dy in a:x+=dx;y+=dy;o.append((x*sc[0]+tr[0],y*sc[1]+tr[1]))
        arcs.append(o)
    def arc(i):return arcs[i] if i>=0 else arcs[~i][::-1]
    def ring(r):
        o=[]
        for i in r:a=arc(i);o.extend(a if not o else a[1:])
        return o
    out=[]
    def geom(g):
        if g['type']=='Polygon':return Polygon(ring(g['arcs'][0]),[ring(r) for r in g['arcs'][1:]])
        if g['type']=='MultiPolygon':return MultiPolygon([(ring(p[0]),[ring(r) for r in p[1:]]) for p in g['arcs']])
        if g['type']=='GeometryCollection':return [geom(x) for x in g['geometries']]
    o=t['objects'][obj]
    if o['type']=='GeometryCollection':return [(x.get('properties',{}),geom(x)) for x in o['geometries']]
    return [({},geom(o))]
def osm(path):
    g=json.load(open(path));out=[]
    def walk(x):
        if x['type']=='GeometryCollection':[walk(y) for y in x['geometries']]
        elif x['type'] in('LineString','MultiLineString','Polygon','MultiPolygon'):out.append(shape(x))
    walk(g);return out

# ---------- build tools/maps.json ----------
# Data: Natural Earth land (world-atlas, public domain), OpenStreetMap coastlines
# (@geo-maps/earth-coastlines-100m, ODbL: credit OpenStreetMap contributors),
# U.S. Census state outlines (us-atlas, public domain).
# Run once:  npm pack world-atlas@2.0.2 us-atlas@3.0.1 @geo-maps/earth-coastlines-1km
#            @geo-maps/earth-coastlines-100m (unpack into $GEO), pip install shapely, then  GEO=... python3 tools/maps.py
import os
from shapely.validation import make_valid
G = os.environ.get('GEO', G)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'maps.json')
REG = {
 'nefl': dict(bb=(-81.78, 30.18, -81.30, 30.50), name='Northeast Florida', src='osm', smooth=.0012),
 'usvi': dict(bb=(-65.08, 18.24, -64.62, 18.44), name='U.S. Virgin Islands', src='osm', smooth=.0006),
 'co':   dict(bb=(-109.3, 36.8, -101.8, 41.2), name='Colorado', src='census'),
}
W = 400
def proj(bb):
    x0, y0, x1, y1 = bb; k = math.cos(math.radians((y0 + y1) / 2)); s = W / ((x1 - x0) * k); H = round((y1 - y0) * s)
    return (lambda x, y: ((x - x0) * k * s, (y1 - y) * s)), H
def chaikin(pts, n=2, closed=True):
    for _ in range(n):
        q = []
        m = len(pts) if closed else len(pts) - 1
        for i in range(m):
            a, b = pts[i], pts[(i + 1) % len(pts)]
            q += [(a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75)]
        if not closed: q = [pts[0]] + q + [pts[-1]]
        pts = q
    return pts
def d_of(geom, f, smooth=True):
    out = []
    def ring(cs):
        pts = [f(x, y) for x, y in cs][:-1]
        if len(pts) < 3: return
        if smooth: pts = chaikin(pts)
        out.append('M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in pts) + 'Z')
    def g(x):
        if x.is_empty: return
        if x.geom_type == 'Polygon': ring(x.exterior.coords); [ring(i.coords) for i in x.interiors]
        elif hasattr(x, 'geoms'): [g(y) for y in x.geoms]
    g(geom); return ''.join(out)
if __name__ == '__main__':
    L = []
    for _, g in topo(G + 'wa/package/land-10m.json', 'land'):
        for p in (g.geoms if hasattr(g, 'geoms') else [g]):
            if p.bounds[0] < -60 and p.bounds[2] > -110 and p.bounds[1] < 45 and p.bounds[3] > 15: L.append(make_valid(p))
    land10 = unary_union(L)
    coast = osm(G + os.environ.get('COAST', 'c100/package/map.geo.json'))
    states = topo(G + 'ua/package/states-10m.json', 'states')
    res = {}
    for name, r in REG.items():
        f, H = proj(r['bb']); x0_, y0_, x1_, y1_ = r['bb']; mx, my = (x1_ - x0_) * .06, (y1_ - y0_) * .06; bb = box(x0_ - mx, y0_ - my, x1_ + mx, y1_ + my)
        if r['src'] == 'census':
            land = [g for p, g in states if p.get('name') == 'Colorado'][0].intersection(bb); sm = False
        else:
            pad = box(r['bb'][0] - .3, r['bb'][1] - .3, r['bb'][2] + .3, r['bb'][3] + .3)
            cl = [(c.boundary if c.geom_type in ('Polygon', 'MultiPolygon') else c).intersection(pad) for c in coast if c.intersects(pad)]
            polys = [p for p in polygonize(unary_union(cl + [pad.boundary])) if land10.buffer(.005).contains(p.representative_point()) or land10.intersection(p).area > p.area * .5]
            d = r['smooth']; land = unary_union(polys).buffer(d).buffer(-2 * d).buffer(d).intersection(bb).simplify(.00025); sm = True
        res[name] = dict(bb=r['bb'], w=W, h=H, land=d_of(land, f, sm), name=r['name'], osm=r['src'] == 'osm')
    json.dump(res, open(OUT, 'w'), separators=(',', ':'))
    print({k: len(v['land']) for k, v in res.items()})
