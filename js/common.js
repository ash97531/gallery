/* Shared by every page: artist details, scroll reveal, custom cursor and the lights switch. */
const Site = (() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ── Fill in artist details ── */
  $$("[data-artist]").forEach((el) => (el.textContent = ARTIST[el.dataset.artist]));
  $$("[data-artist-img]").forEach((el) => (el.src = ARTIST[el.dataset.artistImg]));
  $$("[data-artist-link]").forEach((el) => (el.href = ARTIST[el.dataset.artistLink]));
  $$("[data-artist-mail]").forEach((el) => { el.href = `mailto:${ARTIST.email}`; el.textContent = ARTIST.email; });
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ── Quote bands: <figure data-sayings="art"> fades through that group of SAYINGS while on screen ── */
  $$("[data-sayings]").forEach((band) => {
    const lines = (typeof SAYINGS === "undefined" ? [] : SAYINGS).filter((s) => s.group === band.dataset.sayings);
    if (!lines.length) { band.hidden = true; return; }
    const label = band.dataset.label ? `<figcaption class="saying__label">${band.dataset.label}</figcaption>` : "";
    band.innerHTML = `${label}<div class="saying__stack">${lines.map((s, i) =>
      `<blockquote class="saying__text${i ? "" : " is-on"}"${i ? ' aria-hidden="true"' : ""}>${s.text}</blockquote>`).join("")}</div>
      <div class="saying__dots" aria-hidden="true">${lines.map((_, i) => `<i${i ? "" : ' class="is-on"'}></i>`).join("")}</div>`;
    if (lines.length < 2 || reduceMotion) return;
    const quotes = $$(".saying__text", band), dots = $$(".saying__dots i", band);
    let at = 0, timer = 0;
    const show = (n) => {
      quotes[at].classList.toggle("is-on", false); quotes[at].setAttribute("aria-hidden", "true"); dots[at].classList.toggle("is-on", false);
      at = n;
      quotes[at].classList.toggle("is-on", true); quotes[at].setAttribute("aria-hidden", "false"); dots[at].classList.toggle("is-on", true);
    };
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => show((at + 1) % quotes.length), 6000);
    }, { threshold: 0.4 }).observe(band);
  });

  /* ── Scroll reveal: adds .is-in and fires a "reveal" event on the element ── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
      e.target.dispatchEvent(new Event("reveal"));
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  const reveal = (root = document) => $$(".reveal", root).forEach((el) => io.observe(el));

  /* ── Nav gets a backing once the page scrolls ── */
  const nav = $(".nav");
  const onScroll = () => nav && nav.classList.toggle("is-scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── Custom cursor; pages can add per-frame work with Site.onFrame(fn(mx, my)) ── */
  const frames = [];
  if (finePointer && !reduceMotion && $(".cursor")) {
    const cursor = $(".cursor");
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    document.body.classList.add("has-cursor");
    addEventListener("pointermove", (e) => {
      mx = e.clientX; my = e.clientY;
      document.documentElement.style.setProperty("--mx", `${mx}px`);
      document.documentElement.style.setProperty("--my", `${my}px`);
    });
    document.addEventListener("pointerover", (e) => {
      cursor.classList.toggle("is-view", !!e.target.closest("[data-cursor]"));
    });
    (function loop() {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      frames.forEach((fn) => fn(mx, my));
      requestAnimationFrame(loop);
    })();
  }

  /* ── Gallery lights toggle (remembered across pages) ── */
  const lights = $(".lights");
  function pressLights(off) {
    lights.setAttribute("aria-pressed", off);
    lights.setAttribute("aria-label", off ? "Turn the gallery lights on" : "Turn the gallery lights off");
  }
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  function setLights(off, remember = true) {
    pressLights(off);
    document.body.classList.toggle("lights-off", off);
    if (themeMeta) themeMeta.content = off ? "#0d0c0b" : "#f3efe7";
    if (remember) try { localStorage.setItem("galleryLights", off ? "off" : "on"); } catch {}
  }
  /* The lights start on. Only a visitor who switched them off themselves gets the dark gallery back.
     (The key is new, so choices saved under the old follow-the-system rule are dropped.) */
  let stored = null;
  try { stored = localStorage.getItem("galleryLights"); localStorage.removeItem("lightsOff"); } catch {}
  setLights(stored === "off", false);

  /* ── Phone menu: the nav links fold into a drop-down sheet ── */
  const menuBtn = $(".nav__menu");
  if (nav && menuBtn) {
    const setMenu = (open) => {
      nav.classList.toggle("is-menu", open);
      menuBtn.setAttribute("aria-expanded", open);
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-menu")));
    $$(".nav__links a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", (e) => { if (!nav.contains(e.target)) setMenu(false); });
  }

  /* Bubbles of the new background colour well up from the Lights switch and merge (the #goo
     filter) behind the page. Only the background changes: text and artwork stay on top. */
  const fx = $(".theme-fx");
  let switching = false;
  async function bubbleSwitch(off) {
    if (reduceMotion || !fx || !fx.animate) { setLights(off); return; }
    if (switching) return;
    switching = true;
    pressLights(off);
    const body = document.body;
    const bg = off ? "#0d0c0b" : "#f3efe7";
    const glow = off ? "#4a3420" : "#fffdf7";
    const halo = off ? "rgba(233,165,91,.28)" : "rgba(255,238,205,.45)";
    const knob = $(".lights__knob").getBoundingClientRect();
    const ox = knob.left + knob.width / 2, oy = knob.top + knob.height / 2;
    const W = innerWidth, H = innerHeight, base = Math.min(W, H);
    const reach = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy));
    const toward = Math.atan2(H / 2 - oy, W / 2 - ox);

    /* Hold the old background on the page itself; the bubbles bring in the new one. */
    body.style.backgroundColor = getComputedStyle(body).backgroundColor;
    body.style.transition = "color 1.3s ease"; /* text passes through mid-grey, readable on both */
    fx.style.setProperty("--halo", halo);
    fx.style.opacity = "1";
    fx.classList.add("is-on");
    const anims = [];
    const bubble = (size, frames, opts) => {
      const b = document.createElement("span");
      b.className = "theme-fx__b";
      b.style.cssText = `width:${size}px;height:${size}px;left:${ox - size / 2}px;top:${oy - size / 2}px;` +
        `background:radial-gradient(circle, ${glow} 0%, color-mix(in srgb, ${glow} 40%, ${bg}) 24%, ${bg} 60%)`;
      fx.append(b);
      anims.push(b.animate(frames, { fill: "forwards", ...opts }).finished);
    };
    for (let i = 0; i < 18; i++) {
      const size = base * (0.05 + Math.random() * 0.1);
      const ang = toward + (Math.random() - 0.5) * 1.7;
      const dist = reach * (0.08 + Math.random() * 0.4);
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
      bubble(size, [
        { transform: "translate(0,0) scale(0)" },
        { transform: `translate(${dx}px,${dy}px) scale(${1 + Math.random() * 1.2})`, offset: 0.45 },
        { transform: `translate(${dx * 1.25}px,${dy * 1.25}px) scale(${(reach * 0.75) / size})` },
      ], { duration: 1400, delay: i * 26, easing: "cubic-bezier(.55,0,.25,1)" });
    }
    const core = base * 0.12; /* grows from the switch until it reaches the far corner */
    bubble(core, [
      { transform: "scale(0)" },
      { transform: "scale(1.4)", offset: 0.35 },
      { transform: `scale(${(reach * 2.1) / core})` },
    ], { duration: 1500, delay: 80, easing: "cubic-bezier(.6,0,.3,1)" });

    /* Text and frames change colour while the background is turning. */
    setTimeout(() => setLights(off), 120);
    await Promise.all(anims).catch(() => {});

    /* The bubbles now match the new background: hand it back to the page and clear the layer. */
    body.style.transition = "none";
    body.style.backgroundColor = "";
    void body.offsetWidth;
    body.style.transition = "";
    await fx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished.catch(() => {});
    fx.classList.remove("is-on");
    fx.style.opacity = "0";
    fx.getAnimations().forEach((a) => a.cancel());
    fx.innerHTML = "";
    switching = false;
  }
  lights.addEventListener("click", () => bubbleSwitch(lights.getAttribute("aria-pressed") !== "true"));

  return { $, $$, reduceMotion, finePointer, reveal, onFrame: (fn) => frames.push(fn) };
})();
