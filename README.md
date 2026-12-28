# Ertuğrul Tuğ: kişisel site

Portföy ve proje vitrini. Ana sayfa `index.html`, oyunun sürüm geçmişi `oyun.html`, eski oyunun arşivi `qedy.html`, QEDY Topluluk proje sayfası `topluluk.html`, Qedy Music Maker proje sayfası `muzik.html`, Qedy Stream proje sayfası `yayin.html`, Zelda proje sayfası `zelda.html`, Qedy Office proje sayfası `ofis.html`, PC Monitor proje sayfası `monitor.html`. Özgeçmiş `cv.html`, bulunamayan adresler `404.html`. Çalışan stüdyo `studyo/`: qedy_music_maker deposunda `npx vite build --base=/studyo/` çıktısı, elle düzenlenmez. Ortak tasarım `assets/portfolio/site.css`, cam Q ve arka plan `assets/portfolio/site.js` içinde. Derleme adımı yok. İngilizce metinler `assets/portfolio/en.js` sözlüğünde; Türkçe bir metni değiştirince oradaki anahtarı da güncelleyin. `?lang=en` İngilizce açar.

Yeni proje eklemek için `index.html` içindeki `projects` listesine bir satır ekleyin.

## Oyunun yeni sürümü çıkınca

1. `oyun.html`: son `surum` bloğunu kopyala, numarayı, tarihi, maddeleri ve kareleri yaz. Üstteki numara düğmelerine ekle, "Son sürüm" etiketini ve "Son sürüme git" bağlantısını yenile. Çıkan işleri "Sırada" bölümünden kaldır. Yalnız düzeltme getiren sürüm (ör. 0.13.3) kendi ana sürümünün bloğuna bir satır olarak girer.
2. `index.html`: "Son sürümde ne var" kartını ve gerekiyorsa "Oyunun içinden" karelerini yenile.
3. Kareler `assets/portfolio/oyun/surum/` altına `<sürüm>-<ad>.webp` olarak girer (1280×720). Eski kareler silinmez.
4. Yeni metinlerin İngilizcesini `en.js` içine ekle.

## Yerel önizleme

Depo kökünde basit bir statik sunucu çalıştırıp `index.html` dosyasını açın:

```powershell
python -m http.server 8080
```

Ardından `http://localhost:8080` adresine gidin.

## Yayın

Site GitHub Pages tarafından `main` dalından yayınlanır.

## Arşiv

Eski içerik silinmez:

- `qedy.html`: terk edilen ilk Q.E.D.Y.'nin arşivi. Aralık 2026'da yeni tasarıma geçti, ilk hâli git geçmişinde: `git show 2f21db3:qedy.html`
- `old.html`: Qedy Studios sitesi (2023)

İkisi de `assets/` altındaki eski dosyaları kullanır, bu dosyaları silmeyin.

## İçerik ilkeleri

- Özel depolara bağlantı verilmez.
- Görsellerde açıklayıcı `alt` metni kullanılır.
- Hareketli arayüzler `prefers-reduced-motion` tercihini gözetir.

## Galeri arşivi

Galeri, tarihli klasörlere bölünmüştür: `assets/images/qedy/` ilk yapının (Temmuz
2026) kareleridir, `assets/images/qedy/2026-08/` ise güncel yapınınkiler.

**Eski kareler silinmez veya üzerine yazılmaz.** Amaç oyunun ilerleyişini
görünür kılmak: yeni bir tur görsel eklerken `assets/images/qedy/<yyyy-aa>/`
altında yeni bir klasör açın ve `qedy.html`'deki galeriye yeni bir "Güncel yapı"
grubu ekleyip bir öncekini arşiv grubuna indirin. Görseller oyunun kendi yakalama
araçlarıyla üretilir (`--capture-marketing-screenshots`, `--capture-mothership-qa`,
`--capture-awakening-qa`, `--export-trailer-video`).

Aynı kural fragmanlar için de geçerli: `assets/videos/` altındaki eski kurgular
silinmez, Fragman bölümünde güncel kurgunun altında arşiv olarak kalır. Ham
export (1080p60) web için yeniden sıkıştırılır — `-crf 25 -preset slow
-movflags +faststart` ile ~44 MB'tan ~15 MB'a iniyor, çözünürlük/kare hızı aynı
kalıyor.

Yeni sayfa eklenince `sitemap.xml` dosyasına da bir satır eklenir. `cv.html` değişince PDF'ler yenilenir (site `python -m http.server 8941` ile açıkken, İngilizcesi için `?lang=en` ve `ertugrul-tug-cv.pdf`):

    chrome --headless --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf=assets/portfolio/cv/ertugrul-tug-ozgecmis.pdf "http://127.0.0.1:8941/cv.html?lang=tr"
