import assert from 'node:assert/strict';
import { planla, puan, denetle, araliklar, hindiSuresi, cozmeGunu, saatOku, saatYaz, sureYaz, ADIM, ISITMA, HAZIRLIK_ONCE, ORNEK } from './core.mjs';

let sayac = 0;
const kontrol = (ad, fn) => { try { fn(); sayac++; } catch (e) { console.error('✗ ' + ad); throw e; } };
const T = 18 * 60;
const BOL = { raf: 2, goz: 4, el: 1 };
const yemek = (ad, o) => ({ ad, hazirlik: 0, pisirme: 0, kaynak: 'yok', derece: null, dinlenme: 0, sicak: 0, ...o });

// ---------- Tek yemek ----------
kontrol('Tek fırın yemeği: tam sofra saatinde biter, geriye doğru doğru saatler', () => {
  const p = planla([yemek('Kek', { hazirlik: 20, pisirme: 40, kaynak: 'firin', derece: 180, dinlenme: 10 })], BOL, T);
  const y = p.yemekler[0];
  assert.deepEqual([y.bitis, y.pisirmeBit, y.pisirmeBas, y.isitmaBas, y.hazirlikBas], [T, T - 10, T - 50, T - 50 - ISITMA, T - 70]);
  assert.equal(p.baslangic, T - 70);
  assert.equal(y.erken, 0);
});
kontrol('Süreler 5 dakikaya yukarı yuvarlanır', () => {
  const p = planla([yemek('Sos', { hazirlik: 3, pisirme: 12, kaynak: 'ocak' })], BOL, T);
  assert.equal(p.yemekler[0].hazirlik, 5);
  assert.equal(p.yemekler[0].pisirme, 15);
});
kontrol('Bitiş eksi dinlenme eksi pişirme = pişirme başı', () => {
  const a = araliklar({ hazirlik: 10, pisirme: 30, dinlenme: 15, kaynak: 'ocak' }, 600);
  assert.deepEqual([a.pisirmeBit, a.pisirmeBas, a.hazirlikBas], [585, 555, 545]);
});

// ---------- Kaynaklar ----------
kontrol('Fırın aynı anda iki farklı derecede olamaz', () => {
  const p = planla([
    yemek('A', { pisirme: 30, kaynak: 'firin', derece: 200, sicak: 60 }),
    yemek('B', { pisirme: 30, kaynak: 'firin', derece: 160, sicak: 60 }),
  ], BOL, T);
  assert.deepEqual(denetle(p, BOL), []);
  const [a, b] = p.yemekler;
  assert.ok(a.pisirmeBit <= b.isitmaBas || b.pisirmeBit <= a.isitmaBas, 'çakışıyor');
});
kontrol('Aynı derecede iki yemek iki rafa birlikte girer', () => {
  const p = planla([
    yemek('A', { pisirme: 30, kaynak: 'firin', derece: 180 }),
    yemek('B', { pisirme: 30, kaynak: 'firin', derece: 180 }),
  ], { raf: 2, goz: 1, el: 1 }, T);
  assert.equal(p.yemekler[0].pisirmeBas, p.yemekler[1].pisirmeBas);
});
kontrol('Tek raflı fırında aynı dereceyse arka arkaya, ısıtmaya gerek kalmaz', () => {
  const p = planla([
    yemek('A', { pisirme: 30, kaynak: 'firin', derece: 180, sicak: 60 }),
    yemek('B', { pisirme: 30, kaynak: 'firin', derece: 180, sicak: 60 }),
  ], { raf: 1, goz: 1, el: 1 }, T);
  assert.deepEqual(denetle(p, { raf: 1, goz: 1, el: 1 }), []);
  const once = p.yemekler.slice().sort((x, y) => x.pisirmeBas - y.pisirmeBas);
  assert.equal(once[0].pisirmeBit, once[1].pisirmeBas);
  assert.equal(once[1].isitmaGerek, false);
  assert.equal(p.adimlar.filter(a => a.tur === 'isit').length, 1);
});
kontrol('Ocak gözü sınırı', () => {
  const ys = [1, 2, 3].map(i => yemek('Tencere ' + i, { pisirme: 20, kaynak: 'ocak', sicak: 60 }));
  const m = { raf: 1, goz: 2, el: 1 };
  const p = planla(ys, m, T);
  assert.deepEqual(denetle(p, m), []);
  assert.equal(p.yemekler.filter(y => y.bitis === T).length, 2);
});
kontrol('Tek el: hazırlıklar üst üste binmez; hazırlık en fazla 1 saat önce biter', () => {
  const ys = [1, 2, 3].map(i => yemek('Salata ' + i, { hazirlik: 15, pisirme: 0, sicak: 0 }));
  const p = planla(ys, BOL, T);
  assert.deepEqual(denetle(p, BOL), []);
  // Üçü de sofra saatinde "hazır" sayılır; hazırlıklar 17:15–18:00 arasına sırayla dizilir
  assert.deepEqual(p.yemekler.map(y => y.hazirlikBas).sort((a, b) => a - b), [T - 45, T - 30, T - 15]);
  assert.ok(p.yemekler.every(y => y.erken === 0));
});
kontrol('Sıcak penceresi dar olan önce yerleşir', () => {
  const p = planla([
    yemek('Geniş', { pisirme: 30, kaynak: 'firin', derece: 200, sicak: 120 }),
    yemek('Dar', { pisirme: 30, kaynak: 'firin', derece: 160, sicak: 0 }),
  ], BOL, T);
  assert.equal(p.yemekler[1].bitis, T);
  assert.ok(p.yemekler[0].sicakKalir);
});

// ---------- Rastgele ----------
kontrol('400 rastgele mutfak: hiçbir kaynak aşılmaz, hiçbir yemek sofradan sonra bitmez', () => {
  let s = 2026;
  const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  for (let k = 0; k < 400; k++) {
    const m = { raf: 1 + Math.floor(r() * 3), goz: 1 + Math.floor(r() * 4), el: 1 + Math.floor(r() * 2) };
    const n = 1 + Math.floor(r() * 8);
    const ys = Array.from({ length: n }, (_, i) => {
      const kaynak = ['firin', 'ocak', 'yok'][Math.floor(r() * 3)];
      return yemek('Y' + i, {
        hazirlik: Math.floor(r() * 40), pisirme: Math.floor(r() * 120), kaynak, derece: kaynak === 'firin' ? [160, 180, 200, 220][Math.floor(r() * 4)] : null,
        dinlenme: Math.floor(r() * 30), sicak: Math.floor(r() * 60),
      });
    });
    const p = planla(ys, m, T);
    assert.deepEqual(denetle(p, m), [], `mutfak ${k}`);
    assert.ok(p.yemekler.every(y => !y.sigmadi), `mutfak ${k}`);
    assert.ok(p.yemekler.every(y => y.bitis % ADIM === 0 && y.hazirlikBit <= y.pisirmeBas && y.pisirmeBas - y.hazirlikBit <= HAZIRLIK_ONCE));
  }
});

// ---------- Örnek ----------
kontrol('Örnek sofra: denetimden geçer, 7 yemekten 6’sı sıcak kalır', () => {
  const p = planla(ORNEK.yemekler, ORNEK.mutfak, ORNEK.sofra);
  assert.deepEqual(denetle(p, ORNEK.mutfak), []);
  assert.deepEqual(p.yemekler.filter(y => !y.sicakKalir).map(y => y.ad), ['İç pilav']);
  assert.equal(saatYaz(p.baslangic), '11:55');
});
kontrol('Örnek: fırın 180 → 165 → 200 derece sırasıyla kullanılır', () => {
  const p = planla(ORNEK.yemekler, ORNEK.mutfak, ORNEK.sofra);
  assert.deepEqual(p.firin.map(f => f.derece), [180, 165, 200]);
});

kontrol('İyileştirme: pilav 200°C olunca sıra değişir ve 7 yemeğin 7’si sıcak yetişir', () => {
  const ys = structuredClone(ORNEK.yemekler); ys[1].derece = 200;
  const p = planla(ys, ORNEK.mutfak, ORNEK.sofra);
  assert.deepEqual(denetle(p, ORNEK.mutfak), []);
  assert.equal(p.yemekler.filter(y => y.sicakKalir).length, 7);
});
kontrol('İyileştirme hiçbir zaman ilk sıradan kötü plan vermez, bazen daha iyisini bulur (300 rastgele mutfak)', () => {
  let s = 77, daha = 0;
  const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  for (let k = 0; k < 300; k++) {
    const m = { raf: 1 + Math.floor(r() * 2), goz: 1 + Math.floor(r() * 3), el: 1 };
    const ys = Array.from({ length: 2 + Math.floor(r() * 6) }, (_, i) => {
      const kaynak = ['firin', 'ocak', 'yok'][Math.floor(r() * 3)];
      return yemek('Y' + i, { hazirlik: Math.floor(r() * 30), pisirme: 10 + Math.floor(r() * 90), kaynak, derece: [160, 200][Math.floor(r() * 2)], dinlenme: 0, sicak: Math.floor(r() * 30) });
    });
    const p = planla(ys, m, T), ilk = planla(ys, m, T, { iyilestir: false });
    assert.deepEqual(denetle(p, m), []);
    const a = puan(p), b = puan(ilk);
    assert.ok(a.sicak > b.sicak || (a.sicak === b.sicak && a.soguma <= b.soguma), `mutfak ${k}`);
    if (a.sicak > b.sicak) daha++;
  }
  assert.ok(daha > 0, 'iyileştirme hiç işe yaramadı');
  console.log(`  (300 mutfaktan ${daha} tanesinde iyileştirme daha çok yemeği sıcak yetiştirdi)`);
});

// ---------- Hindi ve saat ----------
kontrol('Hindi süresi: 6 kg (13,2 lb) için 3–3¾ saat', () => assert.deepEqual(hindiSuresi(6), { enAz: 180, enCok: 225 }));
kontrol('Hindi süresi: tablo dışı ağırlıkta null', () => { assert.equal(hindiSuresi(2), null); assert.equal(hindiSuresi(15), null); });
kontrol('Buzdolabında çözme: her ~1,8 kg için 1 gün', () => { assert.equal(cozmeGunu(6), 4); assert.equal(cozmeGunu(1.8), 1); });
kontrol('Saat okuma ve yazma', () => {
  assert.equal(saatOku('18:00'), 1080); assert.equal(saatOku('7.30'), 450); assert.equal(saatOku('25:00'), null);
  assert.equal(saatYaz(1080), '18:00'); assert.equal(saatYaz(-60), 'dün 23:00');
  assert.equal(sureYaz(210), '3 sa 30 dk'); assert.equal(sureYaz(45), '45 dk'); assert.equal(sureYaz(120), '2 sa');
});

console.log(`${sayac} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== await uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}
