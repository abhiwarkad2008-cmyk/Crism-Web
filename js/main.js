const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// PNG ho to PNG, warna placeholder SVG
function loadImage(img, base) {
  img.onerror = () => { img.onerror = null; img.src = base + ".svg"; };
  img.src = base + ".png";
}
$$("img[data-asset]").forEach(i => loadImage(i, i.dataset.asset));

$$("[data-link]").forEach(a => a.href = SITE[a.dataset.link]);
$$("[data-email]").forEach(a => { a.href = "mailto:" + SITE.email; a.textContent = SITE.email; });

const list = $("#project-list");
if (list) {
  PROJECTS.forEach(p => { if (p.name === "CapGrow" && !p.link) p.link = "capgrow.html"; });
  list.innerHTML = PROJECTS.map(p => `
    <article class="project reveal">
      <img alt="${esc(p.name)} logo" data-base="${esc(p.logo)}">
      <div><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>
      ${p.link ? `<a href="${esc(p.link)}" >View ${esc(p.name)}</a>` : ""}</div>
      <dl><dt>Type</dt><dd>${esc(p.type)}</dd><dt>Status</dt><dd>${esc(p.status)}</dd><dt>Year</dt><dd>${esc(p.year)}</dd></dl>
    </article>`).join("");
  $$("img[data-base]", list).forEach(i => loadImage(i, i.dataset.base));
}

// Hero letters
$$("[data-split]").forEach(el => {
  el.setAttribute("aria-label", el.textContent);
  el.innerHTML = [...el.textContent].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join("");
});

// Preloader counter
const loader = $("#loader");
const ready = () => document.body.classList.add("ready");
if (loader && !calm) {
  let n = 0;
  const t = setInterval(() => {
    n = Math.min(100, n + 5);
    $("#count").textContent = n + "%";
    if (n === 100) { clearInterval(t); loader.classList.add("done"); ready(); }
  }, 20);
} else { loader?.remove(); ready(); }

// Text animation: headings rise word by word
$$("main h2, main h3, .tag, .legal h1, .case h1").forEach(el => {
  el.classList.remove("reveal"); el.classList.add("rise");
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(" ");
});

// Scroll reveals
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.1 });
$$(".reveal, .rise").forEach(el => io.observe(el));

// Word-by-word text + hero parallax + progress line
const fill = $("[data-fill]");
if (fill) fill.innerHTML = fill.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(" ");
const words = fill ? $$("span", fill) : [];
const mark = $(".mark"), bar = $("#progress");
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  if (bar) bar.style.transform = `scaleX(${max ? scrollY / max : 0})`;
  if (calm) return words.forEach(w => w.classList.add("lit"));
  if (mark) { mark.style.translate = `0 ${scrollY * 0.3}px`; mark.style.opacity = Math.max(0, 1 - scrollY / innerHeight); }
  if (fill) {
    const r = fill.getBoundingClientRect();
    const done = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3);
    words.forEach((w, i) => w.classList.toggle("lit", i / words.length < done));
  }
}
let queued = false;
addEventListener("scroll", () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { onScroll(); queued = false; });
}, { passive: true });
addEventListener("resize", onScroll);
onScroll();
