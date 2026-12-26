// Hub en la pantalla de bloqueo y de inicio del iPhone, con la app Scriptable.
// Solo lee: baja tus datos cifrados de tu GitHub privado y los abre acá, en el iPhone. El código queda en el llavero del iPhone.
const LLAVE = 'hub-codigo', GUARDADO = 'hub-ultimo';
const TX = {
  es: { dia: 'del día', agua: 'agua', sue: 'sueño', nada: 'Nada más por hoy', hechos: '{0} de {1} hechos', vasos: 'Agua {0}/{1}', dormir: 'Sueño {0}/{1}h', falta: 'Abrí Scriptable y tocá Hub', tit: 'Conectar con Hub', msg: 'En Hub tocá Yo, Opciones, Widget y «Copiar el código». Después pegalo acá.', ph: 'Pegá el código', ok: 'Conectar', no: 'Cancelar', mal: 'Ese código no está completo. Copialo de nuevo.', red: 'No hay internet. Probá de nuevo en un rato.', per: 'GitHub ya no acepta este código. Copiá el de Hub otra vez.', lla: 'Este código es viejo. Copiá el de Hub otra vez.', bien: 'Listo', bienm: 'Ahora agregá Scriptable a tu pantalla de bloqueo o de inicio, tocá el recuadro y elegí Hub.' },
  en: { dia: 'of the day', agua: 'water', sue: 'sleep', nada: 'Nothing else today', hechos: '{0} of {1} done', vasos: 'Water {0}/{1}', dormir: 'Sleep {0}/{1}h', falta: 'Open Scriptable and tap Hub', tit: 'Connect to Hub', msg: 'In Hub tap Me, Options, Widget and “Copy the code”. Then paste it here.', ph: 'Paste the code', ok: 'Connect', no: 'Cancel', mal: 'That code is not complete. Copy it again.', red: 'No internet. Try again in a while.', per: 'GitHub no longer accepts this code. Copy the one in Hub again.', lla: 'This code is old. Copy the one in Hub again.', bien: 'Done', bienm: 'Now add Scriptable to your Lock Screen or Home Screen, tap the box and choose Hub.' },
  pt: { dia: 'do dia', agua: 'água', sue: 'sono', nada: 'Nada mais por hoje', hechos: '{0} de {1} feitos', vasos: 'Água {0}/{1}', dormir: 'Sono {0}/{1}h', falta: 'Abra o Scriptable e toque em Hub', tit: 'Conectar com o Hub', msg: 'No Hub toque em Eu, Opções, Widget e «Copiar o código». Depois cole aqui.', ph: 'Cole o código', ok: 'Conectar', no: 'Cancelar', mal: 'Esse código não está completo. Copie de novo.', red: 'Sem internet. Tente de novo daqui a pouco.', per: 'O GitHub não aceita mais este código. Copie o do Hub de novo.', lla: 'Este código é antigo. Copie o do Hub de novo.', bien: 'Pronto', bienm: 'Agora adicione o Scriptable à tela bloqueada ou de início, toque no quadro e escolha Hub.' },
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
async function baja(c) {
  const r = new Request(`https://api.github.com/repos/${c.due}/hub-datos/contents/hub.txt`); r.timeoutInterval = 12;
  r.headers = { Authorization: 'Bearer ' + c.tok, Accept: 'application/vnd.github.raw+json', 'User-Agent': 'Hub', 'Cache-Control': 'no-cache' };
  let s; try { s = await r.loadString(); } catch (e) { throw Error('red'); }
  const q = r.response.statusCode; if (q == 401 || q == 403 || q == 404) throw Error('per'); if (q != 200) throw Error('red');
  try { s = s.replace(/\s/g, ''); if (!s.startsWith('HUB1:')) throw 0; const k = Data.fromBase64String(c.k.replace(/-/g, '+').replace(/_/g, '/') + '=').getBytes();
    const o = JSON.parse(Data.fromBytes(Array.from(infla(descifra(k, Uint8Array.from(Data.fromBase64String(s.slice(5)).getBytes()))))).toRawString()); return o.s || o.S || o; }
  catch (e) { throw Error('lla'); }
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
const poda = S => { const h = iso(new Date()); return { ajustes: S.ajustes, plan: S.plan.filter(p => p.rep || p.fecha >= h).map(p => ({ ...p, hecho: p.hecho[h] ? { [h]: 1 } : {} })), habitos: S.habitos.map(x => ({ hecho: x.hecho[h] ? { [h]: 1 } : {} })), dias: S.dias[h] ? { [h]: S.dias[h] } : {} }; };

/* ---- dibujo ---- */
function anillo(v, texto, abajo) {
  const n = 180, c = new DrawContext(); c.size = new Size(n, n); c.opaque = false; c.respectScreenScale = true;
  c.setLineWidth(16); c.setStrokeColor(new Color('#ffffff', .3)); const ar = (a, b) => { const p = new Path(), l = []; for (let i = 0; i <= 60; i++) { const g = (a + (b - a) * i / 60) * Math.PI / 180; l.push(new Point(n / 2 + 78 * Math.cos(g), n / 2 + 78 * Math.sin(g))); } p.addLines(l); c.addPath(p); c.strokePath(); };
  ar(130, 410); if (v > 0) { c.setStrokeColor(Color.white()); ar(130, 130 + 280 * Math.min(1, v)); }
  c.setTextColor(Color.white()); c.setTextAlignedCenter(); c.setFont(Font.boldSystemFont(texto.length > 3 ? 42 : 54)); c.drawTextInRect(texto, new Rect(0, 52, n, 66)); c.setFont(Font.mediumSystemFont(26)); c.drawTextInRect(abajo, new Rect(0, 128, n, 36));
  return c.getImage();
}
const num = n => String(n).replace('.', idi == 'en' ? '.' : ',');
function arma(r, fam, S, error) {
  const w = new ListWidget(); w.refreshAfterDate = new Date(Date.now() + 15 * 60e3);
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
  w.backgroundColor = fon; const fila = w.addStack(); fila.topAlignContent(); const iz = fila.addStack(); iz.layoutVertically();
  const f = new DateFormatter(); f.locale = idi; f.dateFormat = 'EEE d MMM'; tinta(linea(iz, f.string(new Date()), Font.semiboldSystemFont(13)), tex, .8);
  tinta(linea(iz, r.pc + '%', Font.blackSystemFont(40)), ace); tinta(linea(iz, r.sig || t('nada'), Font.semiboldSystemFont(14), 2)); iz.addSpacer(4); tinta(linea(iz, t('vasos', r.agua, r.metaAgua) + ' · ' + t('dormir', r.sueno ? num(r.sueno) : '–', r.metaSueno), Font.systemFont(12), 2), tex, .8);
  if (fam != 'small') { fila.addSpacer(16); const de = fila.addStack(); de.layoutVertically(); de.spacing = 5; if (r.total) tinta(linea(de, t('hechos', r.hechos, r.total), Font.semiboldSystemFont(13)), tex, .8); r.top.slice(0, fam == 'large' ? 10 : 4).forEach(z => tinta(linea(de, (z.ok ? '● ' : '○ ') + z.t, Font.systemFont(14)), z.ok ? ace : tex)); fila.addSpacer(); }
  w.addSpacer(); return w;
}

/* ---- arranque ---- */
async function pide(aviso) {
  const a = new Alert(); a.title = t('tit'); a.message = (aviso ? aviso + '\n\n' : '') + t('msg'); a.addTextField(t('ph'), ''); a.addAction(t('ok')); a.addCancelAction(t('no'));
  if (await a.presentAlert() == -1) return null; const c = a.textFieldValue(0); return parte(c) ? c.trim() : pide(t('mal'));
}
async function principal() {
  let c = Keychain.contains(LLAVE) ? Keychain.get(LLAVE) : '', S = null, error = '';
  const usa = o => { S = o; if (TX[S.ajustes.idioma]) idi = S.ajustes.idioma; };
  for (let nuevo = false; ;) {
    if (!c && !config.runsInWidget && !config.runsInAccessoryWidget) { c = await pide(error && t(error)); if (!c) return; nuevo = true; }
    if (!c) break;
    try { usa(await baja(parte(c))); Keychain.set(LLAVE, c); try { Keychain.set(GUARDADO, JSON.stringify(poda(S))); } catch (e) {} if (nuevo) { const a = new Alert(); a.title = t('bien'); a.message = t('bienm'); a.addAction('OK'); await a.presentAlert(); } break; }
    catch (e) { error = TX.es[e.message] ? e.message : 'red'; if (error == 'red' || config.runsInWidget || config.runsInAccessoryWidget) { if (error == 'red' && Keychain.contains(GUARDADO)) usa(JSON.parse(Keychain.get(GUARDADO))); break; } c = ''; }
  }
  const w = arma(S && resumen(S), config.widgetFamily || 'large', S, error && t(error));
  if (config.runsInWidget || config.runsInAccessoryWidget) Script.setWidget(w); else await w.presentLarge();
  Script.complete();
}
await principal();
