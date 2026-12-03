# Panaçılım · demo-wow (2. nesil tasarım denemesi)

Canlı siteye dokunmayan, tek klasörlük bir tasarım demosu. Orijinal dosyalar ve `demo/` değiştirilmedi.

## Nasıl açılır
- En kolayı: `index.html` dosyasına çift tıklayın.
- Ya da klasörde basit bir sunucu açın: `python3 -m http.server 8080` → `http://localhost:8080`
- Tüm yollar görelidir; internet yalnızca Google Fonts için gerekir (yoksa sistem yazı tipi kullanılır).

## İçinde ne var
- **Anasayfa:** Kaydırdıkça açılan 3B Manusa cam kayar kapı (three.js + GSAP ScrollTrigger), teknik notlar, ürün dizini, Activa / Visio karşılaştırması, kaydırınca kalkan 3B Nice bariyer, rakamlar, iletişim.
- **17 sayfa:** anasayfa, ürünler, markalar, Manusa (+ standart, Visio 125), Nice (+ Robus, bariyer), Ninz (+ üniversal, aksesuar), yangın kapıları, teknik servis, kurumsal, referanslar, iletişim.
- **Telefonda** altta sabit "Ara / WhatsApp" çubuğu; WhatsApp mesajı ürüne göre hazır gelir. Numara her zaman yazı olarak da görünür.
- WebGL yoksa çizim (SVG) görünür. "Hareketi azalt" ayarı açıksa kapı sabit durur, sabitleme ve animasyon yapılmaz. Zayıf cihazda kare hızı ve çözünürlük düşürülür; ekran dışındaki sahne çizilmez.

## Klasör yapısı
- `*.html`: sayfalar
- `assets/site.css`, `assets/site.js`: tasarım ve ortak davranışlar
- `assets/scenes.js`: 3B kapı ve bariyer sahneleri
- `vendor/`: kütüphaneler (yerel, CDN yok)
- `img/`: görseller (mevcut siteden alındı)

## Canlıya almak için
`*.html` dosyalarının hepsini ve `assets/`, `vendor/`, `img/` klasörlerini sunucuda aynı yapıda bir klasöre kopyalayın.
**Dikkat:** Depoya push yapmak canlı siteyi otomatik yayınlar. Sahibin onayı olmadan push yapmayın.

## Kütüphaneler
- GSAP 3.15.1 + ScrollTrigger 3.15.1 (`vendor/gsap.min.js`, `vendor/ScrollTrigger.min.js`, GSAP standart ücretsiz lisans)
- three.js r187 (0.187.0), yalnız gereken sınıflarla özel IIFE derlemesi (`vendor/three.min.js`, MIT)

Toplam boyut yaklaşık 1,7 MB.
