# Q.E.D.Y. Website

Q.E.D.Y. için hazırlanan resmi tanıtım ve geliştirme günlüğü sitesi.

## Yerel önizleme

Depo kökünde basit bir statik sunucu çalıştırıp `index.html` dosyasını açın:

```powershell
python -m http.server 8080
```

Ardından `http://localhost:8080` adresine gidin.

## Yayın

Site GitHub Pages tarafından `main` dalından yayınlanır. Ana sayfa `index.html`, görsel dosyaları `assets/` altındadır. `old.html` önceki tasarımın arşividir ve değiştirilmemelidir.

## İçerik ilkeleri

- Oynanış özellikleri mevcut build ile eşleşmelidir.
- Özel oyun deposuna kaynak kodu bağlantısı verilmemelidir.
- Galeri görsellerinde açıklayıcı `alt` metni kullanılmalıdır.
- Hareketli arayüzler `prefers-reduced-motion` tercihini gözetmelidir.

## Galeri arşivi

Galeri, tarihli klasörlere bölünmüştür: `assets/images/qedy/` ilk yapının (Temmuz
2026) kareleridir, `assets/images/qedy/2026-08/` ise güncel yapınınkiler.

**Eski kareler silinmez veya üzerine yazılmaz.** Amaç oyunun ilerleyişini
görünür kılmak: yeni bir tur görsel eklerken `assets/images/qedy/<yyyy-aa>/`
altında yeni bir klasör açın ve `index.html`'deki galeriye yeni bir "Güncel yapı"
grubu ekleyip bir öncekini arşiv grubuna indirin. Görseller oyunun kendi yakalama
araçlarıyla üretilir (`--capture-marketing-screenshots`, `--capture-mothership-qa`,
`--capture-awakening-qa`, `--export-trailer-video`).

Aynı kural fragmanlar için de geçerli: `assets/videos/` altındaki eski kurgular
silinmez, Fragman bölümünde güncel kurgunun altında arşiv olarak kalır. Ham
export (1080p60) web için yeniden sıkıştırılır — `-crf 25 -preset slow
-movflags +faststart` ile ~44 MB'tan ~15 MB'a iniyor, çözünürlük/kare hızı aynı
kalıyor.
