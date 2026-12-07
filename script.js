/* =========================================================
   Teboho Molusi portfolio: interactions
   ========================================================= */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const css = (name) => getComputedStyle(root).getPropertyValue(name).trim();
  const safeStore = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  document.addEventListener('DOMContentLoaded', () => {

    /* ---------- Theme ---------- */
    const themeToggle = document.getElementById('theme-toggle');
    const syncThemeLabel = () => {
      const light = root.getAttribute('data-theme') === 'light';
      themeToggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    };
    syncThemeLabel();
    themeToggle.addEventListener('click', () => {
      const light = root.getAttribute('data-theme') === 'light';
      if (light) { root.removeAttribute('data-theme'); safeStore.set('theme', 'dark'); }
      else { root.setAttribute('data-theme', 'light'); safeStore.set('theme', 'light'); }
      syncThemeLabel();
      window.dispatchEvent(new Event('themechange'));
    });

    /* ---------- Mobile nav ---------- */
    const navToggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('site-nav');
    const setMenu = (open) => {
      nav.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    navToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

    /* ---------- Footer year ---------- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- Hide the PDF button if the CV isn't published (http/https only) ---------- */
    const resumeBtn = document.getElementById('resume-download');
    if (resumeBtn && location.protocol.startsWith('http')) {
      fetch(resumeBtn.getAttribute('href'), { method: 'HEAD' })
        .then((r) => { if (!r.ok) resumeBtn.style.display = 'none'; })
        .catch(() => { resumeBtn.style.display = 'none'; });
    }

    /* ---------- Scroll progress ---------- */
    const bar = document.querySelector('.scroll-progress span');
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Active section in nav ---------- */
    const navLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const link = navLinks.find((a) => a.getAttribute('href') === '#' + entry.target.id);
        if (!link) return;
        navLinks.forEach((a) => { a.classList.remove('nav-active'); a.removeAttribute('aria-current'); });
        if (!link.classList.contains('resume-link')) { link.classList.add('nav-active'); link.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => sectionObserver.observe(s));

    /* ---------- Scroll reveal ---------- */
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    /* ---------- Typing / deleting role line ---------- */
    const typingEl = document.getElementById('typing-line');
    const roles = ['ICT Support Specialist', 'Systems Administrator', 'Microsoft 365 / Endpoint Specialist', 'IT Consultant'];
    if (typingEl && !reduceMotion) {
      let r = 0, i = roles[0].length, deleting = true;
      const tick = () => {
        const word = roles[r];
        if (deleting) {
          i--;
          typingEl.textContent = '> ' + word.slice(0, i);
          if (i === 0) { deleting = false; r = (r + 1) % roles.length; return setTimeout(tick, 380); }
          return setTimeout(tick, 38);
        }
        i++;
        typingEl.textContent = '> ' + roles[r].slice(0, i);
        if (i === roles[r].length) { deleting = true; return setTimeout(tick, 2000); }
        setTimeout(tick, 80);
      };
      setTimeout(tick, 2200);
    }

    /* ---------- Count-up numbers ---------- */
    const counters = document.querySelectorAll('[data-count-to]');
    if (!reduceMotion) {
      counters.forEach((el) => {
        const suffix = el.getAttribute('data-suffix') || '';
        el.textContent = (el.getAttribute('data-count-from') || '0') + suffix;
      });
      const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          counterObserver.unobserve(el);
          const to = parseInt(el.getAttribute('data-count-to'), 10);
          const from = parseInt(el.getAttribute('data-count-from') || '0', 10);
          const suffix = el.getAttribute('data-suffix') || '';
          const start = performance.now(), duration = 1400;
          const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))) + suffix;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      }, { threshold: 0.5 });
      counters.forEach((el) => counterObserver.observe(el));
    }

    /* ---------- Material ripple on buttons ---------- */
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('.btn');
      if (!btn || reduceMotion) return;
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const span = document.createElement('span');
      span.className = 'ripple';
      span.style.width = span.style.height = size + 'px';
      span.style.left = (e.clientX - rect.left - size / 2) + 'px';
      span.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(span);
      span.addEventListener('animationend', () => span.remove());
    });

    /* ---------- Subtle 3D tilt on cards (mouse only) ---------- */
    if (finePointer && !reduceMotion) {
      document.querySelectorAll('.tilt').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg) translateY(-2px)`;
        });
        card.addEventListener('pointerleave', () => { card.style.transform = ''; });
      });
    }

    /* ---------- Pointer glow (smoothed) ---------- */
    const glow = document.querySelector('.cursor-glow');
    if (glow && finePointer && !reduceMotion) {
      let tx = 50, ty = 38, cx = 50, cy = 38;
      window.addEventListener('pointermove', (e) => {
        tx = (e.clientX / window.innerWidth) * 100;
        ty = (e.clientY / window.innerHeight) * 100;
      }, { passive: true });
      const glowTick = () => {
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        glow.style.setProperty('--mx', cx.toFixed(2) + '%');
        glow.style.setProperty('--my', cy.toFixed(2) + '%');
        requestAnimationFrame(glowTick);
      };
      glowTick();
    } else if (glow) { glow.style.display = 'none'; }

    initRain();
    initTopology();
  });

  /* =========================================================
     Digital rain: slow, sparse, theme-aware
     ========================================================= */
  function initRain() {
    const canvas = document.getElementById('rain-canvas');
    const hero = document.querySelector('.hero');
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d');
    const chars = '01アイウエオカキクケコサシスセソΔΣΘΦΨΩ≈≠'.split('');
    const FONT = 16, GAP = 3, FRAME = 95;
    let colors = {}, cols = 0, drops = [], speeds = [], running = false, last = 0, raf = 0;

    const readColors = () => { colors = { trail: css('--rain-trail'), green: css('--rain-green'), blue: css('--rain-blue'), bg: css('--hero-bg') }; };
    const resize = () => {
      canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
      cols = Math.ceil(canvas.width / (FONT * GAP));
      drops = Array.from({ length: cols }, () => Math.random() * -60);
      speeds = Array.from({ length: cols }, () => 0.35 + Math.random() * 0.75);
      ctx.fillStyle = colors.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    const draw = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(draw);
      if (now - last < FRAME) return;
      last = now;
      ctx.fillStyle = colors.trail; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = FONT + 'px "JetBrains Mono", monospace';
      for (let i = 0; i < cols; i++) {
        ctx.fillStyle = Math.random() < 0.05 ? colors.blue : colors.green;
        ctx.fillText(chars[(Math.random() * chars.length) | 0], i * GAP * FONT, drops[i] * FONT);
        drops[i] += speeds[i] * 0.4;
        if (drops[i] * FONT > canvas.height && Math.random() > 0.985) drops[i] = 0;
      }
    };
    const start = () => { if (!running) { running = true; last = 0; raf = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    readColors(); resize();
    window.addEventListener('resize', resize);
    window.addEventListener('themechange', () => { readColors(); ctx.fillStyle = colors.bg; ctx.fillRect(0, 0, canvas.width, canvas.height); });
    if (reduceMotion) return;
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.05 }).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }

  /* =========================================================
     3D stack topology: the technologies on this page, as a
     rotatable network. Labels only, no claims beyond the CV.
     ========================================================= */
  function initTopology() {
    const canvas = document.getElementById('topology-canvas');
    const tip = document.getElementById('topo-tip');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const CLUSTERS = [
      { key: 'identity', name: 'Identity', items: ['Entra ID', 'Active Directory', 'Conditional Access', 'MFA'] },
      { key: 'endpoint', name: 'Endpoints', items: ['Intune', 'JAMF Pro', 'Apple Configurator', 'Windows 11'] },
      { key: 'servers', name: 'Servers', items: ['Windows Server', 'Ubuntu Server', 'Hyper-V', 'Proxmox VE'] },
      { key: 'network', name: 'Network', items: ['FortiGate', 'Aruba', 'TP-Link', 'DNS / DHCP'] },
      { key: 'cloud', name: 'Cloud', items: ['Microsoft 365', 'Exchange Online', 'Teams', 'Azure (learning)'] },
      { key: 'web', name: 'Web', items: ['WordPress', 'WooCommerce', 'HTML / CSS'] },
    ];
    // Hubs on the six vertices of an octahedron
    const HUB_POS = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, -1, 0]];

    const nodes = [], edges = [];
    const core = { x: 0, y: 0, z: 0, kind: 'core', label: 'TM' };
    nodes.push(core);

    const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

    CLUSTERS.forEach((c, ci) => {
      const h = HUB_POS[ci];
      const hub = { x: h[0] * 0.78, y: h[1] * 0.78, z: h[2] * 0.78, kind: 'hub', cluster: c, label: c.name };
      nodes.push(hub);
      edges.push({ a: core, b: hub, kind: 'spoke', t: Math.random() });
      // tangent basis around the hub direction
      const up = Math.abs(h[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const t1 = norm(cross(h, up)), t2 = norm(cross(h, t1));
      c.items.forEach((label, k) => {
        const ang = (k / c.items.length) * Math.PI * 2 + ci * 0.6;
        const off = 0.62;
        const p = norm([
          h[0] + (t1[0] * Math.cos(ang) + t2[0] * Math.sin(ang)) * off,
          h[1] + (t1[1] * Math.cos(ang) + t2[1] * Math.sin(ang)) * off,
          h[2] + (t1[2] * Math.cos(ang) + t2[2] * Math.sin(ang)) * off,
        ]);
        const n = { x: p[0] * 1.12, y: p[1] * 1.12, z: p[2] * 1.12, kind: 'leaf', cluster: c, label, learning: /learning/.test(label) };
        nodes.push(n);
        edges.push({ a: hub, b: n, kind: 'leaf' });
      });
    });
    // Octahedron edges between hubs
    const hubs = nodes.filter((n) => n.kind === 'hub');
    for (let i = 0; i < hubs.length; i++) for (let j = i + 1; j < hubs.length; j++) {
      const d = Math.hypot(hubs[i].x - hubs[j].x, hubs[i].y - hubs[j].y, hubs[i].z - hubs[j].z);
      if (d < 1.2) edges.push({ a: hubs[i], b: hubs[j], kind: 'mesh' });
    }

    let W = 0, H = 0, dpr = 1, palette = {};
    let yaw = 0.6, pitch = -0.32, vYaw = 0, vPitch = 0;
    const AUTO = reduceMotion ? 0 : 0.0022;
    let dragging = false, lastX = 0, lastY = 0, hover = null, visible = true, raf = 0;
    const mouse = { x: -1e4, y: -1e4 };

    const readPalette = () => {
      palette = {
        text: css('--text'), dim: css('--text-dim'), faint: css('--text-faint'), bg: css('--surface-1'), primary: css('--primary'),
      };
      CLUSTERS.forEach((c) => { c.color = css('--c-' + c.key); });
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!raf) frame();
    };

    const withAlpha = (color, a) => {
      if (color.startsWith('#')) {
        const n = parseInt(color.slice(1), 16);
        return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
      }
      return color;
    };

    const project = (n) => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = n.x * cy + n.z * sy, z1 = -n.x * sy + n.z * cy;
      const y2 = n.y * cp - z1 * sp, z2 = n.y * sp + z1 * cp;
      const D = 3.4, s = Math.min(W, H) * 0.29 * D / (D - z2);
      n.sx = W / 2 + x1 * s; n.sy = H / 2 + 6 - y2 * s; n.depth = z2; n.scale = D / (D - z2);
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      nodes.forEach(project);
      const focus = hover && hover.cluster ? hover.cluster : null;

      // edges
      edges.forEach((e) => {
        const depth = (e.a.depth + e.b.depth) / 2;
        let a = 0.12 + (depth + 1.2) / 2.4 * 0.32;
        const c = e.b.cluster || e.a.cluster;
        if (focus && c !== focus && e.kind !== 'mesh') a *= 0.25;
        ctx.strokeStyle = withAlpha(e.kind === 'mesh' ? palette.faint : c.color, e.kind === 'mesh' ? a * 0.7 : a);
        ctx.lineWidth = e.kind === 'leaf' ? 1 : 1.3;
        ctx.beginPath(); ctx.moveTo(e.a.sx, e.a.sy); ctx.lineTo(e.b.sx, e.b.sy); ctx.stroke();

        // traffic pulses along spokes
        if (e.kind === 'spoke' && !reduceMotion) {
          e.t = (e.t + 0.006) % 1;
          const px = e.a.sx + (e.b.sx - e.a.sx) * e.t, py = e.a.sy + (e.b.sy - e.a.sy) * e.t;
          ctx.fillStyle = withAlpha(c.color, 0.9);
          ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      });

      // nodes, back to front
      const order = nodes.slice().sort((p, q) => p.depth - q.depth);
      order.forEach((n) => {
        const front = (n.depth + 1.2) / 2.4; // 0 back .. 1 front
        let alpha = 0.35 + front * 0.65;
        if (focus && n.cluster !== focus && n.kind !== 'core') alpha *= 0.3;
        const color = n.kind === 'core' ? palette.primary : n.cluster.color;
        const r = (n.kind === 'core' ? 15 : n.kind === 'hub' ? 6.5 : 3.6) * n.scale;

        if (n.kind === 'core') {
          ctx.fillStyle = withAlpha(color, 0.16);
          ctx.beginPath(); ctx.arc(n.sx, n.sy, r * 1.9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = palette.bg;
          ctx.font = `600 ${Math.round(11 * n.scale)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('TM', n.sx, n.sy + 0.5);
          return;
        }

        if (n.learning) {
          ctx.strokeStyle = withAlpha(color, alpha); ctx.lineWidth = 1.4; ctx.setLineDash([2, 2]);
          ctx.beginPath(); ctx.arc(n.sx, n.sy, r + 1, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        } else {
          ctx.fillStyle = withAlpha(color, alpha);
          ctx.beginPath(); ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2); ctx.fill();
        }
        if (n === hover) {
          ctx.strokeStyle = color; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(n.sx, n.sy, r + 5, 0, Math.PI * 2); ctx.stroke();
        }

        // labels: hubs always, leaves when facing the viewer
        const showLeaf = n.kind === 'leaf' && ((W >= 460 && n.depth > 0.22) || (focus && n.cluster === focus));
        if (n.kind === 'hub' || showLeaf) {
          const la = n.kind === 'hub' ? Math.max(0.45, alpha) : Math.min(1, alpha * (focus ? 1 : 0.9));
          ctx.fillStyle = withAlpha(n.kind === 'hub' ? color : palette.text, la);
          ctx.font = n.kind === 'hub'
            ? `600 ${Math.round(11.5 * n.scale)}px "JetBrains Mono", monospace`
            : `${Math.round(10.5 * n.scale)}px "JetBrains Mono", monospace`;
          const text = n.kind === 'hub' ? n.label.toUpperCase() : n.label;
          const tw = ctx.measureText(text).width;
          let right = n.sx >= W / 2;
          if (right && n.sx + r + 6 + tw > W - 12) right = false;
          else if (!right && n.sx - r - 6 - tw < 12) right = true;
          ctx.textAlign = right ? 'left' : 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, n.sx + (right ? 1 : -1) * (r + 6), n.sy);
        }
      });
    };

    const pick = () => {
      let best = null, bestD = 18;
      nodes.forEach((n) => {
        if (n.kind === 'core') return;
        const d = Math.hypot(n.sx - mouse.x, n.sy - mouse.y);
        if (d < bestD && n.depth > -0.6) { best = n; bestD = d; }
      });
      return best;
    };

    const frame = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (!dragging) {
        yaw += AUTO + vYaw; pitch += vPitch;
        vYaw *= 0.94; vPitch *= 0.94;
      }
      pitch = Math.max(-1.1, Math.min(1.1, pitch));
      draw();
      const h = dragging ? null : pick();
      if (h !== hover) hover = h;
      if (hover) {
        tip.hidden = false;
        tip.innerHTML = '';
        tip.append(document.createTextNode(hover.label));
        const small = document.createElement('small');
        small.textContent = hover.kind === 'hub' ? 'category' : hover.cluster.name + (hover.learning ? ' · building toward' : '');
        tip.append(small);
        tip.style.left = hover.sx + 'px'; tip.style.top = hover.sy + 'px';
      } else tip.hidden = true;
      if (AUTO || dragging || Math.abs(vYaw) > 1e-4 || Math.abs(vPitch) > 1e-4) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    canvas.addEventListener('pointerdown', (e) => {
      const rr = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rr.left; mouse.y = e.clientY - rr.top;
      dragging = true; lastX = e.clientX; lastY = e.clientY; vYaw = vPitch = 0;
      canvas.classList.add('dragging'); canvas.setPointerCapture(e.pointerId); kick();
    });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      if (dragging) {
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        yaw += dx * 0.008; pitch += dy * 0.006;
        vYaw = dx * 0.0016; vPitch = dy * 0.0012;
        lastX = e.clientX; lastY = e.clientY;
      }
      kick();
    });
    const endDrag = () => { dragging = false; canvas.classList.remove('dragging'); kick(); };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') mouse.x = mouse.y = -1e4; if (!dragging) kick(); });

    // keyboard: arrow keys rotate
    canvas.tabIndex = 0;
    canvas.addEventListener('keydown', (e) => {
      const map = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] };
      if (!map[e.key]) return;
      e.preventDefault(); yaw += map[e.key][0]; pitch += map[e.key][1]; kick();
    });

    if (!finePointer) { const hint = document.querySelector('.topo-hint'); if (hint) hint.textContent = 'Drag to rotate · tap a node'; }
    readPalette();
    new ResizeObserver(resize).observe(canvas);
    resize();
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(canvas);
    document.addEventListener('visibilitychange', kick);
    window.addEventListener('themechange', () => { readPalette(); kick(); draw(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { draw(); });
  }
})();
