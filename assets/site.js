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
  /* while the menu is open, the page behind it is out of the tab order */
  var behind = [document.getElementById("icerik"), document.querySelector(".ftr"), document.getElementById("qbar"), document.getElementById("toast")];
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    if (mb) { mb.setAttribute("aria-expanded", open ? "true" : "false"); mb.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç"); }
    behind.forEach(function (el) { if (el) { if (open) el.setAttribute("inert", ""); else el.removeAttribute("inert"); } });
    if (open && mnav) { var first = mnav.querySelector("a"); if (first) first.focus({ preventScroll: true }); }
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

  /* ---------- sayaç: yalnız proje sayısı; yıl, ölçü ve oranlar sabit kalır ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && hasGsap && !reduce && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, to = +el.getAttribute("data-count");
        var o = { v: Math.round(to * .6) };
        gsap.to(o, { v: to, duration: 1.6, ease: "expo.out", onUpdate: function () { el.textContent = Math.round(o.v); } });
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

  /* ---------- yangın kapısı: kaydırdıkça kapatıcıyla kendiliğinden kapanır ---------- */
  var fd = document.querySelector("[data-firedoor]");
  if (fd && hasGsap && window.ScrollTrigger && !reduce) {
    var leaf = fd.querySelector(".firedoor__leaf");
    var stamp = fd.querySelector(".fire__stamp");
    var seal = fd.querySelector(".firedoor__seal");
    var beyond = fd.querySelector(".firedoor__beyond");
    var ftl = gsap.timeline({ scrollTrigger: { trigger: fd, start: "top 90%", end: "top 12%", scrub: .6 } });
    ftl.fromTo(leaf, { rotationY: -74, "--shade": .28 }, { rotationY: 0, "--shade": 0, ease: "power2.in", duration: .58 }, .2)
      .fromTo(fd, { "--arm": "34deg" }, { "--arm": "6deg", ease: "power2.in", duration: .58 }, .2)
      .fromTo(beyond, { filter: "brightness(1.15)" }, { filter: "brightness(.55)", ease: "none", duration: .58 }, .2)
      .fromTo(seal, { opacity: 0 }, { opacity: 1, duration: .06 }, .78)
      .to(seal, { opacity: .35, duration: .16 }, .84)
      .fromTo(stamp, { scale: .7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, ease: "back.out(1.6)", duration: .16 }, .8);
  }

  /* ---------- servis adımları: kaydırdıkça çizgi adımları birbirine bağlar ---------- */
  if (hasGsap && window.ScrollTrigger && !reduce) {
    [].forEach.call(document.querySelectorAll(".steps"), function (ol) {
      var lis = ol.querySelectorAll("li");
      if (lis.length < 2) return;
      function measure() {
        var c = parseFloat(getComputedStyle(lis[0]).paddingTop) + parseFloat(getComputedStyle(lis[0], "::before").height) / 2;
        var top = lis[0].offsetTop + c, end = lis[lis.length - 1].offsetTop + c;
        ol.style.setProperty("--l-top", top + "px");
        ol.style.setProperty("--l-h", (end - top) + "px");
      }
      ol.classList.add("is-live");
      measure();
      window.addEventListener("resize", measure);
      ScrollTrigger.create({
        trigger: ol, start: "top 72%", end: "bottom 58%", scrub: .4,
        onRefresh: measure,
        onUpdate: function (self) {
          var p = self.progress;
          ol.style.setProperty("--p", p.toFixed(3));
          for (var i = 0; i < lis.length; i++) lis[i].classList.toggle("is-on", p >= i / (lis.length - 1) - .01);
        }
      });
    });
  }

  /* ---------- bahçe kapısı: kaydırdıkça motor kanadı raya sürer ---------- */
  var gate = document.querySelector("[data-gate]");
  if (gate && hasGsap && window.ScrollTrigger && !reduce) {
    var gLeaf = gate.querySelector(".gate__leaf");
    var gLabel = gate.querySelector(".gate__label");
    var gIdle;
    function gateState(p) {
      gate.classList.add("is-moving");
      clearTimeout(gIdle);
      /* the lamp only blinks while the leaf is actually travelling */
      gIdle = setTimeout(function () { gate.classList.remove("is-moving"); setLabel(); }, 220);
      gate.classList.toggle("is-open", p < .02);
      function setLabel() { gLabel.textContent = p < .02 ? "Açık" : p > .98 ? "Kapalı" : gate.classList.contains("is-moving") ? "Kapanıyor" : "Yarı açık"; }
      setLabel();
    }
    gsap.timeline({ scrollTrigger: { trigger: gate, start: "top 82%", end: "top 22%", scrub: .6 } })
      /* soft start and stop, like the motor's slow-start / slow-stop */
      .fromTo(gLeaf, { xPercent: -100 }, { xPercent: 0, ease: "power1.inOut", duration: 1, onUpdate: function () { gateState(this.progress()); } });
    gate.classList.add("is-open");
    gLabel.textContent = "Açık";
  }

  /* ---------- bakım takvimi: kaydırdıkça 12 ay dolar, bakım noktaları yanar ---------- */
  var plan = document.querySelector("[data-plan]");
  if (plan && hasGsap && window.ScrollTrigger && !reduce) {
    var marks = plan.querySelectorAll(".plan__track i");
    plan.classList.add("is-live");
    ScrollTrigger.create({
      trigger: plan, start: "top 80%", end: "bottom 60%", scrub: .4,
      onUpdate: function (self) {
        var p = self.progress;
        plan.style.setProperty("--p", p.toFixed(3));
        for (var i = 0; i < marks.length; i++) marks[i].classList.toggle("is-on", p >= +marks[i].getAttribute("data-m") / 12 - .005);
      }
    });
    plan.style.setProperty("--p", "0");
  }

  /* ---------- hero girişi: bir kez, yüklemede ---------- */
  if (hasGsap && !reduce) {
    var enter = document.querySelectorAll("[data-enter]");
    var homeHero = document.querySelector(".door-hero");
    /* content starts mostly visible, so a slow or throttled tab never shows a blank hero */
    if (homeHero) {
      gsap.from(homeHero.querySelectorAll("[data-enter]"), { y: 28, opacity: .25, duration: 1.1, ease: "expo.out", stagger: .12, delay: .2 });
    }
    var ph = document.querySelector(".phero[data-enter]");
    if (ph) {
      var parts = ph.querySelectorAll(".crumbs, h1, .lead, .chips, .btn-row");
      gsap.from(parts, { y: 18, opacity: .4, duration: .8, ease: "expo.out", stagger: .06 });
    }
  }

  /* ---------- kış bakımı bildirimi (yalnız anasayfa, Kasım–Şubat) ---------- */
  var toast = document.getElementById("toast");
  if (toast) {
    var month = new Date().getMonth(); /* 0 = Ocak */
    var winter = month >= 10 || month <= 1;
    var closed = false;
    try { closed = localStorage.getItem("kisKapali") === String(new Date().getFullYear() - (month <= 1 ? 1 : 0)); } catch (e) { }
    if (winter && !closed) {
      /* servis bölümünden sonra, adres bölümüne gelince bir kez belirir */
      var trg = document.getElementById("adres");
      if (trg && "IntersectionObserver" in window) {
        var tio = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { tio.disconnect(); setTimeout(function () { toast.classList.add("show"); }, 800); }
        }, { threshold: .3 });
        tio.observe(trg);
      }
      toast.querySelector(".toast__x").addEventListener("click", function () {
        toast.classList.remove("show");
        try { localStorage.setItem("kisKapali", String(new Date().getFullYear() - (month <= 1 ? 1 : 0))); } catch (e) { }
      });
    } else toast.remove();
  }

  /* yazı tipleri gelince ScrollTrigger ölçüleri yenilenir */
  if (hasGsap && window.ScrollTrigger && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
})();
