/* ==========================================================================
   DRIFTLINE — Kinetic Background Canvas, Scroll-Safe 3D Tilt & Connected Bubbles
   (Zero cursor-tip circle; crisp native OS pointer preserved for scrolling)
   ========================================================================== */

window.DriftKinetic = (function () {
  'use strict';

  const DATA = window.DRIFTLINE_DATA;
  let fxEnabled = true;
  let currentTheme = 'dark';
  let activeTopicId = 'calm-tech';
  let isScrolling = false;
  let scrollRestTimer = null;

  const mouse = { x: -9999, y: -9999, active: false };

  function initScrollGuard() {
    window.addEventListener(
      'scroll',
      () => {
        isScrolling = true;
        clearTimeout(scrollRestTimer);
        scrollRestTimer = setTimeout(() => {
          isScrolling = false;
        }, 140);
      },
      { passive: true }
    );
  }

  function initCanvasAndAura() {
    const canvas = document.getElementById('kineticCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const glow = document.getElementById('mouseGlow');

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth || 1280;
    let height = window.innerHeight || 800;

    function resize() {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      if (canvas) {
        canvas.width = width;
        canvas.height = height;
      }
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const ambientNodes = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: 1.5 + Math.random() * 2.1,
      colorIdx: Math.floor(Math.random() * 4)
    }));

    const trailSparks = [];

    window.addEventListener(
      'mousemove',
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
        document.body.classList.add('has-pointer');

        if (glow) {
          glow.style.setProperty('--mx', `${e.clientX}px`);
          glow.style.setProperty('--my', `${e.clientY}px`);
        }

        if (fxEnabled && !prefersReduced && !isScrolling && trailSparks.length < 32) {
          trailSparks.push({
            x: e.clientX + (Math.random() - 0.5) * 14,
            y: e.clientY + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 1.1,
            vy: (Math.random() - 0.5) * 1.1 - 0.25,
            life: 1,
            size: 2 + Math.random() * 2.2,
            colorIdx: Math.floor(Math.random() * 4)
          });
        }
      },
      { passive: true }
    );

    function getPalette() {
      return currentTheme === 'dark'
        ? ['#22d3ee', '#a78bfa', '#fb7185', '#fbbf24']
        : ['#2563eb', '#7c3aed', '#e11d48', '#d97706'];
    }

    function frame() {
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
        if (fxEnabled && !prefersReduced) {
          const palette = getPalette();

          for (let i = 0; i < ambientNodes.length; i++) {
            const n = ambientNodes[i];
            n.x += n.vx;
            n.y += n.vy;

            if (n.x < 0 || n.x > width) n.vx *= -1;
            if (n.y < 0 || n.y > height) n.vy *= -1;

            if (mouse.active) {
              const dx = n.x - mouse.x;
              const dy = n.y - mouse.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 6 && dist < 155) {
                const push = ((155 - dist) / 155) * 0.3;
                n.x += (dx / dist) * push;
                n.y += (dy / dist) * push;

                ctx.beginPath();
                ctx.moveTo(n.x, n.y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.strokeStyle = palette[n.colorIdx];
                ctx.globalAlpha = ((155 - dist) / 155) * (currentTheme === 'dark' ? 0.24 : 0.16);
                ctx.lineWidth = 1;
                ctx.stroke();
              }
            }

            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
            ctx.fillStyle = palette[n.colorIdx];
            ctx.globalAlpha = currentTheme === 'dark' ? 0.44 : 0.3;
            ctx.fill();
          }

          for (let i = trailSparks.length - 1; i >= 0; i--) {
            const sp = trailSparks[i];
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.life -= 0.034;
            if (sp.life <= 0) {
              trailSparks.splice(i, 1);
              continue;
            }
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
            ctx.fillStyle = palette[sp.colorIdx];
            ctx.globalAlpha = sp.life * (currentTheme === 'dark' ? 0.6 : 0.42);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  /* ---------- SCROLL-SAFE 3D TILT & MAGNETICS ---------- */
  function initTiltAndMagnetics() {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    document.querySelectorAll('.tilt-card').forEach((card) => {
      const glare = card.querySelector('.card-glare');
      const maxDeg = card.classList.contains('bubble-stage-wrap') ? 3.5 : 1.1;

      card.addEventListener('mousemove', (e) => {
        if (!fxEnabled || isScrolling) return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * maxDeg * 2;
        const ry = (px - 0.5) * maxDeg * 2;
        card.style.transform = `perspective(1150px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        if (glare) {
          glare.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
          glare.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        if (!fxEnabled || isScrolling) return;
        const rect = btn.getBoundingClientRect();
        if (!rect.width) return;
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ---------- CONNECTED FLOATING TOPIC BUBBLES ---------- */
  function initBubbleConstellation(onSelectTopic) {
    const arena = document.getElementById('bubbleArena');
    const linkLinesGroup = document.getElementById('bubbleLinkLines');
    const scatterBtn = document.getElementById('scatterBubblesBtn');
    if (!arena || !DATA.topicBubbles) return;

    const bubbles = [];
    const localPointer = { x: -999, y: -999, inside: false };

    const getBounds = () => {
      const r = arena.getBoundingClientRect();
      return { w: r.width || 460, h: r.height || 300 };
    };

    const initBounds = getBounds();
    DATA.topicBubbles.forEach((topic, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-bubble' + (idx === 0 ? ' is-selected' : '');
      btn.dataset.accent = topic.accent;
      btn.dataset.topicId = topic.id;
      btn.textContent = topic.label;
      arena.appendChild(btn);

      const cols = 3;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const startX = 24 + col * ((initBounds.w - 140) / 2.2) + (row % 2) * 20;
      const startY = 24 + row * 80;

      const body = {
        el: btn,
        topic,
        x: Math.min(initBounds.w - 130, Math.max(12, startX)),
        y: Math.min(initBounds.h - 48, Math.max(12, startY)),
        vx: (Math.random() - 0.5) * 0.65,
        vy: (Math.random() - 0.5) * 0.65,
        hovered: false,
        phase: idx * 0.9
      };

      btn.addEventListener('mouseenter', () => {
        body.hovered = true;
        activeTopicId = topic.id;
      });
      btn.addEventListener('mouseleave', () => {
        body.hovered = false;
      });
      btn.addEventListener('click', () => {
        bubbles.forEach((b) => b.el.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        activeTopicId = topic.id;
        if (onSelectTopic) onSelectTopic(topic);
      });

      bubbles.push(body);
    });

    arena.addEventListener(
      'mousemove',
      (e) => {
        const rect = arena.getBoundingClientRect();
        localPointer.x = e.clientX - rect.left;
        localPointer.y = e.clientY - rect.top;
        localPointer.inside = true;
      },
      { passive: true }
    );

    arena.addEventListener('mouseleave', () => {
      localPointer.inside = false;
    });

    if (scatterBtn) {
      scatterBtn.addEventListener('click', () => {
        bubbles.forEach((b) => {
          b.vx = (Math.random() - 0.5) * 4.5;
          b.vy = (Math.random() - 0.5) * 4.5;
        });
      });
    }

    function updateLinkLines() {
      if (!linkLinesGroup) return;
      const source = bubbles.find((b) => b.topic.id === activeTopicId) || bubbles[0];
      if (!source) return;

      const sx = source.x + (source.el.offsetWidth || 120) / 2;
      const sy = source.y + (source.el.offsetHeight || 40) / 2;
      const links = source.topic.links || [];

      const paths = links
        .map((targetId) => {
          const target = bubbles.find((b) => b.topic.id === targetId);
          if (!target) return '';
          const tx = target.x + (target.el.offsetWidth || 120) / 2;
          const ty = target.y + (target.el.offsetHeight || 40) / 2;
          const mx = (sx + tx) / 2;
          const my = (sy + ty) / 2 - 22;
          return `<path class="constellation-line" d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${mx.toFixed(1)},${my.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}" />`;
        })
        .join('');

      linkLinesGroup.innerHTML = paths;
    }

    function stepBubbles(ts) {
      const { w, h } = getBounds();
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        const bw = b.el.offsetWidth || 120;
        const bh = b.el.offsetHeight || 40;

        if (!b.hovered && fxEnabled) {
          b.vx += Math.sin(ts * 0.001 + b.phase) * 0.011;
          b.vy += Math.cos(ts * 0.0012 + b.phase) * 0.011;

          if (localPointer.inside) {
            const cx = b.x + bw / 2;
            const cy = b.y + bh / 2;
            const dx = cx - localPointer.x;
            const dy = cy - localPointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 6 && dist < 110) {
              const force = ((110 - dist) / 110) * 0.5;
              b.vx += (dx / dist) * force;
              b.vy += (dy / dist) * force;
            }
          }

          for (let j = i + 1; j < bubbles.length; j++) {
            const other = bubbles[j];
            const ow = other.el.offsetWidth || 120;
            const oh = other.el.offsetHeight || 40;
            const dx = (b.x + bw / 2) - (other.x + ow / 2);
            const dy = (b.y + bh / 2) - (other.y + oh / 2);
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < 88) {
              const push = ((88 - dist) / 88) * 0.12;
              b.vx += (dx / dist) * push;
              b.vy += (dy / dist) * push;
              other.vx -= (dx / dist) * push;
              other.vy -= (dy / dist) * push;
            }
          }

          b.vx *= 0.96;
          b.vy *= 0.96;
          b.x += b.vx;
          b.y += b.vy;

          if (b.x < 10) { b.x = 10; b.vx = Math.abs(b.vx) + 0.25; }
          if (b.x > w - bw - 10) { b.x = Math.max(10, w - bw - 10); b.vx = -Math.abs(b.vx) - 0.25; }
          if (b.y < 10) { b.y = 10; b.vy = Math.abs(b.vy) + 0.25; }
          if (b.y > h - bh - 10) { b.y = Math.max(10, h - bh - 10); b.vy = -Math.abs(b.vy) - 0.25; }
        }

        const scale = b.hovered ? 1.07 : 1;
        b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) scale(${scale})`;
      }

      updateLinkLines();
      requestAnimationFrame(stepBubbles);
    }

    requestAnimationFrame(stepBubbles);
  }

  return {
    init(onSelectTopic) {
      initScrollGuard();
      initCanvasAndAura();
      initTiltAndMagnetics();
      initBubbleConstellation(onSelectTopic);
    },
    setFxEnabled(val) { fxEnabled = Boolean(val); },
    setTheme(theme) { currentTheme = theme === 'light' ? 'light' : 'dark'; },
    setActiveTopic(id) { activeTopicId = id; }
  };
})();
