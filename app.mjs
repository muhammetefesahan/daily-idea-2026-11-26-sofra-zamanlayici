import { planla, hindiSuresi, cozmeGunu, saatOku, saatYaz, sureYaz, ORNEK } from './core.mjs';

const $ = id => document.getElementById(id);
const ANAHTAR = 'sofra-zamanlayici-v1';
const kacama = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RENK = { el: '#fff1d2', isit: '#7a4a2a', firin: '#ff8a3d', ocak: '#5fd7ff', yok: '#c9a0ff', dinlen: '#5a4038' };

let veri = structuredClone(ORNEK);
function kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify(veri)); } catch { /* özel pencere */ } }
function yukle() {
  try {
    const d = JSON.parse(localStorage.getItem(ANAHTAR) || 'null');
    if (!Array.isArray(d?.yemekler) || !d.yemekler.length) return;
    const dk = (v, ust = 1440) => (Number.isInteger(v) && v >= 0 && v <= ust ? v : 0);
    veri = {
      sofra: dk(d.sofra, 1439) || ORNEK.sofra,
      mutfak: { raf: Math.min(6, Math.max(1, dk(d.mutfak?.raf, 6) || 2)), goz: Math.min(8, Math.max(1, dk(d.mutfak?.goz, 8) || 4)), el: Math.min(4, Math.max(1, dk(d.mutfak?.el, 4) || 1)) },
      yemekler: d.yemekler.slice(0, 20).map(y => ({
        ad: String(y.ad ?? 'Yemek').slice(0, 40), hazirlik: dk(y.hazirlik, 600), pisirme: dk(y.pisirme, 720),
        kaynak: ['firin', 'ocak', 'yok'].includes(y.kaynak) ? y.kaynak : 'yok',
        derece: Number.isInteger(y.derece) && y.derece >= 50 && y.derece <= 300 ? y.derece : 180,
        dinlenme: dk(y.dinlenme, 1440), sicak: dk(y.sicak, 1440),
      })),
    };
  } catch { /* bozuk kayıt */ }
}

// ---------- Form ----------
function formuDoldur() {
  $('sofra').value = saatYaz(veri.sofra);
  $('raf').value = veri.mutfak.raf; $('goz').value = veri.mutfak.goz; $('el').value = veri.mutfak.el;
  tabloCiz();
}
$('sofra').oninput = () => { const v = saatOku($('sofra').value); $('sofra').classList.toggle('hatali', v === null); if (v !== null) { veri.sofra = v; degisti(); } };
for (const [id, ust] of [['raf', 6], ['goz', 8], ['el', 4]]) {
  $(id).oninput = () => { const v = Number($(id).value), iyi = Number.isInteger(v) && v >= 1 && v <= ust; $(id).classList.toggle('hatali', !iyi); if (iyi) { veri.mutfak[id] = v; degisti(); } };
}

function tabloCiz() {
  $('yemekler').innerHTML = veri.yemekler.map((y, i) => `<tr data-i="${i}">
    <td><input class="ad" data-k="ad" value="${kacama(y.ad)}" maxlength="40" aria-label="${i + 1}. yemeğin adı"></td>
    <td><input class="dk" data-k="hazirlik" inputmode="numeric" value="${y.hazirlik}" aria-label="${kacama(y.ad)} hazırlık dakikası"></td>
    <td><input class="dk" data-k="pisirme" inputmode="numeric" value="${y.pisirme}" aria-label="${kacama(y.ad)} pişirme dakikası"></td>
    <td><select data-k="kaynak" aria-label="${kacama(y.ad)} nerede pişiyor">${[['firin', 'Fırın'], ['ocak', 'Ocak'], ['yok', 'Bekler']].map(([v, a]) => `<option value="${v}" ${y.kaynak === v ? 'selected' : ''}>${a}</option>`).join('')}</select></td>
    <td><input class="dk" data-k="derece" inputmode="numeric" value="${y.kaynak === 'firin' ? y.derece ?? 180 : ''}" ${y.kaynak === 'firin' ? '' : 'disabled'} aria-label="${kacama(y.ad)} fırın derecesi"></td>
    <td><input class="dk" data-k="dinlenme" inputmode="numeric" value="${y.dinlenme}" aria-label="${kacama(y.ad)} dinlenme dakikası"></td>
    <td><input class="dk" data-k="sicak" inputmode="numeric" value="${y.sicak}" aria-label="${kacama(y.ad)} kaç dakika sıcak kalır"></td>
    <td><button class="kucuk" data-sil="${i}" aria-label="${kacama(y.ad)} sil" ${veri.yemekler.length <= 1 ? 'disabled' : ''}>×</button></td></tr>`).join('');
  $('yemekler').querySelectorAll('input, select').forEach(e => {
    const i = +e.closest('tr').dataset.i, k = e.dataset.k;
    if (k === 'ad') e.oninput = () => { veri.yemekler[i].ad = e.value.trim() || `Yemek ${i + 1}`; degisti(); };
    else if (k === 'kaynak') e.onchange = () => { veri.yemekler[i].kaynak = e.value; if (e.value === 'firin' && !veri.yemekler[i].derece) veri.yemekler[i].derece = 180; degisti(true); };
    else e.oninput = () => {
      const v = Number(e.value.trim()), ust = k === 'derece' ? 300 : 1440, alt = k === 'derece' ? 50 : 0;
      const iyi = e.value.trim() !== '' && Number.isInteger(v) && v >= alt && v <= ust;
      e.classList.toggle('hatali', !iyi);
      if (iyi) { veri.yemekler[i][k] = v; degisti(); }
    };
  });
  $('yemekler').querySelectorAll('[data-sil]').forEach(b => { b.onclick = () => { veri.yemekler.splice(+b.dataset.sil, 1); degisti(true); }; });
}
$('ekle').onclick = () => { if (veri.yemekler.length < 20) { veri.yemekler.push({ ad: `Yemek ${veri.yemekler.length + 1}`, hazirlik: 15, pisirme: 30, kaynak: 'ocak', derece: 180, dinlenme: 0, sicak: 15 }); degisti(true); } };
$('ornek').onclick = () => { veri = structuredClone(ORNEK); document.querySelectorAll('.hatali').forEach(e => e.classList.remove('hatali')); formuDoldur(); degisti(); };
$('yazdir').onclick = () => print();

// ---------- Hindi ----------
$('kg').oninput = () => {
  const kg = parseFloat($('kg').value.replace(',', '.'));
  if (!(kg > 0)) { $('hindi').textContent = 'Ağırlığı yaz; dolgusuz bir hindinin 165°C fırında yaklaşık süresini ve buzdolabında kaç günde çözüleceğini söyleyeyim.'; return; }
  const s = hindiSuresi(kg);
  $('hindi').innerHTML = s
    ? `165°C fırında yaklaşık <b>${sureYaz(s.enAz)} – ${sureYaz(s.enCok)}</b>. Buzdolabında çözülmesi yaklaşık <b>${cozmeGunu(kg)} gün</b>. Süre sadece tahmin: pişip pişmediğini en kalın yerinde termometreyle anla (74°C).`
    : 'Bu ağırlık tablonun dışında (yaklaşık 3,6–10,9 kg arası).';
};

let zaman = 0;
function degisti(tablo = false) { kaydet(); if (tablo) tabloCiz(); clearTimeout(zaman); zaman = setTimeout(hesap, 100); }

// ---------- Plan ----------
function hesap() {
  const p = planla(veri.yemekler, veri.mutfak, veri.sofra);
  const soguk = p.yemekler.filter(y => !y.sigmadi && !y.sicakKalir);
  const sigmayan = p.yemekler.filter(y => y.sigmadi);
  $('ozet').className = 'kart ozet' + (soguk.length || sigmayan.length ? ' uyari' : ' iyi');
  $('ozet').innerHTML = `<h2>Sofra ${saatYaz(veri.sofra)}</h2>
    <div class="dev">${saatYaz(p.baslangic)} <small>mutfağa gir</small></div>
    <div class="kutular">
      <div><b>${sureYaz(veri.sofra - p.baslangic)}</b><span>toplam mutfak süresi</span></div>
      <div><b>${p.yemekler.length - soguk.length - sigmayan.length} / ${p.yemekler.length}</b><span>yemek sıcak yetişiyor</span></div>
      <div><b>${p.firin.length ? p.firin.map(f => `${f.derece}°`).join(' → ') : '—'}</b><span>fırın sırası</span></div>
    </div>
    ${soguk.map(y => `<p class="uyari-satir">⚠️ <b>${kacama(y.ad)}</b> sofradan ${sureYaz(y.erken)} önce bitiyor (en fazla ${sureYaz(y.sicak)} bekleyebilir). ${y.kaynak === 'firin' ? 'Fırın o saatlerde başka derecede meşgul; aynı dereceye almak ya da ikinci bir fırın kullanmak işe yarar.' : 'Ocak ya da eller o saatlerde dolu.'}</p>`).join('')}
    ${sigmayan.map(y => `<p class="uyari-satir">⚠️ <b>${kacama(y.ad)}</b> son 24 saate sığmadı.</p>`).join('')}`;
  cizelgeCiz(p);
  $('adimlar').innerHTML = p.adimlar.map(a => `<li class="t-${a.tur}"><time>${saatYaz(a.t)}</time><span>${kacama(a.metin)}</span></li>`).join('')
    + `<li class="t-sofra"><time>${saatYaz(veri.sofra)}</time><span>Sofraya 🍽️</span></li>`;
}

function cizelgeCiz(p) {
  const ys = p.yemekler.filter(y => !y.sigmadi);
  const bas = Math.floor(p.baslangic / 60) * 60, son = Math.ceil(p.sofra / 60) * 60;
  const kap = $('cizelge');
  const W = Math.max(320, Math.round(kap.clientWidth || 640));
  const sol = W < 520 ? 92 : 140, sag = 8, satir = 24, ust = 34;
  const H = ust + ys.length * satir + 26;
  const X = t => sol + ((t - bas) / Math.max(60, son - bas)) * (W - sol - sag);
  const kutu = (a, b, y, renk, ek = '') => (b > a ? `<rect x="${X(a).toFixed(1)}" y="${y}" width="${Math.max(1, X(b) - X(a)).toFixed(1)}" height="${satir - 9}" rx="3" fill="${renk}" ${ek}/>` : '');
  const saatler = [];
  const adim = (son - bas) / 60 > (W < 520 ? 4 : 8) ? 120 : 60;
  for (let t = bas; t <= son; t += adim) saatler.push(t);
  const firinSerit = p.firin.map(f => `${kutu(f.bas, f.bit, 6, '#3a1a1e')}${X(f.bit) - X(f.bas) > 34 ? `<text x="${((X(f.bas) + X(f.bit)) / 2).toFixed(1)}" y="18" text-anchor="middle" class="derece">${f.derece}°</text>` : ''}`).join('');
  const satirlar = ys.map((y, k) => {
    const yy = ust + k * satir;
    const pis = y.kaynak === 'firin' ? RENK.firin : y.kaynak === 'ocak' ? RENK.ocak : RENK.yok;
    return `<text x="${sol - 8}" y="${yy + 11}" text-anchor="end" class="ad${y.sicakKalir ? '' : ' soguk'}">${kacama(y.ad.length > (W < 520 ? 11 : 20) ? y.ad.slice(0, W < 520 ? 10 : 19) + '…' : y.ad)}</text>
      ${kutu(y.hazirlikBas, y.hazirlikBit, yy, RENK.el)}
      ${y.isitmaGerek ? kutu(y.isitmaBas, y.pisirmeBas, yy, RENK.isit) : ''}
      ${kutu(y.pisirmeBas, y.pisirmeBit, yy, pis)}
      ${kutu(y.pisirmeBit, y.bitis, yy, RENK.dinlen)}
      ${y.bitis < p.sofra ? kutu(y.bitis, p.sofra, yy + 6, y.sicakKalir ? '#2a1418' : '#5a1f1c') : ''}`;
  }).join('');
  kap.innerHTML = `<svg class="grafik" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Yemeklerin zaman çizelgesi">
    <text x="${sol - 8}" y="18" text-anchor="end" class="ad">Fırın</text>${firinSerit}
    ${saatler.map(t => `<line x1="${X(t).toFixed(1)}" x2="${X(t).toFixed(1)}" y1="${ust - 4}" y2="${H - 20}" stroke="#2a1418"/><text x="${X(t).toFixed(1)}" y="${H - 6}" text-anchor="${t + adim > son ? 'end' : 'middle'}" class="eksen">${saatYaz(t)}</text>`).join('')}
    ${satirlar}
    <line x1="${X(p.sofra).toFixed(1)}" x2="${X(p.sofra).toFixed(1)}" y1="2" y2="${H - 20}" stroke="#ffcf3a" stroke-width="2"/>
  </svg>
  <div class="lejant"><span><i style="background:${RENK.el}"></i>hazırlık</span><span><i style="background:${RENK.isit}"></i>fırın ısınıyor</span><span><i style="background:${RENK.firin}"></i>fırında</span><span><i style="background:${RENK.ocak}"></i>ocakta</span><span><i style="background:${RENK.dinlen}"></i>dinleniyor</span><span><i style="background:#5a1f1c"></i>soğuyor</span><span><i style="background:#ffcf3a"></i>sofra</span></div>`;
}

let boyut = 0;
addEventListener('resize', () => { clearTimeout(boyut); boyut = setTimeout(hesap, 120); });

if (!new URLSearchParams(location.search).has('ornek')) yukle();
formuDoldur();
$('kg').value = '6'; $('kg').oninput();
hesap();
