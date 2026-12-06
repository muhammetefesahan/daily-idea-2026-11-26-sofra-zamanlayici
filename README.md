# 🦃 Sofra Zamanlayıcı

![Sofra Zamanlayıcı bilgisayarda](ekran.png)

![Sofra Zamanlayıcı telefonda](ekran-telefon.png)

Aklıma bu geldi: kalabalık bir sofrada her yemeğin tarifi kendi süresini söyler, ama hepsini tek fırın ve iki elle aynı anda sıcak yetiştirmek başka bir iştir. Hindi saatlerce fırını tutar, patates başka bir derece ister, turta önceden pişip soğumalıdır. Ben bunun için geriye doğru plan yapan bir zamanlayıcı yaptım. Sofra saatini ve yemekleri yazıyorum; sayfa hangi yemeğe ne zaman başlamam, fırını ne zaman hangi dereceye ayarlamam gerektiğini adım adım söylüyor.

## Ben nasıl kullanıyorum?

1. `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor. (Adres çubuğundaki adresin sonuna `?ornek` eklersem altı kişilik uydurma bir sofra açılıyor.)
2. **Mutfak** kartına sofra saatini, fırına aynı anda kaç kap girdiğini, kaç ocak gözü olduğunu ve kaç kişinin hazırlık yapabildiğini yazıyorum.
3. **Yemekler** tablosuna her yemek için şunları yazıyorum:
   - hazırlık süresi,
   - pişirme süresi,
   - nerede piştiği (fırın, ocak ya da sadece bekliyor) ve fırın derecesi,
   - dinlenme süresi: hindi dinlenir, turta soğur,
   - en fazla kaç dakika önceden hazır olabileceği.
4. Üstte mutfağa ne zaman girmem gerektiği, kaç yemeğin sıcak yetiştiği ve fırının hangi derece sırasıyla kullanılacağı çıkıyor. Soğuk kalan yemek varsa nedeniyle birlikte uyarıyor.
5. **Zaman çizelgesi** her yemeğin hazırlık, ısınma, pişme, dinlenme ve soğuma zamanını, en üstte de fırının derecesini gösteriyor.
6. **Adım adım** listesini yazdırıp mutfağa asabiliyorum.
7. **Hindi hesabı** kutusuna ağırlığı yazınca yaklaşık pişme süresini ve buzdolabında kaç günde çözüleceğini söylüyor.

## Ben içeride ne yaptım?

- **Tek dosya:** `index.html` her şeyin içine gömülü olduğu tek bir dosya, çift tıklayınca açılsın diye (tarayıcılar dosyadan açılan sayfada ayrı JavaScript modül dosyasını yüklemiyor). Sayfanın iskeleti `sayfa.html`'de, stiller `style.css`'te, kod `core.mjs` ve `app.mjs`'te; `node yap.mjs` bunları birleştirip `index.html`'i üretiyor. Kaynaklardan birini değiştirirsem `node yap.mjs`'i yeniden çalıştırıyorum.
- `core.mjs` bütün planı kuruyor, `app.mjs` sadece ekranı çiziyor.
- **Zaman:** her şeyi 5 dakikalık dilimlerle düşünüyorum ve süreleri 5 dakikaya yukarı yuvarlıyorum.
- **Kaynaklar:** her dilim için fırının derecesini, dolu rafı, dolu ocak gözünü ve meşgul eli tutuyorum.
  - Fırın aynı anda tek derecede olabiliyor.
  - Yeni bir dereceye geçerken 15 dakika ısınma payı ayırıyorum.
  - Fırın zaten o derecedeyse "fırını ayarla" adımını yazmıyorum.
- **Geriye doğru yerleştirme:**
  - Her yemek için bitiş anını sofra saatinden başlayıp 5'er dakika geriye kaydırıyorum. Fırın ya da ocak boş olan ilk ana yerleştiriyorum.
  - Hazırlık pişirmeden hemen önce ya da en fazla 1 saat önce yapılabiliyor; doğranmış sebze bekleyebilir. Ellerin boş olduğu en geç zamanı seçiyorum.
- **Sıra ve iyileştirme:**
  - Önce sıcak kalma süresi kısa olan yemekleri, aynı sürede önce fırın işlerini, sonra uzun olanları yerleştiriyorum.
  - Sonra soğuk kalan her yemeği sıranın başına alıp planı yeniden kuruyorum. Daha çok yemeği sıcak yetiştiren, eşitse daha az soğuma bırakan planı tutuyorum. Bunu en fazla 4 tur deniyorum.
- **Hindi süresi:** ABD Tarım Bakanlığı'nın dolgusuz hindi tablosunu (325°F ≈ 165°C) pound'dan kilograma çevirdim. Buzdolabında çözme için aynı kaynağın "her 4–5 pound için 1 gün" kuralını kullandım.

## Ben neyi sınadım?

Ben `node test.mjs` komutunu çalıştırdım. **18 kontrol** geçti.

- **Tek yemek:** bitiş, pişirme, ısınma ve hazırlık saatleri elle hesapladığım değerlerle birebir aynı. Süreler 5 dakikaya yuvarlanıyor.
- **Kaynaklar:**
  - Farklı derecedeki iki fırın yemeği üst üste binmiyor.
  - Aynı derecedeki iki yemek iki rafa birlikte giriyor.
  - Tek raflı fırında arka arkaya giriyorlar ve ikinci kez ısıtma adımı yazılmıyor.
  - Ocak gözü sınırı ve tek el sınırı aşılmıyor.
- **400 rastgele mutfak:** raf, göz ve el sayıları ile yemekler rastgele. Ayrı bir denetleyici her 5 dakikayı tarıyor. Hiçbir kaynak aşılmıyor, hiçbir yemek sofradan sonra bitmiyor, hazırlıklar kurala uyuyor.
- **İyileştirme:** 300 rastgele mutfakta iyileştirilmiş plan hiçbir zaman ilk plandan kötü değil. 35 mutfakta daha çok yemeği sıcak yetiştirdi.
- **Örnek sofra:** saat 18:00, iki raflı fırın, tek aşçı.
  - Mutfağa 11:55'te girmek gerekiyor.
  - Fırın 180 → 165 → 200 derece sırasıyla kullanılıyor.
  - 7 yemekten 6'sı sıcak yetişiyor. İç pilav 55 dakika erken bitiyor, çünkü fırın son saatte patates için 200 derecede.
  - Pilavın derecesini 200 yapınca sıra değişiyor ve 7 yemeğin 7'si de sıcak yetişiyor.
- **Hindi:** 6 kg (13,2 pound) için 3 – 3¾ saat ve 4 günde çözülme çıkıyor. Tablo dışındaki ağırlıklarda tahmin yapmıyor.

Denerken bulduklarım:

- **Hazırlık çok katıydı:** ilk sürümde hazırlık pişirmeden hemen önce bitmek zorundaydı. Örnekte tek aşçının elleri dolduğu için patates püresi 35 dakika erken bitip soğuyordu. Hazırlığın 1 saate kadar önce yapılabilmesine izin verince püre tam saatinde yetişti.
- **Gereksiz ısıtma adımı:** fırın zaten 165 dereceyken ikinci kez "fırını 165 dereceye ayarla" yazıyordu. Artık yazmıyor.
- **Sıra kötüydü:** tarayıcıda pilavı 200 dereceye çektiğimde sonuç düzelmesi gerekirken kötüleşti. Pilav 4 saat 40 dakika erken bitiyordu, çünkü hindi fırını önce kapmıştı. Soğuk kalanı sıranın başına alıp yeniden deneyen iyileştirmeyi bu yüzden ekledim.
- **Zayıf test:** iyileştirme için ilk yazdığım test neredeyse her durumda geçecek kadar gevşekti. Onu iyileştirmesiz planla gerçekten karşılaştıran bir testle değiştirdim.
- **Telefonda saatler:** grafiğin saat etiketleri birbirine giriyordu ve sondaki "18:00" kesiliyordu. Dar ekranda iki saatte bir etiket koyup sonuncuyu sağa yasladım.

Ben uygulamayı tarayıcıda da açtım. Raf, el ve sofra saatini değiştirmeyi, patatesi ocağa alınca derece kutusunun kapanmasını, yanlış sayının kırmızı olmasını ve yemek adındaki özel karakterlerin güvenle gösterilmesini denedim. Telefon boyutunda (375 piksel) sayfa yana taşmıyor; yemek tablosu dar ekranda kendi içinde kayıyor.

Benim sınırlarım var:

- Plan en iyisi olmak zorunda değil. Yerleştirme açgözlü bir yöntemle yapılıyor, ardından basit bir iyileştirme deneniyor. Daha iyi bir plan bulunabilir.
- Fırının bir dereceden ötekine soğuması ya da kapağın açılıp kapanması hesaba girmiyor.
- Bir yemeğin ötekine bağlı olması (hindi suyundan sos yapmak gibi) yok.
- Hindi süresi sadece bir tahmin. Pişip pişmediği termometreyle, en kalın yerde 74°C ile anlaşılmalı.
- Örnek sofra uydurma.

## Ben bunları nereden öğrendim?

- Hindi pişme süreleri, buzdolabında çözme kuralı ve 74°C (165°F) iç sıcaklık: ABD Tarım Bakanlığı Gıda Güvenliği Servisi'nin (USDA FSIS) hindi rehberleri.
- Kaynak sınırlı geriye doğru zamanlama: üretim planlamasındaki "geriye doğru çizelgeleme" ve liste çizelgeleme fikirleri; örneğin Michael Pinedo, *Scheduling: Theory, Algorithms, and Systems*.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 26 Kasım 2026 saat 08.52 Türkiye vaktinde [Trends24 dünya listesine](https://trends24.in/) baktım. İlk sırada `Thanksgiving` (Şükran Günü) vardı. Benim fikrim buradan çıktı: o gün herkes aynı anda bir sürü yemeği sofraya yetiştirmeye çalışıyor. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben aynı anda [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 16 repo arasında ilk sıradaki repo "bugün 1.652 yıldız" almıştı. Projeme zorla eklemedim. Bu liste bütün GitHub'ın kesin sıralaması değildir.

Ben [Reddit r/popular Top/Today listesine](https://www.reddit.com/r/popular/top/?t=day) de bakmak istedim ama ulaşamadım. 08.52'de denedim; Reddit boş liste döndürdü. Bu yüzden bugün Reddit'in ilk sırasını yazamıyorum.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
