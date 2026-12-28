/* Manda un aviso a un iPhone con Web Push: el contenido va cifrado para ese iPhone (RFC 8291) y firmado con la llave de Hub (RFC 8292). */
const te = new TextEncoder(), C = crypto.subtle, P = { name: 'ECDH', namedCurve: 'P-256' };
export const de = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const a64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const une = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };
const hkdf = async (sal, ikm, info, n) => new Uint8Array(await C.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sal, info }, await C.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));

export async function cifra(sub, texto) {
  const suya = de(sub.p256dh), par = await C.generateKey(P, true, ['deriveBits']), mia = new Uint8Array(await C.exportKey('raw', par.publicKey)), sal = crypto.getRandomValues(new Uint8Array(16));
  const comun = new Uint8Array(await C.deriveBits({ name: 'ECDH', public: await C.importKey('raw', suya, P, false, []) }, par.privateKey, 256));
  const ikm = await hkdf(de(sub.auth), comun, une(te.encode('WebPush: info\0'), suya, mia), 32), k = await hkdf(sal, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(sal, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const d = new Uint8Array(await C.encrypt({ name: 'AES-GCM', iv }, await C.importKey('raw', k, 'AES-GCM', false, ['encrypt']), une(te.encode(texto), new Uint8Array([2]))));
  return une(sal, new Uint8Array([0, 0, 16, 0, 65]), mia, d);
}
export async function firma(p, destino, ya = Date.now()) {
  const x = de(p.pub), k = await C.importKey('jwk', { kty: 'EC', crv: 'P-256', x: a64(x.slice(1, 33)), y: a64(x.slice(33)), d: p.priv }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), j = o => a64(te.encode(JSON.stringify(o)));
  const t = j({ typ: 'JWT', alg: 'ES256' }) + '.' + j({ aud: new URL(destino).origin, exp: Math.floor(ya / 1000) + 12 * 3600, sub: 'https://asdddddffff.github.io/hub/' });
  return `vapid t=${t}.${a64(await C.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(t)))}, k=${p.pub}`;
}
/* devuelve el estado; tema: si el iPhone está sin internet, el nuevo reemplaza al que quedó esperando */
export async function manda(p, o, tema, ttl) {
  const r = await fetch(p.sub.endpoint, { method: 'POST', headers: { Authorization: await firma(p, p.sub.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ttl), Urgency: 'high', Topic: tema }, body: await cifra(p.sub, JSON.stringify(o)) });
  return r.status;
}
