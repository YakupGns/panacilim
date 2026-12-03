/* Panaçılım DEMO - global.js
   Ortak üst menü, alt bilgi, SVG ikonlar, mobil menü, hızlı iletişim butonları
   ve kaydırma animasyonları. Harici kütüphane kullanmaz. */
(function () {
    "use strict";

    var C = {
        phone: "0216 471 12 22",
        tel: "tel:+902164711222",
        mobile: "0553 209 24 45",
        mtel: "tel:+905532092445",
        wa: "https://wa.me/905532092445",
        mail: "bilgi@panacilim.com.tr",
        addr1: "Ferhatpaşa Mah. 9. Sok. No: 17/A",
        addr2: "Ataşehir / İSTANBUL",
        maps: "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent("Ferhatpaşa Mah. 9. Sok. No: 17/A Ataşehir İstanbul Panaçılım")
    };

    /* ---------- SVG ikon seti (stroke ikonlar 24x24) ---------- */
    var S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    var P = {
        phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
        arrow: '<path d="M5 12h14M13 5l7 7-7 7"/>',
        check: '<path d="M20 6 9 17l-5-5"/>',
        chevron: '<path d="m6 9 6 6 6-6"/>',
        chevronr: '<path d="m9 6 6 6-6 6"/>',
        menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
        close: '<path d="M18 6 6 18M6 6l12 12"/>',
        door: '<path d="M13 4h3a2 2 0 0 1 2 2v14M2 20h3M13 20h9M10 12v.01"/><path d="M13 4.56v16.16a1 1 0 0 1-1.24.97L5 20V5.56a2 2 0 0 1 1.52-1.94l4-1A2 2 0 0 1 13 4.56z"/>',
        barrier: '<path d="M3 21h8M5 21V8h4v13M9 11h12"/><path d="M12 11v2M15 11v2M18 11v2"/>',
        gate: '<path d="M3 21V5M21 21V5M3 9h18M3 15h18M7.5 9v6M12 9v6M16.5 9v6"/>',
        flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
        wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
        award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
        layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
        pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
        mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
        mobile: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
        star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
        snow: '<path d="M2 12h20M12 2v20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/>',
        bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2z"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
        handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
        ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
        weight: '<circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.9 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.93-2.54L19.4 9.5A2 2 0 0 0 17.48 8z"/>',
        zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
        battery: '<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2M6 11v2M10 11v2"/>',
        gauge: '<path d="m12 14 4-4M3.34 19a10 10 0 1 1 17.32 0"/>',
        radar: '<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14"/>',
        lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
        network: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8"/>',
        panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18"/>',
        sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
        cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>',
        gears: '<circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M1 12h3M20 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/>',
        rotate: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
        run: '<circle cx="13" cy="4" r="2"/><path d="m4 17 4-1 2-4 4 3v5M7 10l3-3 4 1 3 3h3"/>',
        hand: '<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
        info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
        light: '<path d="M9 18h6M10 22h4"/><rect x="7" y="2" width="10" height="14" rx="5"/>',
        wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
        factory: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M17 18h1M12 18h1M7 18h1"/>',
        building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
        cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
        briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
        smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
        clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
        search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
        box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
        nav: '<path d="m3 11 19-9-9 19-2-8-8-2z"/>',
        clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
        volume: '<path d="M11 5 6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>',
        leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/>'
    };
    var WA_PATH = '<path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41z"/>';

    function icon(name) {
        if (name === "wa") return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + WA_PATH + '</svg>';
        return '<svg class="i" viewBox="0 0 24 24" ' + S + ' aria-hidden="true" focusable="false">' + (P[name] || P.check) + '</svg>';
    }
    function hydrateIcons(root) {
        var list = (root || document).querySelectorAll("i[data-i]");
        for (var k = 0; k < list.length; k++) {
            var el = list[k];
            el.outerHTML = icon(el.getAttribute("data-i"));
        }
    }

    var body = document.body;
    var page = body.getAttribute("data-page") || "";
    var navKey = body.getAttribute("data-nav") || page;
    var waText = body.getAttribute("data-wa") || "Merhaba, teklif almak istiyorum.";
    var waLink = C.wa + "?text=" + encodeURIComponent(waText);

    /* ---------- HEADER ---------- */
    function navItem(key, href, label) {
        return '<li><a href="' + href + '" data-key="' + key + '">' + label + '</a></li>';
    }
    var header =
        '<a class="skip-link" href="#icerik">İçeriğe geç</a>' +
        '<div class="topbar"><div class="container topbar-in">' +
            '<span>' + icon("pin") + C.addr1 + ', ' + C.addr2 + '</span>' +
            '<span class="topbar-right">' +
                '<a href="' + C.tel + '">' + icon("phone") + C.phone + '</a>' +
                '<a href="mailto:' + C.mail + '">' + icon("mail") + C.mail + '</a>' +
            '</span>' +
        '</div></div>' +
        '<header class="site-header" id="site-header"><div class="container header-in">' +
            '<a class="brand" href="index.html" aria-label="Panaçılım Yapı Otomasyon - Anasayfa">' +
                '<img src="img/logo.png" alt="Panaçılım Yapı Otomasyon" width="213" height="60"></a>' +
            '<nav class="nav" id="site-nav" aria-label="Ana menü">' +
                '<ul class="nav-list">' +
                    navItem("index", "index.html", "Anasayfa") +
                    '<li class="has-sub"><a href="urunler.html" data-key="urunler">Ürünler</a>' +
                        '<button class="sub-btn" type="button" aria-expanded="false" aria-label="Ürünler alt menüsü">' + icon("chevron") + '</button>' +
                        '<ul class="sub">' +
                            '<li><a href="manusa.html">' + icon("door") + 'Otomatik Kapılar</a></li>' +
                            '<li><a href="nice-robus.html">' + icon("gate") + 'Bahçe Kapısı Motorları</a></li>' +
                            '<li><a href="nicebariyer.html">' + icon("barrier") + 'Kollu Bariyerler</a></li>' +
                            '<li><a href="yanginkapilari.html">' + icon("flame") + 'Yangın Kapıları</a></li>' +
                        '</ul></li>' +
                    '<li class="has-sub"><a href="markalar.html" data-key="markalar">Markalar</a>' +
                        '<button class="sub-btn" type="button" aria-expanded="false" aria-label="Markalar alt menüsü">' + icon("chevron") + '</button>' +
                        '<ul class="sub">' +
                            '<li><a href="manusa.html">Manusa</a></li>' +
                            '<li><a href="nice.html">Nice</a></li>' +
                            '<li><a href="ninz.html">Ninz</a></li>' +
                        '</ul></li>' +
                    navItem("teknikservis", "teknikservis.html", "Teknik Servis") +
                    navItem("kurumsal", "kurumsal.html", "Kurumsal") +
                    navItem("referanslar", "referanslar.html", "Referanslar") +
                    navItem("iletisim", "iletisim.html", "İletişim") +
                '</ul>' +
                '<div class="nav-mobile-cta">' +
                    '<a class="btn btn--wa btn--block" href="' + waLink + '" target="_blank" rel="noopener">' + icon("wa") + 'WhatsApp ile Teklif Al</a>' +
                    '<a class="btn btn--ghost btn--block" href="' + C.tel + '">' + icon("phone") + C.phone + '</a>' +
                    '<p class="nav-mobile-addr">' + icon("pin") + C.addr1 + ', ' + C.addr2 + '</p>' +
                '</div>' +
            '</nav>' +
            '<a class="btn btn--wa header-cta" href="' + waLink + '" target="_blank" rel="noopener">' + icon("wa") + 'Teklif Al</a>' +
            '<button class="menu-btn" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="Menüyü aç">' +
                '<span class="mb-open">' + icon("menu") + '</span><span class="mb-close">' + icon("close") + '</span></button>' +
        '</div></header>';

    var hDiv = document.getElementById("header-alani");
    if (hDiv) hDiv.outerHTML = header;

    var links = document.querySelectorAll(".nav-list a[data-key]");
    for (var a = 0; a < links.length; a++) {
        if (links[a].getAttribute("data-key") === navKey) links[a].setAttribute("aria-current", "page");
    }

    /* ---------- FOOTER ---------- */
    var footer =
        '<section class="cta-band"><div class="container cta-band-in">' +
            '<div><h2>Projeniz için hemen teklif alın</h2>' +
            '<p>Otomatik kapı, bariyer, bahçe kapısı ve yangın kapısı ihtiyaçlarınız için bize ulaşın.</p></div>' +
            '<div class="cta-band-actions">' +
                '<a class="btn btn--wa btn--lg" href="' + waLink + '" target="_blank" rel="noopener">' + icon("wa") + 'WhatsApp ile Yazın</a>' +
                '<a class="btn btn--ghost btn--lg" href="' + C.tel + '">' + icon("phone") + C.phone + '</a>' +
            '</div></div></section>' +
        '<footer class="site-footer" id="iletisim"><div class="container footer-grid">' +
            '<div class="footer-brand">' +
                '<img src="img/logo.png" alt="Panaçılım Yapı Otomasyon" width="213" height="60" loading="lazy">' +
                '<p>2002\'den bu yana otomatik kapı, bariyer ve yangın kapısı çözümlerinde satış, montaj, bakım ve onarım.</p>' +
                '<span class="badge badge--dark">' + icon("shield") + 'Manusa Resmî Yetkili Bayi ve Servisi</span>' +
            '</div>' +
            '<div><h3>Ürün Grupları</h3><ul>' +
                '<li><a href="manusa.html">Fotoselli Kapılar</a></li>' +
                '<li><a href="nice-robus.html">Bahçe Kapısı Motorları</a></li>' +
                '<li><a href="nicebariyer.html">Kollu Bariyerler</a></li>' +
                '<li><a href="yanginkapilari.html">Yangın Dayanımlı Kapılar</a></li>' +
                '<li><a href="teknikservis.html">Teknik Servis</a></li>' +
            '</ul></div>' +
            '<div><h3>Markalarımız</h3><ul>' +
                '<li><a href="manusa.html">Manusa</a></li>' +
                '<li><a href="nice.html">Nice</a></li>' +
                '<li><a href="ninz.html">Ninz</a></li>' +
                '<li><a href="kurumsal.html">Kurumsal</a></li>' +
                '<li><a href="referanslar.html">Referanslar</a></li>' +
            '</ul></div>' +
            '<div class="footer-contact"><h3>İletişim</h3>' +
                '<p>' + icon("pin") + '<span>' + C.addr1 + '<br>' + C.addr2 + '<br><a class="link-inline" href="' + C.maps + '" target="_blank" rel="noopener">Yol tarifi al</a></span></p>' +
                '<p>' + icon("phone") + '<a href="' + C.tel + '">' + C.phone + '</a></p>' +
                '<p>' + icon("mobile") + '<a href="' + C.mtel + '">' + C.mobile + '</a></p>' +
                '<p>' + icon("mail") + '<a href="mailto:' + C.mail + '">' + C.mail + '</a></p>' +
            '</div>' +
        '</div>' +
        '<div class="footer-bottom"><div class="container">&copy; 2026 Panaçılım Yapı Otomasyon. Tüm hakları saklıdır.</div></div>' +
        '</footer>' +
        /* Mobil alt iletişim çubuğu + masaüstü WhatsApp butonu */
        '<div class="quickbar" role="region" aria-label="Hızlı iletişim">' +
            '<a class="quickbar-call" href="' + C.tel + '">' + icon("phone") + '<span><small>Hemen Ara</small>' + C.phone + '</span></a>' +
            '<a class="quickbar-wa" href="' + waLink + '" target="_blank" rel="noopener">' + icon("wa") + '<span><small>WhatsApp</small>Teklif Al</span></a>' +
        '</div>' +
        '<a class="wa-fab" href="' + waLink + '" target="_blank" rel="noopener" aria-label="WhatsApp ile teklif alın">' + icon("wa") + '</a>';

    var fDiv = document.getElementById("footer-alani");
    if (fDiv) fDiv.outerHTML = footer;

    hydrateIcons(document);

    /* ---------- MOBİL MENÜ ---------- */
    var menuBtn = document.querySelector(".menu-btn");
    var nav = document.getElementById("site-nav");
    function setMenu(open) {
        body.classList.toggle("menu-open", open);
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        menuBtn.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    }
    if (menuBtn && nav) {
        menuBtn.addEventListener("click", function () {
            setMenu(!body.classList.contains("menu-open"));
        });
        nav.addEventListener("click", function (e) {
            var t = e.target.closest ? e.target.closest("a") : null;
            if (t) setMenu(false);
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") {
                setMenu(false);
                var open = document.querySelectorAll(".has-sub.open");
                for (var q = 0; q < open.length; q++) open[q].classList.remove("open");
            }
        });
        window.addEventListener("resize", function () {
            if (window.innerWidth > 1080) setMenu(false);
        });
    }
    var subBtns = document.querySelectorAll(".sub-btn");
    for (var s = 0; s < subBtns.length; s++) {
        subBtns[s].addEventListener("click", function () {
            var li = this.parentNode;
            var isOpen = li.classList.toggle("open");
            this.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });
    }

    /* ---------- HEADER GÖLGE ---------- */
    var hdr = document.getElementById("site-header");
    function onScroll() {
        if (hdr) hdr.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- KAYDIRMA ANİMASYONU ---------- */
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var revealEls = document.querySelectorAll(".reveal");
    if (!reduce && "IntersectionObserver" in window && revealEls.length) {
        document.documentElement.classList.add("has-reveal");
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add("is-in");
                    io.unobserve(en.target);
                }
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
        revealEls.forEach(function (el) { io.observe(el); });
    }

    /* ---------- KIŞ BAKIMI BİLDİRİMİ (sadece anasayfa) ---------- */
    if (page === "index") {
        var dismissed = false;
        try { dismissed = sessionStorage.getItem("kisKapali") === "1"; } catch (err) { }
        if (!dismissed) {
            var toast = document.createElement("div");
            toast.className = "toast";
            toast.setAttribute("role", "status");
            toast.innerHTML =
                '<span class="toast-ic">' + icon("snow") + '</span>' +
                '<div><strong>Kış Bakımı Zamanı!</strong>' +
                '<p>Kapınızın kış bakımlarını yaptırdınız mı?</p>' +
                '<a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="' + C.wa + '?text=' +
                encodeURIComponent("Kış bakımı randevusu almak istiyorum.") + '">' + icon("wa") + 'Randevu Al</a></div>' +
                '<button type="button" class="toast-x" aria-label="Bildirimi kapat">' + icon("close") + '</button>';
            body.appendChild(toast);
            setTimeout(function () { toast.classList.add("show"); }, 3500);
            toast.querySelector(".toast-x").addEventListener("click", function () {
                toast.classList.remove("show");
                try { sessionStorage.setItem("kisKapali", "1"); } catch (err) { }
            });
        }
    }
})();
