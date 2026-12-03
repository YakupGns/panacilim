/* Panaçılım demo-wow · ortak davranışlar
   menü, başlık, hızlı iletişim çubuğu, ürün dizini önizlemesi, sayaçlar,
   cam kapı görsel açılışı, hero girişi, kış bakımı bildirimi. */
(function () {
  "use strict";
  var docEl = document.documentElement;
  docEl.classList.remove("no-js"); docEl.classList.add("js");
  var body = document.body;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = !!window.gsap;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------- başlık ---------- */
  var hdr = document.getElementById("hdr");
  var isHome = body.classList.contains("home");
  function onScroll() {
    if (!hdr) return;
    var y = window.scrollY || 0;
    hdr.classList.toggle("is-solid", y > (isHome ? 40 : 8));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobil menü ---------- */
  var mb = document.querySelector(".menu-btn");
  var mnav = document.getElementById("mnav");
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    if (mb) { mb.setAttribute("aria-expanded", open ? "true" : "false"); mb.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç"); }
  }
  if (mb && mnav) {
    mb.addEventListener("click", function () { setMenu(!body.classList.contains("menu-open")); });
    mnav.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && body.classList.contains("menu-open")) { setMenu(false); mb.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth > 1080) setMenu(false); });
  }

  /* ---------- hızlı çubuk: ekranda aynı butonlar varken gizlenir ---------- */
  var qbar = document.getElementById("qbar");
  var heroActs = document.querySelector(".phero .btn-row"); /* anasayfada telefonda hero butonu yok, çubuk hep görünür */
  if (qbar && heroActs && "IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { qbar.classList.toggle("is-hidden", en[0].isIntersecting); }, { threshold: .2 }).observe(heroActs);
  }

  /* ---------- ürün dizini: üzerine gelince sağdaki görsel değişir ---------- */
  [].forEach.call(document.querySelectorAll("[data-index]"), function (idx) {
    var items = idx.querySelectorAll(".index__item");
    var imgs = idx.querySelectorAll(".index__view img");
    function set(n) {
      for (var i = 0; i < items.length; i++) items[i].classList.toggle("is-active", i === n);
      for (i = 0; i < imgs.length; i++) imgs[i].classList.toggle("is-on", i === n);
    }
    [].forEach.call(items, function (it, i) {
      it.addEventListener("pointerenter", function () { set(i); });
      it.addEventListener("focusin", function () { set(i); });
    });
  });

  /* ---------- sayaçlar (gerçek rakamlar: 2002, 2000+, %99, 100/125 mm) ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && hasGsap && !reduce && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, to = +el.getAttribute("data-count");
        var from = el.hasAttribute("data-plain") ? to - 24 : 0;
        var o = { v: from };
        gsap.to(o, { v: to, duration: el.hasAttribute("data-plain") ? 1.4 : 1.8, ease: "expo.out", onUpdate: function () { el.textContent = Math.round(o.v); } });
      });
    }, { threshold: .6 });
    [].forEach.call(counters, function (c) { cio.observe(c); });
  }

  /* ---------- cam kapı açılışı (iç sayfa görselleri) ---------- */
  var doors = document.querySelectorAll(".glassdoor");
  if (doors.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      [].forEach.call(doors, function (d) { d.classList.add("is-open"); });
    } else {
      var dio = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-open"); dio.unobserve(e.target); } });
      }, { threshold: .35 });
      [].forEach.call(doors, function (d) { dio.observe(d); });
    }
  }

  /* ---------- hero girişi: bir kez, yüklemede ---------- */
  if (hasGsap && !reduce) {
    var enter = document.querySelectorAll("[data-enter]");
    var homeHero = document.querySelector(".door-hero");
    if (homeHero) {
      gsap.from(homeHero.querySelectorAll("[data-enter]"), { y: 28, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: .12, delay: .35 });
    }
    var ph = document.querySelector(".phero[data-enter]");
    if (ph) {
      var parts = ph.querySelectorAll(".crumbs, h1, .lead, .chips, .btn-row");
      gsap.from(parts, { y: 22, autoAlpha: 0, duration: .9, ease: "expo.out", stagger: .07, delay: .05 });
    }
  }

  /* ---------- kış bakımı bildirimi (yalnız anasayfa) ---------- */
  var toast = document.getElementById("toast");
  if (toast) {
    var closed = false;
    try { closed = sessionStorage.getItem("kisKapali") === "1"; } catch (e) { }
    if (!closed) {
      /* gösteri bitince: ziyaretçi rakamlar bölümüne gelince bir kez belirir */
      var trg = document.getElementById("rakamlar");
      if (trg && "IntersectionObserver" in window) {
        var tio = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { tio.disconnect(); setTimeout(function () { toast.classList.add("show"); }, 1200); }
        });
        tio.observe(trg);
      } else setTimeout(function () { toast.classList.add("show"); }, 9000);
      toast.querySelector(".toast__x").addEventListener("click", function () {
        toast.classList.remove("show");
        try { sessionStorage.setItem("kisKapali", "1"); } catch (e) { }
      });
    } else toast.remove();
  }

  /* yazı tipleri gelince ScrollTrigger ölçüleri yenilenir */
  if (hasGsap && window.ScrollTrigger && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
})();
