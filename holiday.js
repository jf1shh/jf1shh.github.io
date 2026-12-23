/* Christmas 2026 — "Winter Aurora & Frost Terminal" for jaredfisher.dev
   Self-contained DOM injection + interactive layered snowfall canvas.
   Auto-expires 2027-01-06 local time; override with ?holiday=1 or ?holiday=0. */
(() => {
  'use strict';

  const STORAGE_KEY = 'jf-holiday-2026';
  const EXPIRY_DATE = new Date(2027, 0, 6); // 2027-01-06 00:00 local

  const params = new URLSearchParams(window.location.search);
  const queryOverride = params.get('holiday');

  if (queryOverride === '0') {
    document.documentElement.setAttribute('data-holiday', 'off');
    return;
  }

  const inWindow = new Date() < EXPIRY_DATE;
  if (!inWindow && queryOverride !== '1') {
    return;
  }

  const root = document.documentElement;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function readStorage() {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      return val === 'off' || val === 'on' ? val : null;
    } catch {
      return null;
    }
  }

  function writeStorage(val) {
    try {
      localStorage.setItem(STORAGE_KEY, val);
    } catch {
      /* ignore storage errors in private browsing */
    }
  }

  let enabled = queryOverride === '1' ? true : readStorage() !== 'off';
  root.setAttribute('data-holiday', enabled ? 'on' : 'off');

  const reduceMotionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reduceMotion = !!(reduceMotionMQ && reduceMotionMQ.matches);

  function buildGarlandSVG() {
    const width = 1920;
    const height = 28;
    const bulbs = 32;
    const step = width / bulbs;
    const palette = [
      { fill: '#A78BFA', halo: 'rgba(167, 139, 250, 0.55)' }, // violet
      { fill: '#38BDF8', halo: 'rgba(56, 189, 248, 0.55)' },  // ice-cyan
      { fill: '#34D399', halo: 'rgba(52, 211, 153, 0.55)' },  // winter emerald
      { fill: '#FBBF24', halo: 'rgba(251, 191, 36, 0.55)' },  // warm gold
      { fill: '#FB7185', halo: 'rgba(251, 113, 133, 0.55)' }  // berry red
    ];
    const delays = ['0s', '-0.7s', '-1.4s', '-2.1s', '-2.7s'];

    let wirePath = 'M0 2';
    let bulbsMarkup = '';

    for (let i = 0; i < bulbs; i++) {
      const x1 = i * step;
      const x2 = (i + 1) * step;
      const cx = (x1 + x2) / 2;
      const sag = 8.5;
      wirePath += ` Q${cx.toFixed(1)} ${sag} ${x2.toFixed(1)} 2`;

      const c = palette[i % palette.length];
      const delay = delays[i % delays.length];
      const bx = cx.toFixed(1);
      const by = (sag - 1.5).toFixed(1);

      bulbsMarkup +=
        `<g style="--d:${delay}">` +
        `<circle class="hol-halo" cx="${bx}" cy="${(Number(by) + 7).toFixed(1)}" r="8.5" fill="${c.halo}"/>` +
        `<rect class="hol-cap" x="${(cx - 2.1).toFixed(1)}" y="${by}" width="4.2" height="3.2" rx="1"/>` +
        `<ellipse class="hol-bulb" cx="${bx}" cy="${(Number(by) + 7.2).toFixed(1)}" rx="3.1" ry="4.5" fill="${c.fill}"/>` +
        `<circle cx="${(cx - 0.9).toFixed(1)}" cy="${(Number(by) + 5.7).toFixed(1)}" r="0.9" fill="#fff" opacity="0.78"/>` +
        `</g>`;
    }

    return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">` +
      `<path class="hol-wire" d="${wirePath}"/>` +
      bulbsMarkup +
      `</svg>`;
  }

  function buildSantaHatSVG() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 64 54');
    svg.setAttribute('class', 'holiday-hat');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML =
      `<defs>` +
      `<linearGradient id="hol-hat-red" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="#FB7185"/>` +
      `<stop offset="48%" stop-color="#E11D48"/>` +
      `<stop offset="100%" stop-color="#9F1239"/>` +
      `</linearGradient>` +
      `<linearGradient id="hol-hat-fur" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#FFFFFF"/>` +
      `<stop offset="100%" stop-color="#E2DCF5"/>` +
      `</linearGradient>` +
      `</defs>` +
      /* Velvet cone drooping to right */
      `<path d="M11 38 C14 17 29 6 43 9 C52 11 56 19 54 27 C49 23 43 22 39 24 C42 29 44 35 44 40 Z" fill="url(#hol-hat-red)"/>` +
      /* Subtle fabric highlight */
      `<path d="M16 33 C20 19 31 12 42 13" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-linecap="round"/>` +
      /* Fluffy pom-pom */
      `<circle cx="54" cy="27" r="6.2" fill="url(#hol-hat-fur)"/>` +
      `<circle cx="52.5" cy="25.4" r="2.2" fill="#FFFFFF" opacity="0.85"/>` +
      /* Curved fur trim hugging the headshot arc */
      `<path d="M7 40 C16 34 36 35 47 41 C49 43 48 48 44 48 C34 43 18 42 9 47 C5 47 4 42 7 40 Z" fill="url(#hol-hat-fur)"/>`;
    return svg;
  }

  function buildSnowflakeIconSVG() {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M12 2v20M4.93 6.5l14.14 11M19.07 6.5L4.93 17.5"/>` +
      `<path d="M9.5 4.2L12 6.4l2.5-2.2M9.5 19.8L12 17.6l2.5 2.2M4.3 9.7L7.2 9l-.6-2.9M19.7 14.3l-2.9.7.6 2.9M19.7 9.7L16.8 9l.6-2.9M4.3 14.3l2.9.7-.6 2.9"/>` +
      `</svg>`;
  }

  function buildPillIconSVG() {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path fill="#FBBF24" d="M12 2l2.1 6.4L20.5 10l-6.4 1.6L12 18l-2.1-6.4L3.5 10l6.4-1.6z"/>` +
      `<circle cx="19" cy="5" r="1.6" fill="#0EA5E9"/>` +
      `<circle cx="5.5" cy="18.5" r="1.3" fill="#34D399"/>` +
      `</svg>`;
  }

  function updateToggleState(btn) {
    if (!btn) return;
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
  }

  function init() {
    if (document.getElementById('holiday-snow')) return;

    // 1. Aurora shimmer
    const aurora = document.createElement('div');
    aurora.className = 'holiday-aurora';
    aurora.setAttribute('aria-hidden', 'true');
    document.body.prepend(aurora);

    // 2. Fairy-light garland + toggle button in .nav
    const nav = document.querySelector('header.nav');
    let toggleBtn = null;
    let canvasHooks = null;
    if (nav) {
      const garland = document.createElement('div');
      garland.className = 'holiday-garland';
      garland.setAttribute('aria-hidden', 'true');
      garland.innerHTML = buildGarlandSVG();
      nav.appendChild(garland);

      const themeBtn = document.getElementById('theme-toggle');
      toggleBtn = document.createElement('button');
      toggleBtn.id = 'holiday-toggle';
      toggleBtn.className = 'theme-btn holiday-btn';
      toggleBtn.type = 'button';
      toggleBtn.setAttribute('aria-label', 'Holiday effects');
      toggleBtn.setAttribute('title', 'Holiday effects');
      toggleBtn.innerHTML = buildSnowflakeIconSVG();
      updateToggleState(toggleBtn);

      if (themeBtn && themeBtn.parentNode === nav) {
        themeBtn.insertAdjacentElement('beforebegin', toggleBtn);
      } else {
        nav.appendChild(toggleBtn);
      }

      toggleBtn.addEventListener('click', () => {
        enabled = !enabled;
        writeStorage(enabled ? 'on' : 'off');
        root.setAttribute('data-holiday', enabled ? 'on' : 'off');
        updateToggleState(toggleBtn);
        if (canvasHooks) {
          if (enabled) canvasHooks.onEnable();
          else canvasHooks.onDisable();
        }
      });
    }

    // 3. Santa hat on hero headshot (index.html)
    const headshot = document.querySelector('.hero-id .headshot');
    if (headshot) {
      const target = headshot.closest('picture') || headshot;
      if (!target.parentElement.classList.contains('holiday-headshot-wrap')) {
        const wrap = document.createElement('span');
        wrap.className = 'holiday-headshot-wrap';
        target.parentNode.insertBefore(wrap, target);
        wrap.appendChild(target);
        wrap.appendChild(buildSantaHatSVG());
      }
    }

    // 4. Subtle holiday badge in hero eyebrow (index.html and claimsrag/index.html)
    const eyebrow = document.querySelector('.hero .eyebrow, .cs-hero .eyebrow');
    let pillEl = null;
    function mountPill() {
      if (!eyebrow) return;
      const next = document.createElement(reduceMotion ? 'span' : 'button');
      next.className = 'holiday-pill';
      if (!reduceMotion) {
        next.type = 'button';
        next.title = 'Happy Holidays 2026 — click for a frost sparkle';
        next.addEventListener('click', () => {
          if (!enabled || !canvasHooks) return;
          canvasHooks.onPillBurst(next);
        });
      }
      next.innerHTML = `${buildPillIconSVG()}<span>Happy Holidays 2026</span>`;
      if (pillEl && pillEl.parentNode === eyebrow) {
        eyebrow.replaceChild(next, pillEl);
      } else {
        eyebrow.appendChild(next);
      }
      pillEl = next;
    }
    mountPill();

    // 5. Layered snowfall canvas
    const canvas = document.createElement('canvas');
    canvas.id = 'holiday-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let flakes = [];
    let bursts = [];
    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    function isLight() {
      return root.dataset.theme === 'light';
    }

    function placeStaticPerimeter(f) {
      const width = W || window.innerWidth;
      const height = H || window.innerHeight;
      const zone = Math.random();
      if (zone < 0.5) {
        f.x = Math.random() * width;
        f.y = Math.random() * (height * 0.22);
      } else if (zone < 0.75) {
        f.x = Math.random() * (width * 0.14);
        f.y = height * 0.16 + Math.random() * (height * 0.8);
      } else {
        f.x = width - Math.random() * (width * 0.14);
        f.y = height * 0.16 + Math.random() * (height * 0.8);
      }
      f.vx = 0;
      f.vy = 0;
    }

    function makeFlake(randomY) {
      const roll = Math.random();
      const layer = roll < 0.45 ? 0 : roll < 0.8 ? 1 : 2;
      const radius = layer === 0
        ? 0.9 + Math.random() * 0.9
        : layer === 1
          ? 2.2 + Math.random() * 2.0
          : 4.6 + Math.random() * 3.6;

      const flake = {
        layer,
        x: Math.random() * (W || window.innerWidth),
        y: randomY ? Math.random() * (H || window.innerHeight) : -12 - Math.random() * 30,
        r: radius,
        speed: layer === 0
          ? 14 + Math.random() * 14
          : layer === 1
            ? 24 + Math.random() * 18
            : 30 + Math.random() * 22,
        swayAmp: layer === 0 ? 8 + Math.random() * 10 : layer === 1 ? 14 + Math.random() * 14 : 18 + Math.random() * 16,
        swayFreq: 0.45 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.65,
        alpha: layer === 0
          ? 0.18 + Math.random() * 0.2
          : layer === 1
            ? 0.22 + Math.random() * 0.2
            : 0.3 + Math.random() * 0.26,
        vx: 0,
        vy: 0,
        colorIndex: Math.floor(Math.random() * 4)
      };

      if (reduceMotion) {
        placeStaticPerimeter(flake);
      }
      return flake;
    }

    function getTargetCount() {
      const area = W * H;
      if (W < 640) {
        return Math.round(Math.min(44, Math.max(24, area / 11500)));
      }
      return Math.round(Math.min(88, Math.max(38, area / 18000)));
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      W = rect.width || window.innerWidth;
      H = rect.height || window.innerHeight;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = getTargetCount();
      while (flakes.length < target) flakes.push(makeFlake(true));
      if (flakes.length > target) flakes.length = target;
      if (reduceMotion) {
        flakes.forEach(placeStaticPerimeter);
      }
    }

    function drawCrystal(x, y, r, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(0.85, r * 0.17);
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        if (r >= 5.2) {
          const branchY = -r * 0.58;
          const branchLen = r * 0.28;
          ctx.moveTo(0, branchY);
          ctx.lineTo(-branchLen, branchY - branchLen * 0.75);
          ctx.moveTo(0, branchY);
          ctx.lineTo(branchLen, branchY - branchLen * 0.75);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSparkle(x, y, r, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const xOut = Math.cos(a) * r;
        const yOut = Math.sin(a) * r;
        const xIn = Math.cos(a + Math.PI / 4) * (r * 0.28);
        const yIn = Math.sin(a + Math.PI / 4) * (r * 0.28);
        if (i === 0) ctx.moveTo(xOut, yOut);
        else ctx.lineTo(xOut, yOut);
        ctx.lineTo(xIn, yIn);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function getFlakeColor(f, light) {
      if (light) {
        if (f.layer === 2) return ['#0369A1', '#6D28D9', '#0EA5E9', '#4F46E5'][f.colorIndex];
        return ['#0EA5E9', '#0284C7', '#7C3AED', '#6D28D9'][f.colorIndex];
      }
      if (f.layer === 2) return ['#F4F2FA', '#C4B5FD', '#7DD3FC', '#E0E7FF'][f.colorIndex];
      return ['#FFFFFF', '#F4F2FA', '#C4B5FD', '#7DD3FC'][f.colorIndex];
    }

    function emitBurst(originX, originY, count) {
      if (!enabled || reduceMotion) return;
      const light = isLight();
      const colors = light
        ? ['#0369A1', '#6D28D9', '#0EA5E9', '#059669', '#D97706']
        : ['#FFFFFF', '#C4B5FD', '#38BDF8', '#34D399', '#FBBF24'];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 75 + Math.random() * 175;
        bursts.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          r: 2.2 + Math.random() * 3.4,
          rot: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 5,
          life: 0,
          ttl: 0.65 + Math.random() * 0.45,
          kind: i % 3 === 0 ? 'crystal' : i % 3 === 1 ? 'sparkle' : 'dot',
          color: colors[i % colors.length]
        });
      }
    }

    function emitBurstFromElement(el) {
      if (!el) return;
      const cRect = canvas.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      if (!cRect.width || !cRect.height) return;
      const x = ((eRect.left + eRect.width / 2) - cRect.left) * (W / cRect.width);
      const y = ((eRect.top + eRect.height / 2) - cRect.top) * (H / cRect.height);
      emitBurst(x, y, 22);
    }

    function renderFrame(dt) {
      ctx.clearRect(0, 0, W, H);
      if (!enabled) return;

      const light = isLight();
      const breeze = Math.sin(elapsed * 0.32) * 12;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!reduceMotion && dt > 0) {
          const sway = Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp;

          if (pointer.active) {
            const dx = f.x - pointer.x;
            const dy = f.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < 125) {
              const force = (1 - dist / 125) * 320 * dt;
              const nx = dx / dist;
              const ny = dy / dist;
              // Gentle outward repel + subtle swirl
              f.vx += (nx * 0.85 - ny * 0.45) * force;
              f.vy += (ny * 0.85 + nx * 0.45) * force;
            }
          }

          f.vx *= 0.94;
          f.vy *= 0.94;

          f.x += (breeze + sway) * dt + f.vx * dt;
          f.y += f.speed * dt + f.vy * dt;
          f.rot += f.spin * dt;

          if (f.y > H + 16) {
            f.y = -14;
            f.x = Math.random() * W;
            f.vx = 0;
            f.vy = 0;
          }
          if (f.x < -16) f.x = W + 16;
          else if (f.x > W + 16) f.x = -16;
        }

        const color = getFlakeColor(f, light);
        let alpha = light ? Math.min(0.48, f.alpha * 0.84) : Math.min(0.58, f.alpha);
        if (reduceMotion) {
          alpha = Math.min(0.35, alpha * 0.62);
        }
        ctx.globalAlpha = alpha;

        if (f.layer === 0) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (f.layer === 1) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.45);
          grad.addColorStop(0, color);
          grad.addColorStop(0.55, color);
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = color;
          drawCrystal(f.x, f.y, f.r, f.rot);
        }
      }

      // Render interactive frost bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += dt;
        if (b.life >= b.ttl) {
          bursts.splice(i, 1);
          continue;
        }
        b.vx *= 0.96;
        b.vy = b.vy * 0.96 + 115 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.spin * dt;

        const fade = 1 - b.life / b.ttl;
        ctx.globalAlpha = Math.max(0, fade * 0.95);
        ctx.fillStyle = b.color;
        ctx.strokeStyle = b.color;

        if (b.kind === 'crystal') {
          drawCrystal(b.x, b.y, b.r * 1.25, b.rot);
        } else if (b.kind === 'sparkle') {
          drawSparkle(b.x, b.y, b.r * 1.4, b.rot);
        } else {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
    }

    function tick(now) {
      rafId = 0;
      if (!enabled || document.hidden || reduceMotion) return;
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      renderFrame(dt);
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!enabled) {
        stopLoop(true);
        return;
      }
      if (reduceMotion) {
        stopLoop(false);
        renderFrame(0);
        return;
      }
      if (!document.hidden && !rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop(clear) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (clear) {
        bursts.length = 0;
        ctx.clearRect(0, 0, W, H);
      }
    }

    canvasHooks = {
      onEnable() {
        resize();
        emitBurstFromElement(toggleBtn);
        startLoop();
      },
      onDisable() {
        stopLoop(true);
      },
      onPillBurst(el) {
        emitBurstFromElement(el);
      }
    };

    window.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = (e.clientX - rect.left) * (W / rect.width);
      pointer.y = (e.clientY - rect.top) * (H / rect.height);
      pointer.active = true;
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      pointer.active = false;
    });

    window.addEventListener('resize', () => {
      resize();
      if (enabled && reduceMotion) renderFrame(0);
    });

    window.addEventListener('themechange', () => {
      if (enabled && reduceMotion) renderFrame(0);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopLoop(false);
      } else if (enabled) {
        startLoop();
      }
    });

    if (reduceMotionMQ) {
      const onMotionChange = (e) => {
        reduceMotion = e.matches;
        mountPill();
        if (reduceMotion) {
          flakes.forEach(placeStaticPerimeter);
        } else {
          flakes.forEach((f) => {
            f.x = Math.random() * W;
            f.y = Math.random() * H;
          });
        }
        if (enabled) startLoop();
      };
      if (reduceMotionMQ.addEventListener) {
        reduceMotionMQ.addEventListener('change', onMotionChange);
      } else if (reduceMotionMQ.addListener) {
        reduceMotionMQ.addListener(onMotionChange);
      }
    }

    resize();
    startLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
