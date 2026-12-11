(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ── Fill in artist details ── */
  document.title = `${ARTIST.name} | Gallery`;
  $$("[data-artist]").forEach((el) => (el.textContent = ARTIST[el.dataset.artist]));
  $$("[data-artist-img]").forEach((el) => (el.src = ARTIST[el.dataset.artistImg]));
  $$("[data-artist-link]").forEach((el) => (el.href = ARTIST[el.dataset.artistLink]));
  $$("[data-artist-mail]").forEach((el) => { el.href = `mailto:${ARTIST.email}`; el.textContent = ARTIST.email; });
  $("#year").textContent = new Date().getFullYear();
  $("#aboutBody").innerHTML = ARTIST.about.map((p) => `<p class="body reveal">${p}</p>`).join("");

  /* ── Split hero title into animated letters ── */
  $$("[data-split]").forEach((el) => {
    let i = 0;
    el.innerHTML = el.textContent.trim().split(/\s+/).map((word) =>
      `<span class="word">${[...word].map((c) =>
        `<span class="char" style="transition-delay:${0.35 + i++ * 0.045}s">${c}</span>`).join("")}</span>`
    ).join(" ");
  });

  /* ── Hero stack uses three featured works ── */
  const featured = ARTWORKS.filter((a) => a.featured);
  $$(".hero__piece img").forEach((img, i) => (img.src = (featured[i] || ARTWORKS[i]).image));

  /* ── Exhibition hall ── */
  const track = $("#exhibitTrack");
  track.innerHTML = featured.map((a, i) => `
    <figure class="work" data-id="${a.id}" data-cursor tabindex="0" role="button" aria-label="View ${a.title}">
      <div class="work__frame"><img src="${a.image}" alt="${a.title}, ${a.medium}, ${a.year}" loading="lazy" /></div>
      <figcaption class="work__label">
        <span class="work__num">${String(i + 1).padStart(2, "0")}</span>
        <span class="work__title">${a.title}</span>
        <span>${a.medium}, ${a.year}</span>
      </figcaption>
    </figure>`).join("");

  /* ── Collection: filters + masonry ── */
  const masonry = $("#masonry");
  masonry.innerHTML = ARTWORKS.map((a) => `
    <figure class="tile reveal" data-id="${a.id}" data-series="${a.series}" data-cursor tabindex="0" role="button" aria-label="View ${a.title}">
      <img src="${a.image}" alt="${a.title}, ${a.medium}, ${a.year}" loading="lazy" />
      <figcaption class="tile__cap"><strong>${a.title}</strong><span>${a.year}</span></figcaption>
    </figure>`).join("");

  const series = [...new Set(ARTWORKS.map((a) => a.series))];
  const filters = $("#filters");
  filters.innerHTML = ["All", ...series].map((s, i) => {
    const n = s === "All" ? ARTWORKS.length : ARTWORKS.filter((a) => a.series === s).length;
    return `<button role="tab" aria-selected="${i === 0}" data-filter="${s}">${s}<sup>${n}</sup></button>`;
  }).join("");
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    $$("button", filters).forEach((b) => b.setAttribute("aria-selected", b === btn));
    const f = btn.dataset.filter;
    $$(".tile", masonry).forEach((t) => {
      const show = f === "All" || t.dataset.series === f;
      t.classList.toggle("is-hidden", !show);
      if (show) t.classList.add("is-in");
    });
  });

  /* ── Stats ── */
  const years = ARTWORKS.map((a) => a.year);
  const stats = { statWorks: ARTWORKS.length, statSeries: series.length, statYears: Math.max(...years) - Math.min(...years) + 1 };

  /* ── Preloader: count up once images are ready ── */
  const counter = $("#count");
  const imgs = [...new Set(ARTWORKS.map((a) => a.image))].slice(0, 8);
  let loaded = 0;
  let shown = 0;
  imgs.forEach((src) => { const im = new Image(); im.onload = im.onerror = () => loaded++; im.src = src; });
  const start = performance.now();
  (function tick(now) {
    const target = Math.min(100, Math.round((loaded / imgs.length) * 100), Math.round((now - start) / 12));
    shown += (target - shown) * 0.12 + (target > shown ? 0.5 : 0);
    shown = Math.min(shown, target);
    counter.textContent = Math.round(shown);
    if (Math.round(shown) >= 100 || reduceMotion) {
      document.body.classList.replace("is-loading", "is-loaded");
      return;
    }
    requestAnimationFrame(tick);
  })(start);
  setTimeout(() => document.body.classList.replace("is-loading", "is-loaded"), 2800); // safety net

  /* ── Scroll reveal + stat count-up ── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
      if (e.target.classList.contains("stats")) countUp();
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  function countUp() {
    Object.entries(stats).forEach(([id, end]) => {
      const el = document.getElementById(id);
      const t0 = performance.now();
      (function step(t) {
        const p = Math.min(1, (t - t0) / 1400);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }

  /* ── Pinned horizontal scroll for the exhibition ── */
  const exhibit = $(".exhibit");
  const bar = $("#exhibitBar");
  const pinned = () => innerWidth > 760;
  function sizeExhibit() {
    if (!pinned()) { exhibit.style.height = ""; return; }
    const distance = track.scrollWidth - innerWidth;
    exhibit.style.height = `${distance + innerHeight}px`;
  }
  function onScroll() {
    $(".nav").classList.toggle("is-scrolled", scrollY > 40);
    if (!pinned()) return;
    const rect = exhibit.getBoundingClientRect();
    const distance = track.scrollWidth - innerWidth;
    const p = Math.min(1, Math.max(0, -rect.top / distance));
    track.style.transform = `translate3d(${-p * distance}px,0,0)`;
    bar.style.transform = `scaleX(${p})`;
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { sizeExhibit(); onScroll(); });
  addEventListener("load", () => { sizeExhibit(); onScroll(); });
  sizeExhibit(); onScroll();

  /* ── Pointer: custom cursor, hero parallax, spotlight ── */
  if (finePointer && !reduceMotion) {
    const cursor = $(".cursor");
    const pieces = $$(".hero__piece");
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
      if (scrollY < innerHeight) {
        const dx = mx / innerWidth - 0.5, dy = my / innerHeight - 0.5;
        pieces.forEach((p) => {
          const d = +p.dataset.depth;
          p.style.transform = `translate3d(${-dx * d}px,${-dy * d}px,0) rotate(${dx * d * 0.06}deg)`;
        });
      }
      requestAnimationFrame(loop);
    })();
  }

  /* ── Gallery lights toggle (remembered) ── */
  const lights = $(".lights");
  function setLights(off) {
    document.body.classList.toggle("lights-off", off);
    lights.setAttribute("aria-pressed", off);
    lights.setAttribute("aria-label", off ? "Turn the gallery lights on" : "Turn the gallery lights off");
    try { localStorage.setItem("lightsOff", off ? "1" : "0"); } catch {}
  }
  let stored = null;
  try { stored = localStorage.getItem("lightsOff"); } catch {}
  setLights(stored === "1");
  lights.addEventListener("click", () => setLights(!document.body.classList.contains("lights-off")));

  /* ── Lightbox ── */
  const lb = $("#lightbox");
  const lbImg = $("#lbImg");
  let list = ARTWORKS;
  let idx = 0;
  let lastFocus = null;

  function show(src, alt) {
    lbImg.classList.add("is-swapping");
    const next = new Image();
    next.onload = next.onerror = () => {
      lbImg.src = src;
      lbImg.alt = alt;
      lbImg.classList.remove("is-swapping");
    };
    next.src = src;
  }
  function render() {
    const a = list[idx];
    const alt = `${a.title}, ${a.medium}, ${a.year}`;
    show(a.image, alt);
    const views = $("#lbViews");
    views.innerHTML = (a.views || []).map((v, i) => `
      <button type="button" aria-pressed="${i === 0}" data-src="${v.src}" aria-label="${v.label} view">
        <img src="${v.src}" alt="" /><span>${v.label}</span>
      </button>`).join("");
    views.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("button", views).forEach((x) => x.setAttribute("aria-pressed", x === b));
      show(b.dataset.src, `${alt} (${b.textContent.trim()} view)`);
    };
    $("#lbIndex").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")} · ${a.series}`;
    $("#lbTitle").textContent = a.title;
    $("#lbMeta").textContent = [a.year, a.medium, a.size].filter(Boolean).join("\n");
    $("#lbNote").textContent = a.note ? `“${a.note}”` : "";
    $("#lbEnquire").href = `mailto:${ARTIST.email}?subject=${encodeURIComponent(`Enquiry: ${a.title} (${a.year})`)}`;
  }
  function open(id, fromList) {
    list = fromList;
    idx = Math.max(0, list.findIndex((a) => a.id === id));
    lastFocus = document.activeElement;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add("is-open"));
    document.body.style.overflow = "hidden";
    render();
    $(".lightbox__close").focus();
  }
  function close() {
    lb.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => (lb.hidden = true), 400);
    lastFocus && lastFocus.focus();
  }
  const go = (d) => { idx = (idx + d + list.length) % list.length; render(); };

  function bindOpen(container, getList) {
    const handler = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      const el = e.target.closest("[data-id]");
      if (!el) return;
      e.preventDefault();
      open(+el.dataset.id, getList());
    };
    container.addEventListener("click", handler);
    container.addEventListener("keydown", handler);
  }
  bindOpen(track, () => featured);
  bindOpen(masonry, () => {
    const visible = $$(".tile:not(.is-hidden)", masonry).map((t) => +t.dataset.id);
    return ARTWORKS.filter((a) => visible.includes(a.id));
  });

  $(".lightbox__close").addEventListener("click", close);
  $(".lightbox__nav--prev").addEventListener("click", () => go(-1));
  $(".lightbox__nav--next").addEventListener("click", () => go(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  });
  let touchX = null;
  lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    touchX = null;
  });
})();
