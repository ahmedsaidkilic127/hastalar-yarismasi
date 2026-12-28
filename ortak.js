// İki ekranın ortak parçaları: öğe kurucu, ad sadeleştirme, şifre çözme.
export const $ = (s, k = document) => k.querySelector(s);
export const el = (ad, oz = {}, ...cocuk) => { const e = document.createElement(ad); for (const [k, v] of Object.entries(oz)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); } e.append(...cocuk.flat().filter(c => c != null && c !== false && c !== '')); return e; };
export const sade = s => s.toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
const C = crypto.subtle, yaz = new TextEncoder();
export const by = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const coz = (k, b) => C.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12));
export const json = b => JSON.parse(new TextDecoder().decode(b));
export const hamAnahtar = b => C.importKey('raw', b, 'AES-GCM', false, ['decrypt']);
export const sifredenAnahtar = async (sir, tuz, tur) => C.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: by(tuz), iterations: tur }, await C.importKey('raw', yaz.encode(sir), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
export const baglantidanAnahtar = async (t, amac = 'aile-baglantisi') => C.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: yaz.encode(amac) }, await C.importKey('raw', yaz.encode(t), 'HKDF', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
export const baglantidanYer = async t => [...new Uint8Array(await C.digest('SHA-256', yaz.encode('yer:' + t)))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 24);
