/* ==========================================================================
   DRIFTLINE — Issue 01 Editorial Content, Visualizers & Interactive Text Data
   ========================================================================== */

window.DRIFTLINE_DATA = {
  tickerItems: [
    'ISSUE 01 // THE SOFT FUTURE',
    'DISPATCH 01: CALM TECH & ATTENTION WAVEFORMS',
    'DISPATCH 02: TACTILE DIALS & MATERIAL SOUL',
    'DISPATCH 03: 12-FRIEND ORBITS OVER VIRAL ARENAS',
    'DISPATCH 04: TASTE & SIGNAL FILTERING IN 2034',
    'HOVER DOTTED WORDS & BUBBLES TO EXPOSE HIDDEN NOTES'
  ],

  topicBubbles: [
    {
      id: 'calm-tech',
      label: 'Calm Tech',
      tag: 'DISPATCH 01',
      target: '#dispatch-1',
      accent: 'cyan',
      links: ['ambient-rooms', 'slow-web'],
      summary: 'Software that whispers from the periphery instead of screaming with 42 red badges.',
      prediction: '2032 Likelihood: 84% • Ambient halos replace lock-screen ping storms.'
    },
    {
      id: 'tactile-revival',
      label: 'Tactile Revival',
      tag: 'DISPATCH 02',
      target: '#dispatch-2',
      accent: 'violet',
      links: ['craft-software', 'ambient-rooms'],
      summary: 'Physical clicks, matte paper, rotary knobs, and weight—why touch is returning to glass.',
      prediction: '2032 Likelihood: 79% • Hybrid hardware buttons make a major comeback.'
    },
    {
      id: 'cozy-social',
      label: 'Cozy Corners',
      tag: 'DISPATCH 03',
      target: '#dispatch-3',
      accent: 'coral',
      links: ['slow-web', 'human-taste'],
      summary: 'Small seasonal rooms of 12 friends replacing massive algorithmic town squares.',
      prediction: '2032 Likelihood: 88% • Micro-circles outlast infinite public feeds.'
    },
    {
      id: 'human-taste',
      label: 'Human Taste',
      tag: 'DISPATCH 04',
      target: '#dispatch-4',
      accent: 'lime',
      links: ['craft-software', 'cozy-social'],
      summary: 'When anyone can generate 1,000 drafts in a second, personal curation becomes the rare craft.',
      prediction: '2032 Likelihood: 92% • Editorial point-of-view beats sheer volume.'
    },
    {
      id: 'slow-web',
      label: 'Slow Web',
      tag: 'MARGIN IDEA',
      target: '#dispatch-3',
      accent: 'amber',
      links: ['calm-tech', 'cozy-social'],
      summary: 'Websites built like Sunday bookstores—visited intentionally, without endless refreshes.',
      prediction: '2032 Likelihood: 73% • Weekly digests beat minute-by-minute panic.'
    },
    {
      id: 'ambient-rooms',
      label: 'Ambient Rooms',
      tag: 'MARGIN IDEA',
      target: '#dispatch-1',
      accent: 'cyan',
      links: ['calm-tech', 'tactile-revival'],
      summary: 'Light, warmth, and soft wall projections replacing giant glowing monitors at night.',
      prediction: '2032 Likelihood: 67% • Zero-screen evenings become a luxury norm.'
    },
    {
      id: 'craft-software',
      label: 'Indie Craft',
      tag: 'MANIFESTO',
      target: '#dispatch-4',
      accent: 'coral',
      links: ['tactile-revival', 'human-taste'],
      summary: 'Hand-styled personal sites with weird joy, tactile motion, and soul over beige templates.',
      prediction: '2032 Likelihood: 95% • The personal creative web blooms again.'
    }
  ],

  marginNotes: {
    'healthy-friction': {
      title: 'Why Healthy Friction Matters',
      stat: '42% calmer recall',
      body: 'Not all speed is good UX. A gentle pause before publishing or a finite weekly issue protects both focus and meaning.'
    },
    'twenty-person-net': {
      title: 'The 12-Friend Circle',
      stat: 'Dunbar Layer 1',
      body: 'Humans feel safest and funniest in small rooms. Future social spaces look closer to warm living rooms than noisy stadiums.'
    },
    'hardware-soul': {
      title: 'Objects With Memory',
      stat: '0.0mm vs 3.5mm travel',
      body: 'A scratched metal knob or favorite notebook gains character over time. Pure flat glass feels identical on day 1 and day 1,000.'
    },
    'taste-curation': {
      title: 'Curation Is Creation',
      stat: 'Signal > Volume',
      body: 'Choosing 4 sharp ideas and styling them thoughtfully respects the reader far more than dumping 40 generic paragraphs.'
    }
  },

  cozyNodes: [
    { name: 'You', role: 'Host • Sunday Archive' },
    { name: 'Rhea', role: 'Shared a 6-track rainy playlist' },
    { name: 'Kabir', role: '3 film scans from rooftop' },
    { name: 'Ananya', role: 'Annotated indie book notes' },
    { name: 'Dev', role: 'Hand-drawn UI sketches' },
    { name: 'Mira', role: 'Weekend chai spot map' },
    { name: 'Zayd', role: 'Midnight synth loop' },
    { name: 'Tara', role: 'Small CSS experiment' }
  ],

  viralNodes: [
    { name: 'Trend #904', role: '18,400 hot takes/hr' },
    { name: 'Ad Hub', role: 'Promoted reach spike' },
    { name: 'Bot Cluster', role: 'Auto-reposting loop' },
    { name: 'Outrage Bait', role: 'High bounce, zero calm' },
    { name: 'Click Magnet', role: 'Flash alert overload' }
  ],

  speculativePolls: [
    {
      id: 'poll-1',
      question: 'In 2034, how should urgent updates reach you?',
      optionA: { label: 'Warm ambient light glow on desk', pct: 74 },
      optionB: { label: 'Instant phone vibration & badge', pct: 26 }
    },
    {
      id: 'poll-2',
      question: 'Your ideal future social space feels like...',
      optionA: { label: 'A cozy 12-friend Sunday archive', pct: 81 },
      optionB: { label: 'A global 24/7 viral leaderboard', pct: 19 }
    },
    {
      id: 'poll-3',
      question: 'Would you buy a phone with real physical dials?',
      optionA: { label: 'Yes—give me tactile clicks back', pct: 86 },
      optionB: { label: 'No—keep everything pure glass', pct: 14 }
    },
    {
      id: 'poll-4',
      question: 'What makes a personal site worth bookmarking?',
      optionA: { label: 'Playful craft & original voice', pct: 91 },
      optionB: { label: 'Encyclopedia-length text dumps', pct: 9 }
    }
  ],

  inboxItems: [
    {
      raw: 'URGENT: 19 unread workspace alerts, 4 calendar reminders, and 3 flash deals expiring!',
      distilled: 'Quiet Summary: 1 meeting moved to 4:00 PM. Noise archived softly.'
    },
    {
      raw: 'SYSTEM NOTICE: Weekly algorithm report + 14 auto-generated trend threads ready.',
      distilled: 'Human Highlight: Maya shared 2 photos from her film roll.'
    },
    {
      raw: 'POPUP: Trending debate #4082 has 12,400 replies—join the argument right now!',
      distilled: 'Skipped noise: Protected 18 minutes of evening calm.'
    }
  ]
};
