/* Panaçılım demo-wow · 3B sahneler (three.js + GSAP ScrollTrigger)
   1) Cam otomatik kayar kapı: anasayfa hero (kaydırınca açılır, kamera kapıdan içeri girer)
      ve Manusa sayfasında küçük etkileşimli sürüm.
   2) Kollu bariyer: Nice bölümüne gelince kol kalkar.
   Tüm geometri kodla üretilir; model, görsel dosyası yok. WebGL yoksa SVG afiş kalır. */
(function main() {
  "use strict";
  var docEl = document.documentElement;
  var T = window.THREE;
  if (!T) {
    /* three.js (~550 KB, ~140 KB gzipped) is fetched on demand; data-saver
       connections keep the SVG posters. On touch devices it waits for the page
       load so it never competes with the first paint (the poster shows meanwhile). */
    var me = document.currentScript;
    var touch = window.matchMedia && matchMedia("(pointer: coarse)").matches;
    var saveData = navigator.connection && navigator.connection.saveData;
    if (saveData || !me) { docEl.classList.add("no-webgl"); return; }
    var src = me.src.replace(/assets\/scenes\.js.*$/, "vendor/three.min.js");
    var load3d = function () {
      var s = document.createElement("script");
      s.src = src;
      s.onload = main;
      s.onerror = function () { docEl.classList.add("no-webgl"); };
      document.head.appendChild(s);
    };
    if (touch && document.readyState !== "complete") window.addEventListener("load", load3d, { once: true });
    else load3d();
    return;
  }

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  var lowPower = coarse || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  function webglOK() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
  }
  if (!webglOK()) { docEl.classList.add("no-webgl"); return; }

  /* ---------- yardımcılar ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function canvasTex(w, h, draw) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  function radialTex(inner, outer) {
    return canvasTex(256, 256, function (g, w, h) {
      var gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, inner); gr.addColorStop(1, outer);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
  }

  function makeRenderer(canvas) {
    var dprCap = lowPower ? 1.5 : 1.75;
    var dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    var r = new T.WebGLRenderer({ canvas: canvas, antialias: dpr < 2, alpha: false, powerPreference: lowPower ? "low-power" : "high-performance" });
    r.setPixelRatio(dpr);
    /* adaptive resolution: if the first busy frames run slow, step the pixel ratio down once */
    var samples = 0, total = 0, prev = 0;
    r.budget = function (now, w, h) {
      if (samples < 0) return;
      if (prev && now - prev < 100) { total += now - prev; samples++; }
      prev = now;
      if (samples >= 45) {
        var slow = total / samples > Math.max(26, minFrame * 1.3);
        samples = -1;
        if (slow && r.getPixelRatio() > 1) { r.setPixelRatio(Math.max(1, r.getPixelRatio() - .5)); r.setSize(w, h, false); return true; }
      }
      return false;
    };
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    return r;
  }
  function envFor(renderer) {
    var pm = new T.PMREMGenerator(renderer);
    var tex = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return tex;
  }

  /* ---------- ortak çizim döngüsü: yalnız görünen sahneler, sekme gizliyken durur ---------- */
  var scenes = [];
  var rafId = 0, last = 0;
  var minFrame = lowPower ? 1000 / 40 : 0;
  function tick(now) {
    rafId = 0;
    var any = false;
    if (!document.hidden) {
      if (now - last >= minFrame) {
        var dt = Math.min((now - last) / 1000, .05); last = now;
        for (var i = 0; i < scenes.length; i++) {
          var s = scenes[i];
          /* a scene returns false when nothing changed: the loop then sleeps until wake() */
          if (s.visible && s.frame(dt, now / 1000) !== false) any = true;
        }
      } else any = true;
    }
    if (any) rafId = requestAnimationFrame(tick);
  }
  function wake() { if (!rafId && !document.hidden) { last = performance.now(); rafId = requestAnimationFrame(tick); } }
  document.addEventListener("visibilitychange", wake);
  function watch(el, s) {
    if (!("IntersectionObserver" in window)) { s.visible = true; wake(); return; }
    new IntersectionObserver(function (en) {
      s.visible = en[0].isIntersecting;
      if (s.visible) wake();
    }, { rootMargin: "80px 0px" }).observe(el);
  }

  /* =====================================================================
     1) CAM OTOMATİK KAPI
     ===================================================================== */
  function DoorScene(host, mode) {
    var isHero = mode === "hero";
    var stage = isHero ? host.querySelector(".door-hero__stage") : host;
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    var callouts = isHero ? host.querySelector(".callouts") : null;
    stage.insertBefore(canvas, callouts);

    var renderer = makeRenderer(canvas);
    var scene = new T.Scene();
    scene.background = new T.Color(0x050a18);
    scene.fog = new T.Fog(0x050a18, 16, 34);
    scene.environmentIntensity = .32;

    var camera = new T.PerspectiveCamera(36, 1, .05, 80);

    /* malzemeler */
    var wallMat = new T.MeshStandardMaterial({ color: 0x0d1838, roughness: .82, metalness: .05 });
    var wallSeamTex = canvasTex(512, 512, function (g, w, h) {
      g.fillStyle = "#0d1838"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(0,0,0,.55)"; g.lineWidth = 3;
      for (var y = 0; y <= h; y += h / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      for (var x = 0; x <= w; x += w / 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.strokeStyle = "rgba(120,150,230,.06)"; g.lineWidth = 1;
      for (y = 2; y <= h; y += h / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    });
    wallSeamTex.wrapS = wallSeamTex.wrapT = T.RepeatWrapping;
    var panelMat = new T.MeshStandardMaterial({ map: wallSeamTex, roughness: .78, metalness: .08 });
    var aluMat = new T.MeshStandardMaterial({ color: 0xaab3c4, metalness: 1, roughness: .34, envMapIntensity: 1.6 });
    var darkAlu = new T.MeshStandardMaterial({ color: 0x2a3348, metalness: .9, roughness: .35, envMapIntensity: 2 });
    var glassMat = new T.MeshStandardMaterial({ color: 0x9db8ff, metalness: .9, roughness: .06, transparent: true, opacity: .16, envMapIntensity: 1.4, depthWrite: false, side: T.DoubleSide });
    var sheenTex = canvasTex(256, 512, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      g.save(); g.translate(w / 2, h / 2); g.rotate(-.5);
      var gr = g.createLinearGradient(-w, 0, w, 0);
      gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(.42, "rgba(255,255,255,0)"); gr.addColorStop(.47, "rgba(255,255,255,.55)");
      gr.addColorStop(.52, "rgba(255,255,255,.08)"); gr.addColorStop(.6, "rgba(255,255,255,.3)"); gr.addColorStop(.63, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(-w * 2, -h * 2, w * 4, h * 4); g.restore();
    });
    var sheenMat = new T.MeshBasicMaterial({ map: sheenTex, transparent: true, opacity: .22, blending: T.AdditiveBlending, depthWrite: false });
    var frostMat = new T.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: .14, depthWrite: false, side: T.DoubleSide });

    var floorTex = canvasTex(512, 512, function (g, w, h) {
      g.fillStyle = "#0b1430"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(0,0,0,.6)"; g.lineWidth = 2;
      g.strokeRect(1, 1, w - 2, h - 2);
      g.strokeStyle = "rgba(140,170,255,.05)"; g.strokeRect(4, 4, w - 8, h - 8);
    });
    floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(24, 18);
    var floorMat = new T.MeshStandardMaterial({ map: floorTex, roughness: .22, metalness: .55, envMapIntensity: 1.2 });

    function box(w, h, d, mat, x, y, z, parent) {
      var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); (parent || scene).add(m); return m;
    }
    function plane(w, h, mat, x, y, z, parent) {
      var m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
      m.position.set(x, y, z); (parent || scene).add(m); return m;
    }

    var OW = 5.2, OH = 3.0;            // açıklık
    /* zemin */
    var floor = plane(48, 36, floorMat, 0, 0, 8);
    floor.rotation.x = -Math.PI / 2;

    /* cephe duvarı */
    var wl = box(8, 7, .5, panelMat, -(OW / 2 + 4), 3.5, -.25); wl.material = panelMat;
    wallSeamTex.repeat.set(2, 2);
    box(8, 7, .5, panelMat, OW / 2 + 4, 3.5, -.25);
    box(OW, 4, .5, wallMat, 0, OH + 2, -.25);
    /* saçak ve gömme spotlar */
    box(9.4, .16, 2.0, wallMat, 0, OH + .62, .75);
    box(9.4, .04, 2.0, darkAlu, 0, OH + .53, .75);
    var spotMat = new T.MeshBasicMaterial({ color: 0xfff1da });
    var spotMeshes = [];
    [-3.6, -1.2, 1.2, 3.6].forEach(function (x) {
      var s = new T.Mesh(new T.CylinderGeometry(.07, .07, .02, 20), spotMat.clone());
      s.position.set(x, OH + .51, 1.15); scene.add(s); spotMeshes.push(s);
    });
    /* spot ışık havuzları (zeminde ve duvarda), additive */
    var poolTex = radialTex("rgba(255,236,205,1)", "rgba(255,236,205,0)");
    var pools = [];
    [-3.6, -1.2, 1.2, 3.6].forEach(function (x) {
      var m = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: .0, blending: T.AdditiveBlending, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, .01, 1.4); scene.add(m); pools.push(m);
    });
    var washTex = canvasTex(128, 512, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "rgba(255,236,205,.9)"); gr.addColorStop(.55, "rgba(255,236,205,.18)"); gr.addColorStop(1, "rgba(255,236,205,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(w * .42, 0); g.lineTo(w * .58, 0); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
    });
    [-3.6, 3.6].forEach(function (x) {
      var m = new T.Mesh(new T.PlaneGeometry(1.4, OH + .45), new T.MeshBasicMaterial({ map: washTex, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      m.position.set(x, (OH + .45) / 2, .005); scene.add(m); pools.push(m);
    });

    /* iç mekân: kapının arkasındaki ışık */
    var backTex = canvasTex(512, 512, function (g, w, h) {
      var gr = g.createRadialGradient(w / 2, h * .55, 10, w / 2, h * .55, w * .75);
      gr.addColorStop(0, "#e9efff"); gr.addColorStop(.22, "#9fb7ff"); gr.addColorStop(.6, "#3456c8"); gr.addColorStop(1, "#13235e");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    var interior = new T.Group(); scene.add(interior);
    var backMat = new T.MeshBasicMaterial({ map: backTex, fog: false });
    plane(11, 5.5, backMat, 0, 2.4, -10, interior);
    var inFloorTex = canvasTex(64, 512, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "#c9d7ff"); gr.addColorStop(.6, "#3b56b8"); gr.addColorStop(1, "#0e1a44");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    var inFloor = plane(11, 10, new T.MeshBasicMaterial({ map: inFloorTex, fog: false }), 0, .002, -5, interior);
    inFloor.rotation.x = -Math.PI / 2;
    var sideTex = canvasTex(512, 64, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, "#0b1538"); gr.addColorStop(1, "#5c7be6");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    var sideMat = new T.MeshBasicMaterial({ map: sideTex, fog: false, side: T.DoubleSide });
    var sl = plane(10, 5.5, sideMat, -5.5, 2.4, -5, interior); sl.rotation.y = Math.PI / 2;
    var sr = plane(10, 5.5, sideMat, 5.5, 2.4, -5, interior); sr.rotation.y = -Math.PI / 2;
    var ceil = plane(11, 10, new T.MeshBasicMaterial({ color: 0x0d1a48, fog: false }), 0, 4.2, -5, interior); ceil.rotation.x = Math.PI / 2;
    var stripMat = new T.MeshBasicMaterial({ color: 0xeaf1ff, fog: false });
    [-2.6, 0, 2.6].forEach(function (x) { box(.06, .02, 9.4, stripMat, x, 4.18, -5.2, interior); });
    /* iç mekânda dikey ışık çıtaları: derinlik hissi */
    var slatMat = new T.MeshBasicMaterial({ color: 0x9fb6ff, transparent: true, opacity: .55, fog: false });
    for (var k = 0; k < 7; k++) {
      box(.04, 4.1, .04, slatMat, -5.4, 2.1, -1.4 - k * 1.25, interior);
      box(.04, 4.1, .04, slatMat, 5.4, 2.1, -1.4 - k * 1.25, interior);
    }

    /* kasa, operatör, sensör */
    var frame = new T.Group(); scene.add(frame);
    box(.08, OH, .2, aluMat, -OW / 2 + .04, OH / 2, 0, frame);
    box(.08, OH, .2, aluMat, OW / 2 - .04, OH / 2, 0, frame);
    var header = box(OW + .2, .24, .26, aluMat, 0, OH - .12, .06, frame);
    box(OW + .2, .012, .262, darkAlu, 0, OH - .25, .06, frame);
    box(OW, .02, .14, darkAlu, 0, .01, 0, frame); // eşik rayı
    var sensor = box(.26, .07, .11, darkAlu, 0, OH - .285, .16, frame);
    var ledMat = new T.MeshBasicMaterial({ color: 0x6f93ff });
    var led = new T.Mesh(new T.SphereGeometry(.018, 12, 8), ledMat);
    led.position.set(.08, OH - .3, .22); frame.add(led);
    /* radar koni */
    var coneMat = new T.MeshBasicMaterial({ color: 0x8fb0ff, transparent: true, opacity: .0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    var cone = new T.Mesh(new T.CylinderGeometry(.02, 1.5, OH - .3, 40, 1, true), coneMat);
    cone.position.set(0, (OH - .3) / 2, .9); cone.rotation.x = -.38; frame.add(cone);

    /* sabit yan camlar */
    var panelW = 1.32;
    function glassLeaf(w, h) {
      var g = new T.Group();
      var gl = plane(w - .06, h - .14, glassMat, 0, h / 2 + .02, 0, g);
      plane(w - .06, .28, frostMat, 0, 1.15, .002, g);
      plane(w - .06, h - .14, sheenMat, 0, h / 2 + .02, .004, g);
      box(.04, h, .05, aluMat, -w / 2 + .02, h / 2, 0, g);
      box(.04, h, .05, aluMat, w / 2 - .02, h / 2, 0, g);
      box(w, .06, .05, aluMat, 0, h - .03, 0, g);
      box(w, .09, .05, aluMat, 0, .045, 0, g);
      return g;
    }
    var gh = OH - .26;
    var fixL = glassLeaf(panelW, gh); fixL.position.set(-OW / 2 + panelW / 2 + .08, 0, -.05); scene.add(fixL);
    var fixR = glassLeaf(panelW, gh); fixR.position.set(OW / 2 - panelW / 2 - .08, 0, -.05); scene.add(fixR);
    var leafW = 1.34;
    var leafL = glassLeaf(leafW, gh); scene.add(leafL);
    var leafR = glassLeaf(leafW, gh); scene.add(leafR);
    var closedX = leafW / 2 - .01, openX = OW / 2 - leafW / 2 - .1;

    /* kapı aralığından zemine taşan ışık */
    var spillTex = canvasTex(256, 512, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "rgba(205,220,255,.95)"); gr.addColorStop(.5, "rgba(140,170,255,.28)"); gr.addColorStop(1, "rgba(120,150,255,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(w * .3, 0); g.lineTo(w * .7, 0); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
    });
    var spill = new T.Mesh(new T.PlaneGeometry(1, 7), new T.MeshBasicMaterial({ map: spillTex, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
    spill.rotation.x = -Math.PI / 2; spill.position.set(0, .012, 3.5); scene.add(spill);

    /* ışıklar */
    scene.add(new T.HemisphereLight(0x5a78ff, 0x020409, .55));
    var key = new T.DirectionalLight(0xdde6ff, .9); key.position.set(-5, 7, 9); scene.add(key);
    var rim = new T.DirectionalLight(0xffe2bf, .35); rim.position.set(6, 5, 4); scene.add(rim);
    var inner = new T.PointLight(0xdfe8ff, 0, 14, 1.6); inner.position.set(0, 1.8, -.8); scene.add(inner);
    var front = new T.PointLight(0xfff0dc, 0, 9, 1.8); front.position.set(0, OH + .3, 1.6); scene.add(front);

    /* durum */
    var st = { p: 0, intro: isHero && !reduce ? 0 : 1, greet: 0, presence: 0, presenceT: 0, px: 0, py: 0, tpx: 0, tpy: 0, inline: 0 };
    if (reduce) st.p = isHero ? .3 : 0;
    var W = 1, H = 1, portrait = false;

    function resize() {
      var r = stage.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      portrait = camera.aspect < .9;
      /* dar ekranda kapının tamamı görünsün */
      camera.fov = portrait ? 52 : (camera.aspect < 1.4 ? 42 : 34);
      if (camera.view && camera.view.enabled) camera.clearViewOffset();
      camera.updateProjectionMatrix();
      measureCallouts();
      lastKey = "";
      wake();
    }

    /* 3B noktaya bağlı açıklamalar */
    var cEls = callouts ? [].slice.call(callouts.querySelectorAll(".callout")) : [];
    var cInfo = cEls.map(function (el) { var l = el.classList.contains("callout--l"); return { el: el, left: l, isL: l, w: 0, anchor: el.getAttribute("data-anchor") }; });
    function measureCallouts() { cInfo.forEach(function (c) { c.w = c.el.offsetWidth; }); }
    var v3 = new T.Vector3();
    function anchorPos(name, open) {
      var lx = lerp(closedX, openX, open);
      switch (name) {
        case "sensor": return v3.set(0, OH - .3, .2);
        case "header": return v3.set(-OW / 2 + .5, OH - .12, .2);
        case "leaf": return v3.set(lx - leafW / 2 + .03, 1.7, .08);
        case "panel": return v3.set(-lx + leafW / 2 - .5, .9, .06);
      }
      return v3.set(0, 0, 0);
    }
    var cWindows = { sensor: [.03, .5], header: [.1, .5], leaf: [.18, .5], panel: [.26, .5] };

    var lastKey = "";
    function frameFn(dt, time) {
      if (!ready) return false;
      /* pointer parallax ve sensör algılama */
      st.px = lerp(st.px, st.tpx, Math.min(1, dt * 3));
      st.py = lerp(st.py, st.tpy, Math.min(1, dt * 3));
      st.presence = lerp(st.presence, st.presenceT, Math.min(1, dt * (st.presenceT > st.presence ? 5 : 2.2)));

      /* nothing moved since the last frame (and the radar is not pulsing): keep the old frame */
      var key = [st.p, st.intro, st.greet, st.inline, st.px, st.py, st.presence, st.presenceT, W, H].map(function (v) { return v.toFixed(4); }).join();
      if (key === lastKey && st.presence < .001) return false;
      lastKey = key;

      var p = st.p;
      var scrollOpen = isHero ? smooth(.03, .4, p) : st.inline;
      var open = Math.max(scrollOpen, st.presence * .62, st.greet);
      var eo = easeInOut(clamp(open, 0, 1));
      var lx = lerp(closedX, openX, eo);
      leafL.position.set(-lx, 0, .06);
      leafR.position.set(lx, 0, .06);

      /* ışık açılmayla birlikte büyür */
      var gap = 2 * (lx - leafW / 2);
      spill.scale.x = Math.max(.001, gap * 1.6);
      spill.material.opacity = clamp(eo * 1.15, 0, 1) * .55 * st.intro;
      inner.intensity = (1.2 + eo * 22) * st.intro;
      var pulse = .5 + .5 * Math.sin(time * (2.2 + st.presence * 5));
      coneMat.opacity = (.025 + st.presence * .1 * (.6 + .4 * pulse)) * st.intro;
      ledMat.color.setHex(st.presence > .3 || eo > .05 ? 0xdfe9ff : 0x6f93ff);
      for (var i = 0; i < pools.length; i++) pools[i].material.opacity = (i < 4 ? .55 : .35) * st.intro;
      for (i = 0; i < spotMeshes.length; i++) spotMeshes[i].material.color.setScalar(.15 + .85 * st.intro);
      front.intensity = 3.5 * st.intro;

      /* kamera: kaydırınca kapıdan içeri */
      var dolly = isHero ? smooth(.36, 1, p) : 0;
      var baseZ = isHero ? (portrait ? 8.6 : 10.2) : (portrait ? 9.6 : 7.6);
      var introZ = lerp(baseZ + 3.2, baseZ, st.intro);
      var cz = lerp(introZ, -4.5, easeInOut(dolly));
      var cy = lerp(1.55, 1.55, dolly);
      var par = 1 - dolly;
      camera.position.set(st.px * .35 * par, cy + st.py * .12 * par, cz);
      var lookY = isHero ? (portrait ? 1.5 : 1.2) : 1.4;
      camera.lookAt(st.px * .1 * par, lerp(lookY, 1.6, dolly), lerp(0, -10, dolly));
      /* kompozisyon: geniş ekranda kapı sağda (başlığa yer), dikey ekranda üstte; içeri girerken ortalanır */
      var settle = 1 - smooth(.3, .8, p);
      var ox = isHero && !portrait && camera.aspect > 1.25 ? -.21 * W * settle : 0;
      var oy = isHero && portrait ? .2 * H * settle : 0;
      if (ox || oy) camera.setViewOffset(W, H, ox, oy, W, H); else if (camera.view && camera.view.enabled) camera.clearViewOffset();

      renderer.render(scene, camera);
      if (renderer.budget(performance.now(), W, H)) lastKey = "";

      /* açıklamalar */
      if (cInfo.length) {
        for (i = 0; i < cInfo.length; i++) {
          var c = cInfo[i], wdw = cWindows[c.anchor] || [.1, .5];
          var a = reduce ? 0 : smooth(wdw[0], wdw[0] + .06, p) * (1 - smooth(wdw[1], wdw[1] + .08, p));
          if (portrait && c.anchor === "panel") a *= 0; // dar ekranda üç açıklama yeter
          if (a < .01) { if (c.el.style.opacity !== "0") c.el.style.opacity = "0"; continue; }
          anchorPos(c.anchor, eo).project(camera);
          var sx = (v3.x * .5 + .5) * W, sy = (-v3.y * .5 + .5) * H;
          var left = c.left;
          if (!left && sx + c.w > W - 8) left = true;
          if (left && sx - c.w < 8) left = false;
          if (left !== c.isL) { c.isL = left; c.el.classList.toggle("callout--l", left); }
          var x = left ? sx - c.w + 5 : sx - 5;
          c.el.style.opacity = a.toFixed(3);
          c.el.style.transform = "translate3d(" + x.toFixed(1) + "px," + (sy - 5).toFixed(1) + "px,0) translateY(" + ((1 - a) * 8).toFixed(1) + "px)";
        }
      }
    }

    var api = { visible: false, frame: frameFn, st: st };
    resize();
    window.addEventListener("resize", resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
    scenes.push(api);
    watch(host, api);

    /* shaders compile off the main thread where the browser allows it (a cold GPU
       cache used to freeze the page for seconds on the first render); the SVG poster
       stays up until then, and the first frame swaps poster for canvas */
    var ready = false, onReady = [];
    /* the environment map is built in its own task, after the geometry, so no single task blocks for long */
    var compiled = new Promise(function (res) { setTimeout(res, 0); }).then(function () {
      scene.environment = envFor(renderer);
      return new Promise(function (res) { setTimeout(res, 0); });
    }).then(function () {
      return renderer.compileAsync ? renderer.compileAsync(scene, camera) : null;
    });
    compiled.catch(function () { }).then(function () {
      ready = true;
      frameFn(0, 0);
      requestAnimationFrame(function () { host.classList.add("gl-ready"); });
      onReady.forEach(function (fn) { fn(); });
      wake();
    });

    /* pointer: masaüstünde imleç kapıya yaklaşınca sensör algılar */
    if (!reduce) {
      if (!coarse) {
        host.addEventListener("pointermove", function (e) {
          var r = host.getBoundingClientRect();
          var nx = (e.clientX - r.left) / r.width * 2 - 1;
          var ny = (e.clientY - r.top) / r.height * 2 - 1;
          st.tpx = nx; st.tpy = -ny;
          st.presenceT = Math.abs(nx) < (portrait ? .5 : .26) && ny > -.75 ? 1 : 0;
          wake();
        });
        host.addEventListener("pointerleave", wake);
        host.addEventListener("pointerleave", function () { st.presenceT = 0; st.tpx = 0; st.tpy = 0; });
      }
      /* dokunmatik: dokununca kapı açılır, 2,4 sn sonra kapanır */
      var tId = 0;
      host.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("a,button")) return;
        st.presenceT = 1; clearTimeout(tId);
        tId = setTimeout(function () { st.presenceT = 0; }, coarse ? 2400 : 1600);
        wake();
      });
    }

    /* kaydırma */
    if (hasGsap && !reduce) {
      if (isHero) {
        var copy = host.querySelector(".door-hero__copy");
        var cue = host.querySelector(".door-hero__scrollcue");
        var tl = gsap.timeline({
          scrollTrigger: {
            trigger: host, start: "top top", end: "+=90%",
            pin: true, scrub: .7, anticipatePin: 1, refreshPriority: 1,
            onUpdate: function (self) { st.p = self.progress; wake(); }
          }
        });
        /* copy and CTAs stay readable through the first third of the scroll */
        tl.to(cue, { autoAlpha: 0, duration: .05 }, 0)
          .to(copy, { autoAlpha: 0, y: -40, ease: "power1.in", duration: .2 }, .3)
          .to(stage, { autoAlpha: 0, ease: "power1.in", duration: .14 }, .86)
          .to({}, { duration: .0001 }, 1);
        /* three.js loads late: the pin refreshes first (refreshPriority) so triggers
           created earlier by site.js are measured below its spacer */
        ScrollTrigger.refresh();
        /* giriş: ışıklar yanar, kamera yaklaşır, kapı bir kez selam verir */
        onReady.push(function () {
          gsap.to(st, { intro: 1, duration: 2.4, ease: "expo.out", delay: .15, onUpdate: wake });
          gsap.timeline({ delay: 1.5 }).to(st, { greet: .22, duration: .9, ease: "power2.out", onUpdate: wake })
            .to(st, { greet: 0, duration: 1.1, ease: "power2.inOut", onUpdate: wake }, "+=.35");
        });
      } else {
        gsap.to(st, {
          inline: 1, ease: "none",
          scrollTrigger: { trigger: host, start: "top 80%", end: "center 45%", scrub: .6, onUpdate: wake }
        });
      }
    }

    /* ipucu metni */
    var hint = host.querySelector("[data-hint]");
    if (hint) hint.textContent = reduce ? "Manusa Activa+ otomatik kayar kapı" : coarse ? (isHero ? "Kapıya dokunun ya da kaydırın" : "Kapıya dokunun") : (isHero ? "İmleci kapıya getirin ya da kaydırın" : "İmleci kapıya getirin");

    return api;
  }

  /* =====================================================================
     2) KOLLU BARİYER
     ===================================================================== */
  function BarrierScene(host) {
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    var poster = host.querySelector(".barrier__poster");
    host.insertBefore(canvas, poster ? poster.nextSibling : host.firstChild);
    var renderer = makeRenderer(canvas);
    var scene = new T.Scene();
    scene.background = new T.Color(0x081029);
    scene.fog = new T.Fog(0x081029, 9, 22);
    scene.environment = envFor(renderer);
    scene.environmentIntensity = .45;
    var camera = new T.PerspectiveCamera(34, 1, .05, 60);

    var ground = new T.Mesh(new T.PlaneGeometry(40, 30), new T.MeshStandardMaterial({
      map: canvasTex(1024, 1024, function (g, w, h) {
        g.fillStyle = "#0c1532"; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 2600; i++) { g.fillStyle = "rgba(255,255,255," + (Math.random() * .03) + ")"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
        g.fillStyle = "rgba(235,240,250,.75)";
        for (var x = 0; x < w; x += 90) g.fillRect(x, h * .62, 52, 7);   // şerit
        g.fillRect(w * .505, 0, 10, h * .46);                         // dur çizgisi
      }), roughness: .75, metalness: .1
    }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    var curb = new T.Mesh(new T.BoxGeometry(40, .14, .5), new T.MeshStandardMaterial({ color: 0x1a254a, roughness: .8 }));
    curb.position.set(0, .07, -1.2); scene.add(curb);
    /* arka planda bina silueti ve ışıklı pencereler */
    var bmat = new T.MeshStandardMaterial({ color: 0x111c40, roughness: .9 });
    var bld = new T.Mesh(new T.BoxGeometry(18, 6, 1), bmat); bld.position.set(2, 3, -7); scene.add(bld);
    var winOn = new T.MeshBasicMaterial({ color: 0xffd9a3, transparent: true, opacity: .75 });
    var winCool = new T.MeshBasicMaterial({ color: 0x9fb6ff, transparent: true, opacity: .35 });
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var fy = 0; fy < 4; fy++) for (var fx = 0; fx < 14; fx++) {
      var r0 = rnd(); if (r0 < .45) continue;
      var wnd = new T.Mesh(new T.PlaneGeometry(.7, .42), r0 > .8 ? winOn : winCool);
      wnd.position.set(-6 + fx * 1.15, 1.2 + fy * 1.25, -6.49); scene.add(wnd);
    }
    /* bekleyen yolu aydınlatan sokak lambası havuzu */
    var lampPool = new T.Mesh(new T.PlaneGeometry(5, 5), new T.MeshBasicMaterial({ map: radialTex("rgba(255,224,184,.55)", "rgba(255,224,184,0)"), transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    lampPool.rotation.x = -Math.PI / 2; lampPool.position.set(.6, .012, 1.2); scene.add(lampPool);

    /* kabin */
    var white = new T.MeshStandardMaterial({ color: 0xe8ecf3, roughness: .38, metalness: .1, envMapIntensity: 1.2 });
    var cap = new T.MeshStandardMaterial({ color: 0x2a3554, roughness: .4, metalness: .6 });
    var cab = new T.Mesh(new T.BoxGeometry(.4, 1.1, .34), white); cab.position.set(0, .55, 0); scene.add(cab);
    var top = new T.Mesh(new T.BoxGeometry(.44, .05, .38), cap); top.position.set(0, 1.125, 0); scene.add(top);
    var statusMat = new T.MeshBasicMaterial({ color: 0xff4d4d });
    var status = new T.Mesh(new T.BoxGeometry(.24, .035, .01), statusMat); status.position.set(0, .95, .175); scene.add(status);

    /* kol */
    var pivot = new T.Group(); pivot.position.set(.12, .93, .22); scene.add(pivot);
    var hub = new T.Mesh(new T.CylinderGeometry(.075, .075, .06, 24), cap); hub.rotation.x = Math.PI / 2; pivot.add(hub);
    var L = 3.8;
    var armTex = canvasTex(1024, 32, function (g, w, h) {
      g.fillStyle = "#f4f6fa"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#e5313a"; for (var x = 120; x < w; x += 160) g.fillRect(x, 0, 60, h);
    });
    var arm = new T.Mesh(new T.BoxGeometry(L, .085, .05), new T.MeshStandardMaterial({ map: armTex, roughness: .35, metalness: .1 }));
    arm.position.set(L / 2 + .02, 0, 0); pivot.add(arm);
    var ledArmMat = new T.MeshBasicMaterial({ color: 0xff4d4d });
    var ledArm = new T.Mesh(new T.BoxGeometry(L - .2, .012, .052), ledArmMat); ledArm.position.set(L / 2 + .1, -.048, 0); pivot.add(ledArm);
    var glowTex = radialTex("rgba(255,77,77,.9)", "rgba(255,77,77,0)");
    var glowMat = new T.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false });
    var glow = new T.Mesh(new T.PlaneGeometry(L + 1, 1.4), glowMat); glow.rotation.x = -Math.PI / 2; glow.position.set(L / 2, .01, .3); scene.add(glow);
    /* karşı destek ayağı */
    var rest = new T.Mesh(new T.BoxGeometry(.08, .9, .08), white); rest.position.set(L + .1, .45, .22); scene.add(rest);

    scene.add(new T.HemisphereLight(0x6a86ff, 0x05070f, .7));
    var key = new T.DirectionalLight(0xffffff, 1.4); key.position.set(4, 6, 5); scene.add(key);
    var lamp = new T.PointLight(0xffe0b8, 6, 8, 1.6); lamp.position.set(-1.2, 3, 1.5); scene.add(lamp);

    var st = { s: 0, manual: 0, useManual: false, intro: 0 };
    var stateBox = host.querySelector(".barrier__state");
    var stateTxt = host.querySelector("[data-state]");
    var btn = host.querySelector("[data-toggle]");
    var red = new T.Color(0xff4d4d), green = new T.Color(0x39e27d), tmp = new T.Color();
    var W = 1, H = 1, lastOpen = null;

    function resize() {
      var r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
      renderer.setSize(W, H, false); camera.aspect = W / H;
      camera.fov = camera.aspect < 1.2 ? 44 : 34; camera.updateProjectionMatrix();
    }
    function frameFn() {
      var raise = st.useManual ? st.manual : st.s;
      var a = easeInOut(clamp(raise, 0, 1));
      pivot.rotation.z = a * 1.48;
      tmp.copy(red).lerp(green, smooth(.55, .9, a));
      statusMat.color.copy(tmp); ledArmMat.color.copy(tmp);
      glowMat.color.copy(tmp);
      glow.material.opacity = .45 * (1 - a * .7);
      glow.rotation.z = 0; glow.scale.x = 1 - a * .85; glow.position.x = (L / 2) * (1 - a * .85) + .1;
      var narrow = camera.aspect < 1.2;
      camera.position.set(narrow ? 3.4 : 3.6, narrow ? 1.7 : 1.55, narrow ? 10.2 : 8.4);
      camera.lookAt(narrow ? 1.7 : 1.85, narrow ? 2.15 : 1.95, 0);
      renderer.render(scene, camera);
      var isOpen = a > .7;
      if (isOpen !== lastOpen) {
        lastOpen = isOpen;
        if (stateBox) stateBox.classList.toggle("is-open", isOpen);
        if (stateTxt) stateTxt.textContent = isOpen ? "Kol açık" : "Kol kapalı";
        if (btn) btn.textContent = isOpen ? "Kolu indir" : "Kolu kaldır";
      }
    }
    var api = { visible: false, frame: frameFn };
    resize(); window.addEventListener("resize", resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(host);
    scenes.push(api); watch(host, api);

    var inHero = !!host.closest(".phero");
    if (reduce) { st.s = 1; }
    frameFn(); requestAnimationFrame(function () { host.classList.add("gl-ready"); });

    if (btn) btn.addEventListener("click", function () {
      var cur = st.useManual ? st.manual : st.s;
      var target = cur > .5 ? 0 : 1;
      st.useManual = true;
      if (reduce || !hasGsap) { st.manual = target; frameFn(); return; }
      st.manual = cur;
      gsap.to(st, { manual: target, duration: 1.3, ease: "power2.inOut", onUpdate: wake, overwrite: true });
      wake();
    });

    if (hasGsap && !reduce) {
      if (inHero) {
        gsap.to(st, { s: 1, duration: 1.6, delay: .9, ease: "power2.inOut", onUpdate: wake });
      } else {
        ScrollTrigger.create({
          trigger: host, start: "top 75%", end: "bottom 45%", scrub: .6,
          onUpdate: function (self) { st.s = smooth(0, .7, self.progress); wake(); },
          onLeaveBack: function () { st.useManual = false; }
        });
      }
    }
    return api;
  }

  /* ---------- başlat ---------- */
  function init() {
    var hero = document.querySelector('[data-door="hero"]');
    /* own task: parsing three.js and building the scene no longer run back to back */
    if (hero) setTimeout(function () { DoorScene(hero, "hero"); }, 0);
    function lazy(sel, fn) {
      [].forEach.call(document.querySelectorAll(sel), function (el) {
        if (!("IntersectionObserver" in window)) { fn(el); return; }
        var io = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { io.disconnect(); fn(el); if (hasGsap) ScrollTrigger.refresh(); }
        }, { rootMargin: "400px 0px" });
        io.observe(el);
      });
    }
    lazy('[data-door="inline"]', function (el) { DoorScene(el, "inline"); });
    lazy("[data-barrier]", function (el) { BarrierScene(el); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
