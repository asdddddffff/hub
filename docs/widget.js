// Hub en la pantalla de bloqueo y de inicio del iPhone, con la app Scriptable.
// Baja tus datos cifrados de tu GitHub privado y los abre acá, en el iPhone. El código queda en el llavero del iPhone.
// También pone los recordatorios como avisos del iPhone. Lo que marcás desde un aviso se guarda cifrado en un archivo aparte, sin tocar tus datos.
const LLAVE = 'hub-codigo', GUARDADO = 'hub-ultimo', MARCAS = 'hub-marcas', SIGUE = 'hub-sigue', VIVO = 'hub-vivo';
const TX = {
  es: { cual: '{0} · van {1} de {2}', marcado: 'Marcado · van {1} de {2}', quita: 'Deshacer', prox: 'Próximo: {0} {1}', man: 'Mañana: {0} {1}', dia: 'del día', agua: 'agua', sue: 'sueño', nada: 'Nada más por hoy', hechos: '{0} de {1} hechos', vasos: 'Agua {0}/{1}', dormir: 'Sueño {0}/{1}h', falta: 'Abrí Scriptable y tocá Hub', tit: 'Conectar con Hub', msg: 'En Hub tocá Yo, Opciones, Widget y «Copiar el código». Después pegalo acá.', ph: 'Pegá el código', ok: 'Conectar', no: 'Cancelar', mal: 'Ese código no está completo. Copialo de nuevo.', red: 'No hay internet. Probá de nuevo en un rato.', per: 'GitHub ya no acepta este código. Copiá el de Hub otra vez.', lla: 'Este código no abre lo que está guardado en GitHub. En Hub tocá Yo: si pide un código nuevo, sacalo de la PC. Si no, copialo otra vez y probá en un minuto.', llaw: 'Tocá acá para poner el código de nuevo', hue: 'Código del iPhone: {0}', bien: 'Listo', bienm: 'Ahora agregá Scriptable a tu pantalla de bloqueo o de inicio, tocá el recuadro y elegí Hub.' },
  en: { cual: '{0} · {1} of {2} done', marcado: 'Marked · {1} of {2} done', quita: 'Undo', prox: 'Next: {0} {1}', man: 'Tomorrow: {0} {1}', dia: 'of the day', agua: 'water', sue: 'sleep', nada: 'Nothing else today', hechos: '{0} of {1} done', vasos: 'Water {0}/{1}', dormir: 'Sleep {0}/{1}h', falta: 'Open Scriptable and tap Hub', tit: 'Connect to Hub', msg: 'In Hub tap Me, Options, Widget and “Copy the code”. Then paste it here.', ph: 'Paste the code', ok: 'Connect', no: 'Cancel', mal: 'That code is not complete. Copy it again.', red: 'No internet. Try again in a while.', per: 'GitHub no longer accepts this code. Copy the one in Hub again.', lla: 'This code does not open what is saved on GitHub. In Hub tap Me: if it asks for a new code, get it from the PC. If not, copy it again and try in a minute.', llaw: 'Tap here to enter the code again', hue: 'iPhone code: {0}', bien: 'Done', bienm: 'Now add Scriptable to your Lock Screen or Home Screen, tap the box and choose Hub.' },
  pt: { cual: '{0} · {1} de {2} feitos', marcado: 'Marcado · {1} de {2} feitos', quita: 'Desfazer', prox: 'Próximo: {0} {1}', man: 'Amanhã: {0} {1}', dia: 'do dia', agua: 'água', sue: 'sono', nada: 'Nada mais por hoje', hechos: '{0} de {1} feitos', vasos: 'Água {0}/{1}', dormir: 'Sono {0}/{1}h', falta: 'Abra o Scriptable e toque em Hub', tit: 'Conectar com o Hub', msg: 'No Hub toque em Eu, Opções, Widget e «Copiar o código». Depois cole aqui.', ph: 'Cole o código', ok: 'Conectar', no: 'Cancelar', mal: 'Esse código não está completo. Copie de novo.', red: 'Sem internet. Tente de novo daqui a pouco.', per: 'O GitHub não aceita mais este código. Copie o do Hub de novo.', lla: 'Este código não abre o que está salvo no GitHub. No Hub toque em Eu: se pedir um código novo, pegue no PC. Se não, copie de novo e tente em um minuto.', llaw: 'Toque aqui para pôr o código de novo', hue: 'Código do iPhone: {0}', bien: 'Pronto', bienm: 'Agora adicione o Scriptable à tela bloqueada ou de início, toque no quadro e escolha Hub.' },
};
const delEquipo = () => { const l = String(Device.language()).slice(0, 2); return TX[l] ? l : 'en'; };
let idi = delEquipo();
const t = (k, ...v) => TX[idi][k].replace(/\{(\d)\}/g, (_, i) => v[i]);

/* ---- abrir el paquete: AES-256 y deflate, porque Scriptable no los trae ---- */
const SB = new Uint8Array(256);
{ let p = 1, q = 1; do { p = p ^ (p << 1 & 255) ^ (p & 128 ? 27 : 0); q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9; const g = n => (q << n | q >> 8 - n) & 255; SB[p] = q ^ g(1) ^ g(2) ^ g(3) ^ g(4) ^ 99; } while (p != 1); SB[0] = 99; }
function claves(k) {
  const w = []; for (let i = 0; i < 8; i++) w.push([...k.slice(i * 4, i * 4 + 4)]);
  for (let i = 8, r = 1; i < 60; i++) { let x = [...w[i - 1]]; if (i % 8 == 0) { x = [SB[x[1]] ^ r, SB[x[2]], SB[x[3]], SB[x[0]]]; r = r << 1 ^ (r & 128 ? 283 : 0); } else if (i % 8 == 4) x = x.map(b => SB[b]); w.push(x.map((b, j) => b ^ w[i - 8][j])); }
  return Uint8Array.from(w.flat());
}
const XT = new Uint8Array(256); for (let i = 0; i < 256; i++) XT[i] = i << 1 ^ (i & 128 ? 27 : 0);
function bloque(w, e, s) {
  const a = new Uint8Array(16); for (let i = 0; i < 16; i++) s[i] = e[i] ^ w[i];
  for (let r = 1; r < 15; r++) {
    for (let i = 0; i < 16; i++) a[i] = SB[s[(i + (i & 3) * 4) & 15]];
    for (let c = 0; c < 16; c += 4) { const [x, y, z, v] = [a[c], a[c + 1], a[c + 2], a[c + 3]], u = r < 14 ? x ^ y ^ z ^ v : 0; const m = r < 14; s[c] = (m ? x ^ u ^ XT[x ^ y] : x) ^ w[r * 16 + c]; s[c + 1] = (m ? y ^ u ^ XT[y ^ z] : y) ^ w[r * 16 + c + 1]; s[c + 2] = (m ? z ^ u ^ XT[z ^ v] : z) ^ w[r * 16 + c + 2]; s[c + 3] = (m ? v ^ u ^ XT[v ^ x] : v) ^ w[r * 16 + c + 3]; }
  }
}
function descifra(k, d) {
  const w = claves(k), e = new Uint8Array(16), s = new Uint8Array(16), n = d.length - 28, r = new Uint8Array(n); e.set(d.slice(0, 12));
  for (let i = 0, c = 2; i < n; i += 16, c++) { e[12] = c >>> 24; e[13] = c >>> 16; e[14] = c >>> 8; e[15] = c; bloque(w, e, s); for (let j = 0; j < 16 && i + j < n; j++) r[i + j] = d[12 + i + j] ^ s[j]; }
  return r;
}
/* cuatro letras que identifican la llave sin mostrarla: las mismas que dice Hub en Yo. Sirven para comparar equipos */
function huella(k) { const s = new Uint8Array(16); bloque(claves(k), Uint8Array.from('huella de hub  1'.split('').map(x => x.charCodeAt(0))), s); return [s[0], s[1]].map(n => (n < 16 ? '0' : '') + n.toString(16)).join('').toUpperCase(); }
/* ¿la firma coincide? Si coincide, la llave es la correcta y la falla es otra */
const firmaBien = (k, d) => { const n = d.length - 16, r = gcm(k, descifra(k, d), d.slice(0, 12)); for (let i = n; i < d.length; i++) if (r[i] != d[i]) return false; return true; };
/* cerrar un paquete: deflate sin comprimir, AES y la firma GCM. La firma multiplica en GF(2^128) */
function gcm(k, d, iv) {
  const w = claves(k), e = new Uint8Array(16), s = new Uint8Array(16), n = d.length, r = new Uint8Array(n + 28); r.set(iv); e.set(iv);
  const pal = (b, i) => (b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0, z = new Uint8Array(16); bloque(w, new Uint8Array(16), z); const H = [0, 4, 8, 12].map(i => pal(z, i));
  const ctr = c => { e[12] = c >>> 24; e[13] = c >>> 16; e[14] = c >>> 8; e[15] = c; bloque(w, e, s); };
  for (let i = 0, c = 2; i < n; i += 16, c++) { ctr(c); for (let j = 0; j < 16 && i + j < n; j++) r[12 + i + j] = d[i + j] ^ s[j]; }
  let y = [0, 0, 0, 0]; const por = x => { let v = [...H]; const o = [0, 0, 0, 0]; for (let i = 0; i < 128; i++) { if (x[i >> 5] >>> 31 - (i & 31) & 1) for (let j = 0; j < 4; j++) o[j] ^= v[j]; const u = v[3] & 1; v = [v[0] >>> 1, v[1] >>> 1 | v[0] << 31, v[2] >>> 1 | v[1] << 31, v[3] >>> 1 | v[2] << 31]; if (u) v[0] ^= 0xe1000000; } return o; };
  const b = new Uint8Array(16); for (let i = 0; i < n; i += 16) { b.fill(0); b.set(r.subarray(12 + i, 12 + Math.min(n, i + 16))); y = por([0, 4, 8, 12].map((q, j) => y[j] ^ pal(b, q))); }
  y = por([y[0], y[1], y[2] ^ Math.floor(n / 0x20000000), y[3] ^ n << 3]); ctr(1); for (let i = 0; i < 16; i++) r[12 + n + i] = s[i] ^ y[i >> 2] >>> 24 - (i & 3) * 8;
  return r;
}
function sinComprimir(d) { const o = []; for (let i = 0; i < d.length || !i; i += 65535) { const t = d.slice(i, i + 65535), l = t.length; o.push(i + 65535 >= d.length ? 1 : 0, l & 255, l >> 8, ~l & 255, ~l >> 8 & 255); for (const b of t) o.push(b); } return Uint8Array.from(o); }
function infla(d) {
  let p = 0, b = 0, nb = 0, o = new Uint8Array(d.length * 6 + 1024), n = 0;
  const bits = c => { while (nb < c) { if (p >= d.length) throw Error('corto'); b |= d[p++] << nb; nb += 8; } const v = b & (1 << c) - 1; b >>>= c; nb -= c; return v; };
  const pon = v => { if (n == o.length) { const m = new Uint8Array(n * 2); m.set(o); o = m; } o[n++] = v; };
  const arbol = l => { const c = new Uint16Array(16), f = new Uint16Array(16), s = []; l.forEach(x => c[x]++); c[0] = 0; for (let i = 1; i < 16; i++) f[i] = f[i - 1] + c[i - 1]; l.forEach((x, i) => { if (x) s[f[x]++] = i; }); return [c, s]; };
  const lee = ([c, s]) => { let v = 0, f = 0, i = 0; for (let l = 1; l < 16; l++) { v |= bits(1); if (v - c[l] < f) return s[i + v - f]; i += c[l]; f = f + c[l] << 1; v <<= 1; } throw Error('roto'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  for (let fin = 0; !fin;) {
    fin = bits(1); const tipo = bits(2); let L, D;
    if (tipo == 0) { b = nb = 0; let l = d[p] | d[p + 1] << 8; p += 4; while (l--) pon(d[p++]); continue; }
    if (tipo == 1) { L = arbol(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = arbol(Array(30).fill(5)); }
    else if (tipo == 2) { const a = bits(5) + 257, z = bits(5) + 1, m = bits(4) + 4, c = Array(19).fill(0), O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]; for (let i = 0; i < m; i++) c[O[i]] = bits(3); const h = arbol(c), l = []; while (l.length < a + z) { const y = lee(h); if (y < 16) l.push(y); else { const v = y == 16 ? l[l.length - 1] : 0; for (let q = y == 16 ? 3 + bits(2) : y == 17 ? 3 + bits(3) : 11 + bits(7); q--;) l.push(v); } } L = arbol(l.slice(0, a)); D = arbol(l.slice(a)); }
    else throw Error('roto');
    for (;;) { const y = lee(L); if (y < 256) pon(y); else if (y == 256) break; else { let l = LB[y - 257] + bits(LE[y - 257]); const q = lee(D), x = DB[q] + bits(q < 4 ? 0 : (q >> 1) - 1); while (l--) pon(o[n - x]); } }
  }
  return o.subarray(0, n);
}

/* ---- datos ---- */
const parte = c => { const m = String(c).trim().match(/H1\.([\w-]{43})\.([A-Za-z0-9-]{1,39})\.(\w{20,255})$/); return m && { k: m[1], due: m[2], tok: m[3] }; };
const dos = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
const llaveDe = c => Data.fromBase64String(c.k.replace(/-/g, '+').replace(/_/g, '/') + '=').getBytes();
let espera = 12, detalle = '';
async function pedido(c, archivo, cuerpo) {
  const r = new Request(`https://api.github.com/repos/${c.due}/hub-datos/contents/${archivo}`); r.timeoutInterval = espera;
  r.headers = { Authorization: 'Bearer ' + c.tok, Accept: archivo == 'hub.txt' ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'User-Agent': 'Hub', 'Cache-Control': 'no-cache' };
  if (cuerpo) { r.method = 'PUT'; r.headers = { ...r.headers, 'Content-Type': 'application/json' }; r.body = JSON.stringify(cuerpo); }
  let t; try { t = await r.loadString(); } catch (e) { throw Error('red'); }
  return { q: r.response.statusCode, t };
}
const abre = (c, s) => { s = s.replace(/\s/g, ''); if (!s.startsWith('HUB1:')) throw 0; return JSON.parse(Data.fromBytes(Array.from(infla(descifra(llaveDe(c), Uint8Array.from(Data.fromBase64String(s.slice(5)).getBytes()))))).toRawString()); };
/* GitHub puede dar por unos segundos una copia atrasada, cerrada con el código anterior: reintenta antes de decir que no sirve */
const pausa = ms => typeof Timer == 'undefined' ? Promise.resolve() : new Promise(r => Timer.schedule(ms, false, () => r()));
async function baja(c, veces = 2) {
  for (let i = 0; ; i++) try { return await baja1(c); } catch (e) { if (e.message != 'lla' || i >= veces) throw e; await pausa(2500); }
}
async function baja1(c) {
  const { q, t: s } = await pedido(c, 'hub.txt'); if (q == 401 || q == 403 || q == 404) throw Error('per'); if (q != 200) throw Error('red');
  try { const o = abre(c, s); detalle = ''; return o.s || o.S || o; }
  catch (e) { detalle = huella(llaveDe(c)) + ' / '; try { detalle += firmaBien(llaveDe(c), Uint8Array.from(Data.fromBase64String(s.replace(/\s/g, '').slice(5)).getBytes())) ? 'L ' + (e.message || e) : 'K'; } catch (e2) { detalle += 'D ' + s.length + ' ' + s.slice(0, 5); } throw Error('lla'); }
}

/* ---- recordatorios ---- */
const AV = globalThis.Avisos, enWidget = () => config.runsInWidget || config.runsInAccessoryWidget;
const leeM = () => { try { const o = JSON.parse(Keychain.get(MARCAS)); return { m: {}, ...o }; } catch (e) { return { m: {} }; } }, guardaM = o => Keychain.set(MARCAS, JSON.stringify(o));
const junta = (a, b) => { const o = { ...a }, tope = AV.mas(AV.iso(new Date()), -14); for (const k in b) if (Math.abs(b[k]) > Math.abs(o[k] || 0)) o[k] = b[k]; for (const k in o) if ((AV.parte(k) || { d: '' }).d < tope) delete o[k]; return o; };
const conMarcas = S => { const l = (S.recs || []).map(AV.sano), m = leeM().m; for (const k in m) { const p = AV.parte(k), r = p && l.find(x => x.id == p.id); if (r) AV.pone(r, p.d, p.i, m[k]); } return l; };
const enlace = (k, que) => { let u; try { u = URLScheme.forRunningScript().split('?')[0]; } catch (e) { u = 'scriptable:///run/' + encodeURIComponent(Script.name()); } return `${u}?k=${encodeURIComponent(k)}&que=${que}`; };
/* deja puestos los avisos que tocan y saca los que ya no; devuelve cuántos quedaron */
async function pone(S, vez = 0) {
  const marcas0 = JSON.stringify(leeM().m);
  const SOLOF = 'hub-solo-fechas', recs = conMarcas(S), ya = new Date(), s = await conHub(S) ? [] : AV.programa(recs, ya, idi, !(Keychain.contains(SOLOF) && Keychain.get(SOLOF) == HUB_W)), quiero = new Map(s.map(a => [a.id, a])), firma = a => [a.t, a.x, a.rep ? 'R' + a.rep : a.en, a.bot].join('|');
  const hub = !s.length && Keychain.contains(VIVO) && Keychain.get(VIVO) == '1', hecha = k0 => { if (hub) return true; const p = AV.parte(AV.resuelve(k0, recs, ya)), r = p && recs.find(x => x.id == p.id); const q = r && AV.tomas(r, p.d)[p.i]; return !r || !r.act || !r.cel || !q || +q.x < r.f || AV.hecha(r, p.d, p.i); }, saca = [], dice = r => r.t + '|' + AV.boton(r, idi), otra = [];
  for (const n of await Notification.allPending()) { if (!n.identifier.startsWith('hub|')) continue; const u = n.userInfo || {}; if (/\|(luego|queda\w*)$/.test(n.identifier)) { const p = AV.parte(u.k), r = p && recs.find(x => x.id == p.id); if (hecha(u.k) || u.c < r.f) saca.push(n.identifier); else if (u.b ? u.b != dice(r) : n.title != r.t) otra.push([n, r, p]); continue; } const a = quiero.get(n.identifier); if (a && u.s == firma(a)) quiero.delete(n.identifier); else saca.push(n.identifier); }
  if (saca.length) await Notification.removePending(saca);
  /* los pospuestos que decían lo de antes se cambian, a la misma hora */
  for (const [n, r, p] of otra) try { await avisa({ id: n.identifier, k: n.userInfo.k, r: r.id, t: r.t, x: AV.cuerpo(r, p, idi), bot: AV.boton(r, idi), callado: /queda/.test(n.identifier), en: +n.nextTriggerDate }, n.userInfo.s); } catch (e) {}
  /* en la lista queda uno solo por recordatorio, el último, y con lo que dice ahora: se van los contestados, los repetidos y los de antes de un cambio */
  const de = n => AV.parte(AV.resuelve((n.userInfo || {}).k, recs, ya)), rec = n => { const p = de(n); return p && recs.find(x => x.id == p.id); }, sono = n => +(n.deliveryDate || 0) || +(((p, r) => p && r && (AV.tomas(r, p.d)[p.i] || {}).x)(de(n), rec(n)) || 0);
  const lista = (await Notification.allDelivered()).filter(n => n.identifier.startsWith('hub|') && n.identifier != 'hub|fin').sort((a, b) => sono(b) - sono(a)), hay = new Set(), cambio = new Set(), viejas = [];
  for (const n of lista) { const r = rec(n); if (!r || hecha(n.userInfo.k) || +(n.deliveryDate || n.userInfo.c) < r.f) viejas.push(n.identifier); else if (n.userInfo.b ? n.userInfo.b != dice(r) : n.title != r.t) { viejas.push(n.identifier); cambio.add(r.id); } else if (hay.has(r.id)) viejas.push(n.identifier); else hay.add(r.id); }
  if (viejas.length) await Notification.removeDelivered(viejas);
  for (const a of quiero.values()) try { await avisa(a, firma(a)); } catch (e) {}
  /* si uno que no se quita quedó sin contestar y ya no está en la lista, vuelve; con el mismo nombre siempre, así nunca se juntan */
  const pend = (await Notification.allPending()).filter(n => /^hub\|.*\|(luego|queda\w*)$/.test(n.identifier)).map(rec).filter(Boolean).map(r => r.id); let sigue = {}; try { sigue = JSON.parse(Keychain.get(SIGUE)); } catch (e) {}
  for (const r of recs) if (!hub && r.act && r.cel && !hay.has(r.id) && !pend.includes(r.id) && (r.fijo || cambio.has(r.id))) { const q = AV.pendientes(r, ya).pop(); if (!q || ya - q.x < 9e4 || !cambio.has(r.id) && sigue[r.id] && sigue[r.id][0] == q.k && ya - sigue[r.id][1] < 36e5) continue;
    try { await avisa({ id: `hub|${r.id}|sigue`, k: q.k, r: r.id, t: r.t, x: AV.cuerpo(r, q, idi), bot: AV.boton(r, idi), callado: !enWidget() || cambio.has(r.id) }, 'sigue'); sigue[r.id] = [q.k, +ya]; Keychain.set(SIGUE, JSON.stringify(sigue)); } catch (e) {} }
  /* control: si el iPhone entendió otro día u otra hora en los que se repiten, vuelve a ponerlos uno por uno, con fecha */
  if ([...quiero.values()].some(a => a.rep)) { const en = new Map(s.filter(a => a.rep).map(a => [a.id, a.en])); if ((await Notification.allPending()).some(n => en.has(n.identifier) && n.nextTriggerDate && en.get(n.identifier) > Date.now() + 6e4 && Math.abs(n.nextTriggerDate - en.get(n.identifier)) > 12e4)) { Keychain.set(SOLOF, HUB_W); return pone(S); } }
  /* si mientras tanto se contestó algo (el widget y el botón pueden andar a la vez), lo acomoda de nuevo */
  if (vez < 3 && JSON.stringify(leeM().m) != marcas0) return pone(S, vez + 1);
  return s.length;
}
/* cuando los avisos los manda Hub con su logo, acá no se pone ninguno. Si ese servicio deja de andar, vuelve a avisar Scriptable; sin internet vale lo último que se supo */
async function conHub(S) {
  const p = (S.ajustes || {}).push; if (!p || !p.ok) { Keychain.set(VIVO, '0'); return false; }
  try { const c = parte(Keychain.get(LLAVE)), { q, t: s } = await pedido(c, 'vivo.txt'); if (q == 404) Keychain.set(VIVO, '0'); if (q == 200) { const o = abre(c, Data.fromBase64String(JSON.parse(s).content.replace(/\s/g, '')).toRawString()); Keychain.set(VIVO, o.ok && o.e == p.f && Date.now() - o.f < 26 * 36e5 ? '1' : '0'); } } catch (e) {}
  return Keychain.contains(VIVO) && Keychain.get(VIVO) == '1';
}
async function avisa(a, s) {
  const n = new Notification(); n.identifier = a.id; n.title = a.t; n.body = a.x; n.sound = a.callado ? null : 'default'; n.threadIdentifier = 'hub|' + a.r; n.userInfo = { k: a.k, s, b: a.t + '|' + a.bot, c: Date.now() }; n.openURL = enlace(a.k, 'ver');
  if (a.k) { n.addAction(a.bot, enlace(a.k, 'hecho')); n.addAction(AV.tx(idi, 'luego'), enlace(a.k, 'luego')); } if (!a.rep) { if (a.en) n.setTriggerDate(new Date(a.en)); /* sin fecha sale ya */ } else if (a.rep[0]) n.setWeeklyTrigger(a.rep[0], a.rep[1], a.rep[2], true); else n.setDailyTrigger(a.rep[1], a.rep[2], true); await n.schedule();
}
/* manda a GitHub lo marcado y cuántos avisos hay puestos, para que Hub lo muestre */
async function manda(c, cuantos) {
  const g = leeM(), dia = AV.iso(new Date()), v = cuantos + ' ' + dia + ' ' + puesta; if (!g.falta && g.v == v) return;
  for (let i = 0; i < 2; i++) {
    const { q, t: s } = await pedido(c, 'marcas.txt'); if (q != 200 && q != 404) return; let sha, m = leeM().m;
    if (q == 200) { const j = JSON.parse(s); sha = j.sha; try { m = junta(abre(c, Data.fromBase64String(j.content.replace(/\s/g, '')).toRawString()).m, m); } catch (e) {} }
    const iv = [0, 0].map(() => UUID.string().replace(/-/g, '').slice(0, 12)).join('').match(/../g).map(x => parseInt(x, 16)), d = Data.fromString(JSON.stringify({ m, v: { f: Date.now(), n: cuantos, w: puesta } })).getBytes();
    const p = Data.fromBytes(Array.from(gcm(llaveDe(c), sinComprimir(d), Uint8Array.from(iv)))).toBase64String();
    const r = await pedido(c, 'marcas.txt', { message: 'Hub', content: Data.fromString('HUB1:' + p).toBase64String(), sha }); if (r.q == 200 || r.q == 201) { guardaM({ m, v }); return; } if (r.q != 409 && r.q != 422) return;
  }
}
/* se tocó un aviso o uno de sus botones */
/* iOS borra un aviso apenas se abre. Antes de preguntar lo vuelve a poner, así sigue ahí aunque se salga sin contestar:
   uno ya mismo, sin sonido, y otro con el mismo nombre al minuto, que lo reemplaza (por si el primero no quedó en la lista) */
async function queda(r, k, p) {
  const a = { id: `hub|${k}|queda${Date.now().toString(36)}`, k, r: r.id, t: r.t, x: AV.cuerpo(r, { d: p.d, i: p.i }, idi), bot: AV.boton(r, idi) };
  await avisa({ ...a, callado: 1 }, 'queda'); await avisa({ ...a, callado: 1, en: Math.ceil((Date.now() + 45e3) / 6e4) * 6e4 }, 'queda');
}
async function responde(S, k, que) {
  const rs = (S.recs || []).map(AV.sano); k = AV.resuelve(k, rs);
  const p = AV.parte(k), r = p && (S.recs || []).map(AV.sano).find(x => x.id == p.id); if (!r) return false;
  const suyos = (l, de) => l.filter(n => n.identifier.startsWith('hub|') && de((n.userInfo || {}).k) == k).map(n => n.identifier), pend = async () => suyos(await Notification.allPending(), x => x), entr = async () => suyos(await Notification.allDelivered(), x => AV.resuelve(x, rs)), esQ = x => /\|queda\w*$/.test(x);
  if (que == 'ver') { const c = conMarcas(S).find(x => x.id == p.id); if (c.act && !AV.hecha(c, p.d, p.i)) { const e = await entr(), v = (await pend()).filter(esQ); if (e.length) await Notification.removeDelivered(e); if (v.length) await Notification.removePending(v); await queda(c, k, p); }
    /* ya está repuesto; ahora mira si se marcó en Hub o en la PC, y si fue así lo apaga sin preguntar */
    if (!AV.hecha(c, p.d, p.i)) { try { espera = 4; const x = ((await baja(parte(Keychain.get(LLAVE)))).recs || []).map(AV.sano).find(x => x.id == p.id); if (x && AV.hecha(x, p.d, p.i)) que = 'hecho'; } catch (e) {} espera = 12; } }
  if (que == 'ver') { const c = conMarcas(S).find(x => x.id == p.id);
    const a = new Alert(); a.title = r.t; a.message = AV.cuerpo(c, { d: p.d, i: p.i }, idi) + (AV.hecha(c, p.d, p.i) ? '' : '\n\n' + AV.tx(idi, 'vuelve')); a.addAction(AV.boton(r, idi)); a.addAction(AV.tx(idi, 'luego')); a.addCancelAction(AV.tx(idi, 'cerrar')); que = ['hecho', 'luego'][await a.presentAlert()]; }
  if (!que) return true;
  /* primero anota: si el widget se está refrescando justo ahora, ya no lo vuelve a poner */
  if (que == 'hecho') { const g = leeM(); g.m = junta(g.m, { [k]: Date.now() }); g.falta = 1; guardaM(g); }
  const pen = (await pend()).filter(x => que == 'hecho' || esQ(x)), ent = await entr();
  if (pen.length) await Notification.removePending(pen); if (ent.length) await Notification.removeDelivered(ent);
  if (que == 'quita' && Date.now() - (leeM().m[k] || 0) < 2000) return true; /* fue un doble toque */
  if (que == 'quita') { const g = leeM(); g.m = junta(g.m, { [k]: -Date.now() }); g.falta = 1; guardaM(g); }
  else if (que == 'luego') await avisa({ id: `hub|${k}|luego`, k, r: r.id, t: r.t, x: AV.cuerpo(r, { d: p.d, i: p.i }, idi), bot: AV.boton(r, idi), en: Date.now() + AV.LUEGO }, 'luego');
  return true;
}
/* qué muestra el widget: lo que falta marcar, lo recién marcado (por si fue sin querer) y lo que viene en media hora */
function dosis(S, ya = new Date()) {
  const recs = conMarcas(S).filter(r => r.act), m = leeM().m, pon = (r, q, que) => ({ k: q.k, man: q.d > AV.iso(ya), x: +q.x, t: r.t, h: q.h, n: AV.llevas(r, q.d), de: r.veces, bot: que == 'quita' ? t('quita') : AV.boton(r, idi), que }), orden = l => l.sort((a, b) => a.x - b.x);
  const toca = orden(recs.map(r => ({ r, q: AV.vigente({ ...r, fijo: true }, ya) })).filter(o => o.q).map(o => pon(o.r, o.q, 'hecho'))); /* acá espera hasta 12 horas, aunque el aviso ya no suene */
  const recien = Object.keys(m).filter(k => m[k] > 0 && ya - m[k] < 15 * 6e4).sort((a, b) => m[b] - m[a]).map(k => { const p = AV.parte(k), r = recs.find(x => x.id == p.id), q = r && AV.tomas(r, p.d)[p.i]; return q && q.ok && pon(r, q, 'quita'); }).filter(Boolean);
  const otras = orden(recs.filter(r => r.fijo).flatMap(r => AV.pendientes(r, ya).map(q => pon(r, q, 'hecho')))).filter(o => !toca.some(x => x.k == o.k)); /* las de antes que quedaron sin contestar, después de lo recién marcado para no confundirse */
  const viene = orden(recs.map(r => ({ r, q: AV.proximas(r, ya, 2)[0] })).filter(o => o.q).map(o => pon(o.r, o.q, 'hecho')));
  return { filas: [...toca, ...recien, ...otras, ...viene.filter(o => o.x - ya < 30 * 6e4)], viene: viene[0] };
}
function resumen(S, d = new Date()) {
  const h = iso(d), x = S.dias[h] || {}, a = S.ajustes, w = d.getDay(), cl = n => Math.max(0, Math.min(1, n)), u = [];
  const it = S.plan.filter(p => p.rep ? p.rep.includes(w) && h >= (p.fecha || '') && !p.salto[h] : p.fecha == h).sort((p, q) => (p.hora || '').localeCompare(q.hora || ''));
  it.forEach(i => u.push(i.hecho[h] ? 1 : 0)); S.habitos.forEach(i => u.push(i.hecho[h] ? 1 : 0));
  u.push(cl((x.agua || 0) / a.agua), x.sueno ? 1 : 0, cl((x.mov || 0) / a.mov), cl((x.pag || 0) / a.pag), x.animo ? 1 : 0, x.energia ? 1 : 0, x.linea ? 1 : 0);
  const top = (x.top || []).filter(z => z.t); top.forEach(z => u.push(z.ok ? 1 : 0));
  const ya = dos(d.getHours()) + ':' + dos(d.getMinutes()), sig = it.find(i => i.hora && i.hora >= ya && !i.hecho[h]) || it.find(i => !i.hora && !i.hecho[h]);
  const todo = [...it.map(i => i.hecho[h]), ...top.map(z => z.ok)];
  return { h, pc: Math.round(100 * u.reduce((p, c) => p + c, 0) / u.length), sig: sig ? (sig.hora ? sig.hora + ' ' : '') + sig.t : '', top, hechos: todo.filter(Boolean).length, total: todo.length, agua: x.agua || 0, metaAgua: a.agua, sueno: x.sueno || 0, metaSueno: a.sueno || 8 };
}
const poda = S => { const h = iso(new Date()), ay = AV.mas(h, -1), dos2 = o => Object.fromEntries([ay, h].filter(d => (o || {})[d]).map(d => [d, o[d]])); return { hoy: h, recs: (S.recs || []).map(r => ({ ...r, hecho: dos2(r.hecho) })), ajustes: S.ajustes, plan: S.plan.filter(p => p.rep || p.fecha >= h).map(p => ({ ...p, hecho: p.hecho[h] ? { [h]: 1 } : {} })), habitos: S.habitos.map(x => ({ hecho: x.hecho[h] ? { [h]: 1 } : {} })), dias: S.dias[h] ? { [h]: S.dias[h] } : {} }; };

/* ---- dibujo ---- */
function anillo(v, texto, abajo) {
  const n = 180, c = new DrawContext(); c.size = new Size(n, n); c.opaque = false; c.respectScreenScale = true;
  c.setLineWidth(16); c.setStrokeColor(new Color('#ffffff', .3)); const ar = (a, b) => { const p = new Path(), l = []; for (let i = 0; i <= 60; i++) { const g = (a + (b - a) * i / 60) * Math.PI / 180; l.push(new Point(n / 2 + 78 * Math.cos(g), n / 2 + 78 * Math.sin(g))); } p.addLines(l); c.addPath(p); c.strokePath(); };
  ar(130, 410); if (v > 0) { c.setStrokeColor(Color.white()); ar(130, 130 + 280 * Math.min(1, v)); }
  c.setTextColor(Color.white()); c.setTextAlignedCenter(); c.setFont(Font.boldSystemFont(texto.length > 3 ? 42 : 54)); c.drawTextInRect(texto, new Rect(0, 52, n, 66)); c.setFont(Font.mediumSystemFont(26)); c.drawTextInRect(abajo, new Rect(0, 128, n, 36));
  return c.getImage();
}
const num = n => String(n).replace('.', idi == 'en' ? '.' : ',');
/* de los colores del tema, el que mejor se lee sobre el botón */
const luz = c => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, contra = (a, b) => (Math.max(luz(a), luz(b)) + .05) / (Math.min(luz(a), luz(b)) + .05), sobre = co => new Color(contra(co[0], co[2]) >= contra(co[1], co[2]) ? co[0] : co[1]);
function arma(r, fam, S, error) {
  const w = new ListWidget(), rec = r ? dosis(S) : { filas: [] }; w.refreshAfterDate = new Date(Math.min(Date.now() + 15 * 60e3, rec.viene ? Math.max(rec.viene.x, Date.now() + 6e4) : Infinity, rec.filas.some(o => o.que == 'hecho' && o.x <= Date.now()) ? Date.now() + 5 * 6e4 : Infinity));
  const chico = String(fam || '').startsWith('accessory'), linea = (p, s, f, n = 1) => { const x = p.addText(s); x.font = f; x.lineLimit = n; x.minimumScaleFactor = .8; return x; };
  if (!r) { linea(w, chico ? 'Hub' : 'Hub', Font.boldSystemFont(chico ? 13 : 20)); linea(w, error || t('falta'), Font.systemFont(chico ? 11 : 14), 3); return w; }
  const que = String(args.widgetParameter || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  if (fam == 'accessoryCircular') {
    w.addAccessoryWidgetBackground = true; const [v, a, b] = /^(agua|water)/.test(que) ? [r.agua / r.metaAgua, r.agua + '/' + r.metaAgua, t('agua')] : /^(sue|sle|son)/.test(que) ? [r.sueno / r.metaSueno, r.sueno ? num(r.sueno) : '–', t('sue')] : [r.pc / 100, r.pc + '%', 'Hub'];
    const i = w.addImage(anillo(v, a, b)); i.centerAlignImage(); return w;
  }
  if (fam == 'accessoryInline') { linea(w, r.sig || 'Hub ' + r.pc + '%', Font.systemFont(13)); return w; }
  const falta = r.top.find(z => !z.ok);
  if (fam == 'accessoryRectangular') { linea(w, r.sig || t('nada'), Font.boldSystemFont(14)); linea(w, `${r.pc}% · ` + t('vasos', r.agua, r.metaAgua), Font.systemFont(13)); if (falta) linea(w, '○ ' + falta.t, Font.systemFont(13)); return w; }
  const co = /^#[0-9a-f]{6},#[0-9a-f]{6},#[0-9a-f]{6}$/i.test(S.ajustes.tema) ? S.ajustes.tema.split(',') : ['#210E15', '#F5E7DA', '#FF7657'], [fon, tex, ace] = co.map(c => new Color(c)), tinta = (x, c = tex, o = 1) => { x.textColor = c; x.textOpacity = o; return x; };
  w.backgroundColor = fon; const fila = w.addStack(); fila.topAlignContent(); const iz = fila.addStack(); iz.layoutVertically(); const puede = typeof iz.setAction == 'function';
  const grande = fam == 'large', filas = rec.filas.filter(o => puede || o.que == 'hecho').slice(0, grande ? 4 : 1), con = filas.length && !grande, prox = rec.viene && !filas.some(o => o.k == rec.viene.k) ? rec.viene : null, hoy = !r.sig && prox && !prox.man, justo = fam == 'small' && prox && !hoy; /* sin nada en el plan, lo que sigue es el recordatorio */
  const f = new DateFormatter(); f.locale = idi; f.dateFormat = 'EEE d MMM'; tinta(linea(iz, f.string(new Date()), Font.semiboldSystemFont(13)), tex, .8);
  tinta(linea(iz, r.pc + '%', Font.blackSystemFont(con ? 28 : justo ? 30 : 40)), ace);
  if (!con || fam != 'small') tinta(linea(iz, hoy ? prox.h + ' ' + prox.t : r.sig || t('nada'), Font.semiboldSystemFont(14), con || justo ? 1 : 2));
  if (!con) { iz.addSpacer(4); tinta(linea(iz, t('vasos', r.agua, r.metaAgua) + ' · ' + t('dormir', r.sueno ? num(r.sueno) : '–', r.metaSueno), Font.systemFont(12), justo ? 1 : 2), tex, .8); }
  if (fam == 'small') fila.addSpacer(); /* sin esto iOS lo centra */
  if (fam != 'small') { fila.addSpacer(16); const de = fila.addStack(); de.layoutVertically(); de.spacing = 5; if (r.total) tinta(linea(de, t('hechos', r.hechos, r.total), Font.semiboldSystemFont(13)), tex, .8); r.top.slice(0, grande ? 10 - 2 * filas.length : con ? 2 : 4).forEach(z => tinta(linea(de, (z.ok ? '● ' : '○ ') + z.t, Font.systemFont(14)), z.ok ? ace : tex)); fila.addSpacer(); }
  /* el botón corre el widget sin abrir la app (Scriptable 1.8). En una versión anterior abre Scriptable, marca y vuelve */
  const boton = (p, o) => {
    const b = p.addStack(), q = o.que == 'quita', ancho = () => { if (fam == 'small') b.addSpacer(); }; ancho(); const x = linea(b, o.bot, Font.semiboldSystemFont(13)); ancho(); x.minimumScaleFactor = .6; b.setPadding(7, 12, 7, 12); b.cornerRadius = 11; b.backgroundColor = q ? new Color(co[1], .16) : ace; x.textColor = q ? tex : sobre(co);
    if (puede) b.setAction(o.bot + ': ' + o.t, { id: o.que + '!' + o.k }); else if (fam == 'small') w.url = enlace(o.k, 'ver'); else b.url = enlace(o.k, 'hecho');
  };
  for (const o of filas) {
    w.addSpacer(fam == 'small' ? 4 : 8); const l = w.addStack(), n = l.addStack(); n.layoutVertically(); if (fam == 'small') { l.layoutVertically(); l.spacing = 5; } else l.centerAlignContent();
    tinta(linea(n, o.t, Font.semiboldSystemFont(14)), tex); tinta(linea(n, t(o.que == 'quita' ? 'marcado' : 'cual', o.h, o.n, o.de), Font.systemFont(12)), tex, .8); if (fam != 'small') { l.addSpacer(8); l.addSpacer(); } boton(l, o);
  }
  if (!filas.length && prox && !hoy) { w.addSpacer(fam == 'small' ? 5 : 8); tinta(linea(w, t(prox.man ? 'man' : 'prox', prox.h, prox.t), Font.semiboldSystemFont(12), fam == 'small' ? 2 : 1), ace); }
  w.addSpacer(); return w;
}

/* ---- arranque ---- */
async function pide(aviso) {
  const a = new Alert(); a.title = t('tit'); a.message = (aviso ? aviso + '\n\n' : '') + t('msg'); a.addTextField(t('ph'), ''); a.addAction(t('ok')); a.addCancelAction(t('no'));
  if (await a.presentAlert() == -1) return null; const c = a.textFieldValue(0); return parte(c) ? c.trim() : pide(t('mal'));
}
/* se actualiza solo: baja el widget nuevo de la misma página que Hub y lo guarda en su propio archivo; se usa desde la próxima vez.
   Pregunta cada vez que el iPhone refresca el widget (son unos 100 bytes; los 4 minutos son por si hay varios widgets) y siempre que se abre */
const SITIO = 'https://asdddddffff.github.io/hub/', VISTO = 'hub-visto'; let puesta = HUB_W;
async function actualiza() {
  if (Keychain.contains(VISTO) && enWidget() && Math.abs(Date.now() - Keychain.get(VISTO)) < 4 * 6e4) return;
  const trae = async a => { const r = new Request(SITIO + a + '?' + Date.now()); r.timeoutInterval = 12; const s = await r.loadString(); if (r.response.statusCode != 200) throw Error('red'); return s; };
  const v = JSON.parse(await trae('pc/version.json')).v, p = x => x.split('.').map(Number), [a, b] = [p(v), p(HUB_W)], i = a.findIndex((x, j) => x != b[j]); Keychain.set(VISTO, String(Date.now()));
  if (i < 0 || !(a[i] > b[i])) return;
  const s = await trae('widget-texto.js'), nuevo = JSON.parse(s.slice(s.indexOf('=') + 1, s.lastIndexOf(';')));
  if (!nuevo.startsWith(`const HUB_W = '${v}';`) || !nuevo.trim().endsWith('await principal();')) return;
  new (Object.getPrototypeOf(async () => {}).constructor)(nuevo); /* si vino mal escrito, corta acá y queda el de antes */
  const f = module.filename, fm = f.includes('Mobile Documents') ? FileManager.iCloud() : FileManager.local(), viejo = fm.readString(f), d = viejo.indexOf('const HUB_W'); if (d >= 0) { fm.writeString(f, viejo.slice(0, d) + nuevo); puesta = v; }
}
async function principal() {
  const q = args.queryParameters || {}, guardado = () => { try { return JSON.parse(Keychain.get(GUARDADO)); } catch (e) { return null; } };
  /* desde un aviso: primero anota y acomoda los avisos con lo que ya hay en el iPhone, así anda sin internet; después manda */
  if (q.k && !enWidget()) { const S = guardado(); if (S) { if (TX[S.ajustes.idioma]) idi = S.ajustes.idioma; if (await responde(S, q.k, q.que)) { const n = await pone(S); try { await manda(parte(Keychain.get(LLAVE)), n); } catch (e) {} if (typeof App != 'undefined' && App.close) App.close(); Script.complete(); return; } } }
  /* el botón del widget: marca, acomoda los avisos y se vuelve a dibujar con lo que ya hay en el iPhone, para que responda rápido */
  const b = /^(hecho|quita)!(.+)$/.exec((args.widgetAction && args.widgetAction.id) || '');
  if (b) { const S = guardado(); if (S) { if (TX[S.ajustes.idioma]) idi = S.ajustes.idioma; if (await responde(S, b[2], b[1])) { let n = -1; try { n = await pone(S); } catch (e) {} if (S.hoy == AV.iso(new Date())) { if (n >= 0) try { await manda(parte(Keychain.get(LLAVE)), n); } catch (e) {} Script.setWidget(arma(resumen(S), config.widgetFamily, S)); Script.complete(); return; } } } }
  let c = Keychain.contains(LLAVE) ? Keychain.get(LLAVE) : '', S = null, error = '';
  const usa = o => { S = o; if (TX[S.ajustes.idioma]) idi = S.ajustes.idioma; };
  for (let nuevo = false; ;) {
    if (!c && !enWidget() && config.runsInApp !== false) { c = await pide(error && t(error) + (error == 'lla' && detalle ? '\n\n' + t('hue', detalle) : '')); if (!c) return; nuevo = true; }
    if (!c) break;
    try { usa(await baja(parte(c))); Keychain.set(LLAVE, c); try { Keychain.set(GUARDADO, JSON.stringify(poda(S))); } catch (e) {} if (nuevo) { const a = new Alert(); a.title = t('bien'); a.message = t('bienm'); a.addAction('OK'); await a.presentAlert(); } break; }
    catch (e) { error = TX.es[e.message] ? e.message : 'red'; if (error == 'lla' && !enWidget()) try { await actualiza(); } catch (e2) {} if (error == 'red' || enWidget()) { if (error == 'red' && Keychain.contains(GUARDADO)) usa(JSON.parse(Keychain.get(GUARDADO))); break; } c = ''; }
  }
  if (S && q.k && !enWidget()) try { if (await responde(S, q.k, q.que)) q.k = ''; } catch (e) {} /* recién creado: no estaba en lo guardado */
  if (S) { let n = -1; try { n = await pone(S); } catch (e) {} if (!error) try { await actualiza(); } catch (e) {} if (n >= 0 && c && !error) try { await manda(parte(c), n); } catch (e) {} }
  const w = arma(S && resumen(S), config.widgetFamily || 'large', S, error && t(error == 'lla' && enWidget() ? 'llaw' : error));
  if (puesta != HUB_W) w.refreshAfterDate = new Date(Date.now() + 6e4); /* recién cambiado: que se redibuje pronto con el nuevo */
  if (enWidget()) Script.setWidget(w); else if (config.runsInApp !== false) await w.presentLarge(); /* desde Atajos trabaja callado */
  Script.complete();
}
await principal();
