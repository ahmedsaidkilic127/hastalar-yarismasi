// Aile sayfası: bağlantıdaki anahtar yalnız bir öğrencinin kaydını açar. Sayfada başka yere giden bağlantı yoktur.
import { $, el, by, coz, json, hamAnahtar, baglantidanAnahtar, baglantidanYer } from '../ortak.js';
const ana = $('#ana'), hata = (b, m) => ana.replaceChildren(el('div', { class: 'baslik' }, el('h1', {}, b), el('p', { class: 'giris' }, m)));
const jeton = location.hash.match(/^#([A-Za-z0-9]{22})(?![A-Za-z0-9])/)?.[1] ?? '';   // sona yapışan nokta ya da yazı bağlantıyı bozmasın

async function ac() {
  if (jeton.length !== 22) return hata('Bağlantı eksik', 'Size gönderilen mesajdaki bağlantıya dokunarak açın. Bağlantı yarım kopyalanmış olabilir.');
  let v, yer;
  try { yer = await baglantidanYer(jeton); const r = await fetch(`../veri/v/${yer}.bin`); if (r.status === 404) return hata('Bağlantı geçersiz', 'Bu bağlantı artık kullanılmıyor ya da yanlış kopyalanmış. Görevlinizden yeni bağlantı isteyin.'); v = json(await coz(await baglantidanAnahtar(jeton), new Uint8Array(await r.arrayBuffer()))); }
  catch { return hata('Sayfa açılamadı', 'İnternetinizi kontrol edip sayfayı yenileyin.'); }
  ciz(v);
}
function ciz(o) {
  const soru = o.k === 1 ? 30 : 40, durum = s => s.c === '-' ? 'bos' : s.c === s.a ? 'dogru' : 'yanlis';
  const S = [...o.cevap].map((c, i) => ({ no: String(i + 1), ad: `${i + 1}. soru`, c, a: o.anahtar[i], n: o.yapamayan[i] })).concat([...o.yedek].map((c, i) => ({ no: `Y${i + 1}`, ad: `${i + 1}. yedek soru`, c, a: o.yanahtar[i], n: o.yapamayan[soru + i] })));
  const yanlis = S.filter(s => durum(s) !== 'dogru'), say = d => yanlis.filter(s => durum(s) === d).length;
  const kutu = (m, y) => y && el('div', { class: 'yer' }, el('span', {}, m), el('b', {}, `${y[0]}.`, el('small', {}, ` / ${y[1]}`)));
  const kart = s => el('article', { class: `soru ${durum(s)}`, id: `soru-${s.no}` },
    el('header', {}, el('h3', {}, s.ad), el('p', { class: 'cvp' }, el('span', { class: 'sen' }, durum(s) === 'bos' ? 'Boş bırakılmış' : ['Verilen cevap ', el('b', {}, s.c)]), durum(s) === 'dogru' ? null : el('span', { class: 'dgr' }, 'Doğru cevap ', el('b', {}, s.a)))),
    el('img', { src: `../soru/${s.no}.webp`, alt: `${s.ad} metni ve şıkları`, loading: 'lazy' }), el('p', { class: 'oran' }, `${o.n} öğrenciden ${o.n - s.n} kişi doğru yaptı.`),
    el('details', {}, el('summary', {}, 'Doğru cevap neden bu?'), el('img', { src: `../soru/a${s.no}.webp`, alt: `${s.ad} için doğru şık ve Hastalar Risalesi’ndeki dayanağı`, loading: 'lazy' })));
  const satir = s => el('li', { class: durum(s) }, el('button', { type: 'button', 'aria-label': `${s.ad}: ${s.c === '-' ? 'boş' : s.c}, doğrusu ${s.a}`, onclick: () => { sec(durum(s) === 'dogru' ? 'tum' : 'yanlis'); document.getElementById(`soru-${s.no}`)?.scrollIntoView({ block: 'start' }); } }, el('b', {}, s.no), ...'ABCD'.split('').map(h => el('i', { class: [h === s.c && 'secili', h === s.a && 'anahtar'].filter(Boolean).join(' ') }, h))));
  const fk = el('div', { class: 'foto-kutu' }, el('p', { class: 'bekle' }, 'Fotoğraf açılıyor…')), buyut = el('button', { type: 'button', class: 'temizle', onclick: () => { buyut.textContent = fk.classList.toggle('buyuk') ? 'Küçült' : 'Büyüt'; } }, 'Büyüt');
  const bolum = {
    yanlis: [`Yanlışlar (${yanlis.length})`, () => yanlis.length ? [el('p', { class: 'giris' }, `${say('yanlis')} yanlış, ${say('bos')} boş. Yedek sorular dahildir.`), ...yanlis.map(kart)] : [el('p', { class: 'giris' }, 'Hiç yanlış yok. Bütün sorular doğru yapılmış.')]],
    kagit: ['Cevap kâğıdı', () => [el('div', { class: 'kagit' }, el('div', {}, el('h3', {}, 'Okunan işaretler'), el('p', { class: 'anahtar-not' }, el('i', { class: 'secili anahtar' }), ' doğru ', el('i', { class: 'secili' }), ' yanlış ', el('i', { class: 'anahtar' }), ' doğru cevap'), el('ol', { class: 'optik' }, S.slice(0, soru).map(satir)), el('h3', {}, 'Yedek sorular'), el('ol', { class: 'optik' }, S.slice(soru).map(satir))), el('div', {}, el('div', { class: 'durum-satir' }, el('h3', {}, 'Kâğıdın fotoğrafı'), buyut), fk))]],
    tum: ['Bütün sorular', () => S.map(kart)],
  };
  const icerik = el('div', { class: 'icerik' }), sekme = Object.entries(bolum).map(([k, [m]]) => el('button', { type: 'button', role: 'tab', 'data-s': k, onclick: () => sec(k) }, m));
  let acik; const sec = k => { if (k === acik) return; acik = k; sekme.forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === k))); icerik.replaceChildren(...bolum[k][1]()); };
  document.title = `${o.ad} | Hastalar Risalesi Yarışması`;
  ana.replaceChildren(el('div', { class: 'baslik ogr' }, el('h1', {}, o.ad), el('p', { class: 'giris' }, [`${o.k}. kategori`, o.c ? `${o.c}. sınıf` : null, o.b].filter(Boolean).join(', '))),
    el('div', { class: 'yerler' }, kutu('Genel sıra', o.yer.genel), kutu('Bölge sırası', o.yer.bolge), kutu('Sınıf sırası', o.yer.sinif)),
    el('dl', { class: 'puan' }, el('div', {}, el('dt', {}, 'Doğru'), el('dd', {}, `${o.d}`, el('small', {}, ` / ${soru}`))), el('div', {}, el('dt', {}, 'Yedek doğru'), el('dd', {}, `${o.y}`, el('small', {}, ' / 3'))), el('div', {}, el('dt', {}, 'Zorluk puanı'), el('dd', {}, String(o.z)))),
    el('details', { class: 'nasil' }, el('summary', {}, 'Sıra nasıl belirlendi?'), el('p', {}, 'Önce doğru sayısına bakıldı. Eşitlikte 3 yedek sorudan daha çoğunu bilen, yine eşitlikte zor soruları bilen öne geçti. Zorluk puanı, doğru yapılan her soru için o soruyu yapamayan öğrenci sayısının toplamıdır. ' + (o.q ? 'Bu öğrencinin sırası, üçü de eşit çıktığı için kurayla belirlendi.' : 'Üçü de eşitse kura çekildi.'))),
    el('div', { class: 'sekme-satir', role: 'tablist' }, sekme), icerik);
  sec('yanlis');
  (async () => { try { const im = el('img', { class: 'kagit-foto', alt: `${o.ad} cevap kâğıdının fotoğrafı` }); im.src = URL.createObjectURL(new Blob([await coz(await hamAnahtar(by(o.fk)), new Uint8Array(await fetch(`../veri/f/${o.f}.bin`).then(r => r.arrayBuffer())))], { type: 'image/webp' })); await im.decode(); fk.replaceChildren(im); } catch { fk.replaceChildren(el('p', { class: 'bekle' }, 'Fotoğraf açılamadı. Sayfayı yenileyip tekrar deneyin.')); } })();
}
addEventListener('hashchange', () => location.reload());
ac();
