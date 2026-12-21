/* ==========================================================================
   BĐS MAP STUDIO v2.1 — Real Estate Satellite & Google Earth Video Maker
   - Mobile-first compact stage (smooth page scroll, zero touch lock)
   - Strict Edge-Clamping on ALL Text Badges & Map Tags (never clips off-screen)
   - JSON Script Loader -> Auto-creates Badges + Guided Step-by-Step Drawing Queue
   - Extract Clean Voiceover Text directly from JSON for ElevenLabs
   - Google Earth Intro Video -> Auto Freeze-Frame Background (zero drift)
   - Smooth 2D Virtual Camera Pan & Zoom + Tap-to-Sync + Broadcast Audio Mix
   - 1080x1920 @ 30 FPS H.264 + AAC .MP4 Fast-Start via WebCodecs + mp4-muxer
   ========================================================================== */

const W = 1080;
const H = 1920;
const EDGE_PAD = 32;

const SAMPLE_JSON = {
  badges: [
    { text: 'ĐẤT NỀN AN HÒA HẢI • 150M²', sub: 'Full thổ cư • Sổ đỏ cầm tay', pos: 'top', accent: '#f59e0b' },
    { text: '🏖️ Cách biển chỉ 1,2km', sub: '3 phút chạy xe thẳng ra bãi tắm', pos: 'mid', accent: '#00e5ff' },
    { text: '💰 Giá 1,2 Tỷ • Bao sang tên', sub: 'Nhắn "VỊ TRÍ" nhận sổ & định vị', pos: 'bottom', accent: '#10b981' }
  ],
  steps: [
    { type: 'plot', label: 'LÔ ĐẤT 150M²', color: '#f59e0b', zoom: 1.45, voice: 'Lô đất một trăm năm mươi mét vuông, full thổ cư nằm ngay khu dân cư hiện hữu.' },
    { type: 'road', label: 'QUỐC LỘ 1A', color: '#00e5ff', zoom: 1.28, voice: 'Cách trục Quốc lộ một A chỉ vài trăm mét, xe bảy chỗ vô tận đất.' },
    { type: 'radar', label: 'BÁN KÍNH 2KM', color: '#fbbf24', zoom: 1.05, voice: 'Trong bán kính hai cây số không thiếu thứ gì.' },
    { type: 'poi', icon: '🏫', label: 'Trường & Chợ', color: '#34d399', zoom: 1.5, voice: 'Trường học các cấp, chợ và trạm y tế nằm sát bên.' },
    { type: 'arrow', label: 'Biển Hòn Yến • 1,2km', color: '#38bdf8', zoom: 1.15, voice: 'Chạy thẳng một đường một phẩy hai cây là ra tới biển.' }
  ]
};

const state = {
  // Background media
  earthVideoEl: null,
  earthVideoUrl: null,
  earthIntroDur: 0,
  mapImage: null,
  mapDim: 0.14,
  mapContrast: 1.08,

  // Playback & timeline
  totalDuration: 20.0,
  currentTime: 0,
  isPlaying: false,
  rafId: null,
  playStartPerf: 0,
  playStartOffset: 0,

  // Audio
  audioBuffer: null,
  audioSource: null,
  audioCtx: null,
  audioSpeed: 1.0,
  sfxEnabled: true,
  sfxVolume: 0.55,

  // Tool & interaction
  tool: 'select',
  showSafeZone: false,
  draftPoints: [],
  draggingBadgeId: null,
  draggingPoiId: null,
  dragOffsetX: 0,
  dragOffsetY: 0,
  selectedLayerId: null,
  selectedBadgeId: null,

  // JSON Guided Drawing Queue
  stepQueue: [],
  queueIndex: -1,
  lastLoadedVoices: [],

  // Tap-to-sync
  isTapSyncing: false,
  tapSyncIndex: 0,

  // Drawn Map Layers & Movable Badges
  layers: [],
  badges: [],

  isExporting: false
};

const canvas = document.getElementById('stageCanvas');
const ctx = canvas.getContext('2d');

let idSeq = 1;
const uid = () => 'id_' + (idSeq++);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutBack = t => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2800);
}

/* ==========================================================================
   PROCEDURAL DEMO SATELLITE MAP
   ========================================================================== */
function createDemoSatelliteCanvas() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#1e3a2f');
  bg.addColorStop(0.55, '#254233');
  bg.addColorStop(1, '#1a2f2a');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  g.save();
  g.beginPath();
  g.moveTo(W * 0.62, 0);
  g.bezierCurveTo(W * 0.58, H * 0.16, W * 0.78, H * 0.24, W, H * 0.34);
  g.lineTo(W, 0);
  g.closePath();
  const sea = g.createLinearGradient(W * 0.6, 0, W, H * 0.32);
  sea.addColorStop(0, '#0f5c78');
  sea.addColorStop(0.5, '#0b445e');
  sea.addColorStop(1, '#072d40');
  g.fillStyle = sea;
  g.fill();

  g.strokeStyle = '#d4bc8b';
  g.lineWidth = 22;
  g.beginPath();
  g.moveTo(W * 0.62, 0);
  g.bezierCurveTo(W * 0.58, H * 0.16, W * 0.78, H * 0.24, W, H * 0.34);
  g.stroke();
  g.restore();

  g.save();
  for (let i = 0; i < 95; i++) {
    const rx = (Math.sin(i * 12.9898) * 0.5 + 0.5) * W * 0.85;
    const ry = (Math.cos(i * 78.233) * 0.5 + 0.5) * H;
    const rw = 40 + (i % 5) * 26;
    const rh = 30 + (i % 4) * 24;
    if (rx > W * 0.65 && ry < H * 0.3) continue;
    g.fillStyle = i % 3 === 0 ? 'rgba(60, 92, 62, 0.45)' : (i % 3 === 1 ? 'rgba(92, 86, 66, 0.35)' : 'rgba(34, 62, 46, 0.5)');
    g.fillRect(rx, ry, rw, rh);
    g.strokeStyle = 'rgba(255,255,255,0.05)';
    g.lineWidth = 1;
    g.strokeRect(rx, ry, rw, rh);
  }
  g.restore();

  g.save();
  g.strokeStyle = 'rgba(210, 215, 220, 0.45)';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = 18;
  g.beginPath();
  g.moveTo(W * 0.16, H);
  g.quadraticCurveTo(W * 0.24, H * 0.55, W * 0.38, 0);
  g.stroke();

  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(W * 0.25, H * 0.58);
  g.lineTo(W * 0.66, H * 0.48);
  g.lineTo(W * 0.78, H * 0.24);
  g.stroke();

  const roofs = ['#a84632', '#b85a3a', '#8c9aa6', '#c26b4a', '#7c8a96'];
  for (let i = 0; i < 140; i++) {
    const t = (i * 0.618033) % 1;
    const x = W * (0.12 + ((i * 37) % 62) / 100);
    const y = H * (0.28 + t * 0.64);
    g.fillStyle = roofs[i % roofs.length];
    g.fillRect(x, y, 12 + (i % 8), 9 + (i % 6));
  }
  g.restore();

  return c;
}

function loadDemoProject() {
  exitStepQueue();
  state.earthVideoEl = null;
  state.earthIntroDur = 0;
  state.mapImage = createDemoSatelliteCanvas();
  state.totalDuration = 18.0;
  document.getElementById('totalDurationInput').value = 18;
  document.getElementById('seekBar').max = 18;

  state.layers = [
    {
      id: uid(), type: 'plot', label: 'LÔ ĐẤT 150M²', color: '#f59e0b', size: 10,
      startTime: 0.4, duration: 3.2, cameraZoom: 1.45,
      points: [{ x: 0.42, y: 0.54 }, { x: 0.53, y: 0.52 }, { x: 0.55, y: 0.60 }, { x: 0.44, y: 0.62 }]
    },
    {
      id: uid(), type: 'road', label: 'QUỐC LỘ 1A', color: '#00e5ff', size: 14,
      startTime: 3.4, duration: 3.2, cameraZoom: 1.28,
      points: [{ x: 0.16, y: 0.96 }, { x: 0.23, y: 0.62 }, { x: 0.30, y: 0.32 }, { x: 0.38, y: 0.04 }]
    },
    {
      id: uid(), type: 'radar', label: 'BÁN KÍNH 2KM', color: '#fbbf24', size: 18,
      startTime: 6.5, duration: 3.8, cameraZoom: 1.05,
      points: [{ x: 0.48, y: 0.57 }], radius: 0.28
    },
    {
      id: uid(), type: 'poi', label: 'Trường Cấp 1-2-3', icon: '🏫', color: '#34d399', size: 14,
      startTime: 7.4, duration: 2.5, cameraZoom: 1.5,
      points: [{ x: 0.28, y: 0.44 }]
    },
    {
      id: uid(), type: 'poi', label: 'Chợ & Trạm Y Tế', icon: '🏥', color: '#fb7185', size: 14,
      startTime: 9.8, duration: 2.5, cameraZoom: 1.5,
      points: [{ x: 0.34, y: 0.69 }]
    },
    {
      id: uid(), type: 'arrow', label: 'Biển Hòn Yến • 1,2km', color: '#38bdf8', size: 12,
      startTime: 12.4, duration: 4.6, cameraZoom: 1.15,
      points: [{ x: 0.51, y: 0.54 }, { x: 0.77, y: 0.22 }]
    }
  ];

  // Safely centered & inside Safe Zone so nothing clips
  state.badges = [
    {
      id: uid(), text: 'ĐẤT NỀN VEN BIỂN PHÚ YÊN', sub: '150m² Full Thổ Cư • Sổ Đỏ Sẵn',
      x: 0.5, y: 0.14, fontSize: 38, bgAlpha: 0.85, accent: '#f59e0b'
    },
    {
      id: uid(), text: '🏖️ Cách biển chỉ 1,2km', sub: '3 phút chạy xe thẳng ra bãi tắm',
      x: 0.62, y: 0.36, fontSize: 28, bgAlpha: 0.84, accent: '#00e5ff'
    },
    {
      id: uid(), text: '💰 Giá chỉ từ 1,2 Tỷ • Bao sang tên', sub: 'Bình luận "VỊ TRÍ" nhận sổ & định vị',
      x: 0.5, y: 0.75, fontSize: 30, bgAlpha: 0.88, accent: '#10b981'
    }
  ];

  document.getElementById('jsonScriptInput').value = JSON.stringify(SAMPLE_JSON, null, 2);
  state.lastLoadedVoices = SAMPLE_JSON.steps.map(s => s.voice).filter(Boolean);

  refreshLayerList();
  refreshBadgeList();
  renderFrameAtTime(0);
  showToast('Đã nạp mẫu Demo v2.1 — bấm ▶ Phát thử ngay!');
}

/* ==========================================================================
   JSON SCRIPT LOADER & GUIDED STEP-BY-STEP DRAWING QUEUE
   ========================================================================== */
function setToolActive(toolName) {
  state.tool = toolName;
  state.draftPoints = [];
  document.querySelectorAll('.tool-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tool === toolName);
  });
  updateDrawBar();
  renderFrameAtTime(state.currentTime);
}

function applyJsonScript() {
  const raw = document.getElementById('jsonScriptInput').value.trim();
  const statusEl = document.getElementById('jsonStatus');
  if (!raw) {
    showToast('Vui lòng dán JSON kịch bản trước!');
    return;
  }

  let parsed;
  try {
    // Allow pasting inside ```json ... ``` blocks cleanly
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    parsed = JSON.parse(cleaned);
  } catch (err) {
    statusEl.textContent = '⚠️ JSON lỗi cú pháp: ' + err.message;
    showToast('JSON bị sai cú pháp, hãy kiểm tra lại!');
    return;
  }

  // Support either { badges, steps } OR an array of steps directly
  const badgesArr = Array.isArray(parsed.badges) ? parsed.badges : [];
  const stepsArr = Array.isArray(parsed.steps) ? parsed.steps : (Array.isArray(parsed) ? parsed : []);

  if (!badgesArr.length && !stepsArr.length) {
    statusEl.textContent = '⚠️ JSON không có mảng "badges" hoặc "steps".';
    return;
  }

  // 1. Auto-create Movable Badges (inside Safe Zone, auto edge-clamped)
  if (badgesArr.length) {
    const posMap = {
      top: { x: 0.5, y: 0.14, fs: 38 },
      mid: { x: 0.5, y: 0.40, fs: 30 },
      bottom: { x: 0.5, y: 0.75, fs: 30 }
    };
    state.badges = badgesArr.map((b, i) => {
      const preset = posMap[b.pos] || { x: 0.5, y: clamp(0.15 + i * 0.25, 0.14, 0.76), fs: i === 0 ? 38 : 30 };
      return {
        id: uid(),
        text: b.text || '',
        sub: b.sub || '',
        x: typeof b.x === 'number' ? clamp(b.x, 0.1, 0.9) : preset.x,
        y: typeof b.y === 'number' ? clamp(b.y, 0.08, 0.88) : preset.y,
        fontSize: b.fontSize || preset.fs,
        bgAlpha: b.bgAlpha ?? 0.86,
        accent: b.accent || (i === 0 ? '#f59e0b' : (i === 1 ? '#00e5ff' : '#10b981'))
      };
    });
    refreshBadgeList();
  }

  // 2. Save clean voiceover lines for ElevenLabs copy
  state.lastLoadedVoices = stepsArr.map(s => s.voice).filter(Boolean);

  // 3. Start Guided Drawing Queue
  if (stepsArr.length) {
    state.layers = [];
    refreshLayerList();
    state.stepQueue = stepsArr.map(s => ({
      type: ['plot', 'road', 'poi', 'radar', 'arrow'].includes(s.type) ? s.type : 'poi',
      label: s.label || 'Điểm mới',
      icon: s.icon || '📍',
      color: s.color || '#00e5ff',
      size: s.size || (s.type === 'radar' ? 18 : 14),
      zoom: parseFloat(s.zoom) || 1.35,
      voice: s.voice || ''
    }));
    state.queueIndex = 0;
    activateCurrentQueueStep();
    statusEl.innerHTML = `✅ Đã nạp <b>${badgesArr.length} thẻ chữ</b> và <b>${stepsArr.length} bước vẽ</b>. Hãy chấm trực tiếp lên bản đồ theo thanh hướng dẫn phía trên!`;
    // Smooth scroll back up to canvas on mobile so user sees the guided banner immediately
    document.querySelector('.stage-col').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    statusEl.innerHTML = `✅ Đã cập nhật <b>${badgesArr.length} thẻ chữ</b>.`;
    renderFrameAtTime(state.currentTime);
  }
}

function activateCurrentQueueStep() {
  const banner = document.getElementById('queueBanner');
  if (state.queueIndex < 0 || state.queueIndex >= state.stepQueue.length) {
    exitStepQueue(true);
    return;
  }
  const step = state.stepQueue[state.queueIndex];
  document.getElementById('drawLabelInput').value = step.label;
  document.getElementById('drawColorInput').value = step.color;
  document.getElementById('drawSizeInput').value = step.size;
  document.getElementById('drawZoomSelect').value = String(step.zoom);
  if (step.icon) document.getElementById('drawIconSelect').value = step.icon;

  setToolActive(step.type);

  const actionVerb = {
    plot: 'Chấm ≥3 góc khoanh',
    road: 'Chấm dọc tuyến đường',
    poi: 'Chạm 1 điểm ghim',
    radar: 'Chạm tâm tạo vòng',
    arrow: 'Chạm điểm đầu → điểm cuối'
  }[step.type] || 'Chạm vẽ';

  document.getElementById('queueStepBadge').textContent = `Bước ${state.queueIndex + 1}/${state.stepQueue.length}`;
  document.getElementById('queueStepText').textContent = `${actionVerb}: "${step.label}"`;
  banner.classList.remove('hidden');
}

function advanceQueueStep() {
  if (state.queueIndex < 0) return;
  state.queueIndex++;
  if (state.queueIndex >= state.stepQueue.length) {
    exitStepQueue(true);
  } else {
    activateCurrentQueueStep();
  }
}

function exitStepQueue(completed = false) {
  state.stepQueue = [];
  state.queueIndex = -1;
  document.getElementById('queueBanner').classList.add('hidden');
  if (completed) {
    setToolActive('select');
    autoDistributeLayers();
    showToast('✅ Đã chấm xong toàn bộ kịch bản! Sang Tab 3 bấm nhịp theo thoại nhé.');
  }
}

function autoDistributeLayers() {
  if (!state.layers.length) return;
  const start = state.earthIntroDur || 0.4;
  const avail = Math.max(3, state.totalDuration - start - 1.5);
  const step = avail / state.layers.length;
  state.layers.forEach((l, i) => {
    l.startTime = parseFloat((start + i * step).toFixed(1));
  });
  refreshLayerList();
  renderFrameAtTime(state.currentTime);
}

/* ==========================================================================
   VIRTUAL 2D CAMERA (Smooth Pan & Zoom to active drawn layer)
   ========================================================================== */
function getLayerCenter(layer) {
  if (!layer || !layer.points || !layer.points.length) return { x: 0.5, y: 0.5 };
  if (layer.type === 'arrow' && layer.points.length >= 2) {
    return {
      x: (layer.points[0].x + layer.points[1].x) * 0.5,
      y: (layer.points[0].y + layer.points[1].y) * 0.5
    };
  }
  let sx = 0, sy = 0;
  layer.points.forEach(p => { sx += p.x; sy += p.y; });
  return { x: sx / layer.points.length, y: sy / layer.points.length };
}

function computeCameraAtTime(t) {
  if (state.earthVideoEl && t < state.earthIntroDur) {
    return { cx: 0.5, cy: 0.5, zoom: 1.0 };
  }
  if (!state.isPlaying && !state.isExporting && (state.tool !== 'select' || state.draggingBadgeId || state.draggingPoiId)) {
    return { cx: 0.5, cy: 0.5, zoom: 1.0 };
  }

  const sorted = [...state.layers].sort((a, b) => a.startTime - b.startTime);
  if (!sorted.length) return { cx: 0.5, cy: 0.5, zoom: 1.0 };

  let prev = { cx: 0.5, cy: 0.5, zoom: 1.0 };
  for (let i = 0; i < sorted.length; i++) {
    const l = sorted[i];
    const targetZoom = parseFloat(l.cameraZoom) || 1.0;
    const c = getLayerCenter(l);
    const target = {
      cx: clamp(c.x, 0.5 / targetZoom, 1 - 0.5 / targetZoom),
      cy: clamp(c.y, 0.5 / targetZoom, 1 - 0.5 / targetZoom),
      zoom: targetZoom
    };

    const transDur = 0.85;
    if (t < l.startTime) return prev;
    if (t >= l.startTime && t < l.startTime + transDur) {
      const k = easeInOutCubic((t - l.startTime) / transDur);
      return {
        cx: lerp(prev.cx, target.cx, k),
        cy: lerp(prev.cy, target.cy, k),
        zoom: lerp(prev.zoom, target.zoom, k)
      };
    }
    const isLast = i === sorted.length - 1;
    const endStart = Math.max(l.startTime + transDur, state.totalDuration - 2.0);
    if (isLast && t > endStart) {
      const k = easeInOutCubic(clamp((t - endStart) / 1.5, 0, 1));
      return {
        cx: lerp(target.cx, 0.5, k),
        cy: lerp(target.cy, 0.5, k),
        zoom: lerp(target.zoom, 1.0, k)
      };
    }
    prev = target;
  }
  return prev;
}

/* ==========================================================================
   CANVAS RENDERER (1080x1920) WITH STRICT EDGE CLAMPING
   ========================================================================== */
function drawCoverImage(source) {
  const sw = source.videoWidth || source.naturalWidth || source.width;
  const sh = source.videoHeight || source.naturalHeight || source.height;
  if (!sw || !sh) return;
  const sRatio = sw / sh;
  const dRatio = W / H;
  let sx = 0, sy = 0, cw = sw, ch = sh;
  if (sRatio > dRatio) {
    cw = sh * dRatio;
    sx = (sw - cw) * 0.5;
  } else {
    ch = sw / dRatio;
    sy = (sh - ch) * 0.5;
  }
  ctx.drawImage(source, sx, sy, cw, ch, 0, 0, W, H);
}

function drawRoundedRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawGlassTag(cx, cy, text, accentColor, fontSize = 24, clampToCanvas = true) {
  ctx.save();
  ctx.font = `800 ${fontSize}px "Be Vietnam Pro", sans-serif`;
  const padX = 20, padY = 12;
  const tw = ctx.measureText(text).width;
  const bw = Math.min(W - EDGE_PAD * 2, tw + padX * 2);
  const bh = fontSize + padY * 2;
  let bx = cx - bw / 2;
  let by = cy - bh / 2;

  if (clampToCanvas) {
    bx = clamp(bx, EDGE_PAD, W - bw - EDGE_PAD);
    by = clamp(by, EDGE_PAD, H - bh - EDGE_PAD);
  }
  const drawCx = bx + bw / 2;
  const drawCy = by + bh / 2;

  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  drawRoundedRect(ctx, bx, by, bw, bh, bh / 2);
  ctx.fillStyle = 'rgba(11, 15, 25, 0.88)';
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = accentColor || '#00e5ff';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, drawCx, drawCy + 1, bw - 24);
  ctx.restore();
}

function renderLayer(l, t) {
  if (t < l.startTime && (state.isPlaying || state.isExporting)) return;
  const elapsed = (state.isPlaying || state.isExporting) ? (t - l.startTime) : 99;
  const prog = clamp(elapsed / Math.min(1.4, Math.max(0.4, l.duration * 0.65)), 0, 1);
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.0);

  ctx.save();
  if (l.type === 'plot' && l.points.length >= 3) {
    const pts = l.points.map(p => ({ x: p.x * W, y: p.y * H }));
    ctx.beginPath();
    pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.closePath();

    ctx.globalAlpha = prog * (0.28 + pulse * 0.14);
    ctx.fillStyle = l.color;
    ctx.fill();

    ctx.globalAlpha = prog;
    ctx.shadowColor = l.color;
    ctx.shadowBlur = 24;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = l.size || 10;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    const c = getLayerCenter(l);
    const cx = c.x * W, cy = c.y * H;
    const rippleR = 18 + ((t * 55) % 65);
    ctx.beginPath();
    ctx.arc(cx, cy, rippleR, 0, Math.PI * 2);
    ctx.strokeStyle = l.color;
    ctx.globalAlpha = prog * (1 - rippleR / 85);
    ctx.lineWidth = 4;
    ctx.stroke();

    if (l.label) {
      ctx.globalAlpha = prog;
      drawGlassTag(cx, cy - 36, '📌 ' + l.label, l.color, 26, true);
    }
  }

  else if (l.type === 'road' && l.points.length >= 2) {
    const pts = l.points.map(p => ({ x: p.x * W, y: p.y * H }));
    const segLens = [];
    let totalLen = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      segLens.push(d);
      totalLen += d;
    }
    const drawLen = totalLen * easeInOutCubic(prog);

    const buildPath = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      let acc = 0;
      let head = pts[0];
      for (let i = 0; i < segLens.length; i++) {
        if (acc + segLens[i] <= drawLen) {
          ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
          acc += segLens[i];
          head = pts[i + 1];
        } else {
          const frac = segLens[i] > 0 ? (drawLen - acc) / segLens[i] : 0;
          const hx = lerp(pts[i].x, pts[i + 1].x, frac);
          const hy = lerp(pts[i].y, pts[i + 1].y, frac);
          ctx.lineTo(hx, hy);
          head = { x: hx, y: hy };
          break;
        }
      }
      return head;
    };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = l.color;
    ctx.shadowBlur = 28;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = (l.size || 14) * 1.45;
    const head = buildPath();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(4, (l.size || 14) * 0.42);
    buildPath();
    ctx.stroke();

    if (prog < 0.99 && prog > 0.02) {
      ctx.beginPath();
      ctx.arc(head.x, head.y, (l.size || 14) * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = l.color;
      ctx.shadowBlur = 22;
      ctx.fill();
    }

    if (l.label && prog > 0.35) {
      const mid = pts[Math.floor(pts.length / 2)];
      ctx.globalAlpha = clamp((prog - 0.35) / 0.35, 0, 1);
      drawGlassTag(mid.x, mid.y - 34, l.label, l.color, 24, true);
    }
  }

  else if (l.type === 'radar' && l.points.length >= 1) {
    const cx = l.points[0].x * W;
    const cy = l.points[0].y * H;
    const maxR = (l.radius || 0.26) * W * easeInOutCubic(prog);

    const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(12, maxR));
    rg.addColorStop(0, hexToRgba(l.color, 0.04));
    rg.addColorStop(0.85, hexToRgba(l.color, 0.14));
    rg.addColorStop(1, hexToRgba(l.color, 0.32));
    ctx.beginPath();
    ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
    ctx.fillStyle = rg;
    ctx.fill();

    ctx.save();
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -t * 40;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 5;
    ctx.shadowColor = l.color;
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.restore();

    const ang = (t * 2.1) % (Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxR, ang - 0.75, ang);
    ctx.closePath();
    ctx.fillStyle = hexToRgba(l.color, 0.24);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    if (l.label && prog > 0.4) {
      drawGlassTag(cx, cy - maxR - 26, '📡 ' + l.label, l.color, 24, true);
    }
  }

  else if (l.type === 'poi' && l.points.length >= 1) {
    const px = l.points[0].x * W;
    const py = l.points[0].y * H;
    const sc = easeOutBack(clamp(elapsed / 0.45, 0, 1));

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(sc, sc);

    ctx.beginPath();
    ctx.arc(0, 0, 26 + pulse * 14, 0, Math.PI * 2);
    ctx.strokeStyle = hexToRgba(l.color, 0.55);
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.shadowColor = l.color;
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = l.color;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(l.icon || '📍', 0, 2);
    ctx.restore();

    if (l.label) {
      ctx.globalAlpha = clamp(elapsed / 0.35, 0, 1);
      drawGlassTag(px, py - 56, l.label, l.color, 24, true);
    }
  }

  else if (l.type === 'arrow' && l.points.length >= 2) {
    const p0 = { x: l.points[0].x * W, y: l.points[0].y * H };
    const p1 = { x: l.points[1].x * W, y: l.points[1].y * H };
    const curX = lerp(p0.x, p1.x, easeInOutCubic(prog));
    const curY = lerp(p0.y, p1.y, easeInOutCubic(prog));

    ctx.save();
    ctx.setLineDash([22, 14]);
    ctx.lineDashOffset = -t * 70;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = l.size || 10;
    ctx.lineCap = 'round';
    ctx.shadowColor = l.color;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(curX, curY);
    ctx.stroke();
    ctx.restore();

    const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    const headLen = 30;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(curX, curY);
    ctx.lineTo(curX - headLen * Math.cos(angle - Math.PI / 6), curY - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(curX - headLen * Math.cos(angle + Math.PI / 6), curY - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (l.label && prog > 0.45) {
      const mx = (p0.x + p1.x) * 0.5;
      const my = (p0.y + p1.y) * 0.5;
      drawGlassTag(mx, my - 34, l.label, l.color, 26, true);
    }
  }
  ctx.restore();
}

/* STRICT EDGE-CLAMPED BADGE BOX (NEVER CLIPS LEFT/RIGHT/TOP/BOTTOM) */
function getBadgeBox(b) {
  const fs = b.fontSize || 32;
  ctx.save();
  ctx.font = `900 ${fs}px "Be Vietnam Pro", sans-serif`;
  const w1 = ctx.measureText(b.text || '').width;
  let w2 = 0;
  if (b.sub) {
    ctx.font = `700 ${Math.round(fs * 0.62)}px "Be Vietnam Pro", sans-serif`;
    w2 = ctx.measureText(b.sub).width;
  }
  ctx.restore();

  const padX = 28, padY = 18;
  const maxAllowedW = W - EDGE_PAD * 2;
  const bw = Math.min(maxAllowedW, Math.max(w1, w2) + padX * 2);
  const bh = b.sub ? (fs * 1.95 + padY * 2) : (fs * 1.25 + padY * 2);

  let x = b.x * W - bw / 2;
  let y = b.y * H - bh / 2;
  x = clamp(x, EDGE_PAD, W - bw - EDGE_PAD);
  y = clamp(y, EDGE_PAD, H - bh - EDGE_PAD);

  return { x, y, w: bw, h: bh, cx: x + bw / 2, cy: y + bh / 2 };
}

function renderBadges() {
  state.badges.forEach(b => {
    const box = getBadgeBox(b);
    const fs = b.fontSize || 32;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.58)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;

    drawRoundedRect(ctx, box.x, box.y, box.w, box.h, 22);
    ctx.fillStyle = `rgba(11, 15, 25, ${b.bgAlpha ?? 0.85})`;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = b.accent || '#f59e0b';
    ctx.lineWidth = (state.selectedBadgeId === b.id && !state.isExporting) ? 5 : 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${fs}px "Be Vietnam Pro", sans-serif`;
    ctx.fillStyle = '#ffffff';
    const mainY = b.sub ? (box.y + box.h * 0.37) : box.cy;
    ctx.fillText(b.text || '', box.cx, mainY, box.w - 36);

    if (b.sub) {
      ctx.font = `700 ${Math.round(fs * 0.62)}px "Be Vietnam Pro", sans-serif`;
      ctx.fillStyle = b.accent || '#fbbf24';
      ctx.fillText(b.sub, box.cx, box.y + box.h * 0.72, box.w - 36);
    }

    if (!state.isExporting && state.tool === 'select' && state.selectedBadgeId === b.id) {
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(box.x - 6, box.y - 6, box.w + 12, box.h + 12);
    }
    ctx.restore();
  });
}

function renderDraftOverlay() {
  if (!state.draftPoints.length || state.isExporting) return;
  const color = document.getElementById('drawColorInput').value || '#00e5ff';
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 8;
  ctx.beginPath();
  state.draftPoints.forEach((p, idx) => {
    const px = p.x * W, py = p.y * H;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  if (state.tool === 'plot' && state.draftPoints.length >= 3) ctx.closePath();
  ctx.stroke();

  state.draftPoints.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x * W, p.y * H, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = color;
    ctx.stroke();
  });
  ctx.restore();
}

function renderSafeZone() {
  if (!state.showSafeZone || state.isExporting) return;
  ctx.save();
  ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
  ctx.fillRect(0, 0, W, H * 0.10);
  ctx.fillRect(0, H * 0.78, W, H * 0.22);
  ctx.fillRect(W * 0.84, H * 0.45, W * 0.16, H * 0.33);

  ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.strokeRect(24, H * 0.10, W - 48, H * 0.68);

  ctx.fillStyle = '#fca5a5';
  ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VÙNG CHE BỞI CAPTION & NÚT TIKTOK / REELS', W / 2, H * 0.89);
  ctx.restore();
}

function renderFrameAtTime(t) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#06090f';
  ctx.fillRect(0, 0, W, H);

  const cam = computeCameraAtTime(t);
  const inEarthIntro = !!(state.earthVideoEl && t < state.earthIntroDur);

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx * W, -cam.cy * H);

  if (inEarthIntro) {
    drawCoverImage(state.earthVideoEl);
  } else if (state.mapImage) {
    ctx.save();
    ctx.filter = `contrast(${state.mapContrast}) saturate(1.08)`;
    drawCoverImage(state.mapImage);
    ctx.restore();
  }

  if (state.mapDim > 0 && !inEarthIntro) {
    ctx.fillStyle = `rgba(6, 10, 18, ${state.mapDim})`;
    ctx.fillRect(0, 0, W, H);
  }

  if (!inEarthIntro) {
    state.layers.forEach(l => renderLayer(l, t));
    renderDraftOverlay();
  }
  ctx.restore();

  const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.35, W / 2, H / 2, H * 0.65);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  renderBadges();
  renderSafeZone();
}

function hexToRgba(hex, alpha) {
  const h = (hex || '#00e5ff').replace('#', '');
  const num = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  const r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ==========================================================================
   CANVAS POINTER INTERACTIONS (Drag Badges + Draw Polygons/Roads/POIs)
   ========================================================================== */
function getNormCoords(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: clamp((evt.clientX - rect.left) / rect.width, 0, 1),
    y: clamp((evt.clientY - rect.top) / rect.height, 0, 1)
  };
}

canvas.addEventListener('pointerdown', evt => {
  if (state.isExporting) return;
  canvas.setPointerCapture(evt.pointerId);
  const pt = getNormCoords(evt);

  if (state.tool === 'select') {
    for (let i = state.badges.length - 1; i >= 0; i--) {
      const b = state.badges[i];
      const box = getBadgeBox(b);
      const px = pt.x * W, py = pt.y * H;
      if (px >= box.x - 16 && px <= box.x + box.w + 16 && py >= box.y - 16 && py <= box.y + box.h + 16) {
        state.draggingBadgeId = b.id;
        state.selectedBadgeId = b.id;
        state.dragOffsetX = pt.x - (box.cx / W);
        state.dragOffsetY = pt.y - (box.cy / H);
        refreshBadgeList();
        renderFrameAtTime(state.currentTime);
        return;
      }
    }
    for (let i = state.layers.length - 1; i >= 0; i--) {
      const l = state.layers[i];
      if ((l.type === 'poi' || l.type === 'radar') && l.points.length) {
        const d = Math.hypot((pt.x - l.points[0].x) * W, (pt.y - l.points[0].y) * H);
        if (d < 70) {
          state.draggingPoiId = l.id;
          state.selectedLayerId = l.id;
          refreshLayerList();
          renderFrameAtTime(state.currentTime);
          return;
        }
      }
    }
    state.selectedBadgeId = null;
    renderFrameAtTime(state.currentTime);
    return;
  }

  const label = document.getElementById('drawLabelInput').value.trim();
  const color = document.getElementById('drawColorInput').value;
  const size = parseInt(document.getElementById('drawSizeInput').value, 10) || 14;
  const zoom = parseFloat(document.getElementById('drawZoomSelect').value) || 1.35;
  const icon = document.getElementById('drawIconSelect').value;

  if (state.tool === 'poi') {
    addNewLayer({ type: 'poi', label: label || 'Tiện ích', icon, color, size, cameraZoom: zoom, points: [pt] });
    advanceQueueStep();
    return;
  }
  if (state.tool === 'radar') {
    addNewLayer({
      type: 'radar', label: label || 'Bán kính 2km', color, size, cameraZoom: 1.05,
      points: [pt], radius: clamp(size / 65, 0.14, 0.42)
    });
    advanceQueueStep();
    return;
  }
  if (state.tool === 'arrow') {
    state.draftPoints.push(pt);
    updateDrawBar();
    if (state.draftPoints.length === 2) {
      finishDraftLayer();
    } else {
      renderFrameAtTime(state.currentTime);
    }
    return;
  }
  state.draftPoints.push(pt);
  updateDrawBar();
  renderFrameAtTime(state.currentTime);
});

canvas.addEventListener('pointermove', evt => {
  if (!state.draggingBadgeId && !state.draggingPoiId) return;
  const pt = getNormCoords(evt);
  if (state.draggingBadgeId) {
    const b = state.badges.find(x => x.id === state.draggingBadgeId);
    if (b) {
      b.x = clamp(pt.x - state.dragOffsetX, 0.04, 0.96);
      b.y = clamp(pt.y - state.dragOffsetY, 0.04, 0.96);
      // Sync clamped center back so badge never sticks outside edge
      const box = getBadgeBox(b);
      b.x = box.cx / W;
      b.y = box.cy / H;
      renderFrameAtTime(state.currentTime);
    }
  } else if (state.draggingPoiId) {
    const l = state.layers.find(x => x.id === state.draggingPoiId);
    if (l && l.points[0]) {
      l.points[0].x = pt.x;
      l.points[0].y = pt.y;
      renderFrameAtTime(state.currentTime);
    }
  }
});

canvas.addEventListener('pointerup', () => {
  state.draggingBadgeId = null;
  state.draggingPoiId = null;
});

function addNewLayer(partial) {
  const baseStart = state.layers.length
    ? Math.min(state.totalDuration - 2, Math.max(...state.layers.map(l => l.startTime)) + 2.2)
    : (state.earthIntroDur || 0.4);
  const layer = {
    id: uid(),
    startTime: parseFloat(baseStart.toFixed(1)),
    duration: 3.0,
    ...partial
  };
  state.layers.push(layer);
  state.selectedLayerId = layer.id;
  refreshLayerList();
  renderFrameAtTime(state.currentTime);
  showToast(`Đã thêm: ${layer.label}`);
}

function finishDraftLayer() {
  const minPts = state.tool === 'plot' ? 3 : 2;
  if (state.draftPoints.length < minPts) {
    showToast(`Cần ít nhất ${minPts} điểm!`);
    return;
  }
  const label = document.getElementById('drawLabelInput').value.trim();
  const color = document.getElementById('drawColorInput').value;
  const size = parseInt(document.getElementById('drawSizeInput').value, 10) || 14;
  const zoom = parseFloat(document.getElementById('drawZoomSelect').value) || 1.35;
  const defaultNames = { plot: 'LÔ ĐẤT', road: 'TUYẾN ĐƯỜNG', arrow: 'KHOẢNG CÁCH' };

  addNewLayer({
    type: state.tool,
    label: label || defaultNames[state.tool] || 'Lớp mới',
    color,
    size,
    cameraZoom: zoom,
    points: [...state.draftPoints]
  });
  state.draftPoints = [];
  updateDrawBar();
  advanceQueueStep();
}

function updateDrawBar() {
  const bar = document.getElementById('activeDrawActions');
  const txt = document.getElementById('drawStatusText');
  const hint = document.getElementById('drawHint');
  const hints = {
    select: '',
    plot: 'Chạm ≥3 góc lô đất rồi bấm "Xong nét"',
    road: 'Chạm dọc tuyến đường rồi bấm "Xong nét"',
    poi: 'Chạm 1 điểm trên bản đồ để ghim',
    radar: 'Chạm tâm lô đất để tạo vòng Radar',
    arrow: 'Chạm điểm đầu → điểm đích (2 điểm)'
  };
  if (state.tool === 'select') {
    hint.classList.add('hidden');
  } else {
    hint.textContent = hints[state.tool];
    hint.classList.remove('hidden');
  }
  if (state.draftPoints.length > 0) {
    bar.classList.remove('hidden');
    txt.textContent = `Đã chấm ${state.draftPoints.length} điểm`;
  } else {
    bar.classList.add('hidden');
  }
}

/* ==========================================================================
   UI LISTS: LAYERS & MOVABLE BADGES
   ========================================================================== */
function refreshLayerList() {
  const wrap = document.getElementById('layerList');
  document.getElementById('layerCount').textContent = state.layers.length;
  wrap.innerHTML = '';
  const typeIcons = { plot: '📐', road: '🛣️', poi: '📍', radar: '📡', arrow: '➡️' };

  state.layers.forEach((l, idx) => {
    const div = document.createElement('div');
    div.className = 'layer-item' + (state.selectedLayerId === l.id ? ' selected' : '');
    div.innerHTML = `
      <div class="item-head">
        <span>${idx + 1}. ${typeIcons[l.type] || '•'} <input type="text" value="${escapeHtml(l.label)}" data-f="label" style="width:140px;display:inline;padding:3px 6px;font-size:12px" /></span>
        <button class="btn-danger btn-xs" data-del="1">✕</button>
      </div>
      <div class="item-meta">
        <div><label class="lbl">Bắt đầu (s)</label><input type="number" step="0.1" min="0" value="${l.startTime}" data-f="startTime" /></div>
        <div><label class="lbl">Camera Zoom</label><input type="number" step="0.05" min="1" max="2.5" value="${l.cameraZoom || 1.2}" data-f="cameraZoom" /></div>
        <div><label class="lbl">Màu</label><input type="color" value="${l.color}" data-f="color" style="height:28px" /></div>
      </div>
    `;
    div.querySelector('[data-del]').onclick = () => {
      state.layers = state.layers.filter(x => x.id !== l.id);
      refreshLayerList();
      renderFrameAtTime(state.currentTime);
    };
    div.querySelectorAll('input').forEach(inp => {
      inp.oninput = () => {
        const f = inp.dataset.f;
        l[f] = (f === 'startTime' || f === 'cameraZoom') ? (parseFloat(inp.value) || 0) : inp.value;
        renderFrameAtTime(state.currentTime);
      };
    });
    wrap.appendChild(div);
  });
}

function refreshBadgeList() {
  const wrap = document.getElementById('badgeList');
  wrap.innerHTML = '';
  state.badges.forEach((b, idx) => {
    const div = document.createElement('div');
    div.className = 'badge-item' + (state.selectedBadgeId === b.id ? ' selected' : '');
    div.innerHTML = `
      <div class="item-head">
        <span>Thẻ #${idx + 1} (Kéo thả trên khung hình)</span>
        <button class="btn-danger btn-xs" data-del="1">✕</button>
      </div>
      <input type="text" value="${escapeHtml(b.text)}" placeholder="Dòng chính" data-f="text" />
      <input type="text" value="${escapeHtml(b.sub || '')}" placeholder="Dòng phụ (bỏ trống nếu không cần)" data-f="sub" />
      <div class="item-meta">
        <div><label class="lbl">Cỡ chữ</label><input type="number" min="18" max="64" value="${b.fontSize || 32}" data-f="fontSize" /></div>
        <div><label class="lbl">Mờ nền</label><input type="range" min="0.2" max="1" step="0.05" value="${b.bgAlpha ?? 0.85}" data-f="bgAlpha" /></div>
        <div><label class="lbl">Màu viền</label><input type="color" value="${b.accent || '#f59e0b'}" data-f="accent" style="height:28px" /></div>
      </div>
    `;
    div.querySelector('[data-del]').onclick = () => {
      state.badges = state.badges.filter(x => x.id !== b.id);
      refreshBadgeList();
      renderFrameAtTime(state.currentTime);
    };
    div.querySelectorAll('input').forEach(inp => {
      inp.oninput = () => {
        const f = inp.dataset.f;
        b[f] = (f === 'fontSize' || f === 'bgAlpha') ? parseFloat(inp.value) : inp.value;
        state.selectedBadgeId = b.id;
        renderFrameAtTime(state.currentTime);
      };
    });
    wrap.appendChild(div);
  });
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

/* ==========================================================================
   PLAYBACK, GOOGLE EARTH VIDEO SEEK & TAP-TO-SYNC
   ========================================================================== */
function seekToTime(t) {
  state.currentTime = clamp(t, 0, state.totalDuration);
  document.getElementById('seekBar').value = state.currentTime;
  document.getElementById('timeDisplay').textContent = `${state.currentTime.toFixed(1)}s / ${state.totalDuration.toFixed(1)}s`;
  if (state.earthVideoEl && state.currentTime < state.earthIntroDur) {
    state.earthVideoEl.currentTime = state.currentTime;
  }
  renderFrameAtTime(state.currentTime);
}

function startPlayback(fromTapSync = false) {
  stopPlayback();
  state.isPlaying = true;
  document.getElementById('btnPlayPause').textContent = '⏸ Dừng';
  if (state.currentTime >= state.totalDuration - 0.1 || fromTapSync) {
    state.currentTime = 0;
  }
  state.playStartOffset = state.currentTime;
  state.playStartPerf = performance.now();

  if (state.earthVideoEl && state.currentTime < state.earthIntroDur) {
    state.earthVideoEl.currentTime = state.currentTime;
    state.earthVideoEl.play().catch(() => {});
  }

  if (state.audioBuffer) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!state.audioCtx) state.audioCtx = new AC();
      if (state.audioCtx.state === 'suspended') state.audioCtx.resume();
      const src = state.audioCtx.createBufferSource();
      src.buffer = state.audioBuffer;
      src.playbackRate.value = state.audioSpeed;
      src.connect(state.audioCtx.destination);
      src.start(0, state.currentTime * state.audioSpeed);
      state.audioSource = src;
    } catch (e) {}
  }

  const tick = () => {
    if (!state.isPlaying) return;
    const elapsed = (performance.now() - state.playStartPerf) / 1000;
    state.currentTime = state.playStartOffset + elapsed;
    if (state.currentTime >= state.totalDuration) {
      stopPlayback();
      seekToTime(state.totalDuration);
      return;
    }
    if (state.earthVideoEl && state.currentTime >= state.earthIntroDur && !state.earthVideoEl.paused) {
      state.earthVideoEl.pause();
    }
    document.getElementById('seekBar').value = state.currentTime;
    document.getElementById('timeDisplay').textContent = `${state.currentTime.toFixed(1)}s / ${state.totalDuration.toFixed(1)}s`;
    renderFrameAtTime(state.currentTime);
    state.rafId = requestAnimationFrame(tick);
  };
  state.rafId = requestAnimationFrame(tick);
}

function stopPlayback() {
  state.isPlaying = false;
  if (state.rafId) cancelAnimationFrame(state.rafId);
  if (state.audioSource) {
    try { state.audioSource.stop(); } catch (e) {}
    state.audioSource = null;
  }
  if (state.earthVideoEl && !state.earthVideoEl.paused) state.earthVideoEl.pause();
  document.getElementById('btnPlayPause').textContent = '▶ Phát';
  if (state.isTapSyncing) {
    state.isTapSyncing = false;
    document.getElementById('btnTapMark').classList.add('hidden');
  }
}

/* ==========================================================================
   AUDIO MIXING & PROCEDURAL UI SFX (Broadcast Normalized)
   ========================================================================== */
function scheduleSfx(oac, dest, time, type, vol) {
  if (time < 0) return;
  const g = oac.createGain();
  g.connect(dest);
  const osc = oac.createOscillator();
  osc.connect(g);

  if (type === 'radar') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, time);
    osc.frequency.exponentialRampToValueAtTime(1040, time + 0.18);
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(vol * 0.25, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
    osc.start(time);
    osc.stop(time + 0.38);
  } else if (type === 'poi') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, time);
    osc.frequency.exponentialRampToValueAtTime(1180, time + 0.09);
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(vol * 0.28, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.start(time);
    osc.stop(time + 0.2);
  } else {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(420, time + 0.22);
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(vol * 0.24, time + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
    osc.start(time);
    osc.stop(time + 0.3);
  }
}

async function renderMixedAudioOffline(totalDuration) {
  const sr = 48000;
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return null;
  const oac = new OAC(2, Math.ceil(totalDuration * sr), sr);

  const master = oac.createGain();
  master.gain.value = 1.05;
  const comp = oac.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 18;
  comp.ratio.value = 3.5;
  comp.attack.value = 0.006;
  comp.release.value = 0.16;
  const makeup = oac.createGain();
  makeup.gain.value = 1.15;
  master.connect(comp);
  comp.connect(makeup);
  makeup.connect(oac.destination);

  if (state.audioBuffer) {
    const src = oac.createBufferSource();
    src.buffer = state.audioBuffer;
    src.playbackRate.value = state.audioSpeed;
    src.connect(master);
    src.start(0);
  }

  if (state.sfxEnabled && state.sfxVolume > 0.01) {
    state.layers.forEach(l => {
      scheduleSfx(oac, master, l.startTime, l.type, state.sfxVolume);
    });
  }
  return await oac.startRendering();
}

/* ==========================================================================
   1080x1920 MP4 EXPORTER (WebCodecs H.264 + AAC + mp4-muxer Fast-Start)
   ========================================================================== */
async function pickSupportedH264Config(fps, bitrate) {
  const codecs = ['avc1.640028', 'avc1.4d002a', 'avc1.420028', 'avc1.42001f'];
  for (const codec of codecs) {
    const cfg = { codec, width: W, height: H, bitrate, framerate: fps, hardwareAcceleration: 'prefer-hardware' };
    try {
      const sup = await VideoEncoder.isConfigSupported(cfg);
      if (sup && sup.supported) return cfg;
    } catch (e) {}
  }
  return null;
}

async function encodeAudioBufferToAac(audioBuf, muxer) {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return false;
  const cfg = { codec: 'mp4a.40.2', numberOfChannels: audioBuf.numberOfChannels, sampleRate: audioBuf.sampleRate, bitrate: 128000 };
  try {
    const sup = await AudioEncoder.isConfigSupported(cfg);
    if (!sup || !sup.supported) return false;
  } catch (e) { return false; }

  const encoder = new AudioEncoder({
    output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
    error: err => console.error('AudioEncoder error:', err)
  });
  encoder.configure(cfg);

  const chCount = audioBuf.numberOfChannels;
  const sr = audioBuf.sampleRate;
  const totalSamples = audioBuf.length;
  const frameChunk = 1024;
  for (let offset = 0; offset < totalSamples; offset += frameChunk) {
    const count = Math.min(frameChunk, totalSamples - offset);
    const planar = new Float32Array(count * chCount);
    for (let ch = 0; ch < chCount; ch++) {
      planar.set(audioBuf.getChannelData(ch).subarray(offset, offset + count), ch * count);
    }
    const audioData = new AudioData({
      format: 'f32-planar', sampleRate: sr, numberOfFrames: count,
      numberOfChannels: chCount, timestamp: Math.round((offset / sr) * 1e6), data: planar
    });
    encoder.encode(audioData);
    audioData.close();
  }
  await encoder.flush();
  encoder.close();
  return true;
}

function seekVideoExact(videoEl, sec) {
  return new Promise(resolve => {
    const target = clamp(sec, 0, Math.max(0, (videoEl.duration || 0) - 0.03));
    if (Math.abs(videoEl.currentTime - target) < 0.015) return resolve();
    const onSeeked = () => { videoEl.removeEventListener('seeked', onSeeked); resolve(); };
    videoEl.addEventListener('seeked', onSeeked);
    videoEl.currentTime = target;
  });
}

async function exportMp41080p() {
  if (state.isExporting) return;
  stopPlayback();

  const overlay = document.getElementById('exportOverlay');
  const fill = document.getElementById('exportProgressFill');
  const txt = document.getElementById('exportProgressText');
  const statusEl = document.getElementById('exportStatus');
  const btn = document.getElementById('btnExportMp4');

  const Mp4MuxerLib = window.Mp4Muxer;
  if (typeof VideoEncoder === 'undefined' || !Mp4MuxerLib) {
    statusEl.textContent = '⚠️ Trình duyệt chưa hỗ trợ WebCodecs/MP4 Muxer. Vui lòng mở bằng Chrome mới nhất.';
    return;
  }

  const fps = parseInt(document.getElementById('exportFpsSelect').value, 10) || 30;
  const bitrate = parseInt(document.getElementById('exportBitrateSelect').value, 10) || 8000000;
  const vConfig = await pickSupportedH264Config(fps, bitrate);
  if (!vConfig) {
    statusEl.textContent = '⚠️ Không tìm thấy cấu hình H.264 1080×1920 khả dụng trên thiết bị này.';
    return;
  }

  state.isExporting = true;
  btn.disabled = true;
  overlay.classList.remove('hidden');
  fill.style.width = '0%';

  try {
    txt.textContent = 'Bước 1/3: Trộn âm thanh chuẩn Broadcast...';
    let mixedAudio = null;
    let includeAudio = false;
    try {
      mixedAudio = await renderMixedAudioOffline(state.totalDuration);
      if (mixedAudio && typeof AudioEncoder !== 'undefined') {
        const sup = await AudioEncoder.isConfigSupported({
          codec: 'mp4a.40.2', numberOfChannels: mixedAudio.numberOfChannels,
          sampleRate: mixedAudio.sampleRate, bitrate: 128000
        });
        includeAudio = !!(sup && sup.supported);
      }
    } catch (e) { includeAudio = false; }

    const target = new Mp4MuxerLib.ArrayBufferTarget();
    const muxerOpts = {
      target,
      video: { codec: 'avc', width: W, height: H },
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset'
    };
    if (includeAudio && mixedAudio) {
      muxerOpts.audio = { codec: 'aac', numberOfChannels: mixedAudio.numberOfChannels, sampleRate: mixedAudio.sampleRate };
    }
    const muxer = new Mp4MuxerLib.Muxer(muxerOpts);

    let encErr = null;
    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: e => { encErr = e; }
    });
    videoEncoder.configure(vConfig);

    const totalFrames = Math.ceil(state.totalDuration * fps);
    const frameDurUs = Math.round(1e6 / fps);

    for (let f = 0; f < totalFrames; f++) {
      if (encErr) throw encErr;
      const t = f / fps;
      if (state.earthVideoEl && t < state.earthIntroDur) {
        await seekVideoExact(state.earthVideoEl, t);
      }
      renderFrameAtTime(t);

      const frame = new VideoFrame(canvas, { timestamp: f * frameDurUs, duration: frameDurUs });
      videoEncoder.encode(frame, { keyFrame: (f % (fps * 2)) === 0 });
      frame.close();

      while (videoEncoder.encodeQueueSize > 8) await sleep(10);

      if (f % 4 === 0 || f === totalFrames - 1) {
        const pct = Math.round(((f + 1) / totalFrames) * 100);
        fill.style.width = `${pct}%`;
        txt.textContent = `Bước 2/3: Render 1080×1920 @ ${fps}FPS (${pct}%)`;
        await sleep(0);
      }
    }

    txt.textContent = 'Bước 3/3: Đóng gói MP4 Fast-Start & AAC...';
    await videoEncoder.flush();
    videoEncoder.close();

    if (includeAudio && mixedAudio) {
      await encodeAudioBufferToAac(mixedAudio, muxer);
    }

    muxer.finalize();
    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    const filename = `bds_map_v2.1_1080p_${fps}fps_${Date.now().toString().slice(-4)}.mp4`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 20000);

    const mb = (blob.size / (1024 * 1024)).toFixed(2);
    statusEl.innerHTML = `✅ Đã xuất xong <b>${filename}</b> (${mb} MB • 1080×1920 • ${fps} FPS • H.264${includeAudio ? ' + AAC' : ''}).`;
    showToast(`Đã tải xong ${filename} (${mb} MB)!`);
  } catch (err) {
    statusEl.textContent = `⚠️ Lỗi xuất MP4: ${err.message || err}`;
    showToast('Lỗi xuất MP4: ' + (err.message || err));
  } finally {
    state.isExporting = false;
    btn.disabled = false;
    overlay.classList.add('hidden');
    seekToTime(0);
  }
}

/* ==========================================================================
   WIRE UP DOM EVENTS & BOOT
   ========================================================================== */
function captureEarthFreezeFrame() {
  if (!state.earthVideoEl) return;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const sw = state.earthVideoEl.videoWidth, sh = state.earthVideoEl.videoHeight;
  const sRatio = sw / sh, dRatio = W / H;
  let sx = 0, sy = 0, cw = sw, ch = sh;
  if (sRatio > dRatio) { cw = sh * dRatio; sx = (sw - cw) * 0.5; }
  else { ch = sw / dRatio; sy = (sh - ch) * 0.5; }
  g.drawImage(state.earthVideoEl, sx, sy, cw, ch, 0, 0, W, H);
  state.mapImage = c;
  renderFrameAtTime(state.currentTime);
  showToast('Đã khóa khung hình bản đồ nền chuẩn nét!');
}

document.addEventListener('DOMContentLoaded', () => {
  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    };
  });

  // Tool strip
  document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.onclick = () => setToolActive(btn.dataset.tool);
  });

  document.getElementById('btnFinishDraw').onclick = finishDraftLayer;
  document.getElementById('btnUndoPoint').onclick = () => {
    state.draftPoints.pop();
    updateDrawBar();
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('btnCancelDraw').onclick = () => {
    state.draftPoints = [];
    updateDrawBar();
    renderFrameAtTime(state.currentTime);
  };

  // Queue controls
  document.getElementById('btnSkipQueueStep').onclick = advanceQueueStep;
  document.getElementById('btnExitQueue').onclick = () => exitStepQueue(false);

  // JSON Script Controls
  document.getElementById('btnLoadSampleJson').onclick = () => {
    document.getElementById('jsonScriptInput').value = JSON.stringify(SAMPLE_JSON, null, 2);
    showToast('Đã điền sẵn JSON kịch bản mẫu!');
  };
  document.getElementById('btnApplyJson').onclick = applyJsonScript;
  document.getElementById('btnCopyVoiceText').onclick = async () => {
    let voices = state.lastLoadedVoices;
    try {
      const raw = document.getElementById('jsonScriptInput').value.trim();
      if (raw) {
        const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
        const p = JSON.parse(cleaned);
        const arr = Array.isArray(p.steps) ? p.steps : (Array.isArray(p) ? p : []);
        if (arr.length) voices = arr.map(s => s.voice).filter(Boolean);
      }
    } catch (e) {}
    if (!voices.length) {
      showToast('Không tìm thấy trường "voice" trong JSON!');
      return;
    }
    const text = voices.join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast('Đã copy lời thoại sạch để dán vào ElevenLabs!');
    } catch (e) {
      document.getElementById('jsonStatus').textContent = text;
      showToast('Đã hiện lời thoại bên dưới để bạn sao chép!');
    }
  };

  document.getElementById('btnSafeZone').onclick = e => {
    state.showSafeZone = !state.showSafeZone;
    e.currentTarget.classList.toggle('active', state.showSafeZone);
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('btnDemoReset').onclick = loadDemoProject;

  // Playback
  document.getElementById('btnPlayPause').onclick = () => state.isPlaying ? stopPlayback() : startPlayback();
  document.getElementById('seekBar').oninput = e => {
    stopPlayback();
    seekToTime(parseFloat(e.target.value));
  };

  // Google Earth Video Upload
  document.getElementById('inputEarthVideo').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    if (state.earthVideoUrl) URL.revokeObjectURL(state.earthVideoUrl);
    state.earthVideoUrl = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.src = state.earthVideoUrl;
    vid.muted = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    await new Promise(res => { vid.onloadeddata = res; });
    state.earthVideoEl = vid;
    const defaultIntro = Math.min(3.5, vid.duration || 3.0);
    state.earthIntroDur = parseFloat(defaultIntro.toFixed(1));
    const rng = document.getElementById('earthIntroDur');
    rng.max = Math.min(12, vid.duration || 10).toFixed(1);
    rng.value = state.earthIntroDur;
    document.getElementById('earthDurVal').textContent = state.earthIntroDur + 's';
    document.getElementById('earthVideoLabel').textContent = '✅ ' + file.name;
    document.getElementById('earthVideoControls').classList.remove('hidden');

    await seekVideoExact(vid, state.earthIntroDur);
    captureEarthFreezeFrame();
    seekToTime(0);
  };

  document.getElementById('earthIntroDur').oninput = async e => {
    state.earthIntroDur = parseFloat(e.target.value);
    document.getElementById('earthDurVal').textContent = state.earthIntroDur.toFixed(1) + 's';
    if (state.earthVideoEl) {
      await seekVideoExact(state.earthVideoEl, state.earthIntroDur);
      captureEarthFreezeFrame();
    }
  };
  document.getElementById('btnCaptureFreeze').onclick = async () => {
    if (!state.earthVideoEl) return;
    await seekVideoExact(state.earthVideoEl, state.earthIntroDur);
    captureEarthFreezeFrame();
  };
  document.getElementById('btnClearEarth').onclick = () => {
    state.earthVideoEl = null;
    state.earthIntroDur = 0;
    document.getElementById('earthVideoControls').classList.add('hidden');
    document.getElementById('earthVideoLabel').textContent = '📂 Chọn video Google Earth (.mp4 / .mov)';
    renderFrameAtTime(state.currentTime);
  };

  // Static Satellite Image Upload
  document.getElementById('inputMapImage').onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      state.mapImage = img;
      document.getElementById('mapImageLabel').textContent = '✅ ' + file.name;
      renderFrameAtTime(state.currentTime);
      showToast('Đã nạp ảnh bản đồ vệ tinh!');
    };
    img.src = URL.createObjectURL(file);
  };

  document.getElementById('mapDimRange').oninput = e => {
    state.mapDim = parseFloat(e.target.value);
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('mapContrastRange').oninput = e => {
    state.mapContrast = parseFloat(e.target.value);
    renderFrameAtTime(state.currentTime);
  };

  // Audio Upload
  document.getElementById('inputAudioFile').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!state.audioCtx) state.audioCtx = new AC();
      const buf = await file.arrayBuffer();
      state.audioBuffer = await state.audioCtx.decodeAudioData(buf);
      const effDur = parseFloat((state.audioBuffer.duration / state.audioSpeed).toFixed(1));
      state.totalDuration = Math.max(5, effDur);
      document.getElementById('totalDurationInput').value = state.totalDuration;
      document.getElementById('seekBar').max = state.totalDuration;
      document.getElementById('audioFileLabel').textContent = `✅ ${file.name} (${effDur}s)`;
      showToast(`Đã nạp giọng đọc (${effDur}s)!`);
    } catch (err) {
      showToast('Không đọc được file âm thanh này!');
    }
  };

  document.getElementById('audioSpeedSelect').onchange = e => {
    state.audioSpeed = parseFloat(e.target.value) || 1.0;
    if (state.audioBuffer) {
      const effDur = parseFloat((state.audioBuffer.duration / state.audioSpeed).toFixed(1));
      state.totalDuration = Math.max(5, effDur);
      document.getElementById('totalDurationInput').value = state.totalDuration;
      document.getElementById('seekBar').max = state.totalDuration;
    }
  };

  document.getElementById('totalDurationInput').onchange = e => {
    state.totalDuration = clamp(parseFloat(e.target.value) || 20, 5, 120);
    document.getElementById('seekBar').max = state.totalDuration;
    seekToTime(state.currentTime);
  };

  document.getElementById('sfxEnableCheck').onchange = e => { state.sfxEnabled = e.target.checked; };
  document.getElementById('sfxVolRange').oninput = e => { state.sfxVolume = parseFloat(e.target.value); };

  // Tap-to-Sync
  document.getElementById('btnStartTapSync').onclick = () => {
    if (!state.layers.length) { showToast('Hãy vẽ ít nhất 1 lớp trên bản đồ trước!'); return; }
    state.isTapSyncing = true;
    state.tapSyncIndex = 0;
    const tapBtn = document.getElementById('btnTapMark');
    tapBtn.classList.remove('hidden');
    document.getElementById('tapNextName').textContent = state.layers[0].label;
    document.getElementById('syncStatus').textContent = 'Đang phát... Nghe tới đâu bấm nút xanh bên trên tới đó!';
    startPlayback(true);
  };

  document.getElementById('btnTapMark').onclick = () => {
    if (!state.isTapSyncing || state.tapSyncIndex >= state.layers.length) return;
    const cur = state.layers[state.tapSyncIndex];
    cur.startTime = parseFloat(state.currentTime.toFixed(2));
    state.tapSyncIndex++;
    refreshLayerList();
    if (state.tapSyncIndex < state.layers.length) {
      document.getElementById('tapNextName').textContent = state.layers[state.tapSyncIndex].label;
    } else {
      document.getElementById('syncStatus').textContent = '✅ Đã khóa xong toàn bộ nhịp các lớp!';
      document.getElementById('btnTapMark').classList.add('hidden');
      state.isTapSyncing = false;
      showToast('Đã khớp nhịp toàn bộ lớp vẽ với giọng đọc!');
    }
  };

  document.getElementById('btnAutoDistribute').onclick = () => {
    autoDistributeLayers();
    showToast('Đã chia đều thời điểm xuất hiện các lớp!');
  };

  document.getElementById('btnClearLayers').onclick = () => {
    state.layers = [];
    refreshLayerList();
    renderFrameAtTime(state.currentTime);
  };

  document.getElementById('btnAddBadge').onclick = () => {
    const nb = {
      id: uid(), text: '📍 Thông tin mới', sub: 'Kéo thả để né lô đất',
      x: 0.5, y: 0.5, fontSize: 30, bgAlpha: 0.85, accent: '#00e5ff'
    };
    state.badges.push(nb);
    state.selectedBadgeId = nb.id;
    refreshBadgeList();
    renderFrameAtTime(state.currentTime);
  };

  document.getElementById('btnExportMp4').onclick = exportMp41080p;

  // Boot with Demo ready
  loadDemoProject();
});
