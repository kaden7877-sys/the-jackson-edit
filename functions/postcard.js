// A shared postcard link (/postcard?p=photo-slug&sent=...) previews in texts with that postcard's own photo.
// The words on the card never go into the preview. Everything else is the plain postcard page.
export async function onRequestGet(context) {
  const res = await context.next();
  const url = new URL(context.request.url);
  const slug = url.searchParams.get('p') || '';
  if (!/^[a-z0-9-]{1,80}$/.test(slug) || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  try {
    const html = await res.clone().text();
    const m = html.match(/<script type="application\/json" id="pcdata">([\s\S]*?)<\/script>/);
    const p = m && JSON.parse(m[1]).p.find(x => x.s === slug);
    if (!p) return res;
    const sent = url.searchParams.has('sent');
    const img = url.origin + p.src;
    const title = (sent ? 'A postcard from ' + (p.pl || 'the Florida coast') : 'Send a postcard: ' + p.t) + ' · The Jackson Edit';
    const desc = sent ? `“${p.t}”, a photo by Kaden Jackson. Tap to open it and turn it over.` : null;
    const set = (sel, v) => [sel, { element(el) { el.setAttribute('content', v); } }];
    let rw = new HTMLRewriter()
      .on(...set('meta[property="og:image"]', img))
      .on(...set('meta[property="og:title"]', title))
      .on(...set('meta[property="og:url"]', url.origin + '/postcard?p=' + slug));
    if (desc) rw = rw.on(...set('meta[property="og:description"]', desc));
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.set('cache-control', 'no-cache');
    return rw.transform(new Response(html, { status: res.status, headers }));
  } catch (e) {
    return res;
  }
}
