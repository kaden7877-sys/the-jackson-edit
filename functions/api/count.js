// 90s visitor counter. Needs a KV namespace bound to this Pages project as COUNTER
// (or a D1 database bound as DB). Without a binding it answers 503 and the counter stays hidden.
const H = { 'content-type': 'application/json', 'cache-control': 'no-store' };

export async function onRequest({ request, env }) {
  if (request.method !== 'GET' && request.method !== 'POST') return new Response(null, { status: 405 });
  const hit = request.method === 'POST';
  try {
    let n;
    if (env.DB) {
      await env.DB.prepare('CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, n INTEGER NOT NULL)').run();
      if (hit) {
        const r = await env.DB.prepare("INSERT INTO hits (k, n) VALUES ('site', 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n").first();
        n = r.n;
      } else {
        const r = await env.DB.prepare("SELECT n FROM hits WHERE k = 'site'").first();
        n = r ? r.n : 0;
      }
    } else if (env.COUNTER) {
      n = parseInt(await env.COUNTER.get('site'), 10) || 0;
      if (hit) { n += 1; await env.COUNTER.put('site', String(n)); }
    } else {
      return new Response('{"off":true}', { status: 503, headers: H });
    }
    return new Response(JSON.stringify({ n }), { headers: H });
  } catch (e) {
    return new Response('{"off":true}', { status: 503, headers: H });
  }
}
