// Fondo de arena de projo: granos que viajan con corrientes de aire suaves y,
// de vez en cuando, se juntan en remolinos en algún punto y se vuelven a soltar.
// Basado en la arena de «Nosotros» de PrintGats, sin logo. El ratón (o el dedo) aparta la arena.
(() => {
  const canvas = document.getElementById("sand");
  const ctx = canvas && canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  // Respeta «reducir movimiento» del sistema, salvo que la URL lleve ?motion=1 (para probar).
  // ui.js decide si hay movimiento (respeta «reducir movimiento», salvo ?motion=1).
  const reduced = window.PROJO_MOTION === false;
  const grains = [];
  const swirls = [];
  const pointer = { x: -1e4, y: -1e4, active: false };
  let width = 0, height = 0, raf = 0, last = 0, nextSwirl = 1200;

  // Granos ya dibujados (con sombra suave) para no recalcular la sombra en cada fotograma.
  const sprites = [];
  function makeSprite(color, shadow) {
    const s = document.createElement("canvas");
    s.width = s.height = 32;
    const c = s.getContext("2d");
    c.shadowColor = shadow;
    c.shadowBlur = 5;
    c.fillStyle = color;
    c.beginPath();
    c.arc(16, 16, 6, 0, Math.PI * 2);
    c.fill();
    return s;
  }
  sprites.push(makeSprite("rgb(14,27,51)", "rgba(14,27,51,.35)"));   // arena azul marino
  sprites.push(makeSprite("rgb(233,160,0)", "rgba(233,160,0,.35)")); // algún grano color miel

  const rand = (a, b) => a + Math.random() * (b - a);

  function sizeCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function build() {
    sizeCanvas();

    const small = width < 700;
    const count = Math.round(Math.min(4200, (width * height) / (small ? 260 : 300)));
    grains.length = 0;
    for (let i = 0; i < count; i++) {
      const honey = Math.random() < 0.09;
      grains.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0, vy: 0,
        size: (small ? rand(1.1, 2.6) : rand(1.3, 3.4)) * (Math.random() < 0.06 ? 1.8 : 1),
        alpha: honey ? rand(0.25, 0.5) : rand(0.08, 0.3),
        sprite: honey ? 1 : 0,
        drift: rand(0.6, 1.4), // cada grano pesa distinto: unos van más rápido que otros
      });
    }
    draw(performance.now(), true);
  }

  // Dirección del «viento» en cada punto: suma de ondas lentas que cambian con el tiempo.
  function wind(x, y, t) {
    const a =
      Math.sin(x * 0.0019 + t * 0.00011) * 1.4 +
      Math.cos(y * 0.0024 - t * 0.00008) * 1.2 +
      Math.sin((x + y) * 0.0011 + t * 0.00006) * 0.9;
    return a;
  }

  function spawnSwirl(t) {
    const margin = Math.min(width, height) * 0.12;
    swirls.push({
      x: rand(margin, width - margin),
      y: rand(margin, height - margin),
      r: rand(200, 340) * (width < 700 ? 0.7 : 1),
      dir: Math.random() < 0.5 ? 1 : -1,
      born: t,
      grow: rand(2600, 3600),   // se va juntando
      hold: rand(1800, 3200),   // se queda girando
      fade: rand(2600, 3800),   // se suelta
    });
  }

  function swirlStrength(s, t) {
    const age = t - s.born;
    if (age < s.grow) return easeInOut(age / s.grow);
    if (age < s.grow + s.hold) return 1;
    const f = (age - s.grow - s.hold) / s.fade;
    return f >= 1 ? -1 : 1 - easeInOut(f);
  }
  const easeInOut = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

  // Si el aparato va justo (fotogramas lentos seguidos), se quita arena en vez de ir a tirones.
  let slowFrames = 0, sampled = 0;
  function adapt(ms) {
    if (ms > 200) return; // pestaña recién vuelta: no cuenta
    sampled++;
    if (ms > 24) slowFrames++;
    if (sampled >= 90) {
      if (slowFrames > 45 && grains.length > 900) grains.length = Math.round(grains.length * 0.7);
      sampled = 0; slowFrames = 0;
    }
  }

  function draw(t, still) {
    if (!still && last) adapt(t - last);
    const dt = Math.min(2, last ? (t - last) / 16.667 : 1);
    last = t;
    ctx.clearRect(0, 0, width, height);

    if (!still) {
      if (t > nextSwirl && swirls.length < 2) {
        spawnSwirl(t);
        nextSwirl = t + rand(5000, 9000);
      }
      for (let i = swirls.length - 1; i >= 0; i--) {
        swirls[i].k = swirlStrength(swirls[i], t);
        if (swirls[i].k < 0) swirls.splice(i, 1);
      }
    }

    const push = width < 700 ? 70 : 100;
    const push2 = push * push;

    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      if (!still) {
        // Corriente de aire
        const a = wind(g.x, g.y, t);
        const speed = 0.32 * g.drift;
        g.vx += (Math.cos(a) * speed - g.vx) * 0.03 * dt;
        g.vy += (Math.sin(a) * speed - g.vy) * 0.03 * dt;

        // Remolinos: atraen la arena hacia el centro y la hacen girar
        for (let j = 0; j < swirls.length; j++) {
          const s = swirls[j];
          const dx = s.x - g.x, dy = s.y - g.y;
          const d2 = dx * dx + dy * dy;
          const R = s.r * 1.6;
          if (d2 < R * R && d2 > 1) {
            const d = Math.sqrt(d2);
            const fall = 1 - d / R;
            // Cada grano responde distinto, así la arena se junta en una nube irregular, no en un anillo.
            const k = s.k * g.drift * g.drift * 0.7;
            const pull = fall * 0.06 * k;
            const spin = fall * 0.035 * k * s.dir;
            g.vx += ((dx / d) * pull - (dy / d) * spin + (Math.random() - 0.5) * 0.08 * k) * dt;
            g.vy += ((dy / d) * pull + (dx / d) * spin + (Math.random() - 0.5) * 0.08 * k) * dt;
            // Cerca del centro el aire se calma: la arena se queda y se amontona.
            if (d < s.r * 0.75) {
              const calm = Math.pow(1 - 0.06 * s.k * (1 - d / (s.r * 0.75)), dt);
              g.vx *= calm;
              g.vy *= calm;
            }
          }
        }

        // El puntero aparta la arena
        if (pointer.active) {
          const dx = g.x - pointer.x, dy = g.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < push2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = (1 - d / push) * 0.55;
            g.vx += (dx / d) * f * dt;
            g.vy += (dy / d) * f * dt;
          }
        }

        g.vx *= Math.pow(0.975, dt);
        g.vy *= Math.pow(0.975, dt);
        g.x += g.vx * dt;
        g.y += g.vy * dt;

        // Lo que sale por un lado entra por el otro
        if (g.x < -10) g.x += width + 20; else if (g.x > width + 10) g.x -= width + 20;
        if (g.y < -10) g.y += height + 20; else if (g.y > height + 10) g.y -= height + 20;
      }
      ctx.globalAlpha = g.alpha;
      const s = g.size * 2.6;
      ctx.drawImage(sprites[g.sprite], g.x - s / 2, g.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;

    if (!still && document.visibilityState === "visible") raf = requestAnimationFrame((n) => draw(n, false));
  }

  function setPointer(e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }
  addEventListener("pointermove", setPointer, { passive: true });
  addEventListener("pointerdown", (e) => { setPointer(e); gust(e.clientX, e.clientY); }, { passive: true });

  // Al hacer clic, una ráfaga de aire empuja la arena hacia fuera desde ese punto.
  function gust(x, y) {
    if (reduced) return;
    const R = width < 700 ? 150 : 220;
    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      const dx = g.x - x, dy = g.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < R * R && d2 > 0.01) {
        const d = Math.sqrt(d2);
        const f = Math.pow(1 - d / R, 1.5) * 6.5 * (0.6 + Math.random() * 0.8);
        g.vx += (dx / d) * f - (dy / d) * f * 0.25;
        g.vy += (dy / d) * f + (dx / d) * f * 0.25;
      }
    }
  }
  addEventListener("pointerleave", () => (pointer.active = false));
  document.addEventListener("pointerout", (e) => { if (!e.relatedTarget) pointer.active = false; });
  addEventListener("touchend", () => (pointer.active = false), { passive: true });

  let resizeTimer = 0;
  // En el móvil la barra del navegador aparece y desaparece al hacer scroll: eso solo cambia
  // un poco la altura, así que se ajusta el lienzo sin volver a sembrar la arena.
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (innerWidth === width && Math.abs(innerHeight - height) < 180) { sizeCanvas(); draw(performance.now(), true); }
      else build();
    }, 150);
  }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(raf);
    if (document.visibilityState === "visible" && !reduced) { last = 0; raf = requestAnimationFrame((n) => draw(n, false)); }
  });

  build();
  if (!reduced) raf = requestAnimationFrame((n) => draw(n, false));
})();
