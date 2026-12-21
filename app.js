/* ==========================================================================
   BĐS MAP STUDIO v3.1 — Pro Real Estate Map & Finale Video Studio
   - Gemini 3.5 Flash-Lite / 3.5 Flash / 2.5 Flash Auto-Fallback Audio Sync
   - Out-of-order POI Semantic Matching (add Chợ/Trường anytime -> AI finds exact timestamp!)
   - Architectural Leader-Line Callouts (After Effects style angled leader + glass card)
   - Dynamic Spotlight Dimming + Shockwaves + Sparks + Continuous Flycam Drift + Telemetry HUD
   - Cinematic Finale End-Card (Real Land/Sổ Đỏ Photo Ken Burns + 3-Stat Spec Bar + Shimmer CTA + Finale Chime)
   - Organic Cinema SFX Engine + Optional BGM + 1080x1920 @ 30 FPS H.264 + AAC MP4 Fast-Start
   ========================================================================== */

const W = 1080;
const H = 1920;
const EDGE_PAD = 34;

const state = {
  // Background media
  earthVideoEl: null,
  earthVideoUrl: null,
  earthIntroDur: 0,
  mapImage: null,
  spotlightDim: 0.48,
  mapContrast: 1.10,
  spotlightEnabled: true,
  hudEnabled: true,

  // Cinematic Finale End-Card
  finaleEnabled: true,
  finalePhoto: null,
  finaleDuration: 4.0,
  finaleTitle: 'CƠ HỘI SỞ HỮU ĐẤT VEN BIỂN',
  finaleStat1: '150m²',
  finaleStat2: 'Full Thổ Cư',
  finaleStat3: '1,2 Tỷ',
  finaleCta: 'NHẮN "VỊ TRÍ" NHẬN SỔ & ĐỊNH VỊ',

  // Playback & timeline
  totalDuration: 20.0,
  currentTime: 0,
  isPlaying: false,
  rafId: null,
  playStartPerf: 0,
  playStartOffset: 0,

  // Audio & BGM
  audioFileRaw: null,
  audioBuffer: null,
  audioSource: null,
  bgmBuffer: null,
  bgmSource: null,
  audioCtx: null,
  liveSfxBus: null,
  audioSpeed: 1.0,
  sfxEnabled: true,
  sfxVolume: 0.65,
  bgmVolume: 0.14,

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

  // Modal state
  pendingLayerDraft: null,
  editingLayerId: null,
  modalSelectedEmoji: '📍',

  // JSON Guided Drawing Queue
  stepQueue: [],
  queueIndex: -1,
  lastLoadedVoices: [],

  // Tap-to-sync
  isTapSyncing: false,
  tapSyncIndex: 0,

  // Drawn Map Layers & Timed Badges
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
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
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

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function hexToRgba(hex, alpha) {
  const h = (hex || '#00e5ff').replace('#', '');
  const num = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  const r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function getFinaleStartSec() {
  if (!state.finaleEnabled) return state.totalDuration + 10;
  return Math.max(2.0, state.totalDuration - clamp(state.finaleDuration || 4.0, 2.0, Math.max(2.0, state.totalDuration * 0.45)));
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
  if (!raw) { showToast('Vui lòng dán JSON kịch bản trước!'); return; }

  let parsed;
  try {
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    parsed = JSON.parse(cleaned);
  } catch (err) {
    statusEl.textContent = '⚠️ JSON lỗi cú pháp: ' + err.message;
    showToast('JSON bị sai cú pháp!');
    return;
  }

  const badgesArr = Array.isArray(parsed.badges) ? parsed.badges : [];
  const stepsArr = Array.isArray(parsed.steps) ? parsed.steps : (Array.isArray(parsed) ? parsed : []);
  if (!badgesArr.length && !stepsArr.length) {
    statusEl.textContent = '⚠️ JSON không có mảng "badges" hoặc "steps".';
    return;
  }

  // Optional finale block from JSON
  if (parsed.finale && typeof parsed.finale === 'object') {
    if (parsed.finale.title) { state.finaleTitle = parsed.finale.title; document.getElementById('finaleTitleInput').value = state.finaleTitle; }
    if (parsed.finale.stat1) { state.finaleStat1 = parsed.finale.stat1; document.getElementById('finaleStat1').value = state.finaleStat1; }
    if (parsed.finale.stat2) { state.finaleStat2 = parsed.finale.stat2; document.getElementById('finaleStat2').value = state.finaleStat2; }
    if (parsed.finale.stat3) { state.finaleStat3 = parsed.finale.stat3; document.getElementById('finaleStat3').value = state.finaleStat3; }
    if (parsed.finale.cta) { state.finaleCta = parsed.finale.cta; document.getElementById('finaleCtaInput').value = state.finaleCta; }
  } else if (badgesArr.length) {
    // Auto-populate Finale Title & CTA cleanly from JSON badges so Finale is never generic
    const first = badgesArr[0];
    const last = badgesArr[badgesArr.length - 1];
    if (first && first.text) { state.finaleTitle = first.text; document.getElementById('finaleTitleInput').value = state.finaleTitle; }
    if (last && (last.sub || last.text)) { state.finaleCta = (last.sub || last.text).toUpperCase(); document.getElementById('finaleCtaInput').value = state.finaleCta; }
  }

  // Timed Badges (auto hide before Finale so zero overlap!)
  if (badgesArr.length) {
    const mapEnd = Math.max(4, getFinaleStartSec() - 0.3);
    state.badges = badgesArr.map((b, i) => {
      const isTop = b.pos === 'top' || i === 0;
      const isBot = b.pos === 'bottom' || (i === badgesArr.length - 1 && badgesArr.length > 1);
      const defY = isTop ? 0.13 : (isBot ? 0.77 : 0.24);
      const defStart = typeof b.startTime === 'number' ? b.startTime : (isTop ? 0.3 : (isBot ? Math.max(3, mapEnd * 0.55) : Math.max(1.5, mapEnd * 0.28)));
      const defEnd = typeof b.endTime === 'number' ? b.endTime : (isTop ? mapEnd : Math.min(mapEnd, defStart + 5.0));
      return {
        id: uid(),
        text: b.text || '',
        sub: b.sub || '',
        x: typeof b.x === 'number' ? clamp(b.x, 0.1, 0.9) : 0.5,
        y: typeof b.y === 'number' ? clamp(b.y, 0.08, 0.88) : defY,
        fontSize: b.fontSize || (isTop ? 36 : 28),
        bgAlpha: b.bgAlpha ?? 0.84,
        accent: b.accent || (isTop ? '#f59e0b' : (isBot ? '#10b981' : '#00e5ff')),
        startTime: parseFloat(defStart.toFixed(1)),
        endTime: parseFloat(Math.max(defStart + 1.5, defEnd).toFixed(1))
      };
    });
    refreshBadgeList();
  }

  state.lastLoadedVoices = stepsArr.map(s => s.voice).filter(Boolean);

  if (stepsArr.length) {
    state.layers = [];
    refreshLayerList();
    state.stepQueue = stepsArr.map(s => ({
      type: ['plot', 'road', 'poi', 'radar', 'arrow'].includes(s.type) ? s.type : 'poi',
      label: s.label || 'Điểm mới',
      sub: s.sub || '',
      icon: s.icon || '📍',
      color: s.color || '#00e5ff',
      size: s.size || (s.type === 'radar' ? 18 : 14),
      zoom: parseFloat(s.zoom) || 1.4,
      voice: s.voice || ''
    }));
    state.queueIndex = 0;
    activateCurrentQueueStep();
    statusEl.innerHTML = `✅ Đã nạp <b>${badgesArr.length} thẻ chữ</b>, <b>${stepsArr.length} bước chấm</b> & cập nhật cảnh Chốt Cuối.`;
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
  setToolActive(step.type);

  const actionVerb = {
    plot: 'Chấm ≥3 góc khoanh',
    road: 'Chấm dọc đường',
    poi: 'Chạm 1 điểm ghim',
    radar: 'Chạm tâm tạo Radar',
    arrow: 'Chạm điểm đầu → đích'
  }[step.type] || 'Chạm vẽ';

  document.getElementById('queueStepBadge').textContent = `Bước ${state.queueIndex + 1}/${state.stepQueue.length}`;
  document.getElementById('queueStepText').textContent = `${actionVerb}: "${step.label}"`;
  banner.classList.remove('hidden');
}

function advanceQueueStep() {
  if (state.queueIndex < 0) return;
  state.queueIndex++;
  if (state.queueIndex >= state.stepQueue.length) exitStepQueue(true);
  else activateCurrentQueueStep();
}

function exitStepQueue(completed = false) {
  state.stepQueue = [];
  state.queueIndex = -1;
  document.getElementById('queueBanner').classList.add('hidden');
  if (completed) {
    setToolActive('select');
    autoDistributeLayers();
    showToast('✅ Chấm xong! Sang Tab 3 bấm "🤖 AI Nghe Giọng" để khớp camera!');
  }
}

function autoDistributeLayers() {
  if (!state.layers.length) return;
  const start = Math.max(0.4, state.earthIntroDur || 0.4);
  const endBound = state.finaleEnabled ? Math.max(start + 3, getFinaleStartSec() - 0.5) : Math.max(start + 3, state.totalDuration - 1.5);
  const step = (endBound - start) / state.layers.length;
  state.layers.forEach((l, i) => {
    l.startTime = parseFloat((start + i * step).toFixed(2));
    l.duration = parseFloat(Math.max(1.6, step).toFixed(2));
  });
  refreshLayerList();
  renderFrameAtTime(state.currentTime);
}

/* ==========================================================================
   LAYER NAMING MODAL
   ========================================================================== */
function openLayerModal(draftOrLayer, isEdit = false) {
  const modal = document.getElementById('layerModal');
  const titleEl = document.getElementById('modalTitle');
  const lblInp = document.getElementById('modalLabelInput');
  const subInp = document.getElementById('modalSubInput');
  const colInp = document.getElementById('modalColorInput');
  const zoomSel = document.getElementById('modalZoomSelect');
  const iconGrp = document.getElementById('modalIconGroup');

  const typeTitles = {
    plot: '📐 Đặt tên Lô đất',
    road: '🛣️ Đặt tên Tuyến đường',
    poi: '📍 Đặt tên Tiện ích mới',
    radar: '📡 Đặt tên Vòng Radar',
    arrow: '➡️ Đặt tên Mũi tên khoảng cách'
  };
  titleEl.textContent = isEdit ? '✏️ Chỉnh sửa điểm / nét vẽ' : (typeTitles[draftOrLayer.type] || 'Đặt tên lớp mới');
  lblInp.value = isEdit ? (draftOrLayer.label || '') : '';
  subInp.value = isEdit ? (draftOrLayer.sub || '') : '';
  colInp.value = draftOrLayer.color || (draftOrLayer.type === 'plot' ? '#f59e0b' : '#00e5ff');
  zoomSel.value = String(draftOrLayer.cameraZoom || 1.3);
  if (!zoomSel.value) zoomSel.value = '1.3';

  if (draftOrLayer.type === 'poi') {
    iconGrp.classList.remove('hidden');
    state.modalSelectedEmoji = draftOrLayer.icon || '📍';
    document.querySelectorAll('.emoji-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.emoji === state.modalSelectedEmoji);
    });
  } else {
    iconGrp.classList.add('hidden');
  }

  state.pendingLayerDraft = isEdit ? null : draftOrLayer;
  state.editingLayerId = isEdit ? draftOrLayer.id : null;
  modal.classList.remove('hidden');
  setTimeout(() => lblInp.focus(), 60);
}

function closeLayerModal() {
  document.getElementById('layerModal').classList.add('hidden');
  state.pendingLayerDraft = null;
  state.editingLayerId = null;
}

function saveLayerModal() {
  const lbl = document.getElementById('modalLabelInput').value.trim();
  const sub = document.getElementById('modalSubInput').value.trim();
  const color = document.getElementById('modalColorInput').value;
  const zoom = parseFloat(document.getElementById('modalZoomSelect').value) || 1.3;

  if (state.editingLayerId) {
    const l = state.layers.find(x => x.id === state.editingLayerId);
    if (l) {
      l.label = lbl || l.label;
      l.sub = sub;
      l.color = color;
      l.cameraZoom = zoom;
      if (l.type === 'poi') l.icon = state.modalSelectedEmoji;
      refreshLayerList();
      renderFrameAtTime(state.currentTime);
      showToast('Đã cập nhật: ' + l.label);
    }
  } else if (state.pendingLayerDraft) {
    const d = state.pendingLayerDraft;
    const defNames = { plot: 'LÔ ĐẤT', road: 'TUYẾN ĐƯỜNG', poi: 'Tiện ích', radar: 'BÁN KÍNH 2KM', arrow: 'KHOẢNG CÁCH' };
    addNewLayer({
      ...d,
      label: lbl || defNames[d.type] || 'Điểm mới',
      sub,
      color,
      cameraZoom: zoom,
      icon: d.type === 'poi' ? state.modalSelectedEmoji : undefined
    });
  }
  closeLayerModal();
}

/* ==========================================================================
   ACTIVE FOCUS + CONTINUOUS FLYCAM CAMERA
   ========================================================================== */
function getLayerCenter(layer) {
  if (!layer || !layer.points || !layer.points.length) return { x: 0.5, y: 0.5 };
  if (layer.type === 'arrow' && layer.points.length >= 2) {
    return { x: (layer.points[0].x + layer.points[1].x) * 0.5, y: (layer.points[0].y + layer.points[1].y) * 0.5 };
  }
  let sx = 0, sy = 0;
  layer.points.forEach(p => { sx += p.x; sy += p.y; });
  return { x: sx / layer.points.length, y: sy / layer.points.length };
}

function getActiveLayerAtTime(t) {
  if (state.earthVideoEl && t < state.earthIntroDur) return null;
  if (state.finaleEnabled && t >= getFinaleStartSec()) return null;
  const sorted = [...state.layers].sort((a, b) => a.startTime - b.startTime);
  let active = null;
  for (let i = 0; i < sorted.length; i++) {
    if (t >= sorted[i].startTime) active = sorted[i];
  }
  return active;
}

function computeCameraAtTime(t) {
  if (state.earthVideoEl && t < state.earthIntroDur) {
    return { cx: 0.5, cy: 0.5, zoom: 1.0, angle: 0 };
  }
  if (!state.isPlaying && !state.isExporting && (state.tool !== 'select' || state.draggingBadgeId || state.draggingPoiId)) {
    return { cx: 0.5, cy: 0.5, zoom: 1.0, angle: 0 };
  }

  const sorted = [...state.layers].sort((a, b) => a.startTime - b.startTime);
  const finaleStart = getFinaleStartSec();
  if (!sorted.length) {
    const drift = 1.0 + 0.06 * clamp(t / Math.max(1, state.totalDuration), 0, 1);
    return { cx: 0.5, cy: 0.5, zoom: drift, angle: 0 };
  }

  let prev = { cx: 0.5, cy: 0.5, zoom: 1.0, angle: 0 };
  for (let i = 0; i < sorted.length; i++) {
    const l = sorted[i];
    const nextStart = (i + 1 < sorted.length) ? sorted[i + 1].startTime : Math.min(finaleStart, state.totalDuration);
    const segDur = Math.max(1.1, nextStart - l.startTime);
    const baseZoom = parseFloat(l.cameraZoom) || 1.3;
    const c = getLayerCenter(l);
    const transDur = Math.min(0.85, segDur * 0.45);

    if (t < l.startTime) return prev;

    const holdProg = clamp((t - l.startTime) / segDur, 0, 1);
    const liveZoom = baseZoom + holdProg * 0.08;
    const target = {
      cx: clamp(c.x, 0.5 / liveZoom, 1 - 0.5 / liveZoom),
      cy: clamp(c.y, 0.5 / liveZoom, 1 - 0.5 / liveZoom),
      zoom: liveZoom,
      angle: (c.x - 0.5) * 28 // Subtle compass heading response
    };

    if (t >= l.startTime && t < l.startTime + transDur) {
      const k = easeInOutCubic((t - l.startTime) / transDur);
      return {
        cx: lerp(prev.cx, target.cx, k),
        cy: lerp(prev.cy, target.cy, k),
        zoom: lerp(prev.zoom, target.zoom, k),
        angle: lerp(prev.angle, target.angle, k)
      };
    }

    if (t < nextStart) return target;
    prev = target;
  }
  return prev;
}

/* ==========================================================================
   CANVAS RENDERER (1080x1920) — AE CALLOUTS + SPOTLIGHT + FINALE END-CARD
   ========================================================================== */
function drawCoverImage(source, targetCtx = ctx, scaleBoost = 1.0) {
  const sw = source.videoWidth || source.naturalWidth || source.width;
  const sh = source.videoHeight || source.naturalHeight || source.height;
  if (!sw || !sh) return;
  const sRatio = sw / sh;
  const dRatio = W / H;
  let sx = 0, sy = 0, cw = sw, ch = sh;
  if (sRatio > dRatio) { cw = sh * dRatio; sx = (sw - cw) * 0.5; }
  else { ch = sw / dRatio; sy = (sh - ch) * 0.5; }

  targetCtx.save();
  if (scaleBoost !== 1.0) {
    targetCtx.translate(W / 2, H / 2);
    targetCtx.scale(scaleBoost, scaleBoost);
    targetCtx.translate(-W / 2, -H / 2);
  }
  targetCtx.drawImage(source, sx, sy, cw, ch, 0, 0, W, H);
  targetCtx.restore();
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

function drawEmptyPlaceholder() {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#090e1a');
  bg.addColorStop(1, '#111b2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.05)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  ctx.fillStyle = '#f59e0b';
  ctx.font = '900 44px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BĐS MAP STUDIO v3.1', W / 2, H * 0.43);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 28px "Be Vietnam Pro", sans-serif';
  ctx.fillText('Bước 1: Nạp Google Earth & Giọng đọc ở Tab 1', W / 2, H * 0.49);
  ctx.fillText('Bước 2: Dán JSON hoặc chấm điểm ở Tab 2', W / 2, H * 0.53);
}

function renderSpotlightScrim(activeLayer, t) {
  if (!state.spotlightEnabled) return;
  const dimStrength = activeLayer ? state.spotlightDim : 0.14;
  if (!activeLayer) {
    ctx.fillStyle = `rgba(5, 9, 18, ${dimStrength})`;
    ctx.fillRect(0, 0, W, H);
    return;
  }

  const c = getLayerCenter(activeLayer);
  const cx = c.x * W, cy = c.y * H;
  const elapsed = Math.max(0, t - activeLayer.startTime);
  const openK = easeOutCubic(clamp(elapsed / 0.55, 0, 1));
  const innerR = (activeLayer.type === 'radar' ? (activeLayer.radius || 0.25) * W * 0.85 : 175) * openK;
  const outerR = Math.max(innerR + 280, 580);

  const grad = ctx.createRadialGradient(cx, cy, Math.max(10, innerR * 0.45), cx, cy, outerR);
  grad.addColorStop(0, 'rgba(5, 9, 18, 0.0)');
  grad.addColorStop(0.55, `rgba(5, 9, 18, ${dimStrength * 0.68})`);
  grad.addColorStop(1, `rgba(5, 9, 18, ${dimStrength * 1.18})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(130, innerR * 1.45));
  halo.addColorStop(0, hexToRgba(activeLayer.color, 0.24 * openK));
  halo.addColorStop(1, hexToRgba(activeLayer.color, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);
}

/* After Effects style Architectural Leader-Line Callout Card */
function drawCalloutCard(anchorX, anchorY, title, sub, accentColor, isActive = true, elapsed = 99) {
  ctx.save();
  const appear = easeOutCubic(clamp(elapsed / 0.42, 0, 1));
  const fs = isActive ? 27 : 23;
  ctx.font = `800 ${fs}px "Be Vietnam Pro", sans-serif`;
  const w1 = ctx.measureText(title).width;
  let w2 = 0;
  if (sub) {
    ctx.font = `600 ${Math.round(fs * 0.72)}px "Be Vietnam Pro", sans-serif`;
    w2 = ctx.measureText(sub).width;
  }

  const padX = 22, padY = 12;
  const bw = Math.min(W - EDGE_PAD * 2, Math.max(w1, w2) + padX * 2);
  const bh = sub ? (fs * 1.9 + padY * 2) : (fs + padY * 2);

  // Pick smart side (left/right) so leader line stays clean inside canvas
  const goRight = anchorX < W * 0.52;
  const elbowX = anchorX + (goRight ? 42 : -42) * appear;
  const elbowY = anchorY - 56 * appear;
  const shelfX = elbowX + (goRight ? 28 : -28) * appear;

  // Draw glowing angled leader line
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.lineTo(elbowX, elbowY);
  ctx.lineTo(shelfX, elbowY);
  ctx.strokeStyle = accentColor || '#00e5ff';
  ctx.lineWidth = isActive ? 3.5 : 2;
  ctx.shadowColor = accentColor || '#00e5ff';
  ctx.shadowBlur = isActive ? 14 : 4;
  ctx.stroke();

  // Anchor dot
  ctx.beginPath();
  ctx.arc(anchorX, anchorY, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Glass card clamped strictly inside canvas
  let bx = goRight ? shelfX : (shelfX - bw);
  let by = elbowY - bh / 2;
  bx = clamp(bx, EDGE_PAD, W - bw - EDGE_PAD);
  by = clamp(by, EDGE_PAD, H - bh - EDGE_PAD);

  ctx.globalAlpha = appear * (isActive ? 1.0 : 0.85);
  ctx.shadowColor = isActive ? hexToRgba(accentColor, 0.55) : 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = isActive ? 22 : 10;
  drawRoundedRect(ctx, bx, by, bw, bh, 14);
  ctx.fillStyle = isActive ? 'rgba(9, 14, 26, 0.94)' : 'rgba(11, 15, 25, 0.78)';
  ctx.fill();

  // Crisp left accent bar inside card
  ctx.shadowBlur = 0;
  ctx.strokeStyle = hexToRgba(accentColor, isActive ? 0.95 : 0.55);
  ctx.lineWidth = isActive ? 3 : 2;
  ctx.stroke();

  ctx.fillStyle = accentColor || '#00e5ff';
  drawRoundedRect(ctx, bx + 4, by + 8, 6, bh - 16, 3);
  ctx.fill();

  // Text
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${fs}px "Be Vietnam Pro", sans-serif`;
  ctx.fillStyle = '#ffffff';
  const textX = bx + 20;
  const mainY = sub ? (by + bh * 0.36) : (by + bh / 2 + 1);
  ctx.fillText(title, textX, mainY, bw - 30);

  if (sub) {
    ctx.font = `600 ${Math.round(fs * 0.72)}px "Be Vietnam Pro", sans-serif`;
    ctx.fillStyle = accentColor || '#fbbf24';
    ctx.fillText(sub, textX, by + bh * 0.72, bw - 30);
  }
  ctx.restore();
}

function drawShockwavesAndSparks(cx, cy, color, t, elapsed) {
  for (let k = 0; k < 2; k++) {
    const phase = ((t * 1.15 + k * 0.5) % 1);
    const r = 24 + phase * 112;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.globalAlpha = (1 - phase) * 0.78;
    ctx.lineWidth = 5 * (1 - phase) + 1.5;
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.restore();
  }
  if (elapsed < 1.1) {
    const p = elapsed / 1.1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + p * 0.5;
      const dist = 24 + easeOutCubic(p) * 98;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 5 * (1 - p), 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.globalAlpha = 1 - p;
      ctx.fill();
      ctx.restore();
    }
  }
}

function renderLayer(l, t, activeLayer) {
  const isLive = state.isPlaying || state.isExporting;
  if (isLive && t < l.startTime) return;

  const isActive = !activeLayer || activeLayer.id === l.id;
  const dimFactor = (isLive || state.spotlightEnabled) && activeLayer && !isActive ? 0.34 : 1.0;
  const elapsed = isLive ? Math.max(0, t - l.startTime) : 99;
  const prog = clamp(elapsed / 1.15, 0, 1);
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);

  ctx.save();
  ctx.globalAlpha = dimFactor;

  if (l.type === 'plot' && l.points.length >= 3) {
    const pts = l.points.map(p => ({ x: p.x * W, y: p.y * H }));
    ctx.beginPath();
    pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.closePath();

    ctx.fillStyle = hexToRgba(l.color, prog * (isActive ? (0.35 + pulse * 0.16) : 0.18));
    ctx.fill();

    ctx.shadowColor = l.color;
    ctx.shadowBlur = isActive ? 36 : 10;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = (l.size || 10) * (isActive ? 1.25 : 0.9);
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = isActive ? 4 : 2;
    ctx.stroke();

    const c = getLayerCenter(l);
    const cx = c.x * W, cy = c.y * H;
    if (isActive) drawShockwavesAndSparks(cx, cy, l.color, t, elapsed);
    if (l.label) drawCalloutCard(cx, cy, '📌 ' + l.label, l.sub || '', l.color, isActive, elapsed);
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
      let acc = 0, head = pts[0];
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
    ctx.shadowBlur = isActive ? 36 : 12;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = (l.size || 14) * (isActive ? 1.65 : 1.1);
    const head = buildPath();
    ctx.stroke();

    if (isActive) {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.setLineDash([28, 34]);
      ctx.lineDashOffset = -t * 145;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(5, (l.size || 14) * 0.48);
      buildPath();
      ctx.stroke();
      ctx.restore();
    }

    if (prog < 0.99 && prog > 0.02) {
      ctx.beginPath();
      ctx.arc(head.x, head.y, (l.size || 14) * 1.15, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = l.color;
      ctx.shadowBlur = 28;
      ctx.fill();
    }

    if (l.label && prog > 0.25) {
      const mid = pts[Math.floor(pts.length / 2)];
      drawCalloutCard(mid.x, mid.y, '🛣️ ' + l.label, l.sub || '', l.color, isActive, elapsed);
    }
  }

  else if (l.type === 'radar' && l.points.length >= 1) {
    const cx = l.points[0].x * W, cy = l.points[0].y * H;
    const maxR = (l.radius || 0.27) * W * easeOutCubic(prog);

    const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(12, maxR));
    rg.addColorStop(0, hexToRgba(l.color, 0.04));
    rg.addColorStop(0.8, hexToRgba(l.color, isActive ? 0.16 : 0.08));
    rg.addColorStop(1, hexToRgba(l.color, isActive ? 0.36 : 0.16));
    ctx.beginPath();
    ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
    ctx.fillStyle = rg;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.55, 0, Math.PI * 2);
    ctx.strokeStyle = hexToRgba(l.color, 0.35);
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([20, 12]);
    ctx.lineDashOffset = -t * 50;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = isActive ? 6 : 3.5;
    ctx.shadowColor = l.color;
    ctx.shadowBlur = isActive ? 22 : 8;
    ctx.stroke();
    ctx.restore();

    if (isActive) {
      const ang = (t * 2.4) % (Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, ang - 0.85, ang);
      ctx.closePath();
      ctx.fillStyle = hexToRgba(l.color, 0.28);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.5;
      ctx.stroke();
    }

    if (l.label && prog > 0.35) {
      drawCalloutCard(cx, cy - maxR, '📡 ' + l.label, l.sub || '', l.color, isActive, elapsed);
    }
  }

  else if (l.type === 'poi' && l.points.length >= 1) {
    const px = l.points[0].x * W, py = l.points[0].y * H;
    const sc = easeOutBack(clamp(elapsed / 0.45, 0, 1)) * (isActive ? 1.15 : 0.92);

    if (isActive) drawShockwavesAndSparks(px, py, l.color, t, elapsed);

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(sc, sc);
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#09101f';
    ctx.shadowColor = l.color;
    ctx.shadowBlur = isActive ? 28 : 10;
    ctx.fill();
    ctx.lineWidth = isActive ? 6 : 4;
    ctx.strokeStyle = l.color;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.font = '30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(l.icon || '📍', 0, 2);
    ctx.restore();

    if (l.label) {
      drawCalloutCard(px, py - 24, l.label, l.sub || '', l.color, isActive, elapsed);
    }
  }

  else if (l.type === 'arrow' && l.points.length >= 2) {
    const p0 = { x: l.points[0].x * W, y: l.points[0].y * H };
    const p1 = { x: l.points[1].x * W, y: l.points[1].y * H };
    const curX = lerp(p0.x, p1.x, easeInOutCubic(prog));
    const curY = lerp(p0.y, p1.y, easeInOutCubic(prog));

    ctx.save();
    ctx.setLineDash([24, 14]);
    ctx.lineDashOffset = -t * 95;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = (l.size || 12) * (isActive ? 1.25 : 0.9);
    ctx.lineCap = 'round';
    ctx.shadowColor = l.color;
    ctx.shadowBlur = isActive ? 28 : 10;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(curX, curY);
    ctx.stroke();
    ctx.restore();

    const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    const headLen = isActive ? 36 : 26;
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

    if (isActive && prog > 0.85) drawShockwavesAndSparks(p1.x, p1.y, l.color, t, Math.max(0, elapsed - 0.8));

    if (l.label && prog > 0.35) {
      const mx = (p0.x + p1.x) * 0.5, my = (p0.y + p1.y) * 0.5;
      drawCalloutCard(mx, my, '➡️ ' + l.label, l.sub || '', l.color, isActive, elapsed);
    }
  }
  ctx.restore();
}

/* Minimalist Flycam HUD (Top thin progress line + subtle rotating Compass) */
function renderFlycamHud(t, cam) {
  if (!state.hudEnabled) return;
  const pct = clamp(t / Math.max(0.1, state.totalDuration), 0, 1);

  ctx.save();
  // Top thin progress bar
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 0, W, 6);
  const grad = ctx.createLinearGradient(0, 0, W * pct, 0);
  grad.addColorStop(0, '#f59e0b');
  grad.addColorStop(1, '#00e5ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W * pct, 6);

  // Subtle North Compass at top-right (inside safe margin)
  const cx = W - 78, cy = 110;
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8, 12, 22, 0.62)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.rotate(((cam.angle || 0) * Math.PI) / 180);
  // North red needle
  ctx.beginPath();
  ctx.moveTo(0, -20); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath();
  ctx.fillStyle = '#ef4444';
  ctx.fill();
  // South white needle
  ctx.beginPath();
  ctx.moveTo(0, 20); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fill();

  ctx.font = '800 13px "Be Vietnam Pro", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -23);
  ctx.restore();
}

/* ==========================================================================
   CINEMATIC FINALE END-CARD (Real Photo Ken Burns + 3-Stat Bar + Shimmer CTA)
   ========================================================================== */
function renderCinematicFinale(t) {
  if (!state.finaleEnabled) return;
  const fStart = getFinaleStartSec();
  if (t < fStart) return;

  const elapsed = t - fStart;
  const dur = Math.max(1.5, state.totalDuration - fStart);
  const fade = easeOutCubic(clamp(elapsed / 0.55, 0, 1));
  const kbZoom = 1.0 + clamp(elapsed / dur, 0, 1) * 0.12;

  ctx.save();
  ctx.globalAlpha = fade;

  // 1. Background: Real Land/Sổ Đỏ Photo with Ken Burns Zoom OR Deep Frosted Map Scrim
  if (state.finalePhoto) {
    drawCoverImage(state.finalePhoto, ctx, kbZoom);
    // Rich cinema gradient scrim so typography pops effortlessly
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, 'rgba(6, 10, 20, 0.72)');
    scrim.addColorStop(0.45, 'rgba(6, 10, 20, 0.35)');
    scrim.addColorStop(0.75, 'rgba(6, 10, 20, 0.85)');
    scrim.addColorStop(1, 'rgba(6, 10, 20, 0.96)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  } else {
    // Deep cinematic radial blur overlay over the map
    const scrim = ctx.createRadialGradient(W / 2, H * 0.45, 80, W / 2, H * 0.45, H * 0.7);
    scrim.addColorStop(0, 'rgba(8, 13, 25, 0.76)');
    scrim.addColorStop(1, 'rgba(4, 7, 15, 0.95)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  }

  // 2. Decorative Gold Accent Line + Title (inside Safe Zone)
  const titleSlide = (1 - easeOutCubic(clamp(elapsed / 0.55, 0, 1))) * 36;
  const titleY = H * 0.36 + titleSlide;

  ctx.fillStyle = '#f59e0b';
  drawRoundedRect(ctx, W / 2 - 70, titleY - 76, 140, 8, 4);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 48px "Be Vietnam Pro", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 20;
  ctx.fillText(state.finaleTitle || 'ĐẤT NỀN ĐẦU TƯ', W / 2, titleY, W - 96);
  ctx.shadowBlur = 0;

  // 3. Staggered 3-Stat Spec Cards
  const stats = [
    { lbl: 'DIỆN TÍCH', val: state.finaleStat1, col: '#f59e0b' },
    { lbl: 'PHÁP LÝ', val: state.finaleStat2, col: '#00e5ff' },
    { lbl: 'MỨC GIÁ', val: state.finaleStat3, col: '#10b981' }
  ];
  const cardW = 304, cardH = 152, gap = 24;
  const totalW = cardW * 3 + gap * 2;
  const startX = (W - totalW) / 2;
  const cardsY = H * 0.46;

  stats.forEach((st, idx) => {
    const stProg = easeOutBack(clamp((elapsed - 0.18 - idx * 0.14) / 0.48, 0, 1));
    if (stProg <= 0.01) return;
    const x = startX + idx * (cardW + gap);
    const y = cardsY;

    ctx.save();
    ctx.translate(x + cardW / 2, y + cardH / 2);
    ctx.scale(stProg, stProg);
    ctx.translate(-(x + cardW / 2), -(y + cardH / 2));

    drawRoundedRect(ctx, x, y, cardW, cardH, 22);
    ctx.fillStyle = 'rgba(13, 20, 36, 0.88)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(st.col, 0.85);
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(st.lbl, x + cardW / 2, y + 46);

    ctx.font = '900 36px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = st.col;
    ctx.fillText(st.val || '—', x + cardW / 2, y + 102, cardW - 28);
    ctx.restore();
  });

  // 4. Shimmering Glowing CTA Pill (above TikTok bottom caption Safe Zone!)
  const ctaProg = easeOutBack(clamp((elapsed - 0.55) / 0.5, 0, 1));
  if (ctaProg > 0.01) {
    const ctaW = W - 110, ctaH = 114;
    const ctaX = (W - ctaW) / 2, ctaY = H * 0.65;

    ctx.save();
    ctx.translate(W / 2, ctaY + ctaH / 2);
    ctx.scale(ctaProg, ctaProg);
    ctx.translate(-W / 2, -(ctaY + ctaH / 2));

    // Outer glow
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 32;
    drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, 57);
    const btnGrad = ctx.createLinearGradient(ctaX, ctaY, ctaX + ctaW, ctaY + ctaH);
    btnGrad.addColorStop(0, '#f59e0b');
    btnGrad.addColorStop(1, '#fb7185');
    ctx.fillStyle = btnGrad;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Animated diagonal light shimmer sweep across button
    ctx.save();
    drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, 57);
    ctx.clip();
    const sweepPos = ((elapsed * 0.75) % 1.4) - 0.2;
    const sx = ctaX + sweepPos * ctaW;
    const shGrad = ctx.createLinearGradient(sx - 90, ctaY, sx + 90, ctaY + ctaH);
    shGrad.addColorStop(0, 'rgba(255,255,255,0)');
    shGrad.addColorStop(0.5, 'rgba(255,255,255,0.45)');
    shGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shGrad;
    ctx.fillRect(ctaX, ctaY, ctaW, ctaH);
    ctx.restore();

    ctx.font = '900 34px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = '#090d16';
    ctx.fillText(state.finaleCta || 'NHẮN "VỊ TRÍ" NHẬN SỔ', W / 2, ctaY + ctaH / 2 + 2, ctaW - 56);
    ctx.restore();
  }

  ctx.restore();
}

/* TIMED & EDGE-CLAMPED BADGES */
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

function renderBadges(t) {
  const isLive = state.isPlaying || state.isExporting;
  if (isLive && state.finaleEnabled && t >= getFinaleStartSec()) return;

  state.badges.forEach(b => {
    const st = typeof b.startTime === 'number' ? b.startTime : 0;
    const en = typeof b.endTime === 'number' ? b.endTime : state.totalDuration;
    let alpha = 1, slideY = 0;
    if (isLive) {
      if (t < st || t > en) return;
      const fadeIn = clamp((t - st) / 0.35, 0, 1);
      const fadeOut = clamp((en - t) / 0.35, 0, 1);
      alpha = Math.min(fadeIn, fadeOut);
      slideY = (1 - easeOutCubic(fadeIn)) * 20;
    }

    const box = getBadgeBox(b);
    const fs = b.fontSize || 32;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(0, slideY);
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;

    drawRoundedRect(ctx, box.x, box.y, box.w, box.h, 20);
    ctx.fillStyle = `rgba(10, 14, 24, ${b.bgAlpha ?? 0.85})`;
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
  const color = '#00e5ff';
  ctx.save();
  ctx.strokeStyle = color;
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
  const inEarthIntro = !!(state.earthVideoEl && t < state.earthIntroDur);

  if (!inEarthIntro && !state.mapImage) {
    drawEmptyPlaceholder();
    renderBadges(t);
    renderCinematicFinale(t);
    renderSafeZone();
    return;
  }

  const cam = computeCameraAtTime(t);
  const activeLayer = (state.isPlaying || state.isExporting || state.spotlightEnabled) ? getActiveLayerAtTime(t) : null;

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx * W, -cam.cy * H);

  if (inEarthIntro) {
    drawCoverImage(state.earthVideoEl);
  } else if (state.mapImage) {
    ctx.save();
    ctx.filter = `contrast(${state.mapContrast}) saturate(1.06)`;
    drawCoverImage(state.mapImage);
    ctx.restore();
  }

  if (!inEarthIntro) {
    renderSpotlightScrim(activeLayer, t);
    state.layers.forEach(l => {
      if (!activeLayer || l.id !== activeLayer.id) renderLayer(l, t, activeLayer);
    });
    if (activeLayer) renderLayer(activeLayer, t, activeLayer);
    renderDraftOverlay();
  }
  ctx.restore();

  const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.36, W / 2, H / 2, H * 0.65);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.40)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  renderFlycamHud(t, cam);
  renderBadges(t);
  renderCinematicFinale(t);
  renderSafeZone();
}

/* ==========================================================================
   CANVAS POINTER INTERACTIONS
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
        if (d < 72) {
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

  const inQueue = state.queueIndex >= 0 && state.queueIndex < state.stepQueue.length;
  const qStep = inQueue ? state.stepQueue[state.queueIndex] : null;

  if (state.tool === 'poi') {
    if (inQueue) {
      addNewLayer({ type: 'poi', label: qStep.label, sub: qStep.sub, icon: qStep.icon, color: qStep.color, size: qStep.size, cameraZoom: qStep.zoom, voice: qStep.voice, points: [pt] });
      advanceQueueStep();
    } else {
      openLayerModal({ type: 'poi', color: '#34d399', size: 14, cameraZoom: 1.55, points: [pt] }, false);
    }
    return;
  }
  if (state.tool === 'radar') {
    if (inQueue) {
      addNewLayer({ type: 'radar', label: qStep.label, sub: qStep.sub, color: qStep.color, size: qStep.size, cameraZoom: 1.05, voice: qStep.voice, points: [pt], radius: 0.27 });
      advanceQueueStep();
    } else {
      openLayerModal({ type: 'radar', color: '#fbbf24', size: 18, cameraZoom: 1.05, points: [pt], radius: 0.27 }, false);
    }
    return;
  }
  if (state.tool === 'arrow') {
    state.draftPoints.push(pt);
    updateDrawBar();
    if (state.draftPoints.length === 2) finishDraftLayer();
    else renderFrameAtTime(state.currentTime);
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
    ? Math.min(getFinaleStartSec() - 1.5, Math.max(...state.layers.map(l => l.startTime)) + 2.2)
    : Math.max(0.4, state.earthIntroDur || 0.4);
  const layer = {
    id: uid(),
    startTime: parseFloat(Math.max(0.3, baseStart).toFixed(2)),
    duration: 3.0,
    sub: '',
    voice: '',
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
  if (state.draftPoints.length < minPts) { showToast(`Cần ít nhất ${minPts} điểm!`); return; }
  const ptsCopy = [...state.draftPoints];
  state.draftPoints = [];
  updateDrawBar();

  const inQueue = state.queueIndex >= 0 && state.queueIndex < state.stepQueue.length;
  if (inQueue) {
    const qStep = state.stepQueue[state.queueIndex];
    addNewLayer({
      type: state.tool, label: qStep.label, sub: qStep.sub, color: qStep.color,
      size: qStep.size, cameraZoom: qStep.zoom, voice: qStep.voice, points: ptsCopy
    });
    advanceQueueStep();
  } else {
    const defColor = state.tool === 'plot' ? '#f59e0b' : (state.tool === 'arrow' ? '#38bdf8' : '#00e5ff');
    openLayerModal({ type: state.tool, color: defColor, size: 14, cameraZoom: 1.35, points: ptsCopy }, false);
  }
}

function updateDrawBar() {
  const bar = document.getElementById('activeDrawActions');
  const txt = document.getElementById('drawStatusText');
  const hint = document.getElementById('drawHint');
  const hints = {
    select: '',
    plot: 'Chấm ≥3 góc lô đất rồi bấm "Xong nét"',
    road: 'Chấm dọc tuyến đường rồi bấm "Xong nét"',
    poi: 'Chạm 1 điểm trên bản đồ để ghim tiện ích',
    radar: 'Chạm tâm lô đất để tạo vòng Radar',
    arrow: 'Chạm điểm đầu → điểm đích (2 điểm)'
  };
  if (state.tool === 'select') hint.classList.add('hidden');
  else { hint.textContent = hints[state.tool]; hint.classList.remove('hidden'); }
  if (state.draftPoints.length > 0) {
    bar.classList.remove('hidden');
    txt.textContent = `Đã chấm ${state.draftPoints.length} điểm`;
  } else {
    bar.classList.add('hidden');
  }
}

/* ==========================================================================
   UI LISTS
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
        <span>${idx + 1}. ${l.icon || typeIcons[l.type] || '•'} <b>${escapeHtml(l.label)}</b></span>
        <div style="display:flex;gap:5px">
          <button class="btn-ghost btn-xs" data-edit="1">✏️ Sửa</button>
          <button class="btn-danger btn-xs" data-del="1">✕</button>
        </div>
      </div>
      <div class="item-meta">
        <div><label class="lbl">Bắt đầu (s)</label><input type="number" step="0.1" min="0" value="${l.startTime}" data-f="startTime" /></div>
        <div><label class="lbl">Camera Zoom</label><input type="number" step="0.05" min="1" max="2.5" value="${l.cameraZoom || 1.3}" data-f="cameraZoom" /></div>
        <div><label class="lbl">Màu</label><input type="color" value="${l.color}" data-f="color" style="height:28px" /></div>
      </div>
    `;
    div.querySelector('[data-edit]').onclick = () => openLayerModal(l, true);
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
      <input type="text" value="${escapeHtml(b.sub || '')}" placeholder="Dòng phụ (tùy chọn)" data-f="sub" />
      <div class="item-meta">
        <div><label class="lbl">Hiện từ (s)</label><input type="number" step="0.2" min="0" value="${b.startTime ?? 0}" data-f="startTime" /></div>
        <div><label class="lbl">Ẩn lúc (s)</label><input type="number" step="0.2" min="0" value="${b.endTime ?? state.totalDuration}" data-f="endTime" /></div>
        <div><label class="lbl">Cỡ chữ</label><input type="number" min="18" max="64" value="${b.fontSize || 30}" data-f="fontSize" /></div>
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
        b[f] = ['startTime', 'endTime', 'fontSize'].includes(f) ? (parseFloat(inp.value) || 0) : inp.value;
        state.selectedBadgeId = b.id;
        renderFrameAtTime(state.currentTime);
      };
    });
    wrap.appendChild(div);
  });
}

/* ==========================================================================
   GEMINI 3.5 AI AUDIO SYNC (Auto-Fallback + Semantic Out-of-Order Matching!)
   ========================================================================== */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function runGeminiAudioSync() {
  const statusEl = document.getElementById('aiSyncStatus');
  const btn = document.getElementById('btnAiAudioSync');
  const modEl = document.getElementById('geminiModelSelect');
  const apiKey = document.getElementById('geminiApiKeyInput').value.trim();
  const chosenModel = modEl.value;

  if (!apiKey) { statusEl.innerHTML = '⚠️ Vui lòng nhập <b>Gemini API Key</b> trước.'; return; }
  localStorage.setItem('bds_gemini_key', apiKey);
  if (!state.audioFileRaw || !state.audioBuffer) {
    statusEl.innerHTML = '⚠️ Hãy nạp file giọng đọc (.mp3/.wav) ở Tab 1 trước.';
    return;
  }
  if (!state.layers.length) {
    statusEl.innerHTML = '⚠️ Hãy vẽ ít nhất 1 điểm/đường trên bản đồ trước.';
    return;
  }

  btn.disabled = true;
  statusEl.innerHTML = `⏳ Đang gọi <b>${chosenModel}</b> nghe giọng & tự khớp mọi tiện ích...`;

  try {
    const b64 = await fileToBase64(state.audioFileRaw);
    const mime = state.audioFileRaw.type || 'audio/mp3';
    const rawDur = state.audioBuffer.duration;
    const speed = state.audioSpeed || 1.0;
    const effDur = rawDur / speed;
    const introOffset = state.earthVideoEl ? state.earthIntroDur : 0;

    const outline = state.layers.map((l, i) => ({
      index: i,
      type: l.type,
      label: l.label,
      sub: l.sub || '',
      expectedVoice: l.voice || l.label
    }));

    const prompt = `Listen carefully to this Vietnamese real-estate voiceover audio (original audio length: ${rawDur.toFixed(2)}s).
Find the EXACT timestamp (in seconds of the ORIGINAL audio file, from 0.0 to ${rawDur.toFixed(2)}) when the narrator mentions each of these ${outline.length} map features/POIs.
NOTE: The user may have drawn extra POIs (like Chợ, Trường học, Bệnh viện...) out of order — match each item strictly by WHAT the narrator is saying at that exact second, NOT by array index order!
Also identify "finaleStartSec": the timestamp when the narrator starts the closing CTA / price summary (usually the last 3-5 seconds).

Map features:
${JSON.stringify(outline)}

Return ONLY a valid JSON object (no markdown fences):
{
  "items": [ { "index": 0, "audioStartSec": 0.5 } ],
  "finaleStartSec": ${Math.max(2, rawDur - 4.0).toFixed(1)}
}`;

    const payloadBody = JSON.stringify({
      contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mime, data: b64 } }] }],
      generationConfig: { temperature: 0.1, responseMimeType: 'application/json' }
    });

    const candidates = [chosenModel, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash']
      .filter((v, idx, arr) => v && arr.indexOf(v) === idx);

    let data = null;
    let lastErr = '';
    for (let i = 0; i < candidates.length; i++) {
      const m = candidates[i];
      if (i > 0) statusEl.innerHTML = `⏳ Tự chuyển sang <b>${m}</b>...`;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payloadBody });
      if (resp.ok) {
        data = await resp.json();
        if (modEl.value !== m) {
          if (![...modEl.options].some(o => o.value === m)) {
            const opt = document.createElement('option');
            opt.value = m; opt.textContent = m;
            modEl.appendChild(opt);
          }
          modEl.value = m;
        }
        break;
      }
      const errTxt = await resp.text();
      lastErr = `HTTP ${resp.status}: ${errTxt.slice(0, 180)}`;
      const sug = errTxt.match(/models\/(gemini-[a-zA-Z0-9._-]+)/);
      if (resp.status === 404 && sug && sug[1] && !candidates.includes(sug[1])) candidates.splice(i + 1, 0, sug[1]);
      if (resp.status !== 404) break;
    }

    if (!data) throw new Error(lastErr || 'Không gọi được model Gemini phù hợp.');
    const rawText = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text) || '';
    const parsed = JSON.parse(rawText.replace(/```json|```/g, '').trim());
    const items = Array.isArray(parsed.items) ? parsed.items : (Array.isArray(parsed) ? parsed : []);
    if (!items.length) throw new Error('AI không trả về danh sách mốc giây.');

    items.forEach(item => {
      const idx = parseInt(item.index, 10);
      if (!isNaN(idx) && state.layers[idx]) {
        const scaled = (parseFloat(item.audioStartSec) || 0) / speed;
        const clamped = clamp(Math.max(introOffset + 0.1, scaled), 0.1, Math.max(1, effDur - 1.5));
        state.layers[idx].startTime = parseFloat(clamped.toFixed(2));
      }
    });

    // Sort layers chronologically by matched speech timestamp so UI & camera follow exact narration!
    state.layers.sort((a, b) => a.startTime - b.startTime);
    for (let i = 1; i < state.layers.length; i++) {
      if (state.layers[i].startTime < state.layers[i - 1].startTime + 0.5) {
        state.layers[i].startTime = parseFloat((state.layers[i - 1].startTime + 0.6).toFixed(2));
      }
    }

    // Update Finale duration if AI detected closing CTA moment
    if (state.finaleEnabled && typeof parsed.finaleStartSec === 'number') {
      const scaledFinaleStart = parsed.finaleStartSec / speed;
      const calcDur = clamp(effDur - scaledFinaleStart, 2.5, 6.5);
      state.finaleDuration = parseFloat(calcDur.toFixed(1));
      document.getElementById('finaleDurInput').value = state.finaleDuration;
    }

    refreshLayerList();
    renderFrameAtTime(0);
    statusEl.innerHTML = `✅ <b>Đã khớp xong ${state.layers.length} điểm & cảnh Chốt Cuối bằng ${modEl.value}!</b> Bấm <b>▶ Phát</b> kiểm tra ngay.`;
    showToast('AI đã khớp xong toàn bộ tiện ích & chốt cuối!');
  } catch (err) {
    statusEl.innerHTML = `⚠️ Lỗi AI Sync: ${escapeHtml(err.message || err)}`;
    showToast('Lỗi AI Sync: ' + (err.message || err));
  } finally {
    btn.disabled = false;
  }
}

/* ==========================================================================
   ORGANIC CINEMA SFX ENGINE (Warm Filtered Pink Noise + Sub-Bass + Reverb)
   ========================================================================== */
function ensureAudioCtx() {
  if (!state.audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) state.audioCtx = new AC();
  }
  return state.audioCtx;
}

function createSoftReverbNode(ac, duration = 0.75, decay = 2.6) {
  const rate = ac.sampleRate;
  const len = Math.floor(rate * duration);
  const impulse = ac.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, decay);
      const white = Math.random() * 2 - 1;
      lp = lp * 0.72 + white * 0.28;
      d[i] = lp * env;
    }
  }
  const conv = ac.createConvolver();
  conv.buffer = impulse;
  return conv;
}

function buildSfxBus(ac, masterDest) {
  const dry = ac.createGain(); dry.gain.value = 0.85;
  const wet = ac.createGain(); wet.gain.value = 0.38;
  const rev = createSoftReverbNode(ac, 0.78, 2.6);
  dry.connect(masterDest);
  rev.connect(wet);
  wet.connect(masterDest);
  const input = ac.createGain();
  input.connect(dry);
  input.connect(rev);
  return input;
}

function addWarmAirSweep(ac, dest, t, dur, fStart, fPeak, fEnd, qVal, gainVal) {
  const len = Math.max(120, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + w * 0.029;
    b1 = 0.985 * b1 + w * 0.032;
    b2 = 0.950 * b2 + w * 0.048;
    const pink = (b0 + b1 + b2 + w * 0.14) * 0.55;
    const env = Math.pow(Math.sin((i / len) * Math.PI), 1.35);
    d[i] = pink * env;
  }
  const src = ac.createBufferSource(); src.buffer = buf;
  const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = qVal;
  flt.frequency.setValueAtTime(fStart, t);
  flt.frequency.exponentialRampToValueAtTime(fPeak, t + dur * 0.45);
  flt.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + dur * 0.28);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(flt); flt.connect(g); g.connect(dest);
  src.start(t); src.stop(t + dur + 0.04);
}

function addCushionedThud(ac, dest, t, startHz, endHz, dur, gainVal) {
  const osc = ac.createOscillator(), g = ac.createGain();
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 240;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startHz, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(28, endHz), t + dur);
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + 0.022);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(lp); lp.connect(g); g.connect(dest);
  osc.start(t); osc.stop(t + dur + 0.03);
}

function addWarmChime(ac, dest, t, freqs, gainVal) {
  freqs.forEach((hz, idx) => {
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'sine';
    const start = t + idx * 0.055;
    osc.frequency.setValueAtTime(hz, start);
    g.gain.setValueAtTime(0.0005, start);
    g.gain.linearRampToValueAtTime(gainVal * (idx === 0 ? 0.22 : 0.14), start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0004, start + 0.55);
    osc.connect(g); g.connect(dest);
    osc.start(start); osc.stop(start + 0.58);
  });
}

function scheduleOrganicSfx(ac, dest, reverbBus, time, type, vol) {
  if (time < 0 || vol <= 0.01) return;
  const out = reverbBus || dest;
  const v = clamp(vol, 0, 1.4);

  if (type === 'finale') {
    addWarmAirSweep(ac, out, Math.max(0, time - 0.15), 0.5, 160, 880, 220, 1.1, 0.42 * v);
    addCushionedThud(ac, dest, time, 110, 38, 0.4, 0.48 * v);
    addWarmChime(ac, out, time + 0.06, [523.25, 659.25, 783.99, 1046.5], 0.42 * v);
  } else if (type === 'plot') {
    addWarmAirSweep(ac, out, Math.max(0, time - 0.12), 0.36, 140, 680, 130, 1.1, 0.38 * v);
    addCushionedThud(ac, dest, time, 118, 36, 0.34, 0.46 * v);
  } else if (type === 'road' || type === 'arrow') {
    addWarmAirSweep(ac, out, Math.max(0, time - 0.08), 0.48, 180, 1150, 260, 1.3, 0.44 * v);
    addCushionedThud(ac, dest, time, 88, 42, 0.22, 0.24 * v);
  } else if (type === 'radar') {
    addWarmAirSweep(ac, out, time, 0.55, 220, 920, 300, 1.6, 0.32 * v);
    addWarmChime(ac, out, time + 0.05, [392, 587.3], 0.38 * v);
  } else {
    addWarmAirSweep(ac, out, Math.max(0, time - 0.08), 0.26, 260, 980, 280, 1.4, 0.26 * v);
    addCushionedThud(ac, dest, time, 180, 82, 0.14, 0.22 * v);
    addWarmChime(ac, out, time + 0.02, [523.25, 659.25], 0.34 * v);
  }
}

function testOrganicSfx() {
  const ac = ensureAudioCtx();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  if (!state.liveSfxBus) state.liveSfxBus = buildSfxBus(ac, ac.destination);
  const now = ac.currentTime + 0.05;
  scheduleOrganicSfx(ac, ac.destination, state.liveSfxBus, now, 'plot', state.sfxVolume);
  scheduleOrganicSfx(ac, ac.destination, state.liveSfxBus, now + 0.65, 'road', state.sfxVolume);
  scheduleOrganicSfx(ac, ac.destination, state.liveSfxBus, now + 1.35, 'finale', state.sfxVolume);
  showToast('Đang phát thử SFX Điện ảnh + Chime Chốt Cuối...');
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
  const sfxBus = buildSfxBus(oac, master);

  if (state.audioBuffer) {
    const src = oac.createBufferSource();
    src.buffer = state.audioBuffer;
    src.playbackRate.value = state.audioSpeed;
    src.connect(master);
    src.start(0);
  }

  if (state.bgmBuffer && state.bgmVolume > 0.005) {
    const bgmSrc = oac.createBufferSource();
    bgmSrc.buffer = state.bgmBuffer;
    bgmSrc.loop = true;
    const bgmG = oac.createGain();
    bgmG.gain.value = state.bgmVolume;
    bgmSrc.connect(bgmG);
    bgmG.connect(master);
    bgmSrc.start(0, 0, totalDuration);
  }

  if (state.sfxEnabled && state.sfxVolume > 0.01) {
    state.layers.forEach(l => {
      scheduleOrganicSfx(oac, master, sfxBus, l.startTime, l.type, state.sfxVolume);
    });
    if (state.finaleEnabled) {
      scheduleOrganicSfx(oac, master, sfxBus, getFinaleStartSec(), 'finale', state.sfxVolume);
    }
  }
  return await oac.startRendering();
}

/* ==========================================================================
   PLAYBACK & TAP-TO-SYNC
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
  if (state.currentTime >= state.totalDuration - 0.1 || fromTapSync) state.currentTime = 0;
  state.playStartOffset = state.currentTime;
  state.playStartPerf = performance.now();

  if (state.earthVideoEl && state.currentTime < state.earthIntroDur) {
    state.earthVideoEl.currentTime = state.currentTime;
    state.earthVideoEl.play().catch(() => {});
  }

  const ac = ensureAudioCtx();
  if (ac) {
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (!state.liveSfxBus) state.liveSfxBus = buildSfxBus(ac, ac.destination);
    if (state.audioBuffer) {
      try {
        const src = ac.createBufferSource();
        src.buffer = state.audioBuffer;
        src.playbackRate.value = state.audioSpeed;
        src.connect(ac.destination);
        src.start(0, state.currentTime * state.audioSpeed);
        state.audioSource = src;
      } catch (e) {}
    }
    if (state.bgmBuffer && state.bgmVolume > 0.005) {
      try {
        const bSrc = ac.createBufferSource();
        bSrc.buffer = state.bgmBuffer;
        bSrc.loop = true;
        const g = ac.createGain(); g.gain.value = state.bgmVolume;
        bSrc.connect(g); g.connect(ac.destination);
        bSrc.start(0, state.currentTime % state.bgmBuffer.duration);
        state.bgmSource = bSrc;
      } catch (e) {}
    }
  }

  let lastSfxTriggeredIdx = -1;
  let finaleSfxTriggered = false;
  const sortedLayers = [...state.layers].sort((a, b) => a.startTime - b.startTime);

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
    if (state.sfxEnabled && ac && state.liveSfxBus) {
      for (let i = lastSfxTriggeredIdx + 1; i < sortedLayers.length; i++) {
        if (state.currentTime >= sortedLayers[i].startTime && sortedLayers[i].startTime >= state.playStartOffset) {
          scheduleOrganicSfx(ac, ac.destination, state.liveSfxBus, ac.currentTime, sortedLayers[i].type, state.sfxVolume);
          lastSfxTriggeredIdx = i;
        }
      }
      if (state.finaleEnabled && !finaleSfxTriggered && state.currentTime >= getFinaleStartSec() && getFinaleStartSec() >= state.playStartOffset) {
        scheduleOrganicSfx(ac, ac.destination, state.liveSfxBus, ac.currentTime, 'finale', state.sfxVolume);
        finaleSfxTriggered = true;
      }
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
  if (state.audioSource) { try { state.audioSource.stop(); } catch (e) {} state.audioSource = null; }
  if (state.bgmSource) { try { state.bgmSource.stop(); } catch (e) {} state.bgmSource = null; }
  if (state.earthVideoEl && !state.earthVideoEl.paused) state.earthVideoEl.pause();
  document.getElementById('btnPlayPause').textContent = '▶ Phát';
  if (state.isTapSyncing) {
    state.isTapSyncing = false;
    document.getElementById('btnTapMark').classList.add('hidden');
  }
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
    txt.textContent = 'Bước 1/3: Trộn giọng đọc + SFX Điện ảnh + BGM...';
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

    if (includeAudio && mixedAudio) await encodeAudioBufferToAac(mixedAudio, muxer);

    muxer.finalize();
    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    const filename = `bds_map_v3.1_1080p_${fps}fps_${Date.now().toString().slice(-4)}.mp4`;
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
   DOM BOOT & EVENT WIRING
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
  const savedKey = localStorage.getItem('bds_gemini_key');
  if (savedKey) document.getElementById('geminiApiKeyInput').value = savedKey;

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
  document.getElementById('btnUndoPoint').onclick = () => { state.draftPoints.pop(); updateDrawBar(); renderFrameAtTime(state.currentTime); };
  document.getElementById('btnCancelDraw').onclick = () => { state.draftPoints = []; updateDrawBar(); renderFrameAtTime(state.currentTime); };

  // Modal events
  document.querySelectorAll('.emoji-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.modalSelectedEmoji = btn.dataset.emoji;
    };
  });
  document.getElementById('btnModalCancel').onclick = closeLayerModal;
  document.getElementById('btnModalSave').onclick = saveLayerModal;

  // Queue controls
  document.getElementById('btnSkipQueueStep').onclick = advanceQueueStep;
  document.getElementById('btnExitQueue').onclick = () => exitStepQueue(false);

  // JSON controls
  document.getElementById('btnClearJson').onclick = () => { document.getElementById('jsonScriptInput').value = ''; };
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
    if (!voices.length) { showToast('Không tìm thấy trường "voice" trong JSON!'); return; }
    const text = voices.join('\n\n');
    try { await navigator.clipboard.writeText(text); showToast('Đã copy lời thoại sạch để dán vào ElevenLabs!'); }
    catch (e) { document.getElementById('jsonStatus').textContent = text; showToast('Đã hiện lời thoại bên dưới!'); }
  };

  // Top toggles
  document.getElementById('btnSafeZone').onclick = e => {
    state.showSafeZone = !state.showSafeZone;
    e.currentTarget.classList.toggle('active', state.showSafeZone);
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('btnHudToggle').onclick = e => {
    state.hudEnabled = !state.hudEnabled;
    e.currentTarget.classList.toggle('active', state.hudEnabled);
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('btnPreviewMode').onclick = e => {
    state.spotlightEnabled = !state.spotlightEnabled;
    e.currentTarget.classList.toggle('active', state.spotlightEnabled);
    renderFrameAtTime(state.currentTime);
  };

  // Playback
  document.getElementById('btnPlayPause').onclick = () => state.isPlaying ? stopPlayback() : startPlayback();
  document.getElementById('seekBar').oninput = e => { stopPlayback(); seekToTime(parseFloat(e.target.value)); };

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
    document.getElementById('earthVideoLabel').textContent = '✅ ' + file.name.slice(0, 18);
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
    document.getElementById('earthVideoLabel').textContent = '🎬 Video Google Earth';
    renderFrameAtTime(state.currentTime);
  };

  // Static Satellite Image Upload
  document.getElementById('inputMapImage').onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      state.mapImage = img;
      document.getElementById('mapImageLabel').textContent = '✅ ' + file.name.slice(0, 18);
      renderFrameAtTime(state.currentTime);
      showToast('Đã nạp ảnh bản đồ vệ tinh!');
    };
    img.src = URL.createObjectURL(file);
  };

  document.getElementById('spotlightDimRange').oninput = e => {
    state.spotlightDim = parseFloat(e.target.value);
    document.getElementById('spotDimVal').textContent = Math.round(state.spotlightDim * 100) + '%';
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('mapContrastRange').oninput = e => {
    state.mapContrast = parseFloat(e.target.value);
    renderFrameAtTime(state.currentTime);
  };

  // Voiceover Upload
  document.getElementById('inputAudioFile').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    state.audioFileRaw = file;
    try {
      const ac = ensureAudioCtx();
      const buf = await file.arrayBuffer();
      state.audioBuffer = await ac.decodeAudioData(buf);
      const effDur = parseFloat((state.audioBuffer.duration / state.audioSpeed).toFixed(1));
      state.totalDuration = Math.max(5, effDur);
      document.getElementById('totalDurationInput').value = state.totalDuration;
      document.getElementById('seekBar').max = state.totalDuration;
      document.getElementById('audioFileLabel').textContent = `✅ ${file.name} (${effDur}s)`;
      showToast(`Đã khóa thời lượng giọng đọc: ${effDur}s!`);
    } catch (err) {
      showToast('Không đọc được file âm thanh này!');
    }
  };

  // BGM Upload
  document.getElementById('inputBgmFile').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const ac = ensureAudioCtx();
      const buf = await file.arrayBuffer();
      state.bgmBuffer = await ac.decodeAudioData(buf);
      document.getElementById('bgmFileLabel').textContent = '✅ BGM: ' + file.name;
      showToast('Đã nạp nhạc nền!');
    } catch (err) {
      showToast('Không đọc được file nhạc nền!');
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
  document.getElementById('bgmVolRange').oninput = e => { state.bgmVolume = parseFloat(e.target.value); };
  document.getElementById('btnTestSfx').onclick = testOrganicSfx;

  // Finale End-Card controls
  document.getElementById('finaleEnableCheck').onchange = e => {
    state.finaleEnabled = e.target.checked;
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('inputFinalePhoto').onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      state.finalePhoto = img;
      document.getElementById('finalePhotoLabel').textContent = '✅ Ảnh chốt: ' + file.name;
      seekToTime(Math.min(state.totalDuration - 0.5, getFinaleStartSec() + 1.5));
      showToast('Đã nạp ảnh thực tế cho cảnh Chốt Cuối!');
    };
    img.src = URL.createObjectURL(file);
  };
  document.getElementById('finaleDurInput').oninput = e => { state.finaleDuration = parseFloat(e.target.value) || 4.0; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleTitleInput').oninput = e => { state.finaleTitle = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleStat1').oninput = e => { state.finaleStat1 = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleStat2').oninput = e => { state.finaleStat2 = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleStat3').oninput = e => { state.finaleStat3 = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleCtaInput').oninput = e => { state.finaleCta = e.target.value; renderFrameAtTime(state.currentTime); };

  // Gemini AI Sync
  document.getElementById('btnAiAudioSync').onclick = runGeminiAudioSync;

  // Tap-to-Sync
  document.getElementById('btnStartTapSync').onclick = () => {
    if (!state.layers.length) { showToast('Hãy vẽ ít nhất 1 điểm trên bản đồ trước!'); return; }
    state.isTapSyncing = true;
    state.tapSyncIndex = 0;
    document.getElementById('btnTapMark').classList.remove('hidden');
    document.getElementById('tapNextName').textContent = state.layers[0].label;
    document.getElementById('syncStatus').textContent = 'Đang phát... Nghe tới đâu bấm nút xanh tới đó!';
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
      document.getElementById('syncStatus').textContent = '✅ Đã khóa xong toàn bộ nhịp!';
      document.getElementById('btnTapMark').classList.add('hidden');
      state.isTapSyncing = false;
      showToast('Đã khớp nhịp toàn bộ lớp vẽ!');
    }
  };

  document.getElementById('btnAutoDistribute').onclick = () => { autoDistributeLayers(); showToast('Đã chia đều mốc giây!'); };
  document.getElementById('btnClearLayers').onclick = () => { state.layers = []; refreshLayerList(); renderFrameAtTime(state.currentTime); };

  document.getElementById('btnAddBadge').onclick = () => {
    const nb = {
      id: uid(), text: 'Thông tin nổi bật', sub: 'Kéo thả để đặt vị trí',
      x: 0.5, y: 0.25, fontSize: 30, bgAlpha: 0.85, accent: '#00e5ff',
      startTime: 0, endTime: Math.max(2, getFinaleStartSec() - 0.3)
    };
    state.badges.push(nb);
    state.selectedBadgeId = nb.id;
    refreshBadgeList();
    renderFrameAtTime(state.currentTime);
  };

  document.getElementById('btnExportMp4').onclick = exportMp41080p;

  renderFrameAtTime(0);
});
