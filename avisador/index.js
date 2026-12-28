/* Los avisos del iPhone con el logo de Hub. Corre una vez por minuto en la cuenta de Cloudflare de cada persona:
   lee los datos cifrados de su lugar en GitHub y, si un recordatorio toca y no está marcado, manda un aviso.
   Guarda solo el código, una copia chica de los recordatorios y a qué hora avisó cada uno. */
import '../web/sinc.js';
import '../web/avisos.js';
import { manda, a64 } from './push.js';
const { Avisos: AV, Sinc } = globalThis, MIN = 6e4, H = 60 * MIN;
const parte = c => { const m = String(c || '').trim().match(/H1\.([\w-]{43})\.([A-Za-z0-9-]{1,39})\.(\w{20,255})$/); return m && { k: m[1], due: m[2], tok: m[3] }; };
const gh = (c, archivo, mas = {}) => fetch(`https://api.github.com/repos/${c.due}/hub-datos/contents/${archivo}`, { ...mas, headers: { Authorization: 'Bearer ' + c.tok, Accept: 'application/vnd.github.raw+json', 'User-Agent': 'Hub', ...mas.headers } });
/* GitHub da el archivo tal cual: sin la marca de adelante queda lo cifrado */
const abre = (c, s) => Sinc.desempacar(c.k, s.trim().replace(/^HUB1:/, ''));
const corta = async s => a64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))).slice(0, 24).replace(/[^\w-]/g, '');
/* el servidor está en hora universal: corre el reloj a la hora de la persona */
const corre = (tz, t) => { try { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(t).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000 + new Date(t).getTimezoneOffset() * MIN; } catch (e) { return 0; } };

export class Avisador {
  constructor(estado) { this.g = estado.storage; }
  async fetch(q) {
    const u = new URL(q.url), c = parte(await this.g.get('cod'));
    if (u.pathname == '/minuto') { if (c) await this.minuto(c, Date.now()); return new Response('ok'); }
    if (q.method == 'POST') {
      const n = parte((await q.formData()).get('cod')); if (!n) return pagina('Ese código no es. En la PC: Yo, Conectar mi iPhone, y copiá el código entero.', 1);
      if (c && (await gh(c, 'hub.txt', { method: 'HEAD' })).status == 200) return pagina('Ya está conectado.');
      const r = await gh(n, 'hub.txt'); if (r.status != 200) return pagina('GitHub no aceptó ese código. Copialo de nuevo en Hub.', 1);
      try { await abre(n, await r.text()); } catch (e) { return pagina('Ese código es viejo. Copialo de nuevo en Hub.', 1); }
      await this.g.deleteAll(); await this.g.put('cod', `H1.${n.k}.${n.due}.${n.tok}`); await this.minuto(n, Date.now()); return pagina('Listo. Ahora abrí Hub en el iPhone: en Recordatorios aparece el botón para activarlos.');
    }
    return pagina(c ? 'Ya está conectado.' : 'Pegá acá el código de Hub. En la PC: Yo, Conectar mi iPhone, Copiar el código.', !c);
  }
  /* baja un archivo solo si cambió */
  async lee(c, archivo) {
    const v = await this.g.get('v:' + archivo), r = await gh(c, archivo, v ? { headers: { 'If-None-Match': v.et } } : {});
    if (r.status == 304) return v.o; if (r.status == 404) return null; if (r.status != 200) throw Error('gh ' + r.status);
    let o = await abre(c, await r.text()); if (archivo == 'hub.txt') { const s = o.s || o.S || o; o = { recs: (s.recs || []).filter(x => x.cel).map(x => ({ ...x, hecho: Object.fromEntries(Object.entries(x.hecho || {}).sort().slice(-4)) })), p: s.ajustes?.push, idi: s.ajustes?.idioma || 'es' }; }
    else o = { m: o.m || {} };
    await this.g.put('v:' + archivo, { et: r.headers.get('etag'), o }); return o;
  }
  /* un archivo aparte dice que esto anda, así el widget sabe que no tiene que avisar él */
  async vivo(c, e, ok, ya) {
    const a = await this.g.get('vivo'); if (a && a.e == e && a.ok == ok && ya - a.f < 12 * H) return;
    const v = await gh(c, 'vivo.txt', { headers: { Accept: 'application/vnd.github+json' } }), sha = v.status == 200 ? (await v.json()).sha : undefined, o = { f: ya, e, ok };
    const r = await gh(c, 'vivo.txt', { method: 'PUT', body: JSON.stringify({ message: 'Hub', content: await Sinc.empacar(c.k, o), sha }) }); if (r.ok) await this.g.put('vivo', o);
  }
  async minuto(c, ya) {
    const d = await this.lee(c, 'hub.txt'); if (!d) return; const { p, idi } = d, sin = !p?.sub?.endpoint;
    if (sin) return this.vivo(c, 0, false, ya);
    const e = await corta(p.sub.endpoint), va = (await this.g.get('va')) || {}; let ok = va.e == e ? va.ok : true;
    if (va.e != e) { const s = await manda(p, { prueba: p.f, i: idi }, 'prueba', 3600); if (s >= 500 || s == 429) return; ok = s < 300; Object.assign(va, { e, ok, k: {} }); await this.g.put('va', va); }
    await this.vivo(c, p.f, ok, ya); if (!ok || !p.ok) return;
    const m = ((await this.lee(c, 'marcas.txt').catch(() => null)) || {}).m || {}, mas = corre(p.tz, ya), aca = new Date(ya + mas), recs = d.recs.map(r => AV.sano({ ...r })); let toco = 0;
    for (const k in m) { const x = AV.parte(k), r = x && recs.find(r => r.id == x.id); if (r) AV.pone(r, x.d, x.i, m[k]); }
    for (const r of recs) {
      if (!r.act) continue; const q = AV.vigente({ ...r, f: r.f ? r.f + mas : 0 }, aca); if (!q) continue;
      const l = r.luego?.k == q.k ? r.luego.t : 0, a = va.k[r.id]?.k == q.k ? va.k[r.id] : { k: q.k, n: 0, t: 0 };
      /* uno por vez; el que queda hasta marcarlo vuelve cada hora, hasta tres veces, y reemplaza al anterior */
      if (l > ya || !(l > a.t || !a.n && !l || r.fijo && a.n < 4 && ya - a.t >= H)) continue;
      const s = await manda(p, { t: r.t, x: AV.cuerpo(r, q, idi), k: q.k, r: r.id }, await corta(r.id), 3 * 3600);
      if (s == 404 || s == 410 || s == 403) { va.ok = false; await this.g.put('va', va); return this.vivo(c, p.f, false, ya); }
      if (s < 300) { va.k[r.id] = { k: q.k, n: a.n + 1, t: ya }; toco = 1; }
    }
    if (toco) { for (const id in va.k) if (!recs.some(r => r.id == id)) delete va.k[id]; await this.g.put('va', va); }
  }
}
const pagina = (t, f) => new Response(`<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Avisos de Hub</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;background:#210E15;color:#F5E7DA;font:18px/1.5 system-ui}main{max-width:26rem}input,button{font:inherit;width:100%;box-sizing:border-box;padding:12px 16px;border-radius:12px;border:0;margin-top:12px}button{background:#FF7657;color:#210E15;font-weight:700}</style><main><h1>Avisos de Hub</h1><p>${t}</p>${f ? '<form method="post"><input name="cod" type="password" autocomplete="off" required aria-label="Código de Hub" placeholder="H1…"><button>Conectar</button></form>' : ''}</main></html>`, { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'none';style-src 'unsafe-inline';form-action 'self'" } });
const uno = (e, q) => e.AVISADOR.get(e.AVISADOR.idFromName('hub')).fetch(q);
export default { fetch: (q, e) => new URL(q.url).pathname == '/' ? uno(e, q) : new Response('', { status: 404 }), scheduled: (_, e, x) => x.waitUntil(uno(e, new Request('https://hub/minuto'))) };
