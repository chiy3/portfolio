// Eric Chi — portfolio interactions. No dependencies.
(() => {
  // Case studies always open at their top, even when the browser or an embedding
  // preview would otherwise keep the scroll position from the previous page.
  if (!document.querySelector(".platform") && !location.hash) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const toTop = () => { scrollTo(0, 0); document.documentElement.scrollIntoView({ block: "start" }); };
    toTop(); addEventListener("load", toTop); addEventListener("pageshow", e => { if (e.persisted) toTop(); });
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);

  /* ---------- Chapter indicator ---------- */
  const links = [...document.querySelectorAll(".chapters a")];
  const chapters = links.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  function updateChapters() {
    let current = chapters[0];
    for (const c of chapters) if (c.getBoundingClientRect().top <= innerHeight * 0.4) current = c;
    links.forEach(a => {
      const on = current && a.getAttribute("href") === "#" + current.id;
      a.classList.toggle("is-active", on);
      on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
    });
  }

  /* ---------- The platform ----------
     Five product screens in a spiral, turning slowly on their own. Scrolling pulls the
     spiral apart and steps a spotlight from layer to layer; the text beside it follows. */
  const section = document.querySelector(".platform");
  const spiral = section && section.querySelector(".spiral");
  const layers = spiral ? [...spiral.querySelectorAll(".layer")] : [];
  const steps = section ? [...section.querySelectorAll(".step")] : [];
  const N = layers.length;
  const ORDER = steps.filter(s => s.dataset.sl).map(s => layers.findIndex(l => l.dataset.sl === s.dataset.sl));
  const RX = 58, RZ = -36, TURN = 30, SPIN = 4, SWAY = 2.5, TWIST = 40, REACH = .5;

  // Hero version: the spiral is one screen, and the project index beside it lights its layer.
  const hero = !!section && section.classList.contains("hero4");
  let hover = -1;
  if (hero) section.querySelectorAll(".index a").forEach(a => {
    const i = layers.findIndex(l => l.dataset.sl === a.dataset.sl);
    const on = () => { hover = i; }, off = () => { if (hover === i) hover = -1; };
    a.addEventListener("pointerenter", on); a.addEventListener("pointerleave", off);
    a.addEventListener("focus", on); a.addEventListener("blur", off);
  });

  let curStep = null;
  function frame(now) {
    if (!section) return;
    const r = section.getBoundingClientRect();
    let p, open, step, focus;
    if (hero) {
      p = clamp(-r.top / Math.max(1, r.height), 0, 1);
      open = .45 + .4 * smooth(p); step = null; focus = hover;
    } else {
      p = clamp(-r.top / Math.max(1, section.offsetHeight - innerHeight), 0, 1);
      // a little apart even at rest, so the first view already reads as a spiral
      open = .3 + .7 * smooth(clamp(p / .1, 0, 1)) * (1 - smooth(clamp((p - .93) / .07, 0, 1)));
      const span = (p - .1) / .83 * ORDER.length;
      step = p < .1 ? -1 : p >= .93 ? ORDER.length : clamp(Math.floor(span), 0, ORDER.length - 1);
      focus = step >= 0 && step < ORDER.length ? ORDER[step] : -1;
    }

    // The camera: a gentle turn with the scroll, and a slow spin and sway of its own.
    const q = clamp((p - .04) / .92, 0, 1);
    let rz = RZ + q * TURN, rx = RX - 3 * Math.sin(q * Math.PI);
    if (!still) { const t = (now || performance.now()) / 1000; rz += t * SPIN; rx += Math.sin(t * .35) * SWAY; }
    spiral.style.transform = `rotateX(${rx}deg) rotateZ(${rz}deg)`;

    const W = spiral.offsetWidth, gap = Math.min(innerHeight * .1, 72) * open + 6, mid = (N - 1) / 2;
    layers.forEach((el, i) => {
      const on = i === focus, k = i - mid;
      const z = (N - 1 - i) * gap + (on ? 50 * open : 0);
      el.style.transform = `rotateZ(${k * TWIST * open}deg) translateX(${REACH * W * open}px) translateZ(${z}px) scale(${on ? 1 + .08 * open : 1})`;
      el.classList.toggle("on", on);
      el.classList.toggle("dim", focus >= 0 && !on);
    });
    if (!hero && step !== curStep) {
      curStep = step;
      steps.forEach(s => { const on = +s.dataset.s === step; s.classList.toggle("on", on); s.toggleAttribute("inert", !on); });
    }
  }
  if (section) {
    if (!hero) section.style.height = `${(ORDER.length + 2) * 100 + 40}vh`;
    if (still) {
      addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true });
    } else {
      // keep drawing while the spiral is on screen, so the slow spin never stops
      const loop = now => { const r = section.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) frame(now); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    addEventListener("resize", () => frame());
    frame();
  }

  /* ---------- The cat ---------- */
  const catLink = document.querySelector(".cat-link"), about = catLink && catLink.closest(".about");
  if (about) {
    const cat = about.querySelector(".cat"), mew = cat.querySelector(".mew"), body = cat.querySelector(".cat-body");
    const SAYS = ["mrrp?", "I'm Grace.", "meow.", "feed me", "nice kerning", "ship it", "*purrs*", "too many clicks"];
    let n = 0, hideTimer = 0, pinned = false;
    const show = () => { clearTimeout(hideTimer); about.classList.add("peek"); catLink.setAttribute("aria-expanded", "true"); };
    const hide = () => { if (pinned) return; hideTimer = setTimeout(() => { about.classList.remove("peek"); catLink.setAttribute("aria-expanded", "false"); }, 900); };
    catLink.setAttribute("aria-expanded", "false");
    catLink.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(); });
    catLink.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hide(); });
    catLink.addEventListener("focus", show); catLink.addEventListener("blur", () => { pinned = false; hide(); });
    catLink.addEventListener("click", () => { pinned = !pinned || !about.classList.contains("peek"); pinned ? show() : (about.classList.remove("peek"), catLink.setAttribute("aria-expanded", "false")); });
    cat.addEventListener("pointerenter", show); cat.addEventListener("pointerleave", hide);
    body.addEventListener("click", () => {
      mew.textContent = SAYS[++n % SAYS.length];
      cat.classList.remove("hop"); void cat.offsetWidth; cat.classList.add("hop");
    });
  }

  /* ---------- Loop ---------- */
  let ticking = false;
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { updateChapters(); ticking = false; }); } };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  updateChapters();
})();
