/* Recordatorios: a qué hora suena cada vez y qué dice el aviso. Lo usan la ventana, la PC (main.js) y el iPhone (Scriptable).
   r = {id,t,veces,cada (minutos),desde 'HH:MM',dias (null = todos),cel,pc,fijo,bot,botT (texto propio del botón),act,crea,f,hecho:{día:{vez:±momento}}}
   Un momento positivo es "hecho"; negativo es "desmarcado". Gana el más nuevo, venga del equipo que venga. */
(raiz => {
  const dos = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
  const fe = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }, mas = (s, n) => { const d = fe(s); d.setDate(d.getDate() + n); return iso(d); };
  const FIJO = 5 * 6e4, LUEGO = 10 * 6e4, H = 36e5;
  const TX = {
    es: { tome: 'Ya lo tomé', hice: 'Ya lo hice', cumplo: 'Lo estoy cumpliendo', luego: 'En 10 minutos', una: 'Es la única de hoy.', de: '{0} de {1}.', lleva: 'Hoy ya marcaste {0}.', sigue: 'Hub sigue abierto acá para avisarte.', abrir: 'Abrir Hub', salir: 'Salir', fin: 'Se terminan los avisos', finT: 'Tocá acá para que Hub ponga los de los próximos días.', cerrar: 'Cerrar' },
    en: { tome: 'I took it', hice: 'Done', cumplo: "I'm on it", luego: 'In 10 minutes', una: 'The only one today.', de: '{0} of {1}.', lleva: "You've marked {0} today.", sigue: 'Hub stays open here to remind you.', abrir: 'Open Hub', salir: 'Quit', fin: 'Reminders are running out', finT: 'Tap here so Hub can set the ones for the next days.', cerrar: 'Close' },
    pt: { tome: 'Já tomei', hice: 'Já fiz', cumplo: 'Estou cumprindo', luego: 'Em 10 minutos', una: 'É o único de hoje.', de: '{0} de {1}.', lleva: 'Hoje você já marcou {0}.', sigue: 'O Hub continua aberto aqui para avisar você.', abrir: 'Abrir o Hub', salir: 'Sair', fin: 'Os avisos estão acabando', finT: 'Toque aqui para o Hub colocar os dos próximos dias.', cerrar: 'Fechar' },
  };
  const tx = (idi, k, ...v) => (TX[idi] || TX.es)[k].replace(/\{(\d)\}/g, (_, i) => v[i]);
  const boton = (r, idi) => r.botT || tx(idi, r.bot);
  const entra = r => (r.veces - 1) * r.cada < 1440;
  const sano = r => {
    const n = (v, a, b, x) => Number.isFinite(+v) && v !== '' && v != null ? Math.min(b, Math.max(a, Math.round(+v))) : x;
    r.t = String(r.t || ''); r.veces = n(r.veces, 1, 24, 1); r.cada = n(r.cada, 5, 1439, 60); if (!entra(r)) r.veces = Math.floor(1439 / r.cada) + 1;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.desde)) r.desde = '09:00';
    r.dias = Array.isArray(r.dias) && r.dias.length && r.dias.length < 7 ? r.dias : null; if (!/^(tome|hice|cumplo)$/.test(r.bot)) r.bot = 'hice'; r.botT = String(r.botT || '').trim().slice(0, 24);
    r.act = r.act !== false; r.crea ||= iso(new Date()); r.f ||= 0; if (!r.hecho || typeof r.hecho != 'object') r.hecho = {}; return r;
  };
  /* las veces que pasan de medianoche siguen siendo del día en que empezó */
  const cuando = (r, d, i) => { const x = fe(d); x.setMinutes(+r.desde.slice(0, 2) * 60 + +r.desde.slice(3) + i * r.cada); return x; };
  const toca = (r, d) => r.act && d >= r.crea && (!r.dias || r.dias.includes(fe(d).getDay()));
  const hecha = (r, d, i) => (r.hecho[d]?.[i] || 0) > 0;
  const llevas = (r, d) => { let n = 0; for (let i = 0; i < r.veces; i++) if (hecha(r, d, i)) n++; return n; };
  const tomas = (r, d) => Array.from({ length: r.veces }, (_, i) => { const x = cuando(r, d, i); return { i, d, k: r.id + '|' + d + '|' + i, x, h: dos(x.getHours()) + ':' + dos(x.getMinutes()), otro: iso(x) > d, ok: hecha(r, d, i) }; });
  /* marca o desmarca; devuelve si cambió algo */
  const pone = (r, d, i, ts) => { const v = r.hecho[d]?.[i] || 0; if (Math.abs(ts) <= Math.max(Math.abs(v), d >= iso(new Date(r.f)) ? r.f : 0)) return false; (r.hecho[d] ||= {})[i] = ts; return true; };
  const parte = k => { const m = /^(.+)\|(\d{4}-\d\d-\d\d)\|(\d+)$/.exec(k || ''); return m && { id: m[1], d: m[2], i: +m[3] }; };
  /* la última que ya sonó, si todavía vale la pena avisar */
  const vigente = (r, ya = new Date()) => {
    const h = iso(ya); let u = null;
    for (const d of [mas(h, -1), h]) if (toca(r, d)) for (const q of tomas(r, d)) if (q.x <= ya && +q.x >= r.f) u = q;
    return u && !u.ok && ya - u.x < (r.fijo ? 12 : 3) * H ? u : null;
  };
  const proximas = (r, ya = new Date(), dias = 14) => { const l = []; for (let n = -1, h = iso(ya); n < dias; n++) { const d = mas(h, n); if (toca(r, d)) l.push(...tomas(r, d).filter(q => q.x > ya && !q.ok)); } return l; };
  const cuerpo = (r, q, idi) => { const n = llevas(r, q.d); return (r.veces == 1 ? tx(idi, 'una') : tx(idi, 'de', q.i + 1, r.veces)) + (n ? ' ' + tx(idi, 'lleva', n) : ''); };
  /* iPhone: iOS guarda hasta 64 avisos por app. Primero uno por cada vez; lo que sobra insiste en los que no se quitan */
  const INSISTE = [5, 10, 15, 20, 30, 45, 60];
  function programa(recs, ya = new Date(), idi = 'es') {
    const l = recs.filter(r => r.act && r.cel), todas = l.flatMap(r => proximas(r, ya).map(q => ({ r, q }))).sort((a, b) => a.q.x - b.q.x), fijos = l.some(r => r.fijo), base = todas.slice(0, fijos ? 38 : 58), s = [];
    const aviso = ({ r, q }, x, n) => ({ id: 'hub|' + q.k + '|' + n, k: q.k, r: r.id, t: r.t, x: cuerpo(r, q, idi), en: +x, bot: boton(r, idi) });
    for (const o of base) s.push(aviso(o, o.q.x, 0));
    let quedan = 20; const ahora = l.filter(r => r.fijo).map(r => ({ r, q: vigente(r, ya) })).filter(o => o.q);
    for (const o of [...ahora, ...base.filter(o => o.r.fijo)]) {
      const sig = [...tomas(o.r, o.q.d)].find(q => q.x > o.q.x)?.x, t0 = +o.q.x, atras = ahora.includes(o);
      const m = atras ? [...INSISTE, ...Array.from({ length: 44 }, (_, j) => 75 + j * 15)] : INSISTE; let van = 0;
      for (const z of m) { const x = t0 + z * 6e4; if (quedan && van < 8 && x > +ya + 2e4 && !(sig && x >= +sig)) { quedan--; van++; s.push(aviso(o, x, z)); } }
    }
    const u = base[base.length - 1]; if (u) s.push({ id: 'hub|fin', k: '', r: 'fin', t: tx(idi, 'fin'), x: tx(idi, 'finT'), en: +u.q.x + 6e4, bot: '' });
    return s;
  }
  raiz.Avisos = { FIJO, LUEGO, TX, tx, boton, iso, mas, sano, entra, tomas, toca, hecha, llevas, pone, parte, vigente, proximas, cuerpo, programa };
})(globalThis);
