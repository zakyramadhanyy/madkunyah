/* ============================================================
   ANIMASI: GSAP + ScrollTrigger + SplitText + Lenis
   Ubah angka di MOTION untuk mengatur rasa gerakannya.
   Kalau pengunjung memilih "kurangi gerakan", semua ini tidak jalan.
   ============================================================ */
(function () {
  "use strict";
  const MOTION = {
    smooth: 0.1,      // kehalusan scroll: makin kecil makin halus (0.05 – 0.2)
    text: 1.1,        // durasi judul masuk, detik
    out: 0.6,         // durasi keluar, detik
    stagger: 0.09,    // jeda antar baris atau antar elemen
    parallax: 7       // jarak gerak foto, persen
  };
  if (!window.gsap || !window.ScrollTrigger || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: "power3.out" });
  document.documentElement.classList.add("motion");

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: MOTION.smooth });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $("#panel").setAttribute("data-lenis-prevent", "");

    document.addEventListener("click", e => {
      const a = e.target.closest("a[href^='#']");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = a.getAttribute("href"), el = id.length > 1 && $(id);
      if (!el) return;
      e.preventDefault();
      history.pushState(null, "", id);
      const track = el.closest(".track");
      if (track) track.scrollTo({ left: el.offsetLeft - track.offsetLeft, behavior: "smooth" });
      lenis.scrollTo(id === "#top" ? 0 : track ? track.parentNode : el, { duration: 1.4 });
      if (id !== "#top") {
        if (!el.matches("a,button")) el.tabIndex = -1;
        el.focus({ preventScroll: true });
      }
    });
  }

  /* ---------- Masuk dan keluar ----------
     below = posisi sebelum masuk (dari bawah), above = posisi setelah lewat (ke atas) */
  const START = "clamp(top 88%)", END = "bottom 9%";

  function move(els, vars, leaving) {
    gsap.to(els, Object.assign({
      duration: leaving ? MOTION.out : MOTION.text,
      ease: leaving ? "power2.in" : "power4.out",
      stagger: leaving ? MOTION.stagger / 2 : MOTION.stagger,
      overwrite: "auto"
    }, vars));
  }

  /* Judul: tiap baris naik dari balik garis */
  $$("main h2").forEach(h => {
    let lines = [], pos = 110;
    const go = (to, leaving) => { pos = to; if (lines.length) move(lines, { yPercent: to }, leaving); };
    SplitText.create(h, {
      type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
      onSplit(self) { lines = self.lines; gsap.set(lines, { yPercent: pos }); }
    });
    ScrollTrigger.create({
      trigger: h.closest(".box") || h, start: START, end: END, /* di dalam kotak: ikut kotaknya */
      onEnter: () => go(0), onEnterBack: () => go(0),
      onLeave: () => go(-110, true), onLeaveBack: () => go(110, true)
    });
  });

  /* Teks, tombol, dan daftar: muncul berurutan */
  const soft = $$("main .label:not(.pill):not(.label .label):not(.orders .label), .sauces > div, .pane .go, .intro .copy, .intro .go, .aboutus .copy, .aboutus .go, .orders li, .slider .nav, .ft .us .copy, .ft .in li, .ft .in h2")
    .filter(e => !e.closest(".box") && !e.closest(".hero"));
  gsap.set(soft, { opacity: 0, y: 36 });
  ScrollTrigger.batch(soft, {
    start: START, end: END,
    onEnter: b => move(b, { opacity: 1, y: 0 }),
    onEnterBack: b => move(b, { opacity: 1, y: 0 }),
    onLeave: b => move(b, { opacity: 0, y: -36 }, true),
    onLeaveBack: b => move(b, { opacity: 0, y: 36 }, true)
  });

  /* Kartu dan kotak kontak: naik sebagai satu rombongan */
  function group(trigger, els, below, above, shown) {
    if (!trigger) return;
    gsap.set(els, below);
    ScrollTrigger.create({
      trigger, start: START, end: END,
      onEnter: () => move(els, shown), onEnterBack: () => move(els, shown),
      onLeave: () => move(els, above, true), onLeaveBack: () => move(els, below, true)
    });
  }
  group($(".track"), $$(".card"), { yPercent: 45, opacity: 0 }, { yPercent: -20, opacity: 0 }, { yPercent: 0, opacity: 1 });
  $$("main .foot").forEach(f => group(f, [...f.children], { opacity: 0, y: 36 }, { opacity: 0, y: -36 }, { opacity: 1, y: 0 }));
  group($(".meet"), $$(".box"), { y: 120, opacity: 0 }, { y: -60, opacity: 0 }, { y: 0, opacity: 1 });

  /* Foto berbingkai: terbuka dari bawah, tertutup ke atas */
  $$(".aboutus > img, .ft .us img").forEach(i =>
    group(i, [i], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }));

  /* ---------- Gerak yang mengikuti scroll ---------- */
  $$(".full:not(.hero):not(.shop) > picture, .full:not(.hero):not(.shop) > .media, .pic img").forEach(m => {
    gsap.fromTo(m, { yPercent: -MOTION.parallax, scale: 1.16 }, {
      yPercent: MOTION.parallax, scale: 1.16, ease: "none",
      scrollTrigger: { trigger: m.parentNode, start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  /* Foto toko: melebar saat masuk, mengecil saat keluar */
  const shop = $(".shop");
  if (shop) {
    const small = "inset(14% 12% 14% 12% round 20px)", open = "inset(0% 0% 0% 0% round 0px)", m = $(".media", shop);
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: shop, start: "top bottom", end: "bottom top", scrub: 0.6 } })
      .fromTo(m, { clipPath: small, scale: 1.12 }, { clipPath: open, scale: 1, duration: 0.45 })
      .to(m, { clipPath: open, duration: 0.15 })
      .to(m, { clipPath: small, scale: 1.06, duration: 0.4 });
  }

  /* Logo besar di footer */
  const mark = $(".mark");
  if (mark) gsap.fromTo(mark, { yPercent: 35, opacity: 0 }, {
    yPercent: 0, opacity: 1, ease: "none",
    scrollTrigger: { trigger: ".legal", start: "top bottom+=260", end: "bottom bottom", scrub: 0.6 }
  });

  /* ---------- Pembuka ---------- */
  const hero = $(".hero"), title = $(".hero h1");
  const wait = $(".pre") ? 1.75 : 0.15;
  gsap.set(title, { visibility: "hidden" });
  SplitText.create(title, {
    type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
    onSplit(self) {
      gsap.set(title, { visibility: "visible" });
      return gsap.from(self.lines, { yPercent: 110, duration: 1.3, ease: "power4.out", stagger: 0.12, delay: wait });
    }
  });
  gsap.from(".hero picture", { scale: 1.25, duration: 2.2, delay: wait - 0.15, ease: "power3.out" });
  gsap.from(".bar", { yPercent: -160, duration: 1.1, delay: wait + 0.3, clearProps: "transform" });
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } })
    .to(".hero picture img", { yPercent: 14 }, 0)
    .to(title, { y: -140, opacity: 0, duration: 0.35 }, 0.05);

  addEventListener("load", () => ScrollTrigger.refresh());
})();
