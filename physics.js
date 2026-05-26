/**
 * Nuclear particle physics — letters built from particles, atomic orbits, live field UI
 */
(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("nuclearCanvas");
  const heroAnchorEl = document.getElementById("heroParticleText");

  if (!canvas) return;

  if (reducedMotion) {
    canvas.style.display = "none";
    if (heroAnchorEl) {
      heroAnchorEl.innerHTML = '<span class="hero-name-fallback">Stalin</span>';
    }
    return;
  }

  const ctx = canvas.getContext("2d");
  const mouse = { x: -9999, y: -9999, px: -9999, py: -9999 };
  const bursts = [];

  let w, h, dpr;
  let time = 0;
  let heroParticles = [];
  let heroElectrons = [];
  let heroNuclei = [];
  let heroTextWidth = 0;
  let heroTextHeight = 0;
  let bgAtoms = [];
  let sectionSystems = [];
  let heroAnchor = { left: 0, top: 0, width: 0, height: 0 };

  const C = {
    proton: "#ff6b4a",
    electron: "#3dd6c6",
    neutron: "#c9a0ff",
    bond: "rgba(61, 214, 198, 0.14)",
    field: "rgba(255, 107, 74, 0.08)",
  };

  function sampleText(text, fontSize, gap, electronsOut) {
    const font = `800 ${fontSize}px Syne, sans-serif`;
    const off = document.createElement("canvas");
    const octx = off.getContext("2d");
    const particles = [];
    const nuclei = [];
    const electrons = electronsOut || [];
    let offsetX = 0;
    const letterGap = fontSize * 0.07;
    const lineH = fontSize * 1.15;

    for (const char of text) {
      if (char === " ") {
        offsetX += fontSize * 0.4;
        continue;
      }

      octx.font = font;
      const metrics = octx.measureText(char);
      const cw = Math.ceil(metrics.width) + 16;
      const ch = Math.ceil(lineH);
      off.width = cw;
      off.height = ch;
      octx.font = font;
      octx.fillStyle = "#fff";
      octx.textBaseline = "alphabetic";
      octx.fillText(char, 8, fontSize * 0.92);

      const data = octx.getImageData(0, 0, cw, ch).data;
      const nx = offsetX + cw / 2;
      const ny = ch / 2;
      nuclei.push({ x: nx, y: ny, pulse: Math.random() * 6.28 });

      for (let y = 0; y < ch; y += gap) {
        for (let x = 0; x < cw; x += gap) {
          const idx = (y * cw + x) * 4;
          if (data[idx + 3] > 100) {
            const jx = (Math.random() - 0.5) * 3;
            const jy = (Math.random() - 0.5) * 3;
            particles.push({
              homeX: offsetX + x + jx,
              homeY: y + jy,
              x: offsetX + x + (Math.random() - 0.5) * 100,
              y: y + (Math.random() - 0.5) * 100,
              vx: 0,
              vy: 0,
              mass: 0.7 + Math.random() * 0.5,
              charge: Math.random() > 0.5 ? 1 : -1,
              phase: Math.random() * 6.28,
            });
          }
        }
      }

      for (let e = 0; e < 3; e++) {
        electrons.push({
          nucleusX: nx,
          nucleusY: ny,
          angle: (e / 3) * 6.28 + Math.random() * 0.5,
          radius: fontSize * (0.32 + e * 0.11),
          speed: 0.02 + e * 0.007,
          trail: [],
        });
      }

      offsetX += cw + letterGap;
    }

    return { particles, nuclei, electrons, width: offsetX, height: lineH };
  }

  function buildHero() {
    heroElectrons = [];
    const size = Math.min(Math.max(window.innerWidth * 0.13, 48), 108);
    const gap = window.innerWidth < 640 ? 5 : 3;
    const result = sampleText("STALIN", size, gap, heroElectrons);
    heroParticles = result.particles;
    heroNuclei = result.nuclei;
    heroTextWidth = result.width;
    heroTextHeight = result.height;
  }

  function buildBackgroundAtoms(count) {
    bgAtoms = [];
    for (let i = 0; i < count; i++) {
      bgAtoms.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: 8 + Math.random() * 18,
        electrons: Array.from({ length: 2 + Math.floor(Math.random() * 3) }, (_, e) => ({
          angle: Math.random() * 6.28,
          dist: 20 + e * 12 + Math.random() * 15,
          speed: 0.012 + Math.random() * 0.02,
        })),
        protons: 2 + Math.floor(Math.random() * 3),
      });
    }
  }

  function buildSectionSystem(el) {
    const text = el.textContent.replace(/\s+/g, " ").trim();
    if (!text || text.length > 60) return null;
    const fontSize = Math.min(28, parseFloat(getComputedStyle(el).fontSize) || 28);
    const gap = 5;
    const font = `700 ${fontSize}px Syne, sans-serif`;
    const off = document.createElement("canvas");
    const octx = off.getContext("2d");
    octx.font = font;
    const tw = Math.ceil(octx.measureText(text).width) + 20;
    const th = Math.ceil(fontSize * 1.3);
    off.width = tw;
    off.height = th;
    octx.font = font;
    octx.fillStyle = "#fff";
    octx.fillText(text, 10, fontSize * 1.05);

    const data = octx.getImageData(0, 0, tw, th).data;
    const particles = [];
    for (let y = 0; y < th; y += gap) {
      for (let x = 0; x < tw; x += gap) {
        const idx = (y * tw + x) * 4;
        if (data[idx + 3] > 80) {
          particles.push({
            homeX: x,
            homeY: y,
            x: x + (Math.random() - 0.5) * 60,
            y: y + (Math.random() - 0.5) * 60,
            vx: 0,
            vy: 0,
            mass: 1,
            charge: 1,
            phase: Math.random() * 6.28,
            alpha: 0,
          });
        }
      }
    }

    return { el, particles, width: tw, height: th, active: false, fadeIn: 0 };
  }

  function updateHeroAnchor() {
    if (!heroAnchorEl) return;
    const r = heroAnchorEl.getBoundingClientRect();
    heroAnchor = {
      left: r.left + (r.width - heroTextWidth) / 2,
      top: r.top + (r.height - heroTextHeight) / 2,
      width: r.width,
      height: r.height,
    };
  }

  function applyField(px, py, particles, ox, oy, strength, radius) {
    const mx = mouse.x - ox;
    const my = mouse.y - oy;
    const mdx = mouse.x - mouse.px;
    const mdy = mouse.y - mouse.py;

    for (const p of particles) {
      const wx = p.x + ox;
      const wy = p.y + oy;
      const dx = wx - mx;
      const dy = wy - my;
      const dist = Math.hypot(dx, dy) || 1;

      if (dist < radius) {
        const f = ((radius - dist) / radius) * strength;
        const dir = p.charge > 0 ? 1 : -1;
        p.vx += (dx / dist) * f * dir;
        p.vy += (dy / dist) * f * dir;
      }

      p.vx += (p.homeX - p.x) * 0.04;
      p.vy += (p.homeY - p.y) * 0.04;

      p.vx += Math.sin(time * 0.02 + p.phase) * 0.02;
      p.vy += Math.cos(time * 0.018 + p.phase) * 0.02;

      p.vx += mdx * 0.002;
      p.vy += mdy * 0.002;

      p.vx *= 0.86;
      p.vy *= 0.86;
      p.x += p.vx;
      p.y += p.vy;
    }
  }

  function drawParticleBonds(particles, ox, oy, maxDist, color) {
    for (let i = 0; i < particles.length; i += 3) {
      const a = particles[i];
      for (let j = i + 1; j < Math.min(i + 8, particles.length); j++) {
        const b = particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < maxDist) {
          ctx.beginPath();
          ctx.moveTo(ox + a.x, oy + a.y);
          ctx.lineTo(ox + b.x, oy + b.y);
          ctx.strokeStyle = color;
          ctx.globalAlpha = (1 - d / maxDist) * 0.5;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawHero() {
    if (!heroParticles.length) return;
    updateHeroAnchor();
    const ox = heroAnchor.left;
    const oy = heroAnchor.top;

    applyField(0, 0, heroParticles, ox, oy, 2.8, 140);

    drawParticleBonds(heroParticles, ox, oy, 22, C.bond);

    for (const n of heroNuclei) {
      const pulse = 1 + Math.sin(time * 0.04 + n.pulse) * 0.15;
      const nx = ox + n.x;
      const ny = oy + n.y;
      const grd = ctx.createRadialGradient(nx, ny, 0, nx, ny, 28 * pulse);
      grd.addColorStop(0, "rgba(255, 107, 74, 0.5)");
      grd.addColorStop(0.5, "rgba(201, 160, 255, 0.15)");
      grd.addColorStop(1, "transparent");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(nx, ny, 28 * pulse, 0, 6.28);
      ctx.fill();
    }

    for (const p of heroParticles) {
      const dist = Math.hypot(p.x + ox - mouse.x, p.y + oy - mouse.y);
      const glow = dist < 100 ? 1.4 : 1;
      ctx.beginPath();
      ctx.arc(ox + p.x, oy + p.y, 1.2 * glow, 0, 6.28);
      ctx.fillStyle = dist < 80 ? C.electron : C.proton;
      ctx.fill();
    }

    for (const e of heroElectrons) {
      e.angle += e.speed;
      const ex = ox + e.nucleusX + Math.cos(e.angle) * e.radius;
      const ey = oy + e.nucleusY + Math.sin(e.angle) * e.radius * 0.55;

      e.trail.push({ x: ex, y: ey });
      if (e.trail.length > 12) e.trail.shift();

      for (let t = 0; t < e.trail.length; t++) {
        ctx.beginPath();
        ctx.arc(e.trail[t].x, e.trail[t].y, 1.5, 0, 6.28);
        ctx.fillStyle = C.electron;
        ctx.globalAlpha = (t / e.trail.length) * 0.35;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.shadowBlur = 12;
      ctx.shadowColor = C.electron;
      ctx.beginPath();
      ctx.arc(ex, ey, 3, 0, 6.28);
      ctx.fillStyle = C.electron;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function updateBgAtoms() {
    for (const atom of bgAtoms) {
      const dx = atom.x - mouse.x;
      const dy = atom.y - mouse.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 200) {
        atom.vx += (dx / dist) * 0.08;
        atom.vy += (dy / dist) * 0.08;
      }

      atom.x += atom.vx;
      atom.y += atom.vy;
      atom.vx *= 0.98;
      atom.vy *= 0.98;

      if (atom.x < -50) atom.x = w + 50;
      if (atom.x > w + 50) atom.x = -50;
      if (atom.y < -50) atom.y = h + 50;
      if (atom.y > h + 50) atom.y = -50;
    }
  }

  function drawBgAtoms() {
    for (const atom of bgAtoms) {
      const grd = ctx.createRadialGradient(atom.x, atom.y, 0, atom.x, atom.y, atom.radius);
      grd.addColorStop(0, "rgba(255, 107, 74, 0.12)");
      grd.addColorStop(1, "transparent");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(atom.x, atom.y, atom.radius, 0, 6.28);
      ctx.fill();

      for (let i = 0; i < atom.protons; i++) {
        const a = (i / atom.protons) * 6.28 + time * 0.01;
        ctx.beginPath();
        ctx.arc(atom.x + Math.cos(a) * 5, atom.y + Math.sin(a) * 5, 2.5, 0, 6.28);
        ctx.fillStyle = C.proton;
        ctx.fill();
      }

      for (const e of atom.electrons) {
        e.angle += e.speed;
        const ex = atom.x + Math.cos(e.angle) * e.dist;
        const ey = atom.y + Math.sin(e.angle) * e.dist * 0.6;
        ctx.beginPath();
        ctx.arc(ex, ey, 2, 0, 6.28);
        ctx.fillStyle = C.electron;
        ctx.globalAlpha = 0.7;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }

  function drawSections() {
    for (const sys of sectionSystems) {
      if (!sys.active) continue;
      const r = sys.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) continue;

      const ox = r.left + (r.width - sys.width) / 2;
      const oy = r.top + (r.height - sys.height) / 2;

      sys.fadeIn = Math.min(1, sys.fadeIn + 0.02);
      applyField(0, 0, sys.particles, ox, oy, 1.2, 90);

      drawParticleBonds(sys.particles, ox, oy, 18, C.bond);

      for (const p of sys.particles) {
        ctx.beginPath();
        ctx.arc(ox + p.x, oy + p.y, 1.3, 0, 6.28);
        ctx.fillStyle = C.electron;
        ctx.globalAlpha = 0.75 * sys.fadeIn;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (sys.fadeIn > 0.55) {
        sys.el.classList.add("particle-formed");
      }
    }
  }

  function drawBursts() {
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life -= 0.02;
      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      for (const p of b.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.95;
        p.vy *= 0.95;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2 * b.life, 0, 6.28);
        ctx.fillStyle = b.life > 0.5 ? C.proton : C.electron;
        ctx.globalAlpha = b.life * 0.8;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawMouseField() {
    const grd = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 180);
    grd.addColorStop(0, "rgba(255, 107, 74, 0.06)");
    grd.addColorStop(0.4, "rgba(61, 214, 198, 0.03)");
    grd.addColorStop(1, "transparent");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
  }

  function spawnBurst(x, y) {
    const particles = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.28;
      const speed = 2 + Math.random() * 4;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
      });
    }
    bursts.push({ particles, life: 1 });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildBackgroundAtoms(Math.min(22, Math.floor((w * h) / 45000)));
    updateHeroAnchor();
  }

  function loop() {
    time++;
    ctx.clearRect(0, 0, w, h);

    drawMouseField();
    updateBgAtoms();
    drawBgAtoms();
    drawHero();
    drawSections();
    drawBursts();

    requestAnimationFrame(loop);
  }

  function bindEvents() {
    document.addEventListener("mousemove", (e) => {
      mouse.px = mouse.x;
      mouse.py = mouse.y;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      document.documentElement.style.setProperty("--mx", e.clientX + "px");
      document.documentElement.style.setProperty("--my", e.clientY + "px");
    }, { passive: true });

    document.addEventListener("click", (e) => {
      if (e.target.closest("a, button, input, textarea, label")) return;
      spawnBurst(e.clientX, e.clientY);
    });

    window.addEventListener("resize", () => {
      resize();
      buildHero();
    });

    window.addEventListener("scroll", updateHeroAnchor, { passive: true });

    const ring = document.querySelector(".cursor-ring");
    if (ring) {
      document.addEventListener("mousemove", (e) => {
        ring.style.left = e.clientX + "px";
        ring.style.top = e.clientY + "px";
      }, { passive: true });
    }

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const sys = sectionSystems.find((s) => s.el === entry.target);
          if (sys && entry.isIntersecting) {
            sys.active = true;
            for (const p of sys.particles) {
              p.x = p.homeX + (Math.random() - 0.5) * 40;
              p.y = p.homeY + (Math.random() - 0.5) * 40;
            }
          }
        });
      },
      { threshold: 0.4 }
    );

    document.querySelectorAll(".section-title").forEach((el) => {
      const sys = buildSectionSystem(el);
      if (sys && sys.particles.length > 20) {
        sectionSystems.push(sys);
        sectionObserver.observe(el);
      }
    });
  }

  async function init() {
    if (heroAnchorEl) {
      heroAnchorEl.style.minHeight = "clamp(4.5rem, 14vw, 8.5rem)";
    }

    try {
      await document.fonts.load('800 80px "Syne"');
    } catch (_) { /* fallback */ }

    resize();
    buildHero();
    bindEvents();
    loop();
  }

  init();
})();
