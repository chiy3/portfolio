(() => {
  const h1 = document.getElementById("hero-title"), words = [...h1.querySelectorAll(".tw")];
  const sel = h1.querySelector(".sel"), cur = h1.querySelector(".cur"), tag = sel.querySelector(".tag"), slot = sel.querySelector(".slot");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const box = el => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
  const pad = () => parseFloat(getComputedStyle(h1).fontSize) * .05;
  let k = 0;
  const park = () => { const b = box(words[0]); cur.style.transform = `translate(${b.x - 30}px, ${b.y + b.h + 10}px)`; };
  park(); if (still) return;
  const step = () => {
    const w = words[k], b = box(w), p = pad();
    cur.style.transform = `translate(${b.x + b.w * .72}px, ${b.y + b.h * .62}px)`;
    setTimeout(() => {
      cur.classList.add("click"); setTimeout(() => cur.classList.remove("click"), 160);
      Object.assign(sel.style, { left: b.x - p + "px", top: b.y + p * 1.6 + "px", width: b.w + p * 2 + "px", height: b.h - p * 2.6 + "px" });
      tag.textContent = w.dataset.tag; slot.innerHTML = w.querySelector("template").innerHTML;
      const fs = p * 20, room = b.x + b.w + fs * 1.15 < h1.clientWidth, lower = b.y > p * 4;
      sel.classList.toggle("side", lower && room); sel.classList.toggle("below", lower && !room); sel.classList.add("on"); w.classList.add("on");
      setTimeout(() => { sel.classList.remove("on"); w.classList.remove("on"); k = (k + 1) % words.length; setTimeout(step, 500); }, 2900);
    }, 1050);
  };
  setTimeout(step, 900);
  addEventListener("resize", () => { if (!sel.classList.contains("on")) park(); });
})();
