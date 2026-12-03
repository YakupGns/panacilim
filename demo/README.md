# Panaçılım – Yeni Tasarım Demosu

Bu klasör, sitenin yeniden tasarlanmış **demo** sürümüdür. Canlı siteye ve orijinal dosyalara dokunulmamıştır.

## Nasıl açılır?
- `demo/index.html` dosyasını tarayıcıda açın (çift tıklamak yeterli). Tüm sayfalar birbirine bağlıdır.
- Telefonda denemek için klasörü bir artifact / statik sunucu ile yayınlayıp linki açın.

## Neler değişti?
- **Tek tasarım sistemi:** Tüm sayfalar `demo.css` (tek stil dosyası) ve `global.js` (ortak üst menü, alt bilgi) kullanır. Mavi marka rengi korundu, koyu lacivert ile premium görünüm.
- **Anasayfa:** Gerçek fotoğraflı büyük hero, "Ürünleri İncele / Teklif Al (WhatsApp) / Telefon" butonları, güven şeridi (20+ yıl, Manusa yetkili bayi/servis, 3 marka, satış-montaj-bakım-onarım), görselli hizmet kartları, markalar, servis adımları.
- **Ürün sayfaları:** Başlıkta görsel + özellik etiketleri, teknik özellik tablosu, sabit "Fiyat Al" kartı, model geçiş menüsü. Karşılaştırma tabloları mobilde kart görünümüne döner.
- **Mobil:** Açılır tam ekran menü, ekranın altında sabit **"Hemen Ara" + "WhatsApp Teklif Al"** çubuğu. Masaüstünde sağ altta WhatsApp butonu.
- **Yeni İletişim sayfası** (`iletisim.html`): telefon, WhatsApp, e-posta, servis hattı ve "Yol Tarifi Al" (Google Haritalar) bağlantısı.
- **Hız / uyumluluk:** Font Awesome kaldırıldı, ikonlar dahili SVG. Uzak görsel yok; görseller WebP'ye çevrilip küçültüldü (toplam ~0,6 MB). Yazı tipi: Inter (Google Fonts), yüklenmezse sistem fontu.
- Kaydırırken hafif animasyonlar (hareket azaltma ayarı açık olan cihazlarda kapalı). Anasayfadaki "Kış Bakımı" bildirimi korundu.

## Canlıya almak için
1. `demo/` içindeki tüm `.html` dosyalarını, `demo.css`, `global.js` ve `img/` klasöründeki yeni görselleri kök dizine kopyalayın (eski `style.css` artık kullanılmaz; eski `global.js` yenisiyle değişir).
2. Yeni görseller: `hero-1600.webp`, `hero-900.webp`, `manusa-activa.webp`, `nice-bariyer.webp`, `nice-robus.webp`, `ninz-panikbar.webp`, `ninz-aksesuar.webp`, `logo-nice.webp`, `logo-ninz.webp`.
3. Yayın öncesi tüm sayfaları telefonda ve masaüstünde kontrol edin. Not: depoya push yapmak canlı siteyi otomatik günceller (GitHub Actions ile Natro yüklemesi).
