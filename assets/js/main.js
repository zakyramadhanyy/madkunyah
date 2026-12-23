(function () {
  "use strict";
  const S = window.SITE, d = document, page = d.body.dataset.page;
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icon = p => `<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="${p}"/></svg>`;
  const RIGHT = icon("M2 8h12M9.5 3.5 14 8l-4.5 4.5"), LEFT = icon("M14 8H2M6.5 3.5 2 8l4.5 4.5"), OUT = icon("M4 12 12 4M5.5 4H12v6.5");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ext = 'target="_blank" rel="noopener noreferrer"';
  const logo = `<img src="${esc(S.logoDark)}" alt="">`;

  /* Data brand ke halaman */
  const wa = "https://wa.me/" + S.whatsapp;
  const urls = { menu: S.menuUrl, event: S.eventUrl, wa };
  $$("a[data-link]").forEach(e => { e.href = urls[e.dataset.link]; e.target = "_blank"; e.rel = "noopener noreferrer"; });
  $$("[data-hours]").forEach(e => { e.textContent = S.hours; });
  $$("[data-phone]").forEach(e => { e.innerHTML = `<a href="${esc(wa)}" ${ext}>WhatsApp ${esc(S.whatsappLabel)}</a>`; });
  $$("[data-branches]").forEach(e => { e.innerHTML = S.branches.map(b => `<p><a href="${esc(b.maps)}" ${ext}>${esc(b.address)}</a></p>`).join(""); });
  $$("[data-orders]").forEach(e => { e.innerHTML = S.order.map(([t, u]) => `<li><a class="pill label" href="${esc(u)}" ${ext}>${esc(t)}</a></li>`).join(""); });
  $$(".go").forEach(e => e.insertAdjacentHTML("beforeend", `<i>${RIGHT}</i>`));

  /* Header dan footer */
  const links = [["#menu", "Menu"], ["#ayam", "Pilihan ayam"], ["#pesan", "Pesan"], ["#acara", "Acara"], ["#lokasi", "Lokasi"]];
  const nav = links.map(([h, t]) => `<li><a class="label" href="${h}">${t}</a></li>`).join("");
  const out = l => l.map(([t, u]) => `<li><a class="label" href="${esc(u)}" ${ext}>${esc(t)}${OUT}</a></li>`).join("");
  $("#header").innerHTML = `<div class="bar"><a class="book label" href="#pesan">Pesan</a>
    <a class="logo" href="#top" aria-label="${esc(S.name)}, ke atas"><img class="l" src="${esc(S.logoLight)}" alt=""><img class="d" src="${esc(S.logoDark)}" alt=""></a>
    <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="panel"><span></span><span></span><span></span></button></div>
    <nav class="panel" id="panel" aria-label="Utama"><ul>${nav}</ul><ul>${out(S.social)}</ul>
    <figure><img src="assets/img/fries-with-chicken.jpg" alt=""><figcaption class="label"><span>${esc(S.tagline[0])}</span><span>${esc(S.tagline[1])}</span></figcaption></figure></nav>`;
  $("#footer").innerHTML = `<div class="up"><div class="us"><img src="assets/img/ayam-nashville.jpg" alt="" loading="lazy"><p class="copy">${esc(S.footerText)}</p></div>
    <div class="in"><nav aria-label="Footer"><h2 class="label">Navigasi</h2><ul>${nav}</ul><ul>${out(S.social)}</ul></nav>
    <div><h2 class="label">Pesan online</h2><ul>${out([["WhatsApp", wa], ...S.order])}</ul></div></div></div>
    <img class="mark" src="${esc(S.logoDark)}" alt="${esc(S.name)}" loading="lazy">
    <div class="legal label"><span>© ${new Date().getFullYear()} ${esc(S.name)}</span><span>${esc(S.hours)}</span></div>`;
  $("#footer").classList.add("on-light");

  /* Menu navigasi */
  const head = $("#header"), burger = $(".burger"), scrim = d.body.appendChild(Object.assign(d.createElement("div"), { className: "scrim" }));
  const toggle = on => { head.classList.toggle("open", on); scrim.classList.toggle("on", on); burger.setAttribute("aria-expanded", on); burger.setAttribute("aria-label", on ? "Tutup menu" : "Menu"); };
  burger.onclick = () => toggle(!head.classList.contains("open"));
  scrim.onclick = () => toggle(false);
  d.addEventListener("keydown", e => { if (e.key === "Escape" && head.classList.contains("open")) { toggle(false); burger.focus(); } });
  $$(".panel a[href^='#']").forEach(a => a.addEventListener("click", () => toggle(false)));
  head.addEventListener("focusout", e => { if (e.relatedTarget && !head.contains(e.relatedTarget)) toggle(false); });

  /* Preloader: sekali per sesi */
  let seen = true; try { seen = sessionStorage.getItem("pre"); sessionStorage.setItem("pre", "1"); } catch (e) { }
  if (S.preloader && !seen && !calm) {
    d.body.insertAdjacentHTML("beforeend", `<div class="pre" aria-hidden="true"><span class="label"><em>${esc(S.tagline[0])}</em></span><span class="logo"><em>${logo}</em></span><span class="label"><em>${esc(S.tagline[1])}</em></span></div>`);
    setTimeout(() => $(".pre").remove(), 2500);
  }

  /* Judul muncul per kata */
  if (!calm && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } }), { threshold: .2, rootMargin: "9999px 0px 0px 0px" });
    $$("main .t-xl, main .t-m, main .t-md, main .t-sm").forEach(h => {
      const text = h.textContent.trim().split(/\s+/);
      h.innerHTML = text.map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(" ");
      io.observe(h);
    });
  }

  /* Video latar: <img class="media" data-video="assets/video/hero.mp4"> */
  if (!calm) $$("img[data-video]").forEach(i => {
    if (!i.dataset.video) return;
    const v = Object.assign(d.createElement("video"), { src: i.dataset.video, poster: i.src, muted: true, loop: true, autoplay: true, playsInline: true, className: i.className });
    v.style.animation = "none"; i.replaceWith(v); v.play().catch(() => { });
  });

  /* Slider */
  $$(".slider").forEach(s => {
    const t = $(".track", s);
    if (!$("a", t)) { t.tabIndex = 0; t.setAttribute("role", "region"); t.setAttribute("aria-label", "Foto"); }
    s.insertAdjacentHTML("beforeend", `<div class="nav"><button type="button" aria-label="Sebelumnya">${LEFT}</button><b></b><button type="button" aria-label="Berikutnya">${RIGHT}</button></div>`);
    const n = $(".nav", s), [p, q] = $$("button", n);
    const up = () => { const m = t.scrollWidth - t.clientWidth; n.style.setProperty("--p", m > 1 ? t.scrollLeft / m : 1); p.disabled = t.scrollLeft < 2; q.disabled = t.scrollLeft > m - 2; };
    const go = k => t.scrollBy({ left: k * (t.children[1].offsetLeft - t.children[0].offsetLeft), behavior: calm ? "auto" : "smooth" });
    p.onclick = () => go(-1); q.onclick = () => go(1);
    t.addEventListener("scroll", up, { passive: true }); addEventListener("resize", up); up();
  });

})();
