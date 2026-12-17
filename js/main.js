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

  /* Medium and year, skipping whichever is missing. */
  const caption = (a) => [a.medium, a.year].filter(Boolean).join(", ");

  const featured = ARTWORKS.filter((a) => a.featured);
  /* The styled photo (on the wall, on the stand) when there is one, else the artwork itself. */
  const wallOf = (a) => (a.views && a.views[1] ? a.views[1].src : a.image);

  /* ── Hero deck: featured works as a loose stack of cards ── */
  const deck = $("#deck");
  deck.innerHTML = featured.map((a, i) => `
    <figure class="card" data-id="${a.id}" data-cursor tabindex="0" role="button"
      aria-label="${a.title}. Press to reveal the artwork" style="--d:${0.45 + i * 0.08}s;z-index:${featured.length - i}">
      <div class="card__inner">
        <div class="card__face card__face--front"><img src="${wallOf(a)}" alt="" /></div>
        <div class="card__face card__face--back">
          <img src="${a.image}" alt="${a.title}, ${caption(a)}" />
          <figcaption><span>${a.title}</span><span class="card__open">Open ↗</span></figcaption>
        </div>
      </div>
    </figure>`).join("");
  const cards = $$(".card", deck);

  /* Resting pose: stacked, each card a little off the deck. */
  const loose = [[0, 0, -3], [16, -10, 6], [-20, 8, -8], [12, -16, 4], [-14, 12, -5], [22, -4, 9], [-8, 10, -2]];
  function layoutDeck() {
    const open = deck.classList.contains("is-open");
    const cardW = cards[0] ? cards[0].offsetWidth : 300;
    const maxSlot = Math.ceil((cards.length - 1) / 2) || 1;
    const spread = Math.min(cardW * 0.5, Math.max(40, (deck.offsetWidth * 1.2 - cardW) / (2 * maxSlot)));
    cards.forEach((c, i) => {
      let x, y, r;
      if (open) {
        /* Fanned like a hand of cards: the top card in the middle, the rest alternating out. */
        const slot = i === 0 ? 0 : (i % 2 ? -1 : 1) * Math.ceil(i / 2);
        x = slot * spread; y = slot * slot * 7 - 14; r = slot * 6;
      } else {
        [x, y, r] = loose[i % loose.length];
      }
      c.style.setProperty("--x", `${x}px`);
      c.style.setProperty("--y", `${y}px`);
      c.style.setProperty("--r", `${r}deg`);
    });
  }

  /* Hovering a card lights the hero background with its wall photo. */
  const bgImgs = $$(".hero__bg img");
  let bgFront = 0;
  function setHeroBg(src) {
    const cur = bgImgs[bgFront];
    if (src && cur.getAttribute("src") === src && cur.classList.contains("is-on")) return;
    bgImgs.forEach((im) => im.classList.remove("is-on"));
    if (!src) return;
    bgFront = 1 - bgFront;
    const next = bgImgs[bgFront];
    next.src = src;
    requestAnimationFrame(() => next.classList.add("is-on"));
  }

  const setDeckOpen = (open) => {
    if (deck.classList.contains("is-open") === open) return;
    deck.classList.toggle("is-open", open);
    if (!open) {
      cards.forEach((c) => c.classList.remove("is-flipped", "is-lift"));
      setHeroBg(null);
    }
    layoutDeck();
  };
  const liftCard = (card) => {
    cards.forEach((c) => c.classList.toggle("is-lift", c === card));
    const a = card && featured.find((w) => w.id === +card.dataset.id);
    setHeroBg(a ? wallOf(a) : null);
  };

  deck.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") setDeckOpen(true); });
  deck.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") setDeckOpen(false); });
  deck.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const card = e.target.closest(".card");
    if (card) liftCard(card);
  });
  deck.addEventListener("focusin", (e) => { setDeckOpen(true); liftCard(e.target.closest(".card")); });
  deck.addEventListener("focusout", (e) => { if (!deck.contains(e.relatedTarget)) setDeckOpen(false); });

  /* First press flips a card to the finished photo; a second press opens it in the viewer. */
  function pressCard(card) {
    if (!deck.classList.contains("is-open")) { setDeckOpen(true); liftCard(card); return; }
    if (card.classList.contains("is-flipped")) { open(+card.dataset.id, featured); return; }
    cards.forEach((c) => c.classList.toggle("is-flipped", c === card));
    liftCard(card);
  }
  deck.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (card) pressCard(card);
  });
  deck.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".card");
    if (!card) return;
    e.preventDefault();
    pressCard(card);
  });
  document.addEventListener("click", (e) => { if (!deck.contains(e.target) && !e.target.closest(".lightbox")) setDeckOpen(false); });
  addEventListener("resize", layoutDeck);
  layoutDeck();

  /* ── Exhibition hall ── */
  const track = $("#exhibitTrack");
  track.innerHTML = featured.map((a, i) => `
    <figure class="work" data-id="${a.id}" data-cursor tabindex="0" role="button" aria-label="View ${a.title}">
      <div class="work__frame"><img src="${a.image}" alt="${a.title}, ${caption(a)}" loading="lazy" /></div>
      <figcaption class="work__label">
        <span class="work__num">${String(i + 1).padStart(2, "0")}</span>
        <span class="work__title">${a.title}</span>
        <span>${caption(a)}</span>
      </figcaption>
    </figure>`).join("");

  /* ── Collection: filters + masonry ── */
  const masonry = $("#masonry");
  /* Each tile is a little stack: the artwork on top, its wall and styled photos peeking out behind. */
  const peeksOf = (a) => (a.views || []).map((v) => v.src).filter((src) => src !== a.image).slice(0, 3);
  masonry.innerHTML = ARTWORKS.map((a) => `
    <figure class="tile reveal" data-id="${a.id}" data-series="${a.series}" data-cursor tabindex="0" role="button" aria-label="View ${a.title}">
      <div class="tile__stack">
        ${peeksOf(a).reverse().map((src, i, all) => `
        <span class="tile__card tile__card--peek" data-peek="${all.length - i}"><img src="${src}" alt="" loading="lazy" /></span>`).join("")}
        <div class="tile__card tile__card--main">
          <img src="${a.image}" alt="${a.title}, ${caption(a)}" loading="lazy" />
          <figcaption class="tile__cap"><strong>${a.title}</strong><span>${a.year || a.series}</span></figcaption>
        </div>
      </div>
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
  const years = ARTWORKS.map((a) => a.year).filter(Boolean);
  const stats = { statWorks: ARTWORKS.length, statSeries: series.length, statYears: years.length ? Math.max(...years) - Math.min(...years) + 1 : 0 };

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
        deck.style.transform = `rotateX(${-dy * 8}deg) rotateY(${dx * 10}deg)`;
      }
      requestAnimationFrame(loop);
    })();
  }

  /* ── Gallery lights toggle (remembered) ── */
  const lights = $(".lights");
  function pressLights(off) {
    lights.setAttribute("aria-pressed", off);
    lights.setAttribute("aria-label", off ? "Turn the gallery lights on" : "Turn the gallery lights off");
  }
  function setLights(off) {
    pressLights(off);
    document.body.classList.toggle("lights-off", off);
    try { localStorage.setItem("lightsOff", off ? "1" : "0"); } catch {}
  }
  let stored = null;
  try { stored = localStorage.getItem("lightsOff"); } catch {}
  setLights(stored === "1");

  /* Bubbles of the new background colour well up from the Lights switch and merge (the #goo
     filter) behind the page. Only the background changes: text and artwork stay on top. */
  const fx = $(".theme-fx");
  let switching = false;
  async function bubbleSwitch(off) {
    if (reduceMotion || !fx.animate) { setLights(off); return; }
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

  /* ── Customizables: live key ring builder ── */
  const customList = $("#customList");
  customList.innerHTML = CUSTOMIZABLES.map((c) => `
    <article class="maker reveal" data-maker="${c.id}">
      <div class="maker__gallery">
        <figure class="maker__main" data-id="${c.id}" data-cursor tabindex="0" role="button" aria-label="View ${c.title}">
          <img src="${c.image}" alt="${c.title}, ${c.medium}" />
        </figure>
        <div class="maker__thumbs">${(c.views || []).map((v, i) => `
          <button type="button" aria-pressed="${i === 0}" data-src="${v.src}"><img src="${v.src}" alt="" /><span>${v.label}</span></button>`).join("")}
        </div>
      </div>
      <form class="maker__panel" onsubmit="return false">
        <h3 class="maker__title">${c.title}</h3>
        <p class="maker__meta">${c.medium}</p>
        <p class="maker__note">${c.note}</p>
        <div class="maker__preview" aria-hidden="true">
          <span class="maker__ring"></span>
          <span class="maker__letter">${c.letter}</span>
        </div>
        <label class="maker__field">
          <span>Your letter</span>
          <input class="maker__input" name="letter" maxlength="1" value="${c.letter}" autocomplete="off" spellcheck="false" aria-label="Letter for the key ring" />
        </label>
        ${c.options.map((o) => `
        <fieldset class="maker__field">
          <legend>${o.name}</legend>
          <div class="chips">${o.choices.map((ch, i) => `
            <label class="chip">
              <input type="radio" name="${o.name}" value="${i}" ${i === 0 ? "checked" : ""} />
              <span class="chip__dot" style="background:${ch.petal ? `linear-gradient(135deg, ${ch.petal} 50%, ${ch.petal2} 50%)` : ch.flake || ch.ring}"></span>
              ${ch.label}
            </label>`).join("")}
          </div>
        </fieldset>`).join("")}
        <a class="maker__cta">Request this key ring →</a>
      </form>
    </article>`).join("");

  $$(".maker", customList).forEach((el) => {
    io.observe(el); /* rendered after the reveal observer started */
    const c =CUSTOMIZABLES.find((x) => x.id === +el.dataset.maker);
    const form = $(".maker__panel", el);
    const preview = $(".maker__preview", el);
    const input = $(".maker__input", el);
    const pick = (name) => {
      const o = c.options.find((x) => x.name === name);
      const checked = form.querySelector(`input[name="${name}"]:checked`);
      return o ? o.choices[checked ? +checked.value : 0] : {};
    };
    function update() {
      const letter = (input.value.match(/[a-z0-9&]/i) || [c.letter])[0].toUpperCase();
      $(".maker__letter", el).textContent = letter;
      const flowers = pick("Flowers"), flakes = pick("Flakes"), ring = pick("Ring");
      preview.style.setProperty("--petal", flowers.petal);
      preview.style.setProperty("--petal2", flowers.petal2);
      preview.style.setProperty("--flake", flakes.flake);
      preview.style.setProperty("--ring", ring.ring);
      const choice = [`Letter: ${letter}`, ...c.options.map((o) => `${o.name}: ${pick(o.name).label}`)];
      $(".maker__cta", el).href = `mailto:${ARTIST.email}?subject=${encodeURIComponent(`Custom ${c.title}: ${letter}`)}` +
        `&body=${encodeURIComponent(`Hi ${ARTIST.name},\n\nI'd like a custom ${c.title.toLowerCase()}:\n${choice.join("\n")}\n\nThank you!`)}`;
    }
    form.addEventListener("input", update);
    input.addEventListener("focus", () => input.select());
    update();

    const thumbs = $(".maker__thumbs", el);
    thumbs.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("button", thumbs).forEach((x) => x.setAttribute("aria-pressed", x === b));
      $(".maker__main img", el).src = b.dataset.src;
    });
  });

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
    const alt = `${a.title}, ${caption(a)}`;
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
    $("#lbEnquire").href = `mailto:${ARTIST.email}?subject=${encodeURIComponent(`Enquiry: ${a.title}`)}`;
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
  $$(".maker__main", customList).forEach((m) => bindOpen(m, () => CUSTOMIZABLES));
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
