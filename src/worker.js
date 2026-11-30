/**
 * Sirve el sitio estático de dist/ y avisa al celular (ntfy) cuando alguien abre una página.
 *
 * Variables (en Cloudflare → Worker → Settings → Variables and Secrets):
 *   NTFY_TOPIC  (Secret)  Nombre del tema de ntfy al que estás suscrito en el celular.
 *   NTFY_TOKEN  (Secret, opcional)  Token de una cuenta de ntfy.sh (tk_...). Sin token ntfy limita por IP,
 *               y las IPs de Cloudflare son compartidas: algunos avisos se pierden.
 *
 * Enlaces por persona:  https://…/?p=dra-elizabeth  → el aviso dice "Abrió: dra-elizabeth".
 * Para no avisarte de tus propias visitas abre una vez:  https://…/?yo=1  (se recuerda 1 año en ese navegador).
 */

const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|slack|discord|skype|vkshare|embedly|pinterest|linkedin|quora|redditbot|bingpreview|headless|lighthouse|curl|wget|python|node-fetch|axios|go-http|java\/|okhttp/i;
const REPEAT_MIN = 30; // no repetir el aviso del mismo navegador antes de 30 min

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Marca "soy yo": silencia los avisos en este navegador
    if (url.searchParams.has('yo')) {
      url.searchParams.delete('yo');
      return new Response(null, {
        status: 302,
        headers: {
          Location: url.pathname + url.search,
          'Set-Cookie': 'eb_me=1; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax',
        },
      });
    }

    // Diagnóstico: /?aviso-test=1 envía un aviso de prueba y muestra el resultado (no revela el tema)
    if (url.searchParams.has('aviso-test')) {
      if (!env.NTFY_TOPIC) return Response.json({ ok: false, error: 'Falta la variable NTFY_TOPIC en este Worker' });
      url.searchParams.delete('aviso-test');
      url.searchParams.set('p', 'prueba');
      try {
        const r = await notify(env, request, url, request.headers.get('user-agent') || '');
        return Response.json({ ok: r.ok, ntfy_status: r.status, ntfy_body: (await r.text()).slice(0, 300) });
      } catch (e) {
        return Response.json({ ok: false, error: String(e) });
      }
    }

    const res = await env.ASSETS.fetch(request);

    const type = res.headers.get('content-type') || '';
    if (request.method !== 'GET' || res.status !== 200 || !type.includes('text/html')) return res;

    const ua = request.headers.get('user-agent') || '';
    const cookies = request.headers.get('cookie') || '';
    const prefetch = /prefetch|prerender/i.test(
      (request.headers.get('purpose') || '') + (request.headers.get('sec-purpose') || '')
    );
    if (!ua || BOTS.test(ua) || prefetch || cookies.includes('eb_me=1') || cookies.includes('eb_seen=1')) return res;

    if (env.NTFY_TOPIC) ctx.waitUntil(notify(env, request, url, ua).catch((e) => console.log('ntfy fallo', String(e))));

    const out = new Response(res.body, res);
    out.headers.append('Set-Cookie', `eb_seen=1; Path=/; Max-Age=${REPEAT_MIN * 60}; Secure; HttpOnly; SameSite=Lax`);
    return out;
  },
};

async function notify(env, request, url, ua) {
  const cf = request.cf || {};
  const who = url.searchParams.get('p');
  const page = url.pathname.replace(/^\/$/, '/ (inicio)');
  const place = [cf.city, cf.country].filter(Boolean).join(', ') || 'ubicación desconocida';
  const hour = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  }).format(new Date());
  let ref = request.headers.get('referer') || '';
  try { if (ref) ref = new URL(ref).hostname; } catch { ref = ''; }

  const lines = [
    who ? `Abrió: ${who}` : null,
    `Página: ${page}`,
    `Desde: ${place}`,
    `Dispositivo: ${device(ua)}`,
    ref && ref !== url.hostname ? `Llegó desde: ${ref}` : null,
    `Hora: ${hour}`,
  ].filter(Boolean);

  const headers = { 'Content-Type': 'application/json' };
  if (env.NTFY_TOKEN) headers.Authorization = `Bearer ${env.NTFY_TOKEN}`;
  const body = JSON.stringify({
    topic: env.NTFY_TOPIC,
    title: who ? `${who} abrió la demo Dra. Elizabeth Bravo` : 'Abrieron la demo Dra. Elizabeth Bravo',
    message: lines.join('\n'),
    tags: ['eyes'],
    click: url.origin + url.pathname,
  });
  const send = () => fetch('https://ntfy.sh/', { method: 'POST', headers, body });
  let r = await send();
  // Límite por IP compartida (429) o fallo del servidor: un reintento suele salir por otra IP
  if (r.status === 429 || r.status >= 500) {
    await new Promise((ok) => setTimeout(ok, 800));
    r = await send();
  }
  if (!r.ok) console.log('ntfy error', r.status, await r.clone().text());
  return r;
}

function device(ua) {
  const os = /iPhone/.test(ua) ? 'iPhone'
    : /iPad/.test(ua) ? 'iPad'
    : /Android/.test(ua) ? (/Mobile/.test(ua) ? 'Android' : 'Tablet Android')
    : /Windows/.test(ua) ? 'Windows'
    : /Mac OS X|Macintosh/.test(ua) ? 'Mac'
    : /Linux/.test(ua) ? 'Linux' : 'otro';
  const br = /Edg\//.test(ua) ? 'Edge'
    : /OPR\/|Opera/.test(ua) ? 'Opera'
    : /SamsungBrowser/.test(ua) ? 'Samsung'
    : /Instagram/.test(ua) ? 'Instagram'
    : /FBAN|FBAV/.test(ua) ? 'Facebook'
    : /CriOS|Chrome\//.test(ua) ? 'Chrome'
    : /FxiOS|Firefox\//.test(ua) ? 'Firefox'
    : /Safari\//.test(ua) ? 'Safari' : '';
  return br ? `${os} · ${br}` : os;
}
