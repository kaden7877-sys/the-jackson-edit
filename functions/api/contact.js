// Contact form → email. The destination address lives in Cloudflare
// (CONTACT_TO), never in this public repository.
const SENDER = "contact@thejacksonedit.co";
const isEmail = (s) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s);
const clean = (v, n) => String(v ?? "").replace(/\r/g, "").trim().slice(0, n);

export async function onRequestPost({ request, env }) {
  const ct = request.headers.get("content-type") || "";
  const json = ct.includes("application/json");
  const reply = (ok, error, status = 200) =>
    json
      ? Response.json(ok ? { ok: true } : { ok: false, error }, { status })
      : Response.redirect(new URL(ok ? "/thanks" : "/contact?error=1", request.url), 303);

  let d = {};
  try { d = json ? await request.json() : Object.fromEntries(await request.formData()); }
  catch { return reply(false, "Something went wrong reading the form.", 400); }

  if (d["bot-field"]) return reply(true); // quietly drop spam bots

  const name = clean(d.name, 120).replace(/\n/g, " ");
  const email = clean(d.email, 200);
  const message = clean(d.message, 5000);
  if (!name || !message || !isEmail(email))
    return reply(false, "Please add your name, a valid email address and a message.", 400);
  if (!env.EMAIL || !env.CONTACT_TO)
    return reply(false, "The contact form isn't set up yet. Please try again later.", 503);

  try {
    await env.EMAIL.send({
      from: SENDER,
      to: env.CONTACT_TO,
      replyTo: email,
      subject: `New message from ${name} · The Jackson Edit`,
      text: `${message}\n\n————\nFrom: ${name} <${email}>\nSent from the contact form on thejacksonedit.co\nReply to this email to answer ${name} directly.`,
    });
  } catch (e) {
    console.log("contact send failed", e && (e.code || e.message));
    return reply(false, "Sorry, your message couldn't be sent just now. Please try again in a moment.", 502);
  }
  return reply(true);
}

export const onRequest = ({ request }) =>
  new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
