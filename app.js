/* ==========================================================================
   DRIFTLINE — Main Editorial App, Interactive Spreads & Collector Export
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
      showToast(state.fx ? 'Kinetic mouse particles ON' : 'Reduced background motion');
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

  /* ---------- HERO BUBBLE INSPECTOR & CLIPPINGS ---------- */
  function updateBubbleInspector(topic) {
    state.selectedTopicId = topic.id;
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
        .map(
          (c) => `
          <div class="clip-item">
            <div>${c.text}</div>
          </div>
        `
        )
        .join('');
    }

    document.querySelectorAll('[data-clip-id]').forEach((btn) => {
      const clipped = state.clips.some((c) => c.id === btn.dataset.clipId);
      btn.classList.toggle('is-clipped', clipped);
      btn.textContent = clipped ? '✓ Quote Clipped' : '+ Clip Quote';
    });
  }

  function initBubblesAndMarginNotes() {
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

    document.querySelectorAll('.inline-bubble').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.margin;
        const note = DATA.marginNotes[key];
        const pop = document.getElementById(`margin-${key}`);
        if (!pop || !note) return;

        const opening = !pop.classList.contains('is-open');
        pop.classList.toggle('is-open', opening);
        if (opening) {
          pop.innerHTML = `<strong style="display:block; margin-bottom:4px; font-size:0.9rem;">${note.title}</strong><span style="font-size:0.85rem; color:var(--ink-secondary);">${note.body}</span>`;
          AUDIO.play('bubble');
        } else {
          AUDIO.play('click');
        }
      });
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

  /* ---------- DISPATCH 01: CALM TECH SLIDER ---------- */
  function initCalmDispatch() {
    const slider = document.getElementById('calmYearSlider');
    const yearReadout = document.getElementById('calmYearReadout');
    const deskCard = document.getElementById('deskSimCard');
    const deskTitle = document.getElementById('deskSimTitle');
    const deskScore = document.getElementById('deskSimScore');
    const storm = document.getElementById('badgeStorm');
    const note = document.getElementById('deskSimNote');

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

    slider.addEventListener('input', (e) => {
      state.calmYear = Number(e.target.value);
      saveState();
      render();
      AUDIO.play('dial');
    });

    render();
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

  /* ---------- DISPATCH 03: COZY SOCIAL MORPHING ROOM ---------- */
  function initCozyDispatch() {
    const roomCard = document.getElementById('socialRoomCard');

    function render() {
      const isCozy = state.roomMode === 'cozy';
      document.querySelectorAll('[data-room]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.room === state.roomMode);
      });

      if (isCozy) {
        roomCard.innerHTML = `
          <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.72rem; color:var(--c-lime);">
            <span>COZY CIRCLE • 12 FRIENDS</span>
            <span>NO ADS • NO METRICS</span>
          </div>
          <div class="room-post"><strong>Rhea:</strong> Put together a 6-song rainy-evening playlist for the group archive.</div>
          <div class="room-post"><strong>Kabir:</strong> Scanned 3 film photos from campus rooftop. See you Sunday!</div>
        `;
      } else {
        roomCard.innerHTML = `
          <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.72rem; color:var(--c-coral);">
            <span>VIRAL ARENA • PUBLIC STREAM</span>
            <span>ALGORITHM ACTIVE</span>
          </div>
          <div class="room-post"><strong>Hot Take #904:</strong> 18,200 replies arguing over something forgotten by Tuesday.</div>
          <div class="room-post"><strong>Sponsored Ad:</strong> Boost your post visibility for 24 hours!</div>
        `;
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

  /* ---------- DISPATCH 04: MOUSE-TRACKING SIGNAL LENS ---------- */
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
                <button type="button" class="poll-btn ${picked === 'A' ? 'is-picked' : ''}" data-poll="${poll.id}" data-opt="A" data-hover>
                  <div class="poll-fill" style="width:${showBars ? poll.optionA.pct : 0}%"></div>
                  <span>${poll.optionA.label}</span>
                  <span>${showBars ? poll.optionA.pct + '%' : ''}</span>
                </button>
                <button type="button" class="poll-btn ${picked === 'B' ? 'is-picked' : ''}" data-poll="${poll.id}" data-opt="B" data-hover>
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
    initBubblesAndMarginNotes();
    initCalmDispatch();
    initTactileDispatch();
    initCozyDispatch();
    initSignalScanner();
    initPollsAndCollector();
  });
})();
