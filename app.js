(() => {
  const canvas = document.getElementById('posterCanvas');
  const ctx = canvas.getContext('2d');

  // Ratios
  const RATIOS = {
    portrait: { w: 1080, h: 1350, label: '1080 × 1350 PX' },
    square: { w: 1080, h: 1080, label: '1080 × 1080 PX' },
    landscape: { w: 1920, h: 1080, label: '1920 × 1080 PX' }
  };

  // Accent palettes
  const ACCENTS = {
    gold: { primary: '#f5c451', light: '#fde68a', dark: '#b45309', rgb: '245, 196, 81' },
    cyan: { primary: '#22d3ee', light: '#a5f3fc', dark: '#0e7490', rgb: '34, 211, 238' },
    silver: { primary: '#e2e8f0', light: '#ffffff', dark: '#64748b', rgb: '226, 232, 240' },
    bronze: { primary: '#fb923c', light: '#fed7aa', dark: '#9a3412', rgb: '251, 146, 60' },
    violet: { primary: '#c084fc', light: '#e9d5ff', dark: '#6b21a8', rgb: '192, 132, 252' },
    emerald: { primary: '#34d399', light: '#a7f3d0', dark: '#065f46', rgb: '52, 211, 153' }
  };

  const STEP_LABELS = [
    'Participation Type',
    'Upload Photo',
    'Achievement Title',
    'Participant / Team',
    'Event & Segment',
    'Location & Style'
  ];

  // App state
  const state = {
    mode: 'single', // 'single' | 'team'
    achievement: 'CHAMPION',
    participantName: 'Alex Rahman',
    participantRole: '',
    teamName: 'Hydro Hill',
    teamMembers: '',
    teamInstitution: '',
    eventName: 'National Robotics & AI Olympiad 2026',
    eventSegment: 'Autonomous Robotics Challenge',
    eventLocation: 'Tech Convention Center, Dhaka',
    eventDate: '2026',
    theme: 'cyber',
    accent: 'gold',
    ratio: 'portrait',
    image: null,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    overlayStrength: 0.7,
    currentStep: 1,
    totalSteps: 6
  };

  // DOM elements
  const els = {
    viewTabs: document.querySelectorAll('.view-tab'),
    stepCounter: document.getElementById('stepCounter'),
    stepLabel: document.getElementById('stepLabel'),
    progressFill: document.getElementById('progressFill'),
    questionCards: document.querySelectorAll('.question-card'),
    prevStepBtn: document.getElementById('prevStepBtn'),
    nextStepBtn: document.getElementById('nextStepBtn'),
    stepDots: document.querySelectorAll('#stepDots .dot'),
    modeRadios: document.querySelectorAll('input[name="mode"]'),
    modeCards: document.querySelectorAll('.mode-card'),
    singleFields: document.getElementById('singleFields'),
    teamFields: document.getElementById('teamFields'),
    identityStepTitle: document.getElementById('identityStepTitle'),
    identityStepDesc: document.getElementById('identityStepDesc'),
    dropzone: document.getElementById('dropzone'),
    photoInput: document.getElementById('photoInput'),
    uploadStatusText: document.getElementById('uploadStatusText'),
    uploadQuickBtn: document.getElementById('uploadQuickBtn'),
    removePhotoBtn: document.getElementById('removePhotoBtn'),
    centerPhotoBtn: document.getElementById('centerPhotoBtn'),
    zoomRange: document.getElementById('zoomRange'),
    zoomVal: document.getElementById('zoomVal'),
    overlayRange: document.getElementById('overlayRange'),
    overlayVal: document.getElementById('overlayVal'),
    achievementChips: document.querySelectorAll('#achievementChips .chip'),
    achievementInput: document.getElementById('achievementInput'),
    participantName: document.getElementById('participantName'),
    participantRole: document.getElementById('participantRole'),
    teamName: document.getElementById('teamName'),
    teamMembers: document.getElementById('teamMembers'),
    teamInstitution: document.getElementById('teamInstitution'),
    eventName: document.getElementById('eventName'),
    eventSegment: document.getElementById('eventSegment'),
    segmentSuggestions: document.querySelectorAll('#segmentSuggestions .mini-chip'),
    eventLocation: document.getElementById('eventLocation'),
    eventDate: document.getElementById('eventDate'),
    themeBtns: document.querySelectorAll('#themeGrid .theme-btn'),
    accentDots: document.querySelectorAll('#accentRow .accent-dot'),
    ratioBtns: document.querySelectorAll('#ratioRow .ratio-btn'),
    resolutionBadge: document.getElementById('resolutionBadge'),
    downloadBtnTop: document.getElementById('downloadBtnTop'),
    downloadBtnMain: document.getElementById('downloadBtnMain'),
    dragHint: document.getElementById('dragHint')
  };

  // --- Wizard & View Mode ---
  function updateWizardUI() {
    els.questionCards.forEach((card) => {
      const step = Number(card.dataset.step);
      card.classList.toggle('active-step', step === state.currentStep);
    });
    els.stepCounter.textContent = `STEP ${state.currentStep} OF ${state.totalSteps}`;
    const label = state.currentStep === 4
      ? (state.mode === 'team' ? 'Team Details' : 'Your Details')
      : STEP_LABELS[state.currentStep - 1];
    els.stepLabel.textContent = label;
    els.progressFill.style.width = `${(state.currentStep / state.totalSteps) * 100}%`;

    els.prevStepBtn.disabled = state.currentStep === 1;
    if (state.currentStep === state.totalSteps) {
      els.nextStepBtn.textContent = 'Download PNG ↓';
    } else {
      els.nextStepBtn.textContent = 'Next Step →';
    }

    els.stepDots.forEach((dot) => {
      dot.classList.toggle('active', Number(dot.dataset.goto) === state.currentStep);
    });
  }

  els.viewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const view = tab.dataset.view;
      els.viewTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });
      document.body.classList.toggle('view-all', view === 'all');
    });
  });

  els.prevStepBtn.addEventListener('click', () => {
    if (state.currentStep > 1) {
      state.currentStep -= 1;
      updateWizardUI();
    }
  });

  els.nextStepBtn.addEventListener('click', () => {
    if (state.currentStep < state.totalSteps) {
      state.currentStep += 1;
      updateWizardUI();
    } else {
      downloadPoster();
    }
  });

  els.stepDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      state.currentStep = Number(dot.dataset.goto);
      updateWizardUI();
    });
  });

  // --- Mode Switch (Single vs Team) ---
  function setMode(mode) {
    state.mode = mode;
    els.modeCards.forEach((card) => {
      card.classList.toggle('selected', card.dataset.modeCard === mode);
    });
    if (mode === 'team') {
      els.singleFields.classList.add('hidden');
      els.teamFields.classList.remove('hidden');
      els.identityStepTitle.textContent = 'Your Team Details';
      els.identityStepDesc.textContent = 'Enter your team name (e.g. Hydro Hill) and optionally list your teammates.';
    } else {
      els.singleFields.classList.remove('hidden');
      els.teamFields.classList.add('hidden');
      els.identityStepTitle.textContent = 'Your Name & Profile';
      els.identityStepDesc.textContent = 'Tell us your name so we can spotlight you on the poster.';
    }
    updateWizardUI();
    render();
  }

  els.modeRadios.forEach((radio) => {
    radio.addEventListener('change', (e) => setMode(e.target.value));
  });

  // --- Photo Upload & Drag Pan ---
  function handleImageFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        state.image = img;
        state.zoom = 1;
        state.offsetX = 0;
        state.offsetY = 0;
        els.zoomRange.value = '100';
        els.zoomVal.textContent = '100%';
        els.uploadStatusText.textContent = `Loaded: ${file.name}`;
        els.removePhotoBtn.hidden = false;
        els.dragHint.style.opacity = '1';
        render();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  els.dropzone.addEventListener('click', () => els.photoInput.click());
  els.dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      els.photoInput.click();
    }
  });
  els.uploadQuickBtn.addEventListener('click', () => els.photoInput.click());

  els.photoInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleImageFile(e.target.files[0]);
    }
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    els.dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.dropzone.classList.add('drag-over');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    els.dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.dropzone.classList.remove('drag-over');
    });
  });

  els.dropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handleImageFile(file);
  });

  els.removePhotoBtn.addEventListener('click', () => {
    state.image = null;
    state.zoom = 1;
    state.offsetX = 0;
    state.offsetY = 0;
    els.photoInput.value = '';
    els.uploadStatusText.textContent = 'Click to browse or drag & drop photo';
    els.removePhotoBtn.hidden = true;
    render();
  });

  els.centerPhotoBtn.addEventListener('click', () => {
    state.zoom = 1;
    state.offsetX = 0;
    state.offsetY = 0;
    els.zoomRange.value = '100';
    els.zoomVal.textContent = '100%';
    render();
  });

  els.zoomRange.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    state.zoom = val / 100;
    els.zoomVal.textContent = `${val}%`;
    render();
  });

  els.overlayRange.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    state.overlayStrength = val / 100;
    els.overlayVal.textContent = `${val}%`;
    render();
  });

  // Canvas pointer dragging to pan photo
  let isDragging = false;
  let lastPointer = { x: 0, y: 0 };

  canvas.addEventListener('pointerdown', (e) => {
    if (!state.image) return;
    isDragging = true;
    lastPointer = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging || !state.image) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const dx = (e.clientX - lastPointer.x) * scaleX;
    const dy = (e.clientY - lastPointer.y) * scaleY;
    lastPointer = { x: e.clientX, y: e.clientY };
    state.offsetX += dx;
    state.offsetY += dy;
    render();
  });

  const endDrag = () => { isDragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // --- Form Bindings ---
  function setAccent(accentKey) {
    if (!ACCENTS[accentKey]) return;
    state.accent = accentKey;
    els.accentDots.forEach((d) => d.classList.toggle('active', d.dataset.accent === accentKey));
    render();
  }

  els.achievementChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      els.achievementChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.achievement = chip.dataset.value;
      els.achievementInput.value = state.achievement;
      if (chip.dataset.accent) setAccent(chip.dataset.accent);
      else render();
    });
  });

  els.achievementInput.addEventListener('input', (e) => {
    state.achievement = e.target.value;
    els.achievementChips.forEach((c) => {
      c.classList.toggle('active', c.dataset.value.toLowerCase() === state.achievement.trim().toLowerCase());
    });
    render();
  });

  const textBindings = [
    ['participantName', 'participantName'],
    ['participantRole', 'participantRole'],
    ['teamName', 'teamName'],
    ['teamMembers', 'teamMembers'],
    ['teamInstitution', 'teamInstitution'],
    ['eventName', 'eventName'],
    ['eventSegment', 'eventSegment'],
    ['eventLocation', 'eventLocation'],
    ['eventDate', 'eventDate']
  ];

  textBindings.forEach(([elKey, stateKey]) => {
    els[elKey].addEventListener('input', (e) => {
      state[stateKey] = e.target.value;
      render();
    });
  });

  els.segmentSuggestions.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.eventSegment = btn.dataset.segment;
      els.eventSegment.value = state.eventSegment;
      render();
    });
  });

  els.themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      els.themeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.theme = btn.dataset.theme;
      render();
    });
  });

  els.accentDots.forEach((dot) => {
    dot.addEventListener('click', () => setAccent(dot.dataset.accent));
  });

  els.ratioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      els.ratioBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.ratio = btn.dataset.ratio;
      const dim = RATIOS[state.ratio];
      canvas.width = dim.w;
      canvas.height = dim.h;
      els.resolutionBadge.textContent = dim.label;
      render();
    });
  });

  // --- Download ---
  function downloadPoster() {
    const rawName = state.mode === 'team' ? state.teamName : state.participantName;
    const safeName = (rawName || 'achievement').trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
    const safeAward = (state.achievement || 'poster').trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
    const filename = `${safeName}-${safeAward}.png`;

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  }

  els.downloadBtnTop.addEventListener('click', downloadPoster);
  els.downloadBtnMain.addEventListener('click', downloadPoster);

  // --- Canvas Helpers ---
  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function fitFontSize(ctx, text, maxWidth, startSize, minSize, fontWeight, fontFamily) {
    let size = startSize;
    while (size > minSize) {
      ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
      if (ctx.measureText(text).width <= maxWidth) break;
      size -= 2;
    }
    return size;
  }

  function wrapLines(ctx, text, maxWidth, maxLines = 2) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let current = words[0];

    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
        if (lines.length === maxLines - 1) {
          // Put remaining words on last line
          current = words.slice(i).join(' ');
          break;
        }
      }
    }
    lines.push(current);
    return lines;
  }

  function drawPinIcon(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(2, size * 0.12);
    ctx.beginPath();
    ctx.arc(cx, cy - size * 0.18, size * 0.34, Math.PI, 0, false);
    ctx.lineTo(cx, cy + size * 0.45);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - size * 0.18, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTrophyIcon(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(2, size * 0.11);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Cup body
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.34, cy - size * 0.36);
    ctx.lineTo(cx + size * 0.34, cy - size * 0.36);
    ctx.lineTo(cx + size * 0.24, cy + size * 0.04);
    ctx.quadraticCurveTo(cx, cy + size * 0.2, cx - size * 0.24, cy + size * 0.04);
    ctx.closePath();
    ctx.stroke();

    // Handles
    ctx.beginPath();
    ctx.arc(cx - size * 0.36, cy - size * 0.16, size * 0.14, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + size * 0.36, cy - size * 0.16, size * 0.14, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    // Stem & base
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.13);
    ctx.lineTo(cx, cy + size * 0.36);
    ctx.moveTo(cx - size * 0.24, cy + size * 0.38);
    ctx.lineTo(cx + size * 0.24, cy + size * 0.38);
    ctx.stroke();
    ctx.restore();
  }

  function drawFallbackTechBackground(w, h, accent) {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    if (state.theme === 'neural') {
      bgGrad.addColorStop(0, '#0f0a24');
      bgGrad.addColorStop(0.5, '#131630');
      bgGrad.addColorStop(1, '#070b14');
    } else if (state.theme === 'hud') {
      bgGrad.addColorStop(0, '#04121d');
      bgGrad.addColorStop(0.5, '#091b2a');
      bgGrad.addColorStop(1, '#050b12');
    } else {
      bgGrad.addColorStop(0, '#0d1322');
      bgGrad.addColorStop(0.5, '#111827');
      bgGrad.addColorStop(1, '#070a10');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Glowing ambient orbs
    const orb1 = ctx.createRadialGradient(w * 0.78, h * 0.22, 10, w * 0.78, h * 0.22, w * 0.45);
    orb1.addColorStop(0, `rgba(${accent.rgb}, 0.22)`);
    orb1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, w, h);

    const orb2 = ctx.createRadialGradient(w * 0.18, h * 0.38, 10, w * 0.18, h * 0.38, w * 0.38);
    orb2.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
    orb2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, w, h);

    // Subtle precision grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    const step = Math.round(w / 18);
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center decorative emblem & upload prompt
    const cx = w * 0.5;
    const cy = state.ratio === 'landscape' ? h * 0.36 : h * 0.34;
    const r = Math.min(w, h) * 0.13;

    ctx.strokeStyle = `rgba(${accent.rgb}, 0.22)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      const px = cx + r * Math.cos(angle);
      const py = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.font = `600 ${Math.round(Math.min(w, h) * 0.022)}px Outfit, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('UPLOAD YOUR COMPETITION PHOTO', cx, cy + r + 38);
    ctx.restore();
  }

  function drawPhotoCover(img, w, h) {
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;
    let drawW, drawH;

    if (imgRatio > canvasRatio) {
      drawH = h * state.zoom;
      drawW = drawH * imgRatio;
    } else {
      drawW = w * state.zoom;
      drawH = drawW / imgRatio;
    }

    const x = (w - drawW) / 2 + state.offsetX;
    const y = (h - drawH) / 2 + state.offsetY;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, x, y, drawW, drawH);
    ctx.restore();
  }

  function drawThemeOverlays(w, h, accent) {
    const s = state.overlayStrength;

    // Top subtle vignette for header badges
    const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.28);
    topGrad.addColorStop(0, `rgba(5, 8, 15, ${0.65 * s})`);
    topGrad.addColorStop(1, 'rgba(5, 8, 15, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, h * 0.28);

    // Bottom contrast scrim for typography
    const scrimStart = state.ratio === 'landscape' ? h * 0.22 : h * 0.34;
    const botGrad = ctx.createLinearGradient(0, scrimStart, 0, h);
    if (state.theme === 'neural') {
      botGrad.addColorStop(0, 'rgba(12, 8, 28, 0)');
      botGrad.addColorStop(0.45, `rgba(12, 9, 28, ${0.72 * s})`);
      botGrad.addColorStop(1, `rgba(8, 6, 20, ${Math.min(0.96, 0.88 + s * 0.12)})`);
    } else if (state.theme === 'hud') {
      botGrad.addColorStop(0, 'rgba(4, 13, 22, 0)');
      botGrad.addColorStop(0.45, `rgba(4, 15, 26, ${0.75 * s})`);
      botGrad.addColorStop(1, `rgba(3, 10, 18, ${Math.min(0.96, 0.88 + s * 0.12)})`);
    } else {
      botGrad.addColorStop(0, 'rgba(6, 9, 16, 0)');
      botGrad.addColorStop(0.45, `rgba(6, 9, 16, ${0.72 * s})`);
      botGrad.addColorStop(1, `rgba(5, 8, 14, ${Math.min(0.97, 0.88 + s * 0.12)})`);
    }
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, scrimStart, w, h - scrimStart);

    // Accent glow at bottom corner
    const glow = ctx.createRadialGradient(w * 0.12, h * 0.94, 20, w * 0.12, h * 0.94, w * 0.55);
    glow.addColorStop(0, `rgba(${accent.rgb}, ${state.theme === 'editorial' ? 0.08 : 0.18})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Theme-specific decorative framing
    const pad = Math.round(Math.min(w, h) * 0.045);

    if (state.theme === 'hud') {
      // Precision Robotics HUD corner brackets
      const arm = Math.round(Math.min(w, h) * 0.055);
      ctx.save();
      ctx.strokeStyle = `rgba(${accent.rgb}, 0.85)`;
      ctx.lineWidth = 4;
      // Top-left
      ctx.beginPath();
      ctx.moveTo(pad, pad + arm);
      ctx.lineTo(pad, pad);
      ctx.lineTo(pad + arm, pad);
      // Top-right
      ctx.moveTo(w - pad - arm, pad);
      ctx.lineTo(w - pad, pad);
      ctx.lineTo(w - pad, pad + arm);
      // Bottom-left
      ctx.moveTo(pad, h - pad - arm);
      ctx.lineTo(pad, h - pad);
      ctx.lineTo(pad + arm, h - pad);
      // Bottom-right
      ctx.moveTo(w - pad - arm, h - pad);
      ctx.lineTo(w - pad, h - pad);
      ctx.lineTo(w - pad, h - pad - arm);
      ctx.stroke();

      // Subtle inner hairline frame
      ctx.strokeStyle = `rgba(${accent.rgb}, 0.18)`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pad + 12, pad + 12, w - (pad + 12) * 2, h - (pad + 12) * 2);
      ctx.restore();
    } else if (state.theme === 'cyber') {
      // Top accent progress stripe & sleek border
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 2;
      roundRect(ctx, pad * 0.75, pad * 0.75, w - pad * 1.5, h - pad * 1.5, 22);
      ctx.stroke();

      const barGrad = ctx.createLinearGradient(pad, 0, w - pad, 0);
      barGrad.addColorStop(0, accent.primary);
      barGrad.addColorStop(0.5, accent.light);
      barGrad.addColorStop(1, 'rgba(34, 211, 238, 0.8)');
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, 0, w, 10);
      ctx.restore();
    } else if (state.theme === 'neural') {
      // Soft luminous outer border
      ctx.save();
      const borderGrad = ctx.createLinearGradient(0, 0, w, h);
      borderGrad.addColorStop(0, `rgba(${accent.rgb}, 0.55)`);
      borderGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.25)');
      borderGrad.addColorStop(1, `rgba(${accent.rgb}, 0.55)`);
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 3;
      roundRect(ctx, pad * 0.8, pad * 0.8, w - pad * 1.6, h - pad * 1.6, 28);
      ctx.stroke();
      ctx.restore();
    } else if (state.theme === 'editorial') {
      // Crisp minimal white hairline frame
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.restore();
    }
  }

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    const accent = ACCENTS[state.accent] || ACCENTS.gold;
    const isLandscape = state.ratio === 'landscape';
    const baseUnit = Math.min(w, h);
    const padX = Math.round(w * (isLandscape ? 0.055 : 0.068));
    const padY = Math.round(h * 0.062);

    ctx.clearRect(0, 0, w, h);

    // 1. Photo or Tech Fallback Background
    if (state.image) {
      drawPhotoCover(state.image, w, h);
    } else {
      drawFallbackTechBackground(w, h, accent);
    }

    // 2. Theme Overlays & Frame
    drawThemeOverlays(w, h, accent);

    // 3. Top Header Badges (Mode Tag + Date/Year)
    const topY = padY + 12;
    const modeTag = state.mode === 'team' ? 'TEAM ACHIEVEMENT' : 'INDIVIDUAL ACHIEVEMENT';
    ctx.save();
    const badgeFontSize = Math.round(baseUnit * 0.02);
    ctx.font = `700 ${badgeFontSize}px "JetBrains Mono", monospace`;
    const tagW = ctx.measureText(modeTag).width + 44;
    const tagH = Math.round(badgeFontSize * 2.15);

    roundRect(ctx, padX, topY, tagW, tagH, 999);
    ctx.fillStyle = 'rgba(8, 12, 22, 0.72)';
    ctx.fill();
    ctx.strokeStyle = `rgba(${accent.rgb}, 0.55)`;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Accent dot inside top badge
    ctx.beginPath();
    ctx.arc(padX + 18, topY + tagH / 2, 5, 0, Math.PI * 2);
    ctx.fillStyle = accent.primary;
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(modeTag, padX + 32, topY + tagH / 2 + 1);

    // Date / Year badge on top-right
    const dateText = state.eventDate.trim();
    if (dateText) {
      const dateW = ctx.measureText(dateText.toUpperCase()).width + 32;
      roundRect(ctx, w - padX - dateW, topY, dateW, tagH, 999);
      ctx.fillStyle = 'rgba(8, 12, 22, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(dateText.toUpperCase(), w - padX - dateW / 2, topY + tagH / 2 + 1);
    }
    ctx.restore();

    // 4. Compute Bottom Content Block (anchored cleanly from bottom up)
    const contentWidth = w - padX * 2;
    const isTeam = state.mode === 'team';

    const achievementText = (state.achievement.trim() || 'CHAMPION').toUpperCase();
    const mainNameText = isTeam
      ? (state.teamName.trim() || 'HYDRO HILL')
      : (state.participantName.trim() || 'PARTICIPANT NAME');
    const subIdentityText = isTeam
      ? [state.teamMembers.trim(), state.teamInstitution.trim()].filter(Boolean).join('  •  ')
      : state.participantRole.trim();
    const eventNameText = state.eventName.trim() || 'STEM & Robotics Competition';
    const segmentText = state.eventSegment.trim();
    const locationText = state.eventLocation.trim();

    // Layout metrics
    const bottomAnchorY = h - padY;
    const footerCardPadX = Math.round(baseUnit * 0.032);
    const footerCardPadY = Math.round(baseUnit * 0.026);

    // Pre-calculate Event Footer Card height
    const eventFontSize = Math.round(baseUnit * (isLandscape ? 0.032 : 0.033));
    const metaFontSize = Math.round(baseUnit * (isLandscape ? 0.021 : 0.022));
    const segFontSize = Math.round(baseUnit * (isLandscape ? 0.019 : 0.02));

    ctx.font = `700 ${eventFontSize}px "Space Grotesk", Outfit, sans-serif`;
    const eventLines = wrapLines(ctx, eventNameText, contentWidth - footerCardPadX * 2, 2);
    const eventLineHeight = Math.round(eventFontSize * 1.24);

    const hasBottomMetaRow = Boolean(segmentText || locationText);
    const segPillH = Math.round(segFontSize * 2.05);
    const footerCardH =
      footerCardPadY * 2 +
      eventLines.length * eventLineHeight +
      (hasBottomMetaRow ? Math.round(baseUnit * 0.022) + segPillH : 0);

    const footerCardY = bottomAnchorY - footerCardH;

    // Draw Event Footer Card
    ctx.save();
    if (state.theme === 'editorial') {
      // Minimal horizontal rule + clean text without heavy box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(padX, footerCardY, contentWidth, 2);
    } else {
      roundRect(ctx, padX, footerCardY, contentWidth, footerCardH, state.theme === 'hud' ? 8 : 20);
      ctx.fillStyle = state.theme === 'neural'
        ? 'rgba(22, 16, 44, 0.78)'
        : 'rgba(10, 15, 26, 0.78)';
      ctx.fill();
      ctx.strokeStyle = state.theme === 'hud'
        ? `rgba(${accent.rgb}, 0.45)`
        : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Left accent bar inside card
      ctx.fillStyle = accent.primary;
      roundRect(ctx, padX, footerCardY + 14, 6, footerCardH - 28, 3);
      ctx.fill();
    }

    // Draw Event Name
    const cardInnerX = state.theme === 'editorial' ? padX : padX + footerCardPadX + 8;
    let cursorY = footerCardY + footerCardPadY + eventFontSize * 0.82;
    ctx.font = `700 ${eventFontSize}px "Space Grotesk", Outfit, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    eventLines.forEach((line) => {
      ctx.fillText(line, cardInnerX, cursorY);
      cursorY += eventLineHeight;
    });

    // Draw Segment Pill + Location Row
    if (hasBottomMetaRow) {
      const rowY = cursorY - eventLineHeight + Math.round(baseUnit * 0.026) + segPillH / 2;
      let metaX = cardInnerX;

      if (segmentText) {
        ctx.font = `700 ${segFontSize}px "JetBrains Mono", monospace`;
        const segLabel = segmentText.toUpperCase();
        const maxSegW = contentWidth * (locationText ? 0.56 : 0.88);
        let displaySeg = segLabel;
        while (ctx.measureText(displaySeg).width > maxSegW - 30 && displaySeg.length > 8) {
          displaySeg = displaySeg.slice(0, -2) + '…';
        }
        const pillW = ctx.measureText(displaySeg).width + 30;
        roundRect(ctx, metaX, rowY - segPillH / 2, pillW, segPillH, state.theme === 'hud' ? 5 : 999);
        ctx.fillStyle = `rgba(${accent.rgb}, 0.18)`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${accent.rgb}, 0.5)`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.fillStyle = accent.light;
        ctx.textBaseline = 'middle';
        ctx.fillText(displaySeg, metaX + 15, rowY + 1);
        metaX += pillW + 20;
      }

      if (locationText) {
        ctx.font = `500 ${metaFontSize}px Outfit, sans-serif`;
        const pinSize = Math.round(metaFontSize * 1.05);
        const remainingW = padX + contentWidth - footerCardPadX - metaX;

        if (remainingW > 140) {
          drawPinIcon(ctx, metaX + pinSize * 0.45, rowY, pinSize, accent.primary);
          ctx.fillStyle = '#cbd5e1';
          ctx.textBaseline = 'middle';
          let locDisplay = locationText;
          while (ctx.measureText(locDisplay).width > remainingW - pinSize - 10 && locDisplay.length > 6) {
            locDisplay = locDisplay.slice(0, -2) + '…';
          }
          ctx.fillText(locDisplay, metaX + pinSize + 8, rowY + 1);
        }
      }
    }
    ctx.restore();

    // 5. Identity Block (Participant Name OR Team Name + Members) above Footer Card
    let blockBottomY = footerCardY - Math.round(baseUnit * 0.032);

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Optional sub-identity (Team members / institution / role)
    if (subIdentityText) {
      const subSize = Math.round(baseUnit * (isLandscape ? 0.022 : 0.023));
      ctx.font = `500 ${subSize}px Outfit, sans-serif`;
      const subLines = wrapLines(ctx, subIdentityText, contentWidth, 2);
      const subLH = Math.round(subSize * 1.32);
      const totalSubH = subLines.length * subLH;
      let sy = blockBottomY - totalSubH + subSize;
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      subLines.forEach((line) => {
        ctx.fillText(line, padX, sy);
        sy += subLH;
      });
      blockBottomY -= totalSubH + Math.round(baseUnit * 0.012);
    }

    // Main Name (Team Name or Participant Name)
    const nameMaxSize = Math.round(baseUnit * (isLandscape ? 0.064 : 0.068));
    const nameMinSize = Math.round(baseUnit * 0.036);
    const nameSize = fitFontSize(ctx, mainNameText, contentWidth, nameMaxSize, nameMinSize, '800', 'Outfit, sans-serif');
    ctx.font = `800 ${nameSize}px Outfit, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    ctx.fillText(mainNameText, padX, blockBottomY);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Small label above name ("TEAM" or "PRESENTED TO")
    const preLabel = isTeam ? 'TEAM' : 'AWARDED TO';
    const preSize = Math.round(baseUnit * 0.019);
    ctx.font = `700 ${preSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = accent.primary;
    const preY = blockBottomY - nameSize - Math.round(baseUnit * 0.008);
    ctx.fillText(preLabel, padX, preY);

    // 6. Hero Achievement Banner (e.g. CHAMPION / 1ST RUNNER-UP) above identity
    const awardBottomY = preY - Math.round(baseUnit * 0.046);
    const awardMaxSize = Math.round(baseUnit * (isLandscape ? 0.088 : 0.096));
    const awardMinSize = Math.round(baseUnit * 0.044);
    const trophySpace = Math.round(baseUnit * 0.072);
    const awardSize = fitFontSize(
      ctx,
      achievementText,
      contentWidth - trophySpace,
      awardMaxSize,
      awardMinSize,
      '900',
      '"Space Grotesk", Outfit, sans-serif'
    );

    // Trophy emblem badge beside achievement title
    const trophyBox = Math.round(awardSize * 0.92);
    const trophyX = padX;
    const trophyY = awardBottomY - trophyBox + Math.round(awardSize * 0.12);

    roundRect(ctx, trophyX, trophyY, trophyBox, trophyBox, state.theme === 'hud' ? 8 : 16);
    const badgeBg = ctx.createLinearGradient(trophyX, trophyY, trophyX + trophyBox, trophyY + trophyBox);
    badgeBg.addColorStop(0, `rgba(${accent.rgb}, 0.28)`);
    badgeBg.addColorStop(1, `rgba(${accent.rgb}, 0.08)`);
    ctx.fillStyle = badgeBg;
    ctx.fill();
    ctx.strokeStyle = `rgba(${accent.rgb}, 0.7)`;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    drawTrophyIcon(ctx, trophyX + trophyBox / 2, trophyY + trophyBox / 2, trophyBox * 0.62, accent.light);

    // Metallic gradient for Achievement Title
    const textX = trophyX + trophyBox + Math.round(baseUnit * 0.022);
    const titleGrad = ctx.createLinearGradient(textX, awardBottomY - awardSize, textX, awardBottomY + 8);
    titleGrad.addColorStop(0, '#ffffff');
    titleGrad.addColorStop(0.45, accent.light);
    titleGrad.addColorStop(1, accent.primary);

    ctx.font = `900 ${awardSize}px "Space Grotesk", Outfit, sans-serif`;
    ctx.fillStyle = titleGrad;
    ctx.shadowColor = `rgba(${accent.rgb}, 0.35)`;
    ctx.shadowBlur = 24;
    ctx.fillText(achievementText, textX, awardBottomY);
    ctx.restore();
  }

  // Initial setup
  updateWizardUI();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => render());
  }
  render();
})();
