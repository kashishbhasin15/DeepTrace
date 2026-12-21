export function effects() {
  const controller = new AbortController(),
    signal = controller.signal;
  function frame(fn: FrameRequestCallback) {
    if (!signal.aborted)
      requestAnimationFrame((n) => {
        if (!signal.aborted) fn(n);
      });
  }
  const IM = [
    "assets/img1.jpg",
    "assets/img2.jpg",
    "assets/img3.jpg",
    "assets/img4.jpg",
    "",
    "assets/img6.jpg",
    "assets/img7.jpg",
    "assets/img8.jpg",
    "assets/img9.jpg",
  ];
  /* 0 mesh face, 1 brain, 2 app, 3 hologram, 4 dissolving head, 5 colour mesh, 6 gold veins, 7 gold cracks, 8 half gold */
  const $ = (id: string) => document.getElementById(id)!,
    Q = (s: string) => document.querySelectorAll<HTMLElement>(s),
    R = Math.random,
    cl = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const io = new IntersectionObserver(
    (es, o) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          o.unobserve(e.target);
        }
      }),
    { threshold: 0.15 },
  );
  Q(".rv").forEach((e) => io.observe(e));
  const vis = new Map(),
    vio = new IntersectionObserver((es) =>
      es.forEach((e) => vis.set(e.target, e.isIntersecting)),
    );
  vio.observe($("dv"));
  const pt = { x: 0, y: 0 };
  addEventListener(
    "pointermove",
    (e) => {
      pt.x = e.clientX;
      pt.y = e.clientY;
    },
    { passive: true, signal },
  );
  /* scroll: progress, parallax, pinned story */
  const ly = [...Q(".ly")],
    pn = [...Q(".pn")],
    dots = [...Q(".dots i")],
    st = $("story");
  function upd() {
    const y = scrollY;
    $("bar").style.width =
      (y / (document.body.scrollHeight - innerHeight)) * 100 + "%";
    if (!$("p-home").classList.contains("on")) return;
    Q(".hero .bg").forEach(
      (b) => (b.style.transform = "translateY(" + y * 0.25 + "px) scale(1.06)"),
    );
    const c = document.querySelector<HTMLElement>(".cta .bg")!,
      cr = c.parentElement!.getBoundingClientRect();
    c.style.transform = "translateY(" + -cr.top * 0.2 + "px)";
    const r = st.getBoundingClientRect(),
      p = cl(-r.top / (st.offsetHeight - innerHeight), 0, 0.9999),
      ix = p * 4;
    ly.forEach((l, i) => {
      const o = cl(1.6 - Math.abs(ix - i - 0.5) * 2.2, 0, 1);
      l.style.opacity = String(o);
      l.style.transform = "scale(" + (1 + (1 - o) * 0.12) + ")";
    });
    pn.forEach((e, i) =>
      e.classList.toggle(
        "on",
        Math.floor(ix) === i &&
          r.top < innerHeight * 0.5 &&
          r.bottom > innerHeight * 0.5,
      ),
    );
    dots.forEach((e, i) => e.classList.toggle("on", Math.floor(ix) === i));
    $("sl").style.top = (ix % 1) * 86 + 7 + "vh";
  }
  addEventListener("scroll", upd, { passive: true, signal });
  upd();
  /* count up */
  const io2 = new IntersectionObserver((es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      io2.unobserve(e.target);
      const el = e.target as HTMLElement,
        T = Number(el.dataset.n),
        D = Number(el.dataset.d),
        t0 = performance.now();
      (function f(n: number) {
        const p = Math.min((n - t0) / 1600, 1);
        el.textContent = (T * (1 - (1 - p) ** 3)).toLocaleString("en-US", {
          minimumFractionDigits: D,
          maximumFractionDigits: D,
        });
        if (p < 1) frame(f);
      })(t0);
    }),
  );
  Q("[data-n]").forEach((e) => io2.observe(e));
  /* card spotlight + tilt */
  Q(".cd").forEach((e) => {
    e.addEventListener(
      "pointermove",
      (v) => {
        const r = e.getBoundingClientRect(),
          x = (v.clientX - r.left) / r.width,
          y = (v.clientY - r.top) / r.height;
        e.style.setProperty("--x", x * 100 + "%");
        e.style.setProperty("--y", y * 100 + "%");
        e.style.transform =
          "perspective(800px) rotateY(" +
          (x - 0.5) * 8 +
          "deg) rotateX(" +
          (0.5 - y) * 8 +
          "deg)";
      },
      { signal },
    );
    e.addEventListener("pointerleave", () => (e.style.transform = ""));
  });
  /* Dither veil (vanilla port): 1-bit Bayer duotone, cursor reveals colour, trail lingers, click = shockwave */
  let dvI = 0;
  function initDv() {
    if (dvI) return;
    dvI = 1;
    const img = new Image();
    img.onload = () => {
      const c = $("dv") as HTMLCanvasElement,
        x = c.getContext("2d")!,
        W = (c.width =
          (Math.min(1100, c.parentElement!.clientWidth) *
            Math.min(devicePixelRatio, 1.5)) |
          0),
        H = (c.height = Math.round(W * 0.62)),
        mk = () => {
          const k = document.createElement("canvas");
          k.width = W;
          k.height = H;
          return k;
        };
      const col = mk(),
        cg = col.getContext("2d")!,
        s = Math.max(W / img.width, H / img.height);
      cg.fillStyle = "#04060d";
      cg.fillRect(0, 0, W, H);
      cg.drawImage(
        img,
        (W - img.width * s) / 2,
        (H - img.height * s) / 2,
        img.width * s,
        img.height * s,
      );
      const d = cg.getImageData(0, 0, W, H),
        o = cg.createImageData(W, H),
        B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
        px = Math.max(2, Math.round(W / 520));
      for (let y = 0; y < H; y++)
        for (let X = 0; X < W; X++) {
          const i = (y * W + X) * 4,
            sx = (X / px) | 0,
            sy = (y / px) | 0,
            l =
              Math.pow(
                (d.data[i] * 0.2126 +
                  d.data[i + 1] * 0.7152 +
                  d.data[i + 2] * 0.0722) /
                  255,
                0.62,
              ) *
              16 *
              1.1,
            on = l > B[(sy & 3) * 4 + (sx & 3)];
          o.data[i] = on ? 210 : 6;
          o.data[i + 1] = on ? 244 : 10;
          o.data[i + 2] = on ? 255 : 20;
          o.data[i + 3] = 255;
        }
      const dt = mk();
      dt.getContext("2d")!.putImageData(o, 0, 0);
      const mc = mk(),
        mg = mc.getContext("2d")!,
        rv = mk(),
        rg = rv.getContext("2d")!,
        RB = W * 0.17;
      let bx = W * 0.5,
        by = H * 0.5,
        lx = bx,
        ly2 = by,
        ar = 0,
        sh: { x: number; y: number; t: number }[] = [];
      c.addEventListener(
        "pointerdown",
        (e) => {
          const r = c.getBoundingClientRect();
          sh.push({
            x: ((e.clientX - r.left) * W) / r.width,
            y: ((e.clientY - r.top) * H) / r.height,
            t: 0,
          });
        },
        { signal },
      );
      (function f() {
        frame(f);
        if (!vis.get(c)) return;
        const r = c.getBoundingClientRect(),
          tx = ((pt.x - r.left) * W) / r.width,
          ty = ((pt.y - r.top) * H) / r.height,
          inn =
            pt.x > r.left && pt.x < r.right && pt.y > r.top && pt.y < r.bottom;
        if (!inn) {
          const t = performance.now() / 1000;
          bx += (W * (0.5 + 0.3 * Math.sin(t * 0.5)) - bx) * 0.03;
          by += (H * (0.5 + 0.25 * Math.sin(t * 0.7 + 1)) - by) * 0.03;
        } else {
          bx += (tx - bx) * 0.2;
          by += (ty - by) * 0.2;
        }
        ar += ((inn ? 1 : 0.6) - ar) * 0.08;
        mg.globalCompositeOperation = "destination-out";
        mg.fillStyle = "rgba(0,0,0,.045)";
        mg.fillRect(0, 0, W, H);
        mg.globalCompositeOperation = "source-over";
        const n = Math.max(
          1,
          Math.ceil(Math.hypot(bx - lx, by - ly2) / (RB * 0.25)),
        );
        for (let i = 1; i <= n; i++) {
          const px2 = lx + ((bx - lx) * i) / n,
            py = ly2 + ((by - ly2) * i) / n,
            g = mg.createRadialGradient(px2, py, 0, px2, py, RB * ar);
          g.addColorStop(0, "rgba(0,0,0,.55)");
          g.addColorStop(0.6, "rgba(0,0,0,.35)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          mg.fillStyle = g;
          mg.beginPath();
          mg.arc(px2, py, RB * ar, 0, 6.3);
          mg.fill();
        }
        lx = bx;
        ly2 = by;
        sh = sh.filter((q) => (q.t += 0.02) < 1);
        sh.forEach((q) => {
          mg.strokeStyle = "rgba(0,0,0," + (1 - q.t) + ")";
          mg.lineWidth = RB * 0.45;
          mg.beginPath();
          mg.arc(q.x, q.y, q.t * W * 0.6, 0, 6.3);
          mg.stroke();
        });
        rg.globalCompositeOperation = "source-over";
        rg.clearRect(0, 0, W, H);
        rg.drawImage(mc, 0, 0);
        rg.globalCompositeOperation = "source-in";
        rg.drawImage(col, 0, 0);
        x.drawImage(dt, 0, 0);
        x.drawImage(rv, 0, 0);
      })();
    };
    img.src = IM[8];
  }
// /* Smooth glowing cursor tail */
// (() => {
//   const canvas = document.getElementById("gc") as HTMLCanvasElement;
//   if (!canvas) return;

//   const ctx = canvas.getContext("2d");
//   if (!ctx) return;

//   const dpr = Math.min(window.devicePixelRatio, 2);

//   function resize() {
//     canvas.width = window.innerWidth * dpr;
//     canvas.height = window.innerHeight * dpr;

//     canvas.style.width = "100vw";
//     canvas.style.height = "100vh";
//   }

//   resize();

//   window.addEventListener("resize", resize, { signal });

//   const mouse = { x: 0, y: 0 };

//   const trail = Array.from({ length: 35 }, () => ({
//     x: 0,
//     y: 0,
//   }));

//   let initialized = false;

//   window.addEventListener(
//     "pointermove",
//     (e) => {
//       if (e.pointerType === "touch") return;

//       mouse.x = e.clientX * dpr;
//       mouse.y = e.clientY * dpr;

//       if (!initialized) {
//         trail.forEach((point) => {
//           point.x = mouse.x;
//           point.y = mouse.y;
//         });

//         initialized = true;
//       }
//     },
//     { passive: true, signal }
//   );

//   function animate() {
//     frame(animate);

//     if (!initialized || !ctx) return;

//     ctx.clearRect(0, 0, canvas.width, canvas.height);

//     let x = mouse.x;
//     let y = mouse.y;

//     trail.forEach((point) => {
//       point.x += (x - point.x) * 0.4;
//       point.y += (y - point.y) * 0.4;

//       x = point.x;
//       y = point.y;
//     });

//     ctx.lineCap = "round";
//     ctx.lineJoin = "round";
//     ctx.globalCompositeOperation = "lighter";

//     const layers = [
//       { width: 18, color: "60, 100, 255", opacity: 0.07 },
//       { width: 9, color: "80, 150, 255", opacity: 0.18 },
//       { width: 4, color: "100, 200, 255", opacity: 0.65 },
//       { width: 1.8, color: "210, 245, 255", opacity: 1 },
//     ];

//     for (const layer of layers) {
//       for (let i = 0; i < trail.length - 1; i++) {
//         const progress = 1 - i / trail.length;

//         ctx.beginPath();

//         ctx.strokeStyle =
//           `rgba(${layer.color},${layer.opacity * progress})`;

//         ctx.lineWidth = layer.width * progress * dpr;

//         ctx.moveTo(trail[i].x, trail[i].y);
//         ctx.lineTo(trail[i + 1].x, trail[i + 1].y);

//         ctx.stroke();
//       }
//     }
//   }

//   animate();
// })();
  const dtMain = document.querySelector<HTMLElement>(".dt-main")!,
    dtOpen = document.querySelector<HTMLElement>(".dt-open")!,
    dtCont = document.querySelector<HTMLElement>(".dt-content")!,
    dtV = $("dt-v") as HTMLVideoElement,
    dtPP = $("dt-pp"),
    reducedM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ICO = {
    play: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    pause:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>',
  };
  dtPP.innerHTML = ICO.play;
  dtV.src = "assets/hero.mp4";
  if (!reducedM) dtV.play().catch(() => {});
  dtV.onplaying = () => {
    dtPP.innerHTML = ICO.pause;
    dtPP.setAttribute("aria-label", "Pause video");
  };
  dtV.onpause = () => {
    dtPP.innerHTML = ICO.play;
    dtPP.setAttribute("aria-label", "Play video");
  };
  dtPP.onclick = () => {
    if (dtV.paused) dtV.play().catch(() => {});
    else dtV.pause();
  };
  const dtTop = () =>
    scrollTo({
      top: dtMain.offsetHeight,
      behavior: reducedM ? "instant" : "smooth",
    });
  $("dt-enter").onclick = dtTop;
  $("dt-skip").onclick = dtTop;
  $("dt-tb").onclick = () => ($("dt-tech") as HTMLDialogElement).showModal();
  function dtSync() {
    if (!$("p-home").classList.contains("on") || !dtMain.offsetHeight) {
      document.body.classList.remove("dt-intro");
      return;
    }
    const t = cl(scrollY / dtMain.offsetHeight, 0, 1),
      p = reducedM ? Math.round(t) : t * t * (3 - 2 * t);
    dtMain.style.setProperty("--t", String(p));
    const show = p > 0.51;
    dtOpen.inert = show;
    dtCont.inert = !show;
    document.body.classList.toggle("dt-intro", p <= 0.51);
  }
  addEventListener("scroll", dtSync, { passive: true, signal });
  addEventListener("resize", dtSync, { signal });
  function dtVideo() {
    if (!reducedM && dtV.paused && dtV.src) dtV.play().catch(() => {});
  }
  /* simple click feedback: a light line travels once around the clicked control */
  document.addEventListener(
    "pointerdown",
    (e) => {
      const t = (e.target as Element).closest<HTMLButtonElement>(
        "a[href],button,.orbw,.hc,.rw",
      );
      if (!t || t.disabled) return;
      const r = t.getBoundingClientRect(),
        d = document.createElement("i");
      d.className = "lap";
      d.style.cssText =
        "left:" +
        r.left +
        "px;top:" +
        r.top +
        "px;width:" +
        r.width +
        "px;height:" +
        r.height +
        "px;border-radius:" +
        getComputedStyle(t).borderTopLeftRadius;
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 850);
    },
    { capture: true, signal },
  );
  

  window.addEventListener(
    "pagechange",
    () => {
      upd();
      dtSync();
      if ($("p-home").classList.contains("on")) {
        initDv();
        dtVideo();
      } else dtV.pause();
    },
    { signal },
  );
  return () => {
    controller.abort();
    io.disconnect();
    io2.disconnect();
    vio.disconnect();
  };
}
