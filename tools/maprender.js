// Renders the "Where it was shot" maps as still images, in the site's colors.
// Map data: OpenStreetMap contributors, via OpenFreeMap / OpenMapTiles vector tiles.
// Run from the repo root:  node tools/maprender.js     (needs Playwright + network)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.dirname(__dirname);
const W = 800, H = 500;

const VIEWS = {
  'atlantic-beach': { c: [-81.405, 30.333], z: 14.1, pitch: 52, bearing: -18, spot: [-81.3987, 30.3344] },
  'mayport':        { c: [-81.425, 30.392], z: 13.6, pitch: 50, bearing: -10, spot: [-81.432, 30.3936] },
  'jacksonville':   { c: [-81.657, 30.322], z: 14.2, pitch: 55, bearing: 20, spot: [-81.6557, 30.3322] },
  'nefl':           { c: [-81.52, 30.3], z: 10.2, pitch: 35, bearing: 0 },
  'usvi':           { c: [-64.85, 18.335], z: 10.9, pitch: 40, bearing: 0 },
  'st-john':        { c: [-64.75, 18.325], z: 12.2, pitch: 45, bearing: 0, spot: [-64.73, 18.335] },
  'manitou':        { c: [-104.935, 38.845], z: 12.3, pitch: 50, bearing: 10, spot: [-104.917, 38.857] },
};
// names placed on each view (lon, lat, kind)
const LABELS = [
  ['Atlantic Beach', -81.3987, 30.3344, 'town'], ['Neptune Beach', -81.3965, 30.3119, 'town'], ['Jacksonville Beach', -81.3931, 30.2858, 'town'],
  ['Mayport', -81.432, 30.3936, 'town'], ['Jacksonville', -81.6557, 30.3322, 'town'], ['St. Augustine', -81.3124, 29.8947, 'town'],
  ['Fernandina Beach', -81.4626, 30.6697, 'town'], ['St. Johns River', -81.5,30.405, 'water'], ['Intracoastal Waterway', -81.437, 30.3, 'water'],
  ['Atlantic Ocean', -81.33, 30.36, 'sea'],
  ['St. Thomas', -64.955, 18.372, 'isle'], ['St. John', -64.74, 18.352, 'isle'], ['Charlotte Amalie', -64.931, 18.3419, 'town'],
  ['Cruz Bay', -64.7945, 18.3307, 'town'], ['Coral Bay', -64.712, 18.345, 'town'], ['Caribbean Sea', -64.86, 18.255, 'sea'],
  ['Manitou Springs', -104.917, 38.857, 'town'], ['Colorado Springs', -104.8214, 38.8339, 'town'], ['Pikes Peak', -105.0442, 38.8409, 'peak'],
  ['Garden of the Gods', -104.879, 38.876, 'park'],
];

const C = { land: '#f3eee5', res: '#efe8dc', water: '#9fc4d2', waterDeep: '#8fb9c9', wet: '#dfe5cf', green: '#d8e4c6', wood: '#cfdcbc',
            sand: '#f5ead0', bld: '#ebe4d8', bldTop: '#f6f1e8', road: '#ffffff', roadCase: '#d8ccb6', minor: '#fdfbf7', path: '#e6dccb' };
const lw = (a, b) => ['interpolate', ['exponential', 1.5], ['zoom'], 9, a, 16, b];
const style = {
  version: 8,
  light: { anchor: 'viewport', color: '#fff8ee', intensity: .28, position: [1.2, 210, 40] },
  sources: { omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': C.land } },
    { id: 'res', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: ['in', ['get', 'class'], ['literal', ['residential', 'suburb', 'neighbourhood']]], paint: { 'fill-color': C.res } },
    { id: 'wood', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': C.wood, 'fill-opacity': .85 } },
    { id: 'green', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['grass', 'farmland', 'scrub']]], paint: { 'fill-color': C.green, 'fill-opacity': .75 } },
    { id: 'wet', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'wetland'], paint: { 'fill-color': C.wet } },
    { id: 'sand', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'sand'], paint: { 'fill-color': C.sand } },
    { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-color': C.green, 'fill-opacity': .8 } },
    { id: 'water-edge', type: 'line', source: 'omt', 'source-layer': 'water', paint: { 'line-color': '#c3dbe3', 'line-width': lw(1, 6), 'line-blur': lw(1, 5) } },
    { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': C.water, 'fill-antialias': true } },
    { id: 'waterway', type: 'line', source: 'omt', 'source-layer': 'waterway', layout: { 'line-cap': 'round' }, paint: { 'line-color': C.water, 'line-width': lw(.6, 4) } },
    { id: 'path', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 13, filter: ['in', ['get', 'class'], ['literal', ['path', 'track']]], paint: { 'line-color': C.path, 'line-width': lw(.3, 1.2), 'line-dasharray': [2, 1.5] } },
    { id: 'minor-case', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', ['minor', 'service', 'tertiary']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#e9e0d0', 'line-width': lw(.4, 7) } },
    { id: 'minor', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', ['minor', 'service', 'tertiary']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.minor, 'line-width': lw(.25, 5.5) } },
    { id: 'major-case', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.roadCase, 'line-width': lw(1.2, 13) } },
    { id: 'major', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.road, 'line-width': lw(.7, 10) } },
    { id: 'bld', type: 'fill-extrusion', source: 'omt', 'source-layer': 'building', minzoom: 12.5,
      paint: { 'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 6], 0, C.bld, 60, C.bldTop],
               'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': .92 } },
  ],
};

(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2, userAgent: 'thejacksonedit.co map renderer (one-time static render)' });
  pg.on('pageerror', e => console.log('page error', e.message));
  await pg.setContent(`<!doctype html><html><head><link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet">
    <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script><style>html,body,#m{margin:0;width:${W}px;height:${H}px}</style></head><body><div id="m"></div></body></html>`);
  await pg.waitForFunction(() => window.maplibregl);
  const out = {};
  fs.mkdirSync(path.join(ROOT, 'img/maps'), { recursive: true });
  for (const [key, v] of Object.entries(VIEWS)) {
    const pts = await pg.evaluate(async ({ style, v, LABELS }) => {
      if (window.map) window.map.remove();
      const map = window.map = new maplibregl.Map({ container: 'm', style, center: v.c, zoom: v.z, pitch: v.pitch || 0, bearing: v.bearing || 0, maxPitch: 70, interactive: false, attributionControl: false, fadeDuration: 0, preserveDrawingBuffer: true });
      await new Promise(r => map.once('idle', r));
      await new Promise(r => setTimeout(r, 400));
      const b = map.getBounds();
      const sp = v.spot ? map.project(v.spot) : null;
      return { bounds: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], spot: sp ? [+sp.x.toFixed(1), +sp.y.toFixed(1)] : null,
               labels: LABELS.map(([n, lo, la, k]) => { const p = map.project([lo, la]); return [n, +p.x.toFixed(1), +p.y.toFixed(1), k, lo, la]; })
                             .filter(l => l[1] > 12 && l[1] < 788 && l[2] > 70 && l[2] < 488) };
    }, { style, v, LABELS });
    const png = path.join(ROOT, `img/maps/${key}.png`);
    await pg.screenshot({ path: png });
    out[key] = { ...pts, center: v.c, zoom: v.z, pitch: v.pitch || 0, w: W, h: H };
    console.log(key, pts.labels.map(l => l[0]).join(', '));
  }
  // projection helper data for the build: web mercator at the view's zoom/center
  fs.writeFileSync(path.join(ROOT, 'tools/mapviews.json'), JSON.stringify(out, null, 1));
  await br.close();
})();
