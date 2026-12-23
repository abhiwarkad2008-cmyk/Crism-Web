(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const make = () => document.createElement("canvas");

    // Twinkling white background
    const sky = make(); sky.id = "sky"; document.body.prepend(sky);
    const s = sky.getContext("2d"); let stars = [];
    let lastW = 0;
const small = matchMedia("(max-width: 760px)").matches;
function size() {
  if (innerWidth === lastW && innerHeight <= sky.height) return;
  lastW = innerWidth;
        sky.width = innerWidth; sky.height = innerHeight;
        stars = Array.from({ length: Math.min(small ? 70 : 180, innerWidth * innerHeight / 7000) }, () =>
            ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.4 + .3, p: Math.random() * 7, v: Math.random() * 2 + .5 }));
    }
    addEventListener("resize", size); size();

    // Blue comet cursor (mouse and touch)
const tail = make(); tail.id = "tail"; document.body.append(tail);
const k = tail.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
function fit() { tail.width = innerWidth * dpr; tail.height = innerHeight * dpr; k.setTransform(dpr, 0, 0, dpr, 0, 0); }
addEventListener("resize", fit); fit();
const pts = Array.from({ length: 12 }, () => ({ x: -100, y: -100 }));
let mx = -100, my = -100, hover = false, seen = false, fade = 0;
const fine = matchMedia("(pointer: fine)").matches;
if (fine && !still) document.documentElement.classList.add("has-cursor");
function move(x, y) {
  mx = x; my = y; fade = 1;
  if (!seen) { seen = true; pts.forEach(p => { p.x = x; p.y = y; }); }
}
addEventListener("pointermove", e => move(e.clientX, e.clientY), { passive: true });
addEventListener("touchmove", e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
addEventListener("touchstart", e => { seen = false; move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
addEventListener("pointerover", e => hover = !!e.target.closest("a,button"));
function comet(dt) {
  k.clearRect(0, 0, innerWidth, innerHeight);
  if (!seen || still) return;
  if (!fine) fade = Math.max(0, fade - dt * 1.5);
  let px = mx, py = my;
  pts.forEach((p, i) => {
    const f = 1 - Math.pow(i ? .55 : .25, dt * 60);
    p.x += (px - p.x) * f; p.y += (py - p.y) * f; px = p.x; py = p.y;
  });
  k.globalAlpha = fine ? 1 : fade; k.strokeStyle = k.fillStyle = "#0b3dff"; k.lineCap = "round";
  for (let i = 1; i < pts.length; i++) {
    k.lineWidth = 11 * (1 - i / pts.length); k.beginPath(); k.moveTo(pts[i - 1].x, pts[i - 1].y); k.lineTo(pts[i].x, pts[i].y); k.stroke();
  }
  k.beginPath(); k.arc(pts[0].x, pts[0].y, hover ? 12 : 6, 0, 7); k.fill();
}

// Interactive animation clips
    const clips = [...document.querySelectorAll("[data-clip]")].map(el => {
        const c = make(); el.prepend(c);
        const o = { el, c, g: c.getContext("2d"), type: el.dataset.clip, x: 0, y: 0, on: false };
        el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); o.x = (e.clientX - r.left) / r.width - .5; o.y = (e.clientY - r.top) / r.height - .5; });
        el.addEventListener("pointerleave", () => o.x = o.y = 0);
        new IntersectionObserver(([e]) => o.on = e.isIntersecting).observe(el);
        return o;
    });
    function paint(o, t) {
        const { c, g, type } = o, w = c.clientWidth, h = c.clientHeight;
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 1;
        const cx = w / 2 + o.x * 40, cy = h / 2 + o.y * 40, R = Math.min(w, h) * .36;
        const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
        if (type === "orbit") {            // ideas orbiting a core
            dot(cx, cy, R * .14);
            for (let i = 0; i < 4; i++) {
                const tilt = i * .8 + o.x * 2, a = t * (.5 + i * .18) + i * 2;
                g.globalAlpha = .35; g.beginPath(); g.ellipse(cx, cy, R, R * .36, tilt, 0, 7); g.stroke(); g.globalAlpha = 1;
                const px = R * Math.cos(a), py = R * .36 * Math.sin(a);
                dot(cx + px * Math.cos(tilt) - py * Math.sin(tilt), cy + px * Math.sin(tilt) + py * Math.cos(tilt), 5);
            }
        } else if (type === "wave") {      // flowing experience
            for (let l = 0; l < 14; l++) {
                g.globalAlpha = .15 + l / 18; g.beginPath();
                for (let x = 0; x <= w; x += 8)
                    g.lineTo(x, h * .2 + l * h * .045 + Math.sin(x * .018 + t * 1.6 + l * .45) * (18 + o.y * 30) * Math.sin(x / w * Math.PI));
                g.stroke();
            }
        } else {                           // rotating network globe
            const pts = Array.from({ length: small ? 40 : 70 }, (_, i) => {
                const y = 1 - i / ((small ? 40 : 70) - 1) * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4 + t * .3 + o.x * 3;
                return [cx + Math.cos(a) * r * R * 1.1, cy + y * R * 1.1, Math.sin(a) * r];
            });
            pts.forEach(([x, y, z], i) => {
                g.globalAlpha = .25 + (z + 1) * .37; dot(x, y, 1.5 + z);
                for (const [u, v] of pts.slice(i + 1)) if (Math.hypot(x - u, y - v) < R * .36) { g.globalAlpha = .15; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); }
            });
        }
        g.globalAlpha = 1;
    }
    let last = 0;
function frame(ms) {
        const t = still ? 0 : ms / 1000;
        s.clearRect(0, 0, sky.width, sky.height); s.fillStyle = "#fff";
        for (const p of stars) { s.globalAlpha = .15 + .75 * Math.abs(Math.sin(p.p + t * p.v)); s.beginPath(); s.arc(p.x, p.y, p.r, 0, 7); s.fill(); }
        clips.forEach(o => o.on && paint(o, t));
        comet(Math.min(.05, (ms - last) / 1000)); last = ms;
  requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
