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
