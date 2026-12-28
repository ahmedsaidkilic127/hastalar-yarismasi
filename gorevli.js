// Görevli paneli: görevli bağlantısıyla (ya da ortak şifreyle) girilir, bölge ekranda seçilir.
import { $, el, sade, by, coz, json, sifredenAnahtar, baglantidanAnahtar } from './ortak.js';
const ana = $('#ana'), cikis = $('#cikis'), degis = $('#degis'), tr = (a, b) => a.localeCompare(b, 'tr');
const VARSAYILAN = `Selamün aleyküm,

{ad} adlı öğrencimizin Hastalar Risalesi Yarışması sonucu hazır. Sırasını, yanlış yaptığı soruları ve cevap kâğıdını bu bağlantıdan görebilirsiniz:

{bağlantı}

Bağlantı yalnız ailenize özeldir, lütfen başkasıyla paylaşmayın.

Hamidiye Kültür ve Eğitim Vakfı`;
const depo = (d => ({ al: k => { try { return JSON.parse(d().getItem(k)); } catch { return null; } }, koy: (k, v) => { try { v == null ? d().removeItem(k) : d().setItem(k, JSON.stringify(v)); } catch { /* gizli pencere */ } } }));
const kalici = depo(() => localStorage);
const baglanti = o => new URL('veli/#' + o.t, location.href.split('#')[0]).href;
const telYaz = n => `0${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6, 8)} ${n.slice(8)}`;
const NOT = { teyitli: '', kagit: '', form: 'kayıt formundan', supheli: 'okunaklı değil, kontrol edin' };

const kasaAl = () => fetch('veri/kasa.json', { cache: 'no-cache' }).then(r => r.json());
const kasaAc = async (t, j) => json(await coz(await baglantidanAnahtar(t, 'gorevli-baglantisi'), by(j.kasa)));
function giris(mesaj = '') {
  cikis.hidden = degis.hidden = true;
  const g = el('input', { id: 'sir', type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'XXXX-XXXX-XXXX' }), b = el('button', { type: 'submit', class: 'ana-dugme' }, 'Devam et'), hata = el('p', { class: 'hata', role: 'alert' }, mesaj);
  ana.replaceChildren(el('div', { class: 'baslik' }, el('h1', {}, 'Görevli girişi'), el('p', { class: 'giris' }, 'Size gönderilen görevli bağlantısına dokunun, şifre sorulmaz. Bağlantı yanınızda değilse ortak şifreyi yazın.')),
    el('form', { class: 'kilit', onsubmit: async e => {
      e.preventDefault(); hata.textContent = ''; const sir = g.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (sir.length < 12) { hata.textContent = 'Şifre en az 12 karakterdir. Eksiksiz yazın.'; return; }
      b.disabled = true; b.textContent = 'Açılıyor…';
      try {
        const j = await kasaAl(), k = await sifredenAnahtar(sir, j.tuz, j.tur); let t = null;
        for (const x of j.sifre) try { t = new TextDecoder().decode(await coz(k, by(x))); break; } catch { /* sıradaki */ }
        if (t) { kalici.koy('gorevli', t); return basla(await kasaAc(t, j)); } hata.textContent = 'Şifre yanlış. Harfleri ve rakamları kontrol edin.';
      } catch { hata.textContent = 'Bağlantı kurulamadı. İnternetinizi kontrol edip yeniden deneyin.'; }
      b.disabled = false; b.textContent = 'Devam et';
    } }, el('label', { for: 'sir' }, 'Ortak şifre'), el('div', { class: 'giris-satir' }, g, b), hata),
    el('p', { class: 'veli-not' }, 'Veli misiniz? Çocuğunuzun sayfası size WhatsApp’tan gönderilen bağlantıyla açılır.'));
}
let TUM = [];
cikis.addEventListener('click', () => { kalici.koy('gorevli', null); kalici.koy('bolge', null); TUM = []; giris(); });
degis.addEventListener('click', () => { kalici.koy('bolge', null); bolgeSec(); scrollTo(0, 0); });
const HEPSI = 'Bütün bölgeler', YOK = 'Bölgesi belirlenmemiş';

async function basla(l) {
  cikis.hidden = false;
  // bölgesi sonradan yazılan öğrenciler: "KOD = Bölge"
  const duz = {}; try { for (const s of (await fetch('bolge-duzeltme.txt', { cache: 'no-store' }).then(r => r.ok ? r.text() : '')).split(/\r?\n/)) { const m = s.match(/^\s*([0-9A-F]{8})\s*=\s*([^(#]*)/i); if (m?.[2].trim()) duz[m[1].toUpperCase()] = m[2].trim(); } } catch { /* dosya yoksa düzeltme yok */ }
  const adlar = [...new Set(l.map(o => o.b).filter(Boolean))], ayni = b => adlar.find(a => sade(a) === sade(b)) ?? b;
  TUM = l.map(o => duz[o.id] ? { ...o, b: ayni(duz[o.id]) } : o);
  const son = kalici.al('bolge'); son && (son === HEPSI || son === YOK || TUM.some(o => o.b === son)) ? panel(son) : bolgeSec();
}
function bolgeSec() {
  degis.hidden = true; const gitti = kalici.al('gitti') ?? {}, sec = b => { kalici.koy('bolge', b); panel(b); scrollTo(0, 0); };
  const dugme = (b, l) => { const kalan = l.filter(o => o.tel.length && !gitti[o.id]).length; return el('li', {}, el('button', { type: 'button', onclick: () => sec(b) }, el('b', {}, b), el('span', {}, `${l.length} öğrenci` + (l.some(o => gitti[o.id]) ? `, ${kalan} aile kaldı` : '')))); };
  const adlar = [...new Set(TUM.map(o => o.b).filter(Boolean))].sort(tr), yok = TUM.filter(o => !o.b);
  ana.replaceChildren(el('div', { class: 'baslik' }, el('h1', {}, 'Bölge seç'), el('p', { class: 'giris' }, 'Bölgenize dokunun, öğrenciler ve veli numaraları açılsın.')),
    el('ul', { class: 'bolgeler' }, adlar.map(b => dugme(b, TUM.filter(o => o.b === b)))), el('ul', { class: 'bolgeler diger' }, yok.length ? dugme(YOK, yok) : null, dugme(HEPSI, TUM)));
}

function panel(secili) {
  degis.hidden = false;
  const yon = secili === HEPSI, O = yon ? TUM : TUM.filter(o => secili === YOK ? !o.b : o.b === secili);
  const gitti = kalici.al('gitti') ?? {}, d = { b: '', k: '', c: '', durum: '', diz: 's', q: '' };
  let sablon = kalici.al('mesaj') ?? VARSAYILAN; const mesaj = o => sablon.replaceAll('{ad}', o.ad).replaceAll('{bağlantı}', baglanti(o));
  const DURUM = { '': ['Hepsi', () => true], bekliyor: ['Mesaj açılmayanlar', o => o.tel.length && !gitti[o.id]], gitti: ['Mesaj açılanlar', o => gitti[o.id]], supheli: ['Numarası kontrol edilecekler', o => o.tel[0]?.d === 'supheli'], yok: ['Numarası olmayanlar', o => !o.tel.length] };
  const DIZ = { s: ['Sıra', (a, b) => a.k - b.k || a.s - b.s], ad: ['Ad', (a, b) => tr(a.ad, b.ad)], b: ['Bölge', (a, b) => tr(a.b || 'zz', b.b || 'zz') || a.k - b.k || a.s - b.s], c: ['Sınıf', (a, b) => (a.c || 99) - (b.c || 99) || a.s - b.s], z: ['Zorluk puanı', (a, b) => b.z - a.z] };
  const secim = (ad, etiket, liste) => { const s = el('select', { id: 'f-' + ad, onchange: e => { d[ad] = e.target.value; ciz(); } }, liste.map(([x, m]) => el('option', { value: x }, m))); return el('div', { class: 'alan' }, el('label', { for: 'f-' + ad }, etiket), s); };
  const bolgeler = [...new Set(O.map(o => o.b).filter(Boolean))].sort(tr), say = f => O.filter(f).length;
  const ozet = el('p', { class: 'ozet-satir', 'aria-live': 'polite' }), durum = el('p', { class: 'durum' }), liste = el('ul', { class: 'aileler' });
  const tarih = t => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  function kart(o) {
    const li = el('li', { class: gitti[o.id] ? 'gitti' : '' }), kopya = el('button', { type: 'button', class: 'temizle', onclick: async () => { try { await navigator.clipboard.writeText(mesaj(o)); kopya.textContent = 'Kopyalandı'; } catch { prompt('Mesajı kopyalayın:', mesaj(o)); } setTimeout(() => { kopya.textContent = 'Mesajı kopyala'; }, 2000); } }, 'Mesajı kopyala');
    const gonder = (t, i) => el('a', { class: i ? 'temizle' : 'wa', href: `https://wa.me/90${t.n}?text=${encodeURIComponent(mesaj(o))}`, target: '_blank', rel: 'noopener noreferrer', onclick: () => { gitti[o.id] = Date.now(); kalici.koy('gitti', gitti); setTimeout(() => { li.replaceWith(kart(o)); ozetle(); }, 300); } }, i ? `Diğer numaraya: ${telYaz(t.n)}` : 'Aileyi bilgilendir');
    li.append(el('div', { class: 'kisi' }, el('h2', {}, o.ad), el('p', {}, [`${o.k}. kategori ${o.s}. sıra`, o.bs ? `bölgede ${o.bs}. sıra` : null, o.c ? `${o.c}. sınıf` : null, o.b ? (yon ? o.b : null) : `kod ${o.id}`].filter(Boolean).join(', ')),
      o.tel.length ? el('p', { class: 'tel' + (o.tel[0].d === 'supheli' ? ' supheli' : '') }, el('b', {}, telYaz(o.tel[0].n)), NOT[o.tel[0].d] && ` ${NOT[o.tel[0].d]}`) : el('p', { class: 'tel yok' }, 'Veli numarası yok. Mesajı kopyalayıp kendiniz gönderin.'),
      gitti[o.id] ? el('p', { class: 'gitti-not' }, `Mesaj ${tarih(gitti[o.id])} tarihinde açıldı. `, el('button', { type: 'button', class: 'geri-al', onclick: () => { delete gitti[o.id]; kalici.koy('gitti', gitti); li.replaceWith(kart(o)); ozetle(); } }, 'İşareti kaldır')) : null),
      el('div', { class: 'islem' }, o.tel.map(gonder), kopya, el('a', { class: 'temizle', href: 'veli/#' + o.t, target: '_blank', rel: 'noopener' }, 'Paneli gör')));
    return li;
  }
  const ozetle = () => { ozet.textContent = `${O.length} öğrenci, ${say(o => o.tel.length)} ailenin numarası var. ${say(o => gitti[o.id])} aileye mesaj açıldı.`; };
  function ciz() {
    const p = sade(d.q).split(/\s+/).filter(Boolean);
    const l = O.filter(o => (!d.b || (d.b === '-' ? !o.b : o.b === d.b)) && (!d.k || String(o.k) === d.k) && (!d.c || String(o.c) === d.c) && DURUM[d.durum][1](o) && p.every(x => sade(o.ad).includes(x) || o.tel.some(t => t.n.includes(x.replace(/^0/, ''))))).sort(DIZ[d.diz][1]);
    durum.textContent = l.length ? `${l.length} öğrenci listeleniyor` : 'Bu seçimle öğrenci bulunamadı.'; liste.replaceChildren(...l.map(kart));
  }
  const metin = el('textarea', { id: 'sablon', rows: '11' }); metin.value = sablon; const mhata = el('p', { class: 'hata', role: 'alert' });
  ana.replaceChildren(
    el('div', { class: 'baslik' }, el('h1', {}, secili), ozet),
    el('details', { class: 'mesaj' }, el('summary', {}, 'Mesaj metnini düzenle'), el('label', { for: 'sablon' }, 'Mesaj'), metin, el('p', { class: 'ipucu' }, '{ad} yerine öğrencinin adı, {bağlantı} yerine ailenin özel bağlantısı yazılır.'), mhata,
      el('div', { class: 'giris-satir' }, el('button', { type: 'button', class: 'ana-dugme', onclick: () => { if (!metin.value.includes('{bağlantı}')) { mhata.textContent = 'Mesajda {bağlantı} bulunmalı, yoksa aile sayfayı açamaz.'; return; } mhata.textContent = ''; sablon = metin.value; kalici.koy('mesaj', sablon); ciz(); durum.textContent = 'Mesaj kaydedildi. ' + durum.textContent; } }, 'Kaydet'), el('button', { type: 'button', class: 'temizle', onclick: () => { metin.value = sablon = VARSAYILAN; kalici.koy('mesaj', null); mhata.textContent = ''; ciz(); } }, 'İlk hâline döndür'))),
    el('div', { class: 'suzgec' + (yon ? ' bes' : '') }, el('div', { class: 'alan genis2' }, el('label', { for: 'f-q' }, 'İsim ya da numara'), el('input', { id: 'f-q', type: 'search', autocomplete: 'off', oninput: e => { d.q = e.target.value; ciz(); } })),
      yon ? secim('b', 'Bölge', [['', 'Bütün bölgeler'], ...bolgeler.map(b => [b, `${b} (${say(o => o.b === b)})`]), ...(say(o => !o.b) ? [['-', `Bölgesi belirlenmemiş (${say(o => !o.b)})`]] : [])]) : null,
      secim('durum', 'Durum', Object.entries(DURUM).map(([k, [m]]) => [k, m])), secim('k', 'Kategori', [['', 'İki kategori'], ['1', '1. kategori'], ['2', '2. kategori']]), secim('c', 'Sınıf', [['', 'Bütün sınıflar'], ...[3, 4, 5, 6, 7, 8].filter(c => say(o => o.c === c)).map(c => [String(c), `${c}. sınıf`]), ...(say(o => !o.c) ? [['0', 'Sınıfı yazılmamış']] : [])]), secim('diz', 'Diz', Object.entries(DIZ).filter(([k]) => yon || k !== 'b').map(([k, [m]]) => [k, m]))),
    durum, liste);
  ozetle(); ciz();
}
// giriş: bağlantıdaki anahtar bir kez okunur, cihazda saklanır ve adres çubuğundan silinir
const gelen = location.hash.match(/^#g=([A-Za-z0-9]{22})$/)?.[1], anahtar = gelen ?? kalici.al('gorevli');
if (gelen) history.replaceState(null, '', location.pathname);
if (anahtar) {
  try { const l = await kasaAc(anahtar, await kasaAl()); kalici.koy('gorevli', anahtar); await basla(l); }
  catch (e) { if (e instanceof TypeError) giris('Bağlantı kurulamadı. Sayfayı yenileyin.'); else { kalici.koy('gorevli', null); giris('Görevli bağlantısı geçersiz ya da değişmiş. Yeni bağlantı isteyin.'); } }
} else giris(location.hash.startsWith('#/') ? 'Bu sayfa artık yalnız görevlilere açık. Veliler kendilerine gönderilen bağlantıyı kullanır.' : '');
