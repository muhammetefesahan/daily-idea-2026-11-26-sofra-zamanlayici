// Sofra Zamanlayıcı: birden çok yemeği tek fırın, birkaç ocak gözü ve sınırlı elle,
// hepsi sofra saatinde sıcak olacak şekilde geriye doğru yerleştirir.
// Bütün süreler dakika; saatler gece yarısından bu yana dakika. Plan 5 dakikalık adımlarla kurulur.

export const ADIM = 5;
export const ISITMA = 15;   // fırının yeni bir dereceye ısınması (dakika)
export const HAZIRLIK_ONCE = 60;   // hazırlık pişirmeden en fazla bu kadar önce bitebilir (doğranmış sebze bekleyebilir)
const yukari = d => Math.ceil(Math.max(0, d) / ADIM) * ADIM;

// yemek: { ad, hazirlik, pisirme, kaynak: 'firin' | 'ocak' | 'yok', derece, dinlenme, sicak }
//   hazirlik: ellerin meşgul olduğu süre (doğrama, karıştırma)
//   pisirme:  fırında ya da ocakta geçen süre ('yok' ise sadece bekler, ör. buzdolabında)
//   dinlenme: pişirmeden sonra sofraya kadar beklemesi gereken süre (hindi dinlenir, turta soğur)
//   sicak:    sofradan en fazla kaç dakika önce hazır olabilir (sonrası soğur / bayatlar)
// mutfak: { raf (fırına aynı anda giren kap), goz (ocak gözü), el (aynı anda yapılabilen hazırlık) }

function normalize(y) {
  return {
    ...y,
    hazirlik: yukari(y.hazirlik), pisirme: yukari(y.pisirme), dinlenme: yukari(y.dinlenme ?? 0), sicak: Math.max(0, Math.floor((y.sicak ?? 0) / ADIM) * ADIM),
  };
}

// Kaynak tablosu: her 5 dakikalık dilim için fırın derecesi, dolu raf, dolu göz, meşgul el
function yeniTablo() { return new Map(); }
function dilim(tablo, t) { let d = tablo.get(t); if (!d) { d = { derece: null, raf: 0, goz: 0, el: 0 }; tablo.set(t, d); } return d; }
const oku = (tablo, t) => tablo.get(t) ?? { derece: null, raf: 0, goz: 0, el: 0 };

// Bir yemeğin bitiş anı F'ye göre aralıkları
export function araliklar(y, F) {
  const pisirmeBit = F - y.dinlenme;
  const pisirmeBas = pisirmeBit - y.pisirme;
  const isitmaBas = y.kaynak === 'firin' && y.pisirme > 0 ? pisirmeBas - ISITMA : null;
  return { hazirlikBas: pisirmeBas - y.hazirlik, hazirlikBit: pisirmeBas, pisirmeBas, pisirmeBit, bitis: F, isitmaBas };
}

function elBos(tablo, bas, bit, mutfak) {
  for (let t = bas; t < bit; t += ADIM) if (oku(tablo, t).el + 1 > mutfak.el) return false;
  return true;
}
function kaynakBos(tablo, y, a, mutfak) {
  if (y.kaynak === 'firin' && y.pisirme > 0) {
    for (let t = a.isitmaBas; t < a.pisirmeBit; t += ADIM) {
      const d = oku(tablo, t);
      if (d.derece !== null && d.derece !== y.derece) return false;
      if (t >= a.pisirmeBas && d.raf + 1 > mutfak.raf) return false;
    }
  }
  if (y.kaynak === 'ocak') for (let t = a.pisirmeBas; t < a.pisirmeBit; t += ADIM) if (oku(tablo, t).goz + 1 > mutfak.goz) return false;
  return true;
}
function yaz(tablo, y, a) {
  for (let t = a.hazirlikBas; t < a.hazirlikBit; t += ADIM) dilim(tablo, t).el++;
  if (y.kaynak === 'firin' && y.pisirme > 0) for (let t = a.isitmaBas; t < a.pisirmeBit; t += ADIM) { const d = dilim(tablo, t); d.derece = y.derece; if (t >= a.pisirmeBas) d.raf++; }
  if (y.kaynak === 'ocak') for (let t = a.pisirmeBas; t < a.pisirmeBit; t += ADIM) dilim(tablo, t).goz++;
}

// Sıra: önce sıcak penceresi dar olanlar, aynı genişlikte fırın işleri önce, sonra uzun olanlar.
export function siraAnahtari(y) { return [y.sicak, y.kaynak === 'firin' ? 0 : 1, -(y.hazirlik + y.pisirme + y.dinlenme)]; }

// Önce sıra anahtarıyla bir plan kurarım. Sonra soğuk kalan her yemeği sıranın başına alıp yeniden denerim;
// daha çok yemeği sıcak yetiştiren (eşitse soğuma süresi toplamı az olan) planı tutarım. En fazla 4 tur.
export function planla(yemekler, mutfak, sofra, { iyilestir = true } = {}) {
  const ys = yemekler.map((y, i) => ({ ...normalize(y), i }));
  let sira = ys.slice().sort((a, b) => { const x = siraAnahtari(a), z = siraAnahtari(b); for (let k = 0; k < x.length; k++) if (x[k] !== z[k]) return x[k] - z[k]; return a.i - b.i; });
  let enIyi = sirayla(ys, sira, mutfak, sofra);
  for (let tur = 0; iyilestir && tur < 4; tur++) {
    let gelisti = false;
    for (const y of enIyi.yemekler.filter(x => x.sigmadi || !x.sicakKalir)) {
      const yeniSira = [ys[y.i], ...enIyi.sira.filter(x => x.i !== y.i)];
      const aday = sirayla(ys, yeniSira, mutfak, sofra);
      if (dahaIyi(aday, enIyi)) { enIyi = aday; gelisti = true; }
    }
    if (!gelisti) break;
  }
  return enIyi;
}
export function puan(plan) {
  let sicak = 0, soguma = 0;
  for (const y of plan.yemekler) {
    if (y.sigmadi) { soguma += 1e6; continue; }
    if (y.sicakKalir) sicak++; else soguma += y.erken - y.sicak;
  }
  return { sicak, soguma, sure: plan.sofra - plan.baslangic };
}
function dahaIyi(a, b) {
  const x = puan(a), z = puan(b);
  if (x.sicak !== z.sicak) return x.sicak > z.sicak;
  if (x.soguma !== z.soguma) return x.soguma < z.soguma;
  return x.sure < z.sure;
}
function sirayla(ys, sira, mutfak, sofra) {
  const tablo = yeniTablo();
  const sonuc = new Array(ys.length);
  const ENGEC = 24 * 60;   // en fazla bir gün önceye kadar ara
  for (const y of sira) {
    let yer = null;
    for (let F = sofra; F >= sofra - ENGEC; F -= ADIM) {
      const a = araliklar(y, F);
      if (!kaynakBos(tablo, y, a, mutfak)) continue;
      // Hazırlık için elleri boş en geç zamanı ara (pişirmeden hemen önce ya da en fazla HAZIRLIK_ONCE dakika önce)
      for (let kay = 0; kay <= HAZIRLIK_ONCE; kay += ADIM) {
        const bit = a.pisirmeBas - kay;
        if (elBos(tablo, bit - y.hazirlik, bit, mutfak)) { yer = { ...a, hazirlikBas: bit - y.hazirlik, hazirlikBit: bit }; break; }
      }
      if (yer) break;
    }
    if (!yer) { sonuc[y.i] = { ...y, sigmadi: true }; continue; }
    yaz(tablo, y, yer);
    sonuc[y.i] = { ...y, ...yer, erken: sofra - yer.bitis, sicakKalir: sofra - yer.bitis <= y.sicak };
  }
  // Fırın ısıtma başlamadan hemen önce zaten aynı derecedeyse "ısıt" adımı gereksiz
  for (const y of sonuc) {
    if (!y || y.sigmadi || y.isitmaBas === null || y.isitmaBas === undefined) continue;
    y.isitmaGerek = oku(tablo, y.isitmaBas - ADIM).derece !== y.derece;
  }
  const yerlesen = sonuc.filter(s => !s.sigmadi);
  const baslangic = yerlesen.length ? Math.min(...yerlesen.map(s => Math.min(s.hazirlikBas, s.isitmaBas ?? Infinity))) : sofra;
  return { yemekler: sonuc, baslangic, sofra, firin: firinCizelgesi(tablo), adimlar: adimlar(sonuc), tablo, sira };
}

// Fırının derece değişimleri: [{ bas, bit, derece }]
function firinCizelgesi(tablo) {
  const anlar = [...tablo.keys()].filter(t => tablo.get(t).derece !== null).sort((a, b) => a - b);
  const parca = [];
  for (const t of anlar) {
    const d = tablo.get(t).derece, son = parca.at(-1);
    if (son && son.bit === t && son.derece === d) son.bit = t + ADIM;
    else parca.push({ bas: t, bit: t + ADIM, derece: d });
  }
  return parca;
}

// İnsanın okuyacağı adım listesi, saate göre sıralı
export function adimlar(plan) {
  const liste = [];
  const ekle = (t, metin, tur) => liste.push({ t, metin, tur });
  for (const y of plan) {
    if (y.sigmadi) continue;
    if (y.hazirlik > 0) ekle(y.hazirlikBas, `${y.ad}: hazırlığa başla (${y.hazirlik} dk)${y.hazirlikBit < y.pisirmeBas ? ', sonra beklesin' : ''}`, 'el');
    if (y.kaynak === 'firin' && y.pisirme > 0) {
      if (y.isitmaGerek !== false) ekle(y.isitmaBas, `Fırını ${y.derece}°C'ye ayarla (${y.ad} için)`, 'isit');
      ekle(y.pisirmeBas, `${y.ad}: fırına koy (${y.pisirme} dk)`, 'firin');
      ekle(y.pisirmeBit, `${y.ad}: fırından çıkar${y.dinlenme ? `, ${y.dinlenme} dk dinlensin` : ''}`, 'cikar');
    } else if (y.kaynak === 'ocak' && y.pisirme > 0) {
      ekle(y.pisirmeBas, `${y.ad}: ocağa koy (${y.pisirme} dk)`, 'ocak');
      ekle(y.pisirmeBit, `${y.ad}: ocaktan al${y.dinlenme ? `, ${y.dinlenme} dk beklesin` : ''}`, 'cikar');
    } else if (y.pisirme > 0) {
      ekle(y.pisirmeBas, `${y.ad}: bekletmeye başla (${y.pisirme} dk)`, 'bekle');
    }
  }
  liste.sort((a, b) => a.t - b.t || sirala(a.tur) - sirala(b.tur));
  return liste;
}
const sirala = tur => ({ cikar: 0, isit: 1, el: 2, firin: 3, ocak: 4, bekle: 5 }[tur] ?? 9);

// Plan doğrulayıcı (testler için): kaynak sınırları aşılmış mı, bitişler sofradan sonra mı?
export function denetle(plan, mutfak) {
  const hatalar = [];
  const ys = plan.yemekler.filter(y => !y.sigmadi);
  const anlar = new Set();
  for (const y of ys) for (let t = Math.min(y.hazirlikBas, y.isitmaBas ?? Infinity); t < y.pisirmeBit; t += ADIM) anlar.add(t);
  for (const t of anlar) {
    let el = 0, raf = 0, goz = 0; const dereceler = new Set();
    for (const y of ys) {
      if (t >= y.hazirlikBas && t < y.hazirlikBit) el++;
      if (y.kaynak === 'firin' && y.pisirme > 0) {
        if (t >= y.isitmaBas && t < y.pisirmeBit) dereceler.add(y.derece);
        if (t >= y.pisirmeBas && t < y.pisirmeBit) raf++;
      }
      if (y.kaynak === 'ocak' && t >= y.pisirmeBas && t < y.pisirmeBit) goz++;
    }
    if (el > mutfak.el) hatalar.push(`${t}: el`);
    if (raf > mutfak.raf) hatalar.push(`${t}: raf`);
    if (goz > mutfak.goz) hatalar.push(`${t}: göz`);
    if (dereceler.size > 1) hatalar.push(`${t}: iki derece`);
  }
  for (const y of ys) {
    if (y.bitis > plan.sofra) hatalar.push(`${y.ad}: sofradan sonra`);
    if (y.hazirlikBit > y.pisirmeBas || y.pisirmeBas - y.hazirlikBit > HAZIRLIK_ONCE) hatalar.push(`${y.ad}: hazırlık zamanı`);
  }
  return hatalar;
}

// ---------- Hindi yardımcısı ----------
// Dolgusuz hindi, 165°C (325°F) fırında yaklaşık pişme süresi aralığı. Kaynak: ABD Tarım Bakanlığı (USDA) gıda güvenliği tablosu
// (8–12 lb: 2¾–3 sa, 12–14: 3–3¾, 14–18: 3¾–4¼, 18–20: 4¼–4½, 20–24: 4½–5). Pound'u kg'a çeviriyorum.
const LB = 0.45359237;
const HINDI = [[8, 12, 165, 180], [12, 14, 180, 225], [14, 18, 225, 255], [18, 20, 255, 270], [20, 24, 270, 300]];
export function hindiSuresi(kg) {
  const lb = kg / LB;
  const satir = HINDI.find(([a, b]) => lb >= a && lb <= b);
  if (!satir) return null;
  return { enAz: satir[2], enCok: satir[3] };
}
// Buzdolabında çözme: her 4–5 lb (yaklaşık 2 kg) için 1 gün
export function cozmeGunu(kg) { return Math.ceil(kg / (4 * LB)); }

// ---------- Saat ----------
export function saatOku(yazi) {
  const m = String(yazi).trim().match(/^([01]?\d|2[0-3])[:.]([0-5]\d)$/);
  return m ? +m[1] * 60 + +m[2] : null;
}
export function saatYaz(dk) {
  const g = Math.floor(dk / 1440), t = ((dk % 1440) + 1440) % 1440;
  const s = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  return g < 0 ? `dün ${s}` : s;
}
export function sureYaz(dk) {
  const s = Math.floor(dk / 60), d = dk % 60;
  return s ? `${s} sa${d ? ` ${d} dk` : ''}` : `${d} dk`;
}

// ---------- Uydurma örnek: altı kişilik bir şükran sofrası ----------
export const ORNEK = {
  sofra: 18 * 60,
  mutfak: { raf: 2, goz: 4, el: 1 },
  yemekler: [
    { ad: 'Hindi (6 kg)', hazirlik: 30, pisirme: 210, kaynak: 'firin', derece: 165, dinlenme: 30, sicak: 30 },
    { ad: 'İç pilav', hazirlik: 25, pisirme: 45, kaynak: 'firin', derece: 165, dinlenme: 0, sicak: 30 },
    { ad: 'Fırın patates', hazirlik: 20, pisirme: 40, kaynak: 'firin', derece: 200, dinlenme: 0, sicak: 10 },
    { ad: 'Balkabağı turtası', hazirlik: 30, pisirme: 55, kaynak: 'firin', derece: 180, dinlenme: 120, sicak: 300 },
    { ad: 'Patates püresi', hazirlik: 20, pisirme: 25, kaynak: 'ocak', derece: null, dinlenme: 0, sicak: 15 },
    { ad: 'Yeşil fasulye', hazirlik: 15, pisirme: 15, kaynak: 'ocak', derece: null, dinlenme: 0, sicak: 10 },
    { ad: 'Kızılcık sosu', hazirlik: 10, pisirme: 15, kaynak: 'ocak', derece: null, dinlenme: 60, sicak: 240 },
  ],
};
