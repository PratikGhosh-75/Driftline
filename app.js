/* ==========================================================================
   DRIFTLINE — Main Editorial App, Visualizers, Interactive Text & Export
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'driftline_issue01_v1';
  const DATA = window.DRIFTLINE_DATA;
  const AUDIO = window.DriftAudio;
  const KINETIC = window.DriftKinetic;

  const DEFAULT_STATE = {
    theme: 'dark',
    fx: true,
    fontScale: 'standard',
    sfx: false,
    selectedTopicId: 'calm-tech',
    calmYear: 2026,
    dialAngle: 0,
    einkInverted: false,
    mechClicks: 0,
    roomMode: 'viral',
    polls: {},
    clips: []
  };

  let state = loadState();
  let toastTimer = null;

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      return { ...clone(DEFAULT_STATE), ...JSON.parse(raw) };
    } catch (_) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Safe fallback
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-shown'), 2300);
  }

  /* ---------- GLOBAL CONTROLS ---------- */
  function applyTheme(next) {
    state.theme = next === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    AUDIO.setTheme(state.theme);
    KINETIC.setTheme(state.theme);

    document.querySelectorAll('.theme-opt').forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.setTheme === state.theme);
    });
    document.querySelectorAll('.mode-copy').forEach((el) => {
      const txt = state.theme === 'dark' ? el.dataset.darkText : el.dataset.lightText;
      if (txt) el.textContent = txt;
    });
    saveState();
  }

  function initHeaderAndTicker() {
    const ticker = document.getElementById('tickerTrack');
    if (ticker && DATA.tickerItems) {
      const list = [...DATA.tickerItems, ...DATA.tickerItems];
      ticker.innerHTML = list.map((t) => `<span class="ticker-item">${t}</span>`).join('');
    }

    applyTheme(state.theme);
    KINETIC.setFxEnabled(state.fx);
    AUDIO.setEnabled(state.sfx);
    document.body.setAttribute('data-font-scale', state.fontScale);

    const fxBtn = document.getElementById('fxToggle');
    const syncFx = () => {
      fxBtn.setAttribute('aria-pressed', String(state.fx));
      fxBtn.textContent = state.fx ? 'FX: ON' : 'FX: OFF';
    };
    syncFx();
    fxBtn.addEventListener('click', () => {
      state.fx = !state.fx;
      KINETIC.setFxEnabled(state.fx);
      saveState();
      syncFx();
      AUDIO.play('click');
      showToast(state.fx ? 'Kinetic background particles ON' : 'Reduced background motion');
    });

    const typeBtn = document.getElementById('fontScaleToggle');
    const syncType = () => {
      const isEd = state.fontScale === 'editorial';
      typeBtn.setAttribute('aria-pressed', String(isEd));
      typeBtn.textContent = isEd ? 'TYPE: COZY' : 'TYPE: STD';
      document.body.setAttribute('data-font-scale', state.fontScale);
    };
    syncType();
    typeBtn.addEventListener('click', () => {
      state.fontScale = state.fontScale === 'editorial' ? 'standard' : 'editorial';
      saveState();
      syncType();
      AUDIO.play('click');
    });

    const sfxBtn = document.getElementById('sfxToggle');
    const syncSfx = () => {
      sfxBtn.setAttribute('aria-pressed', String(state.sfx));
      sfxBtn.textContent = state.sfx ? 'SFX: ON' : 'SFX: OFF';
    };
    syncSfx();
    sfxBtn.addEventListener('click', () => {
      state.sfx = !state.sfx;
      AUDIO.setEnabled(state.sfx);
      saveState();
      syncSfx();
      if (state.sfx) {
        AUDIO.play('chime');
        showToast('Tactile Web Audio SFX ON');
      }
    });

    document.querySelectorAll('.theme-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.setTheme);
        AUDIO.play('flip');
        showToast(
          state.theme === 'dark'
            ? 'Midnight Issue (2035 Neon Zine)'
            : 'Daylight Edition (Risograph Print)'
        );
      });
    });

    document.getElementById('heroThemeBtn').addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      AUDIO.play('flip');
    });
  }

  /* ---------- SCROLL PROGRESS & CARD REVEALS ---------- */
  function initScrollAndReveals() {
    const bar = document.getElementById('scrollProgressBar');
    let ticking = false;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      if (bar) bar.style.width = `${pct.toFixed(1)}%`;
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(onScroll);
          ticking = true;
        }
      },
      { passive: true }
    );
    onScroll();

    const cards = document.querySelectorAll('.dispatch-card');
    if ('IntersectionObserver' in window) {
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add('is-visible');
              revObs.unobserve(en.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      cards.forEach((c) => revObs.observe(c));

      const spyObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              const id = en.target.getAttribute('id');
              document.querySelectorAll('.nav-pill').forEach((p) => {
                p.classList.toggle('is-active', p.dataset.nav === id);
              });
            }
          });
        },
        { rootMargin: '-28% 0px -56% 0px' }
      );
      cards.forEach((c) => spyObs.observe(c));
    } else {
      cards.forEach((c) => c.classList.add('is-visible'));
    }
  }

  /* ---------- BUBBLES, INTERACTIVE TEXT POP-UPS & CLIPPINGS ---------- */
  function updateBubbleInspector(topic) {
    state.selectedTopicId = topic.id;
    KINETIC.setActiveTopic(topic.id);
    saveState();

    document.getElementById('insTitle').textContent = topic.label;
    document.getElementById('insSummary').textContent = topic.summary;
    document.getElementById('insPred').textContent = topic.prediction;
    document.getElementById('jumpBubbleLink').setAttribute('href', topic.target);

    const clipBtn = document.getElementById('clipBubbleBtn');
    const already = state.clips.some((c) => c.id === `topic-${topic.id}`);
    clipBtn.classList.toggle('is-clipped', already);
    clipBtn.textContent = already ? '✓ Clipped' : '+ Clip Topic';
  }

  function toggleClip(id, text) {
    const idx = state.clips.findIndex((c) => c.id === id);
    if (idx >= 0) {
      state.clips.splice(idx, 1);
      showToast('Removed from Issue Clippings');
    } else {
      state.clips.push({ id, text });
      AUDIO.play('clip');
      showToast('Saved to Issue Clippings ✦');
    }
    saveState();
    renderClips();

    const activeTopic =
      DATA.topicBubbles.find((t) => t.id === state.selectedTopicId) || DATA.topicBubbles[0];
    updateBubbleInspector(activeTopic);
  }

  function renderClips() {
    document.getElementById('clipsCount').textContent = String(state.clips.length);
    const list = document.getElementById('clipsList');
    if (!state.clips.length) {
      list.innerHTML =
        '<p style="margin:0; font-size:0.84rem; color:var(--ink-muted);">Click <strong>+ Clip Topic</strong> or <strong>+ Clip Quote</strong> on any spread to collect ideas here.</p>';
    } else {
      list.innerHTML = state.clips
        .map((c) => `<div class="clip-item"><div>${c.text}</div></div>`)
        .join('');
    }

    document.querySelectorAll('[data-clip-id]').forEach((btn) => {
      const clipped = state.clips.some((c) => c.id === btn.dataset.clipId);
      btn.classList.toggle('is-clipped', clipped);
      btn.textContent = clipped ? '✓ Quote Clipped' : '+ Clip Quote';
    });
  }

  function initBubblesAndTextInteractions() {
    const initialTopic =
      DATA.topicBubbles.find((t) => t.id === state.selectedTopicId) || DATA.topicBubbles[0];
    updateBubbleInspector(initialTopic);

    KINETIC.init((topic) => {
      AUDIO.play('bubble');
      updateBubbleInspector(topic);
    });

    document.getElementById('clipBubbleBtn').addEventListener('click', () => {
      const topic =
        DATA.topicBubbles.find((t) => t.id === state.selectedTopicId) || DATA.topicBubbles[0];
      toggleClip(`topic-${topic.id}`, `${topic.label}: ${topic.summary}`);
    });

    document.querySelectorAll('[data-clip-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleClip(btn.dataset.clipId, btn.dataset.clipText);
      });
    });

    // Inline Concept Bubbles -> Expandable Margin Notes
    document.querySelectorAll('.inline-bubble').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.margin;
        const note = DATA.marginNotes[key];
        const pop = document.getElementById(`margin-${key}`);
        if (!pop || !note) return;

        const opening = !pop.classList.contains('is-open');
        pop.classList.toggle('is-open', opening);
        btn.classList.toggle('is-active', opening);
        if (opening) {
          pop.innerHTML = `
            <div class="margin-head">
              <strong style="font-size:0.9rem;">${note.title}</strong>
              <span class="margin-stat">${note.stat}</span>
            </div>
            <span style="font-size:0.85rem; color:var(--ink-secondary);">${note.body}</span>
          `;
          AUDIO.play('bubble');
        } else {
          AUDIO.play('click');
        }
      });
    });

    // Tap/click support for hover-exposed .morph-word popups
    document.querySelectorAll('.morph-word').forEach((word) => {
      word.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = word.classList.contains('is-open');
        document.querySelectorAll('.morph-word.is-open').forEach((w) => w.classList.remove('is-open'));
        if (!isOpen) {
          word.classList.add('is-open');
          AUDIO.play('bubble');
        }
      });
    });

    document.addEventListener('click', () => {
      document.querySelectorAll('.morph-word.is-open').forEach((w) => w.classList.remove('is-open'));
    });

    const drawer = document.getElementById('clipsDrawer');
    document.getElementById('clipsFab').addEventListener('click', () => {
      drawer.hidden = !drawer.hidden;
      AUDIO.play('click');
    });
    document.getElementById('closeClipsBtn').addEventListener('click', () => {
      drawer.hidden = true;
    });

    renderClips();
  }

  /* ---------- DISPATCH 01: CALM TECH + ANIMATED WAVEFORM VISUALIZER ---------- */
  function initCalmDispatch() {
    const slider = document.getElementById('calmYearSlider');
    const yearReadout = document.getElementById('calmYearReadout');
    const deskCard = document.getElementById('deskSimCard');
    const deskTitle = document.getElementById('deskSimTitle');
    const deskScore = document.getElementById('deskSimScore');
    const storm = document.getElementById('badgeStorm');
    const note = document.getElementById('deskSimNote');
    const wavePath = document.getElementById('calmWavePath');

    function render() {
      const yr = Number(state.calmYear);
      slider.value = yr;

      if (yr <= 2028) {
        yearReadout.textContent = `${yr} (Hyper-Alert)`;
        deskCard.classList.remove('is-calm');
        deskTitle.textContent = 'Desk Status: Noisy Lock Screen';
        deskScore.textContent = 'STRESS: HIGH';
        deskScore.style.color = 'var(--c-coral)';
        storm.innerHTML = `
          <span class="ping-chip">14 Unread</span>
          <span class="ping-chip">Flash Sale!</span>
          <span class="ping-chip">4 New Likes</span>
          <span class="ping-chip">Sync Alert</span>
          <span class="ping-chip">Breaking Ping</span>
        `;
        note.textContent =
          'Every app competes equally—your brain cannot tell a friend’s message from an ad promo.';
      } else if (yr <= 2031) {
        yearReadout.textContent = `${yr} (Smart Filter)`;
        deskCard.classList.remove('is-calm');
        deskTitle.textContent = 'Desk Status: Batched Digest';
        deskScore.textContent = 'STRESS: MEDIUM';
        deskScore.style.color = 'var(--c-amber)';
        storm.innerHTML = `
          <span class="ping-chip">1 Friend Message</span>
          <span class="ping-chip is-ambient">Evening Summary Ready</span>
        `;
        note.textContent =
          'Non-urgent noise waits quietly for an evening bundle; only real human pings break through.';
      } else {
        yearReadout.textContent = `${yr} (Ambient Calm)`;
        deskCard.classList.add('is-calm');
        deskTitle.textContent = 'Desk Status: Soft Peripheral Glow';
        deskScore.textContent = 'CALM: OPTIMAL';
        deskScore.style.color = 'var(--c-lime)';
        storm.innerHTML = `
          <span class="ping-chip is-ambient">✦ Warm Desk Halo: All clear till 6 PM</span>
        `;
        note.textContent =
          'Zero red dots. Soft ambient warmth signals presence gently—protecting deep focus and evening peace.';
      }
    }

    function animateWave(ts) {
      if (wavePath) {
        const calmRatio = (Number(state.calmYear) - 2026) / 8; // 0 (chaotic) -> 1 (calm)
        const amp = 24 - calmRatio * 17;
        const speed = 0.008 - calmRatio * 0.0055;
        const harmonic = (1 - calmRatio) * 11;
        const pts = [];
        for (let x = 0; x <= 360; x += 12) {
          const y =
            36 +
            Math.sin(x * 0.045 + ts * speed) * amp +
            Math.sin(x * 0.14 - ts * speed * 1.9) * harmonic;
          pts.push(`${x},${Math.max(6, Math.min(66, y)).toFixed(1)}`);
        }
        wavePath.setAttribute('d', `M ${pts.join(' L ')}`);
      }
      requestAnimationFrame(animateWave);
    }

    slider.addEventListener('input', (e) => {
      state.calmYear = Number(e.target.value);
      saveState();
      render();
      AUDIO.play('dial');
    });

    render();
    requestAnimationFrame(animateWave);
  }

  /* ---------- DISPATCH 02: TACTILE MATERIAL PLAYGROUND ---------- */
  function initTactileDispatch() {
    const dialBtn = document.getElementById('rotaryDialBtn');
    const dialLabel = document.getElementById('dialAngleLabel');
    const einkTile = document.getElementById('einkTile');
    const einkText = document.getElementById('einkCardText');
    const flipEinkBtn = document.getElementById('flipEinkBtn');
    const mechBtn = document.getElementById('mechKeyBtn');
    const switchLabel = document.getElementById('switchCountLabel');

    function render() {
      dialBtn.style.transform = `rotate(${state.dialAngle}deg)`;
      dialLabel.textContent = `${state.dialAngle}° — Click to step dial`;

      if (state.einkInverted) {
        einkTile.style.background = '#11131d';
        einkTile.style.color = '#fbf5e8';
        einkText.textContent = 'Night Ink Mode: Crisp high-contrast matte paper.';
      } else {
        einkTile.style.background = '';
        einkTile.style.color = '';
        einkText.textContent = 'Zero-glare paper calm. Tap to invert ink.';
      }

      switchLabel.textContent = `${state.mechClicks} ${state.mechClicks === 1 ? 'click' : 'clicks'}`;
    }

    dialBtn.addEventListener('click', () => {
      state.dialAngle = (state.dialAngle + 45) % 360;
      saveState();
      render();
      AUDIO.play('dial');
    });

    flipEinkBtn.addEventListener('click', () => {
      state.einkInverted = !state.einkInverted;
      saveState();
      render();
      AUDIO.play('flip');
    });

    mechBtn.addEventListener('click', () => {
      state.mechClicks += 1;
      saveState();
      render();
      AUDIO.play('click');
    });

    render();
  }

  /* ---------- DISPATCH 03: INTERACTIVE SOCIAL ORBIT NETWORK GRAPH ---------- */
  function initCozyDispatch() {
    const svg = document.getElementById('orbitGraphSvg');
    const readout = document.getElementById('orbitNodeReadout');

    function render() {
      const isCozy = state.roomMode === 'cozy';
      document.querySelectorAll('[data-room]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.room === state.roomMode);
      });

      if (!svg || !readout) return;

      if (isCozy) {
        const host = { x: 180, y: 98, ...DATA.cozyNodes[0] };
        const ring = DATA.cozyNodes.slice(1).map((n, i, arr) => {
          const ang = (i / arr.length) * Math.PI * 2 - Math.PI / 2;
          return { x: 180 + Math.cos(ang) * 74, y: 98 + Math.sin(ang) * 66, ...n };
        });

        const edges = ring
          .map(
            (n, idx) => {
              const next = ring[(idx + 1) % ring.length];
              return `
                <line class="orbit-edge" x1="${host.x}" y1="${host.y}" x2="${n.x.toFixed(1)}" y2="${n.y.toFixed(1)}" />
                <line class="orbit-edge" x1="${n.x.toFixed(1)}" y1="${n.y.toFixed(1)}" x2="${next.x.toFixed(1)}" y2="${next.y.toFixed(1)}" />
              `;
            }
          )
          .join('');

        const allNodes = [host, ...ring];
        const nodesMarkup = allNodes
          .map(
            (n, i) => `
            <g class="orbit-node" data-orbit-idx="${i}">
              <circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${i === 0 ? 15 : 11}" fill="${i === 0 ? 'var(--c-lime)' : 'var(--c-cyan)'}" />
              <text class="orbit-node-label" x="${n.x.toFixed(1)}" y="${(n.y + (i === 0 ? 27 : 22)).toFixed(1)}" text-anchor="middle">${n.name}</text>
            </g>
          `
          )
          .join('');

        svg.innerHTML = `<circle cx="180" cy="98" r="70" fill="none" stroke="var(--c-lime)" stroke-opacity="0.22" stroke-dasharray="3 4" />${edges}${nodesMarkup}`;
        readout.innerHTML = '<strong>2034 Cozy Orbit:</strong> 8 trusted friends connected in a quiet ring. Click any node to inspect.';

        svg.querySelectorAll('.orbit-node').forEach((g) => {
          const item = allNodes[Number(g.dataset.orbitIdx)];
          const show = () => {
            readout.innerHTML = `<strong>${item.name}:</strong> ${item.role}`;
          };
          g.addEventListener('mouseenter', show);
          g.addEventListener('click', () => { show(); AUDIO.play('bubble'); });
        });
      } else {
        const hub = { x: 180, y: 98, name: 'Algorithm Core', role: 'Optimizes for outrage & time-on-screen' };
        const outer = DATA.viralNodes.map((n, i) => {
          const coords = [
            { x: 54, y: 38 },
            { x: 302, y: 42 },
            { x: 48, y: 152 },
            { x: 310, y: 150 },
            { x: 180, y: 26 }
          ][i];
          return { ...coords, ...n };
        });

        const edges = outer
          .map(
            (n) => `<line class="orbit-edge is-viral" x1="${hub.x}" y1="${hub.y}" x2="${n.x}" y2="${n.y}" />`
          )
          .join('');

        const allNodes = [hub, ...outer];
        const nodesMarkup = allNodes
          .map(
            (n, i) => `
            <g class="orbit-node" data-orbit-idx="${i}">
              <circle cx="${n.x}" cy="${n.y}" r="${i === 0 ? 18 : 10}" fill="${i === 0 ? 'var(--c-coral)' : 'var(--c-amber)'}" />
              <text class="orbit-node-label" x="${n.x}" y="${n.y + (i === 0 ? 30 : 21)}" text-anchor="middle">${n.name}</text>
            </g>
          `
          )
          .join('');

        svg.innerHTML = `${edges}${nodesMarkup}`;
        readout.innerHTML = '<strong>2026 Viral Arena:</strong> Everyone competes for a noisy central algorithm hub. Click any node.';

        svg.querySelectorAll('.orbit-node').forEach((g) => {
          const item = allNodes[Number(g.dataset.orbitIdx)];
          const show = () => {
            readout.innerHTML = `<strong>${item.name}:</strong> ${item.role}`;
          };
          g.addEventListener('mouseenter', show);
          g.addEventListener('click', () => { show(); AUDIO.play('dial'); });
        });
      }
    }

    document.querySelectorAll('[data-room]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.roomMode = btn.dataset.room;
        saveState();
        render();
        AUDIO.play('flip');
      });
    });

    render();
  }

  /* ---------- DISPATCH 04: MOUSE-TRACKING SIGNAL SCANNER ---------- */
  function initSignalScanner() {
    const scanner = document.getElementById('lensScanner');
    const rawLayer = document.getElementById('scannerRaw');
    const cleanLayer = document.getElementById('scannerClean');
    if (!scanner || !rawLayer || !cleanLayer) return;

    rawLayer.innerHTML = DATA.inboxItems
      .map((item) => `<div class="scanner-item">${item.raw}</div>`)
      .join('');
    cleanLayer.innerHTML = DATA.inboxItems
      .map((item) => `<div class="scanner-item-clean">${item.distilled}</div>`)
      .join('');

    scanner.addEventListener('mousemove', (e) => {
      const rect = scanner.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      cleanLayer.style.setProperty('--lx', `${x.toFixed(1)}%`);
      cleanLayer.style.setProperty('--ly', `${y.toFixed(1)}%`);
    });
  }

  /* ---------- FINALE: SPECULATIVE POLLS & COLLECTOR PNG EXPORTER ---------- */
  function initPollsAndCollector() {
    const grid = document.getElementById('pollGrid');
    const statusTag = document.getElementById('pollStatusTag');
    const summaryEl = document.getElementById('alignmentSummary');

    function renderPolls() {
      const votedCount = Object.keys(state.polls).length;
      statusTag.textContent = `${votedCount} / ${DATA.speculativePolls.length} Votes Cast`;

      grid.innerHTML = DATA.speculativePolls
        .map((poll) => {
          const picked = state.polls[poll.id];
          const showBars = Boolean(picked);
          return `
            <div class="poll-card">
              <p class="poll-q">${poll.question}</p>
              <div class="poll-opts">
                <button type="button" class="poll-btn ${picked === 'A' ? 'is-picked' : ''}" data-poll="${poll.id}" data-opt="A">
                  <div class="poll-fill" style="width:${showBars ? poll.optionA.pct : 0}%"></div>
                  <span>${poll.optionA.label}</span>
                  <span>${showBars ? poll.optionA.pct + '%' : ''}</span>
                </button>
                <button type="button" class="poll-btn ${picked === 'B' ? 'is-picked' : ''}" data-poll="${poll.id}" data-opt="B">
                  <div class="poll-fill" style="width:${showBars ? poll.optionB.pct : 0}%"></div>
                  <span>${poll.optionB.label}</span>
                  <span>${showBars ? poll.optionB.pct + '%' : ''}</span>
                </button>
              </div>
            </div>
          `;
        })
        .join('');

      grid.querySelectorAll('.poll-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.polls[btn.dataset.poll] = btn.dataset.opt;
          saveState();
          renderPolls();
          AUDIO.play(Object.keys(state.polls).length === 4 ? 'chime' : 'click');
        });
      });

      if (votedCount === 4) {
        const softVotes = Object.values(state.polls).filter((v) => v === 'A').length;
        summaryEl.textContent =
          softVotes >= 3
            ? `Soft-Future Futurist (${softVotes}/4 aligned with calm, tactile design!)`
            : `Hybrid Realist (${softVotes}/4 calm picks — balancing speed with humanity)`;
      } else {
        summaryEl.textContent = 'Vote on all 4 cards to unlock your Future Reader Alignment';
      }
    }

    document.getElementById('downloadCollectorBtn').addEventListener('click', () => {
      const dark = state.theme === 'dark';
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 630;
      const c = canvas.getContext('2d');
      if (!c) return;

      c.fillStyle = dark ? '#050711' : '#fbf5e8';
      c.fillRect(0, 0, 1200, 630);

      c.fillStyle = dark ? '#0e1328' : '#ffffff';
      c.strokeStyle = dark ? '#22d3ee' : '#11131d';
      c.lineWidth = dark ? 2 : 4;
      c.fillRect(46, 42, 1108, 546);
      c.strokeRect(46, 42, 1108, 546);

      c.fillStyle = dark ? '#22d3ee' : '#2563eb';
      c.font = '700 21px monospace';
      c.fillText('DRIFTLINE // ISSUE 01 COLLECTOR EDITION', 92, 108);

      c.fillStyle = dark ? '#f6f7ff' : '#11131d';
      c.font = '700 54px sans-serif';
      c.fillText('Notes from a Softer Future', 92, 186);

      c.fillStyle = dark ? '#adb6da' : '#3c435b';
      c.font = '500 24px sans-serif';
      c.fillText(`Edition Lens: ${dark ? 'Midnight Neon Zine' : 'Daylight Risograph Print'}`, 92, 244);
      c.fillText(`Issue Clippings Saved: ${state.clips.length} • Calm Year Dial: ${state.calmYear}`, 92, 286);
      c.fillText(`Polls Voted: ${Object.keys(state.polls).length} / 4 • Rotary Dial: ${state.dialAngle}°`, 92, 328);

      c.fillStyle = dark ? '#fb7185' : '#e11d48';
      c.font = '700 20px monospace';
      c.fillText('CALM TECH • TACTILE REVIVAL • COZY CORNERS • HUMAN TASTE', 92, 520);

      const link = document.createElement('a');
      link.download = 'driftline-issue01-card.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      AUDIO.play('chime');
      showToast('Downloaded driftline-issue01-card.png!');
    });

    document.getElementById('resetZineBtn').addEventListener('click', () => {
      state.polls = {};
      saveState();
      renderPolls();
      AUDIO.play('click');
      showToast('Issue 01 polls reset');
    });

    renderPolls();
  }

  /* ---------- BOOT ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initHeaderAndTicker();
    initScrollAndReveals();
    initBubblesAndTextInteractions();
    initCalmDispatch();
    initTactileDispatch();
    initCozyDispatch();
    initSignalScanner();
    initPollsAndCollector();
  });
})();
