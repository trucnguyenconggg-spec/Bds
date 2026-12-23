/* ==========================================================================
   BĐS MAP STUDIO v3.9 — Multi-Scenario Real Estate Video Studio
   - Per-Layer Real Photo PiP Pop-up (e.g. Chợ, Trường, Bãi biển -> shows card if uploaded, skips cleanly if none!)
   - Multi-Layer Spotlight Groups (group A/B/C -> 2-3 major roads/POIs light up simultaneously & camera auto-frames bbox!)
   - Adjustable Radar Radius Slider (8% - 48% realtime preview + JSON "radius" support)
   - 4 Opening Hook Layouts (impact | split | minimal | clean) with auto-hide duration
   - Flexible Ending Modes: photo_card (uses real land photo if provided, blurred map if not) | overview_cta | none
   - Scenario Presets + One-Click AI Prompt Builder for v3.2 JSON schema
   - Gemini 3.5 Flash-Lite / 3.5 Flash / 2.5 Flash Auto-Fallback Audio Sync (group-aware!)
   - Organic Cinema SFX Engine + Optional BGM + 1080x1920 @ 30 FPS H.264 + AAC MP4 Fast-Start
   ========================================================================== */

const W = 1080;
const H = 1920;
const EDGE_PAD = 34;

const SCENARIO_PRESETS = {
  coastal: {
    hook: {
      style: 'impact',
      title: '1,2 TỶ CÓ ĐẤT SÁT BIỂN?',
      sub: '150m² • Full thổ cư • Sổ sẵn',
      duration: 3.2,
      color: '#e5b85b'
    },
    badges: [],
    steps: [
      { type: 'plot', label: 'LÔ ĐẤT 150M²', sub: 'Full thổ cư • Đường 5m', color: '#e5b85b', zoom: 1.5, voice: 'Lô đất một trăm năm mươi mét vuông, full thổ cư nằm ngay khu dân cư hiện hữu.' },
      { type: 'road', label: 'QUỐC LỘ 1A', sub: 'Cách vài trăm mét', color: '#4fd1e8', zoom: 1.25, voice: 'Từ trục Quốc lộ một A rẽ vào đường bê tông ô tô chạy thẳng tận đất.' },
      { type: 'radar', label: 'BÁN KÍNH 1KM', sub: 'Đủ tiện ích quanh đất', color: '#f0c76e', radius: 0.28, zoom: 1.05, voice: 'Quanh bán kính một cây số không thiếu thứ gì.' },
      { type: 'poi', icon: '🛒', label: 'Chợ dân sinh', sub: 'Cách 200m', color: '#f07178', zoom: 1.45, pipPos: 'auto', voice: 'Sát bên là khu chợ dân sinh họp mỗi sáng.' },
      { type: 'poi', icon: '🏫', label: 'Trường học', sub: 'Cách 350m', color: '#2dd4a0', zoom: 1.45, pipPos: 'auto', voice: 'Liền kề là trường học, đưa đón con chỉ mất vài phút.' },
      { type: 'arrow', label: 'Ra Bãi Biển • 300m', sub: 'Đi bộ 4 phút', color: '#5eb5f7', zoom: 1.18, voice: 'Chạy thẳng một đường là ra tới bãi biển. Anh chị cần coi sổ và định vị, nhắn chữ vị trí bên dưới em gửi ngay.' }
    ],
    finale: {
      mode: 'photo_card',
      duration: 4.0,
      title: 'THÔNG TIN LÔ ĐẤT',
      stat1: '150m²',
      stat2: 'Full Thổ Cư',
      stat3: '1,2 Tỷ',
      cta: 'NHẮN "VỊ TRÍ" NHẬN SỔ & ĐỊNH VỊ'
    }
  },
  roads_group: {
    hook: {
      style: 'split',
      title: 'KẾT NỐI 3 TRỤC LỚN',
      sub: 'Lô góc • Xe container vào',
      duration: 3.2,
      color: '#4fd1e8'
    },
    badges: [],
    steps: [
      { type: 'plot', label: 'LÔ ĐẤT GÓC', sub: '200m² • 2 mặt tiền', color: '#e5b85b', zoom: 1.45, voice: 'Lô góc hai mặt tiền, diện tích hai trăm mét vuông.' },
      { type: 'road', group: 'A', label: 'TRỤC CHÍNH 1', sub: 'Đường 16m', color: '#4fd1e8', zoom: 1.15, voice: 'Vị trí ăn trọn ba trục đường lớn chạy qua khu dân cư.' },
      { type: 'road', group: 'A', label: 'TRỤC NHÁNH 2', sub: 'Đường nhựa 10m', color: '#2dd4a0', zoom: 1.15, voice: 'Kết nối thẳng tuyến liên xã.' },
      { type: 'road', group: 'A', label: 'ĐƯỜNG VEN BIỂN', sub: 'Đang mở rộng', color: '#f07178', zoom: 1.15, voice: 'Và nối trực tiếp trục ven biển.' },
      { type: 'poi', icon: '🏛️', label: 'UBND & Chợ', sub: 'Tâm điểm 500m', color: '#f0c76e', zoom: 1.35, voice: 'Mọi tiện ích hành chính, chợ búa nằm ngay ngã ba.' }
    ],
    finale: {
      mode: 'overview_cta',
      duration: 3.5,
      title: 'TOÀN CẢNH KẾT NỐI',
      stat1: '200m²',
      stat2: '2 Mặt Tiền',
      stat3: 'Thổ cư',
      cta: 'NHẮN "QUY HOẠCH" XEM BẢN ĐỒ NÉT'
    }
  },
  kcn: {
    hook: {
      style: 'minimal',
      title: 'ĐẤT THỔ CƯ SÁT KCN',
      sub: 'Xây trọ / Ở thực đều ngon',
      duration: 3.0,
      color: '#2dd4a0'
    },
    badges: [],
    steps: [
      { type: 'plot', label: 'ĐẤT XÂY TRỌ', sub: '120m² • Ngang 6m', color: '#e5b85b', zoom: 1.5, voice: 'Lô đất ngang sáu mét, cực hợp xây phòng trọ hoặc nhà ở.' },
      { type: 'radar', label: 'BÁN KÍNH 2KM', sub: 'Phủ kín dân cư', color: '#2dd4a0', radius: 0.36, zoom: 1.05, voice: 'Trong vòng hai cây số dân đã về ở kín đặc.' },
      { type: 'poi', icon: '🏭', label: 'Khu Công Nghiệp', sub: 'Đi làm 5 phút', color: '#4fd1e8', zoom: 1.4, voice: 'Cách cổng khu công nghiệp chỉ năm phút chạy xe máy.' },
      { type: 'poi', icon: '🏥', label: 'Bệnh viện / Y tế', sub: 'Gần trục chính', color: '#f07178', zoom: 1.45, voice: 'Bệnh viện, trường học và chợ đều nằm dọc tuyến này.' }
    ],
    finale: {
      mode: 'photo_card',
      duration: 4.0,
      title: 'LÔ ĐẤT NGANG 6M',
      stat1: '120m²',
      stat2: 'Sổ sẵn',
      stat3: '950 Tr',
      cta: 'NHẮN "GIÁ" NHẬN ĐỊNH VỊ ĐẤT'
    }
  },
  quick15: {
    hook: {
      style: 'clean',
      title: 'ĐẤT ĐẸP • SỔ SẴN',
      sub: 'Chốt nhanh 15 giây',
      duration: 2.5,
      color: '#e5b85b'
    },
    badges: [],
    steps: [
      { type: 'plot', label: 'LÔ ĐẤT CHÍNH', sub: '100m² vuông vức', color: '#e5b85b', zoom: 1.5, voice: 'Lô đất một trăm mét vuông, sổ đỏ cầm tay sang tên ngay.' },
      { type: 'arrow', label: 'Ra đường lớn • 100m', sub: 'Xe 7 chỗ tới cửa', color: '#4fd1e8', zoom: 1.2, voice: 'Cách đường lớn đúng trăm mét. Anh chị quan tâm nhắn tin em gửi sổ.' }
    ],
    finale: {
      mode: 'none',
      duration: 3.0,
      title: 'THÔNG TIN LÔ ĐẤT',
      stat1: '100m²',
      stat2: 'Sổ sẵn',
      stat3: 'Thương lượng',
      cta: 'NHẮN "SỔ" XEM TRỰC TIẾP'
    }
  }
};

const state = {
  // Background media
  earthVideoEl: null,
  earthVideoUrl: null,
  earthIntroDur: 0,
  mapImage: null,
  mapImageName: '',
  spotlightDim: 0.58,
  mapTiltDeg: 22,
  mapContrast: 1.10,
  spotlightEnabled: true,
  hudEnabled: false,
  focusCalloutOnly: true,

  // Global Typography
  fontFamily: 'Be Vietnam Pro',
  defaultTextColor: '#ffffff',

  // Brand Watermark
  wmEnabled: false,
  wmText: '',
  wmPos: 'top-left',

  // Hook settings (4 layouts)
  hookEnabled: true,
  hookStyle: 'impact', // impact | split | minimal | clean
  hookTitle: '1,2 TỶ CÓ ĐẤT SÁT BIỂN?',
  hookSub: '150m² • Full thổ cư',
  hookDuration: 3.2,
  hookColor: '#e5b85b',

  // Flexible Finale End-Card
  finaleMode: 'photo_card', // photo_card | overview_cta | none
  finalePhoto: null,
  finaleDuration: 4.0,
  finaleTitle: 'THÔNG TIN LÔ ĐẤT',
  finaleStat1: '150m²',
  finaleStat2: 'Thổ cư',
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
  audioFallbackEl: null,
  audioFallbackUrl: null,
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
  draggingCalloutId: null,
  dragStartX: 0,
  dragStartY: 0,
  dragMoved: false,
  dragOffsetX: 0,
  dragOffsetY: 0,
  selectedLayerId: null,
  selectedBadgeId: null,
  _screenCallouts: [],
  _renderedCalloutBoxes: [],
  _floatingPins: [],
  _stopAtTime: null,

  // Modal state
  pendingLayerDraft: null,
  editingLayerId: null,
  modalSelectedEmoji: '📍',
  modalTempPhoto: null,
  modalTempPhotoName: '',
  quickPhotoTargetLayerId: null,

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

// Offscreen flat ground canvas for true 3D perspective tilt compositing
const groundCanvas = document.createElement('canvas');
groundCanvas.width = W;
groundCanvas.height = H;
const gCtx = groundCanvas.getContext('2d');

function getPerspectiveParams(tiltDeg) {
  const t = clamp(Number(tiltDeg) || 0, 0, 42);
  if (t < 0.5) return { enabled: false, tiltDeg: 0, topScale: 1, bottomScale: 1, topY: 0, bottomY: H };
  const k = t / 40;
  // Full-bleed trapezoid: top edge stays 100% width (zero black wedges!), foreground expands wider/closer
  const topScale = 1.0;
  const bottomScale = lerp(1.0, 1.62, k);
  const topY = 0;
  const bottomY = H;
  return { enabled: true, tiltDeg: t, topScale, bottomScale, topY, bottomY };
}

function projectGroundPoint(sx, sy, tiltDeg) {
  const p = getPerspectiveParams(tiltDeg);
  if (!p.enabled) return { x: sx, y: sy, scale: 1 };
  const v = clamp(sy / H, 0, 1);
  // Perspective foreshortening curve (stronger compression near horizon top)
  const vp = Math.pow(v, 1.12);
  const outY = lerp(p.topY, p.bottomY, vp);
  const rowScale = lerp(p.topScale, p.bottomScale, v);
  const outX = W / 2 + (sx - W / 2) * rowScale;
  return { x: outX, y: outY, scale: rowScale };
}

function blitTiltedGround(tiltDeg) {
  const p = getPerspectiveParams(tiltDeg);
  if (!p.enabled) {
    ctx.drawImage(groundCanvas, 0, 0);
    return;
  }
  // Overscan scale guarantees zero black edges even during max 3D tilt or orbit rotation
  const overscan = 1.0 + (p.tiltDeg / 40) * 0.22;
  const strips = 180;
  const srcStep = H / strips;
  for (let i = 0; i < strips; i++) {
    const sy0 = i * srcStep;
    const sy1 = (i + 1) * srcStep;
    const v0 = sy0 / H;
    const v1 = sy1 / H;
    const dy0 = lerp(p.topY, p.bottomY, Math.pow(v0, 1.12));
    const dy1 = lerp(p.topY, p.bottomY, Math.pow(v1, 1.12));
    const rowScale = lerp(p.topScale, p.bottomScale, (v0 + v1) * 0.5) * overscan;
    const dw = W * rowScale;
    const dx = (W - dw) * 0.5;
    const dh = Math.max(1.2, dy1 - dy0 + 0.9);
    ctx.drawImage(groundCanvas, 0, sy0, W, srcStep + 0.6, dx, dy0, dw, dh);
  }
  // Subtle atmospheric depth haze at the top horizon (never turns black!)
  const fogK = clamp(p.tiltDeg / 38, 0, 1);
  const fogH = H * lerp(0.06, 0.16, fogK);
  const fog = ctx.createLinearGradient(0, 0, 0, fogH);
  fog.addColorStop(0, `rgba(16, 28, 48, ${0.32 * fogK})`);
  fog.addColorStop(0.55, `rgba(16, 28, 48, ${0.12 * fogK})`);
  fog.addColorStop(1, 'rgba(16, 28, 48, 0)');
  ctx.fillStyle = fog;
  ctx.fillRect(0, 0, W, fogH);
}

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
const canvasFont = (weight, size) => `${weight} ${size}px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2900);
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function hexToRgba(hex, alpha) {
  const h = (hex || '#4fd1e8').replace('#', '');
  const num = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  const r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function getFinaleStartSec() {
  if (state.finaleMode === 'none') return state.totalDuration + 10;
  return Math.max(2.0, state.totalDuration - clamp(state.finaleDuration || 4.0, 2.0, Math.max(2.0, state.totalDuration * 0.45)));
}

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      try { if (img.decode) await img.decode(); } catch (e) {}
      resolve({ img, name: file.name });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Không đọc được ảnh'));
    };
    img.src = url;
  });
}

/* ==========================================================================
   AI PROMPT BUILDER & PRESET LOADER
   ========================================================================== */
function buildAiPromptForScenario() {
  return `Hãy đóng vai chuyên gia kịch bản Reels/TikTok bất động sản đất nền thực chiến.
Từ thông tin lô đất tôi cung cấp bên dưới, trả về DUY NHẤT 1 khối JSON hợp lệ (không thêm chữ giải thích ngoài JSON) theo đúng cấu trúc BĐS Map Studio v3.9:

{
  "hook": {
    "style": "impact",
    "title": "4-7 TỪ GÂY TÒ MÒ / CON SỐ THẬT",
    "sub": "Diện tích • Pháp lý",
    "duration": 3.0,
    "color": "#e5b85b"
  },
  "badges": [],
  "steps": [
    { "type": "plot", "label": "LÔ ĐẤT 150M²", "sub": "Full thổ cư", "color": "#e5b85b", "zoom": 1.5, "voice": "Câu thoại tự nhiên, viết số bằng chữ cho ElevenLabs..." },
    { "type": "road", "group": "A", "label": "TRỤC ĐƯỜNG 1", "sub": "Rộng 12m", "color": "#4fd1e8", "zoom": 1.2, "voice": "..." },
    { "type": "road", "group": "A", "label": "TRỤC ĐƯỜNG 2", "sub": "Nối ra biển", "color": "#2dd4a0", "zoom": 1.2, "voice": "..." },
    { "type": "radar", "label": "BÁN KÍNH 1KM", "sub": "Đủ tiện ích", "color": "#f0c76e", "radius": 0.28, "zoom": 1.05, "voice": "..." },
    { "type": "poi", "icon": "🛒", "label": "Chợ dân sinh", "sub": "Cách 200m", "color": "#f07178", "zoom": 1.45, "pipPos": "auto", "voice": "..." },
    { "type": "arrow", "label": "Bãi biển • 300m", "sub": "Đi bộ 4 phút", "color": "#5eb5f7", "zoom": 1.2, "voice": "..." }
  ],
  "finale": {
    "mode": "photo_card",
    "duration": 4.0,
    "title": "THÔNG TIN LÔ ĐẤT",
    "stat1": "150m²",
    "stat2": "Sổ sẵn",
    "stat3": "1,2 Tỷ",
    "cta": "NHẮN \\"VỊ TRÍ\\" NHẬN SỔ & ĐỊNH VỊ"
  }
}

QUY TẮC:
- "hook.style" chọn 1 trong: "impact" (chữ lớn), "split" (thẻ đôi), "minimal" (thẻ kính gọn), "clean" (chỉ tag nhỏ).
- Nếu có 2-3 đường lớn cần sáng đồng thời, gán cùng "group": "A" (hoặc "B", "C"). Nếu độc lập thì bỏ trống "group".
- "radius" của radar từ 0.12 (nhỏ) đến 0.45 (rộng).
- "finale.mode" chọn 1 trong: "photo_card" (thẻ chốt 3 ô), "overview_cta" (toàn cảnh bản đồ + CTA gọn), "none" (kết tự nhiên).
- Tổng lời thoại ngắn gọn 20-35 giây, giọng thổ địa xem đất thật, KHÔNG dùng từ sáo rỗng như "siêu phẩm", "cơ hội vàng".

THÔNG TIN LÔ ĐẤT THỰC TẾ CỦA TÔI:
- Vị trí: [ĐIỀN ĐỊA CHỈ]
- Diện tích & Pháp lý: [ĐIỀN]
- Đường vào & Trục lớn gần đó: [ĐIỀN]
- Tiện ích gần (chợ, trường, y tế, biển, KCN...): [ĐIỀN]
- Giá bán & CTA: [ĐIỀN]`;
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
  renderSceneStrip();
}

function syncHookInputsToUi() {
  document.getElementById('hookEnableCheck').checked = state.hookEnabled;
  document.getElementById('hookStyleSelect').value = state.hookStyle;
  document.getElementById('hookTitleInput').value = state.hookTitle;
  document.getElementById('hookSubInput').value = state.hookSub;
  document.getElementById('hookDurInput').value = state.hookDuration;
  document.getElementById('hookColorInput').value = state.hookColor;
}

function syncFinaleInputsToUi() {
  document.getElementById('finaleModeSelect').value = state.finaleMode;
  document.getElementById('finaleDurInput').value = state.finaleDuration;
  document.getElementById('finaleTitleInput').value = state.finaleTitle;
  document.getElementById('finaleStat1').value = state.finaleStat1;
  document.getElementById('finaleStat2').value = state.finaleStat2;
  document.getElementById('finaleStat3').value = state.finaleStat3;
  document.getElementById('finaleCtaInput').value = state.finaleCta;
  updateFinaleUiVisibility();
}

function updateFinaleUiVisibility() {
  const mode = state.finaleMode;
  document.getElementById('finalePhotoWrap').classList.toggle('hidden', mode !== 'photo_card');
  document.getElementById('finaleCardFields').classList.toggle('hidden', mode !== 'photo_card');
  document.getElementById('finaleCtaField').classList.toggle('hidden', mode === 'none');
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
  if (!badgesArr.length && !stepsArr.length && !parsed.hook && !parsed.finale) {
    statusEl.textContent = '⚠️ JSON không có "hook", "badges", "steps" hoặc "finale".';
    return;
  }

  // 1. Hook block (optional)
  if (parsed.hook && typeof parsed.hook === 'object') {
    state.hookEnabled = parsed.hook.enabled !== false;
    if (['impact', 'split', 'minimal', 'clean'].includes(parsed.hook.style)) state.hookStyle = parsed.hook.style;
    if (parsed.hook.title) state.hookTitle = String(parsed.hook.title);
    if (typeof parsed.hook.sub === 'string') state.hookSub = parsed.hook.sub;
    if (typeof parsed.hook.duration === 'number') state.hookDuration = clamp(parsed.hook.duration, 1.2, 8);
    if (parsed.hook.color) state.hookColor = parsed.hook.color;
    syncHookInputsToUi();
  }

  // 2. Finale block (optional — DOES NOT blindly copy Hook question into Finale title!)
  if (parsed.finale && typeof parsed.finale === 'object') {
    if (['photo_card', 'overview_cta', 'none'].includes(parsed.finale.mode)) state.finaleMode = parsed.finale.mode;
    if (typeof parsed.finale.duration === 'number') state.finaleDuration = clamp(parsed.finale.duration, 2, 8);
    if (parsed.finale.title) state.finaleTitle = String(parsed.finale.title);
    if (parsed.finale.stat1) state.finaleStat1 = String(parsed.finale.stat1);
    if (parsed.finale.stat2) state.finaleStat2 = String(parsed.finale.stat2);
    if (parsed.finale.stat3) state.finaleStat3 = String(parsed.finale.stat3);
    if (parsed.finale.cta) state.finaleCta = String(parsed.finale.cta);
    syncFinaleInputsToUi();
  }

  // 3. Timed Badges / Info Chips (supports both "badges" and "chips" in JSON, auto-hides before Finale!)
  const chipsArr = Array.isArray(parsed.chips) ? parsed.chips : [];
  const mergedBadges = [...badgesArr, ...chipsArr];
  if (Array.isArray(parsed.badges) || Array.isArray(parsed.chips)) {
    const mapEnd = Math.max(4, getFinaleStartSec() - 0.3);
    state.badges = mergedBadges.map((b, i) => {
      const isTop = b.pos === 'top' || i === 0;
      const isBot = b.pos === 'bottom' || (i === badgesArr.length - 1 && badgesArr.length > 1);
      const defY = isTop ? 0.14 : (isBot ? 0.76 : 0.25);
      const defStart = typeof b.startTime === 'number' ? b.startTime : (isTop ? 0.3 : (isBot ? Math.max(3, mapEnd * 0.55) : Math.max(1.5, mapEnd * 0.28)));
      const defEnd = typeof b.endTime === 'number' ? b.endTime : (isTop ? Math.min(mapEnd, defStart + 3.5) : Math.min(mapEnd, defStart + 4.8));
      return {
        id: uid(),
        text: b.text || '',
        sub: b.sub || '',
        x: typeof b.x === 'number' ? clamp(b.x, 0.1, 0.9) : 0.5,
        y: typeof b.y === 'number' ? clamp(b.y, 0.08, 0.88) : defY,
        fontSize: b.fontSize || (isTop ? 36 : 28),
        bgAlpha: b.bgAlpha ?? 0.84,
        accent: b.accent || (isTop ? '#e5b85b' : (isBot ? '#2dd4a0' : '#4fd1e8')),
        startTime: parseFloat(defStart.toFixed(1)),
        endTime: parseFloat(Math.max(defStart + 1.2, defEnd).toFixed(1))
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
      color: s.color || '#4fd1e8',
      size: clamp(parseFloat(s.size || s.width) || (s.type === 'radar' ? 18 : (s.type === 'arrow' ? 12 : 14)), 6, 36),
      arrowStyle: ['dashed', 'curved', 'solid'].includes(s.arrowStyle) ? s.arrowStyle : 'dashed',
      radius: typeof s.radius === 'number' ? clamp(s.radius, 0.08, 0.48) : (typeof s.radiusPercent === 'number' ? clamp(s.radiusPercent / 100, 0.08, 0.48) : 0.27),
      zoom: parseFloat(s.zoom) || 1.35,
      camMode: ['zoom_in', 'pan_slide', 'orbit_arc', 'pull_back'].includes(s.camMode) ? s.camMode : 'zoom_in',
      group: ['A', 'B', 'C'].includes(String(s.group || '').toUpperCase()) ? String(s.group).toUpperCase() : (s.group ? 'A' : ''),
      pipPos: ['auto', 'top-right', 'top-left', 'bottom-center'].includes(s.pipPos) ? s.pipPos : 'auto',
      pipSize: ['sm', 'md', 'lg'].includes(s.pipSize) ? s.pipSize : 'md',
      voice: s.voice || ''
    }));
    state.queueIndex = 0;
    activateCurrentQueueStep();
    statusEl.innerHTML = `✅ Đã nạp <b>${stepsArr.length} bước vẽ</b>${parsed.hook ? ' + Hook <b>' + state.hookStyle + '</b>' : ''}${parsed.finale ? ' + Kết <b>' + state.finaleMode + '</b>' : ''}. Chấm lần lượt trên bản đồ!`;
    document.querySelector('.stage-col').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    statusEl.innerHTML = '✅ Đã cập nhật Hook / Thẻ chữ / Chốt cuối từ JSON.';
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

  const grpTag = step.group ? ` [Nhóm ${step.group}]` : '';
  document.getElementById('queueStepBadge').textContent = `Bước ${state.queueIndex + 1}/${state.stepQueue.length}`;
  document.getElementById('queueStepText').textContent = `${actionVerb}: "${step.label}"${grpTag}`;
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
    showToast('✅ Chấm xong! Nạp ảnh PiP (nếu có) ở Tab 2 rồi sang Tab 3 AI Khớp!');
  }
}

/* Distribute timing smartly by group so layers sharing a group start TOGETHER! */
function autoDistributeLayers() {
  if (!state.layers.length) return;
  const start = Math.max(0.4, state.earthIntroDur || 0.4);
  const endBound = state.finaleMode !== 'none'
    ? Math.max(start + 2.5, getFinaleStartSec() - 0.5)
    : Math.max(start + 2.5, state.totalDuration - 1.5);

  // Build ordered timeline units (each unique group counts as 1 unit!)
  const unitKeys = [];
  state.layers.forEach(l => {
    const key = l.group ? ('GRP_' + l.group) : ('ID_' + l.id);
    if (!unitKeys.includes(key)) unitKeys.push(key);
  });

  const step = (endBound - start) / Math.max(1, unitKeys.length);
  const keyTime = {};
  unitKeys.forEach((k, i) => {
    keyTime[k] = parseFloat((start + i * step).toFixed(2));
  });

  state.layers.forEach(l => {
    const key = l.group ? ('GRP_' + l.group) : ('ID_' + l.id);
    l.startTime = keyTime[key];
    l.duration = parseFloat(Math.max(1.5, step).toFixed(2));
  });
  refreshLayerList();
  renderFrameAtTime(state.currentTime);
}

/* ==========================================================================
   LAYER NAMING / EDIT MODAL (PHOTO PiP + RADAR RADIUS + GROUP!)
   ========================================================================== */
function openLayerModal(draftOrLayer, isEdit = false) {
  const modal = document.getElementById('layerModal');
  const titleEl = document.getElementById('modalTitle');
  const lblInp = document.getElementById('modalLabelInput');
  const subInp = document.getElementById('modalSubInput');
  const colInp = document.getElementById('modalColorInput');
  const zoomSel = document.getElementById('modalZoomSelect');
  const camSel = document.getElementById('modalCamModeSelect');
  const grpSel = document.getElementById('modalGroupSelect');
  const delBtn = document.getElementById('btnModalDelete');
  const iconGrp = document.getElementById('modalIconGroup');
  const radGrp = document.getElementById('modalRadiusGroup');
  const radRng = document.getElementById('modalRadiusRange');
  const radVal = document.getElementById('modalRadiusVal');
  const roadWGrp = document.getElementById('modalRoadWidthGroup');
  const roadWRng = document.getElementById('modalRoadWidthRange');
  const roadWVal = document.getElementById('modalRoadWidthVal');
  const arrGrp = document.getElementById('modalArrowStyleGroup');
  const arrSel = document.getElementById('modalArrowStyleSelect');
  const pipPosSel = document.getElementById('modalPipPosSelect');
  const pipSizeSel = document.getElementById('modalPipSizeSelect');
  const photoLbl = document.getElementById('modalPhotoLabel');
  const clearPhotoBtn = document.getElementById('btnModalClearPhoto');

  const typeTitles = {
    plot: '📐 Đặt tên Lô đất',
    road: '🛣️ Đặt tên Tuyến đường',
    poi: '📍 Đặt tên Tiện ích mới',
    radar: '📡 Vòng quét Radar bán kính',
    arrow: '➡️ Mũi tên khoảng cách'
  };
  titleEl.textContent = isEdit ? '✏️ Chỉnh sửa điểm / nét vẽ' : (typeTitles[draftOrLayer.type] || 'Đặt tên lớp mới');
  lblInp.value = isEdit ? (draftOrLayer.label || '') : '';
  subInp.value = isEdit ? (draftOrLayer.sub || '') : '';
  colInp.value = draftOrLayer.color || (draftOrLayer.type === 'plot' ? '#e5b85b' : '#4fd1e8');
  zoomSel.value = String(draftOrLayer.cameraZoom || 1.3);
  if (!zoomSel.value) zoomSel.value = '1.3';
  if (camSel) camSel.value = draftOrLayer.camMode || 'zoom_in';
  grpSel.value = draftOrLayer.group || '';
  if (delBtn) delBtn.classList.toggle('hidden', !isEdit);
  pipPosSel.value = draftOrLayer.pipPos || 'auto';
  pipSizeSel.value = draftOrLayer.pipSize || 'md';

  // Temp photo state
  state.modalTempPhoto = isEdit ? (draftOrLayer.photo || null) : null;
  state.modalTempPhotoName = isEdit ? (draftOrLayer.photoName || '') : '';
  if (state.modalTempPhoto) {
    photoLbl.textContent = '✅ Ảnh: ' + (state.modalTempPhotoName || 'Đã gắn ảnh');
    clearPhotoBtn.classList.remove('hidden');
  } else {
    photoLbl.textContent = '➕ Chọn ảnh (Chợ / Trường / Lô đất...)';
    clearPhotoBtn.classList.add('hidden');
  }
  document.getElementById('modalPhotoInput').value = '';

  if (draftOrLayer.type === 'poi') {
    iconGrp.classList.remove('hidden');
    state.modalSelectedEmoji = draftOrLayer.icon || '📍';
    document.querySelectorAll('.emoji-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.emoji === state.modalSelectedEmoji);
    });
  } else {
    iconGrp.classList.add('hidden');
  }

  if (draftOrLayer.type === 'radar') {
    radGrp.classList.remove('hidden');
    const r = clamp(draftOrLayer.radius || 0.27, 0.08, 0.48);
    radRng.value = r;
    radVal.textContent = Math.round(r * 100) + '%';
  } else {
    radGrp.classList.add('hidden');
  }

  const txtColInp = document.getElementById('modalTextColorInput');
  if (txtColInp) txtColInp.value = draftOrLayer.textColor || state.defaultTextColor || '#ffffff';

  if (draftOrLayer.type === 'road' || draftOrLayer.type === 'arrow') {
    roadWGrp.classList.remove('hidden');
    const defW = draftOrLayer.type === 'arrow' ? 12 : 14;
    const rw = clamp(parseFloat(draftOrLayer.size) || defW, 6, 34);
    roadWRng.value = rw;
    roadWVal.textContent = Math.round(rw) + 'px';
    const rwLbl = document.getElementById('modalRoadWidthLabel');
    if (rwLbl) rwLbl.textContent = draftOrLayer.type === 'arrow' ? '➡️ Độ dày mũi tên' : '🛣️ Độ rộng nét đường';
  } else {
    roadWGrp.classList.add('hidden');
  }

  if (draftOrLayer.type === 'arrow') {
    arrGrp.classList.remove('hidden');
    arrSel.value = draftOrLayer.arrowStyle || 'dashed';
  } else {
    arrGrp.classList.add('hidden');
  }

  state.pendingLayerDraft = isEdit ? null : draftOrLayer;
  stopPlayback();
  state.editingLayerId = isEdit ? draftOrLayer.id : null;
  modal.classList.remove('hidden');
  setTimeout(() => lblInp.focus(), 60);
}

function closeLayerModal() {
  document.getElementById('layerModal').classList.add('hidden');
  state.pendingLayerDraft = null;
  state.editingLayerId = null;
  state.modalTempPhoto = null;
  state.modalTempPhotoName = '';
}

function saveLayerModal() {
  const lbl = document.getElementById('modalLabelInput').value.trim();
  const sub = document.getElementById('modalSubInput').value.trim();
  const color = document.getElementById('modalColorInput').value;
  const textColor = (document.getElementById('modalTextColorInput') && document.getElementById('modalTextColorInput').value) || state.defaultTextColor || '#ffffff';
  const zoom = parseFloat(document.getElementById('modalZoomSelect').value) || 1.3;
  const camMode = document.getElementById('modalCamModeSelect').value || 'zoom_in';
  const group = document.getElementById('modalGroupSelect').value;
  const radius = parseFloat(document.getElementById('modalRadiusRange').value) || 0.27;
  const roadWidth = clamp(parseFloat(document.getElementById('modalRoadWidthRange').value) || 14, 6, 34);
  const arrowStyle = document.getElementById('modalArrowStyleSelect').value || 'dashed';
  const pipPos = document.getElementById('modalPipPosSelect').value;
  const pipSize = document.getElementById('modalPipSizeSelect').value;

  if (state.editingLayerId) {
    const l = state.layers.find(x => x.id === state.editingLayerId);
    if (l) {
      l.label = lbl || l.label;
      l.sub = sub;
      l.color = color;
      l.textColor = textColor;
      l.cameraZoom = zoom;
      l.camMode = camMode;
      l.group = group;
      l.pipPos = pipPos;
      l.pipSize = pipSize;
      l.photo = state.modalTempPhoto;
      l.photoName = state.modalTempPhotoName;
      if (l.type === 'poi') l.icon = state.modalSelectedEmoji;
      if (l.type === 'radar') l.radius = radius;
      if (l.type === 'road' || l.type === 'arrow') l.size = roadWidth;
      if (l.type === 'arrow') l.arrowStyle = arrowStyle;

      // Sync group startTime if assigned to existing group
      if (group) {
        const peer = state.layers.find(x => x.id !== l.id && x.group === group);
        if (peer) l.startTime = peer.startTime;
      }

      refreshLayerList();
      renderFrameAtTime(state.currentTime);
      showToast('Đã cập nhật: ' + l.label);
    }
  } else if (state.pendingLayerDraft) {
    const d = state.pendingLayerDraft;
    const defNames = { plot: 'LÔ ĐẤT', road: 'TUYẾN ĐƯỜNG', poi: 'Tiện ích', radar: 'BÁN KÍNH QUÉT', arrow: 'KHOẢNG CÁCH' };
    const peer = group ? state.layers.find(x => x.group === group) : null;
    addNewLayer({
      ...d,
      label: lbl || defNames[d.type] || 'Điểm mới',
      sub,
      color,
      cameraZoom: zoom,
      camMode,
      group,
      pipPos,
      pipSize,
      photo: state.modalTempPhoto,
      photoName: state.modalTempPhotoName,
      startTime: peer ? peer.startTime : undefined,
      icon: d.type === 'poi' ? state.modalSelectedEmoji : undefined,
      radius: d.type === 'radar' ? radius : undefined,
      textColor,
      size: (d.type === 'road' || d.type === 'arrow') ? roadWidth : d.size,
      arrowStyle: d.type === 'arrow' ? arrowStyle : undefined
    });
  }
  closeLayerModal();
}

/* ==========================================================================
   GROUP-AWARE ACTIVE FOCUS + CONTINUOUS FLYCAM CAMERA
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

function getLayersBounds(layersArr) {
  let minX = 1, minY = 1, maxX = 0, maxY = 0;
  let found = false;
  layersArr.forEach(l => {
    (l.points || []).forEach(p => {
      found = true;
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
      if (l.type === 'radar') {
        const rx = l.radius || 0.27;
        const ry = rx * (W / H);
        minX = Math.min(minX, p.x - rx);
        maxX = Math.max(maxX, p.x + rx);
        minY = Math.min(minY, p.y - ry);
        maxY = Math.max(maxY, p.y + ry);
      }
    });
  });
  if (!found) return { cx: 0.5, cy: 0.5, w: 0.4, h: 0.4 };
  return {
    cx: clamp((minX + maxX) * 0.5, 0.1, 0.9),
    cy: clamp((minY + maxY) * 0.5, 0.1, 0.9),
    w: Math.max(0.12, maxX - minX),
    h: Math.max(0.12, maxY - minY)
  };
}

/* Build chronological focus segments (layers sharing the same group form ONE focus segment!) */
function getTimelineUnits() {
  const sorted = [...state.layers].sort((a, b) => a.startTime - b.startTime);
  const units = [];
  const grpMap = {};

  sorted.forEach(l => {
    if (l.group) {
      if (!grpMap[l.group]) {
        const u = { key: 'GRP_' + l.group, group: l.group, startTime: l.startTime, layers: [l] };
        grpMap[l.group] = u;
        units.push(u);
      } else {
        grpMap[l.group].layers.push(l);
        grpMap[l.group].startTime = Math.min(grpMap[l.group].startTime, l.startTime);
      }
    } else {
      units.push({ key: 'ID_' + l.id, group: '', startTime: l.startTime, layers: [l] });
    }
  });
  units.sort((a, b) => a.startTime - b.startTime);
  return units;
}

function getActiveUnitAtTime(t) {
  if (state.earthVideoEl && t < state.earthIntroDur) return null;
  if (state.finaleMode !== 'none' && t >= getFinaleStartSec()) return null;
  // In final 2s when finaleMode === 'none', show full overview lit up!
  if (state.finaleMode === 'none' && state.totalDuration > 6 && t > state.totalDuration - 2.0) return null;

  const units = getTimelineUnits();
  let active = null;
  for (let i = 0; i < units.length; i++) {
    if (t >= units[i].startTime) active = units[i];
  }
  return active;
}

function computeCameraAtTime(t) {
  if (state.earthVideoEl && t < state.earthIntroDur) {
    return { cx: 0.5, cy: 0.5, zoom: 1.0, angle: 0, rot: 0, tilt: 0 };
  }
  if (!state.isPlaying && !state.isExporting && (state.tool !== 'select' || state.draggingBadgeId || state.draggingPoiId || state.draggingCalloutId)) {
    const editTilt = (state.tool === 'select' && !state.draggingPoiId) ? state.mapTiltDeg : 0;
    return { cx: 0.5, cy: 0.5, zoom: 1.0, angle: 0, rot: 0, tilt: editTilt };
  }

  const units = getTimelineUnits();
  const finaleStart = getFinaleStartSec();
  if (!units.length) {
    const drift = 1.0 + 0.06 * clamp(t / Math.max(1, state.totalDuration), 0, 1);
    return { cx: 0.5, cy: 0.5, zoom: drift, angle: 0, rot: 0, tilt: state.mapTiltDeg };
  }

  // Pull back smoothly to 1.0x wide overview during overview_cta OR final 2s of none mode
  const pullBackStart = state.finaleMode === 'overview_cta'
    ? finaleStart
    : (state.finaleMode === 'none' ? Math.max(2.0, state.totalDuration - 2.0) : 9999);

  let prev = { cx: 0.5, cy: 0.5, zoom: 1.0, angle: 0, rot: 0, tilt: state.mapTiltDeg * 0.65 };
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    const nextStart = (i + 1 < units.length) ? units[i + 1].startTime : Math.min(pullBackStart, state.totalDuration);
    const segDur = Math.max(1.1, nextStart - u.startTime);

    let targetZoom;
    let cx, cy;
    if (u.layers.length > 1) {
      const b = getLayersBounds(u.layers);
      cx = b.cx; cy = b.cy;
      const fitZoom = Math.min(0.76 / b.w, 0.72 / b.h);
      const userAvg = u.layers.reduce((a, x) => a + (parseFloat(x.cameraZoom) || 1.2), 0) / u.layers.length;
      targetZoom = clamp(Math.min(userAvg, fitZoom), 1.02, 1.85);
    } else {
      const l = u.layers[0];
      const c = getLayerCenter(l);
      cx = c.x; cy = c.y;
      targetZoom = parseFloat(l.cameraZoom) || 1.3;
    }

    const transDur = Math.min(0.85, segDur * 0.45);
    if (t < u.startTime) return prev;

    const holdProg = clamp((t - u.startTime) / segDur, 0, 1);
    const camMode = u.layers[0].camMode || 'zoom_in';
    let liveZoom = targetZoom;
    let driftX = 0, driftY = 0, rotDeg = 0;
    const baseTilt = state.mapTiltDeg || 0;
    let targetTilt = baseTilt;

    // For long scenes (>6s), add gentle multi-beat breathing drift so camera never feels frozen
    const isLong = segDur > 6.0;
    const wave = isLong ? Math.sin(holdProg * Math.PI * 2) : 0;

    if (camMode === 'pan_slide') {
      liveZoom = Math.max(1.20, targetZoom + (isLong ? Math.sin(holdProg * Math.PI) * 0.09 : 0));
      driftX = lerp(-0.048, 0.048, easeInOutCubic(holdProg));
      driftY = wave * 0.016;
      rotDeg = lerp(-1.4, 1.4, holdProg);
      targetTilt = clamp(baseTilt + 6, 0, 40);
    } else if (camMode === 'orbit_arc') {
      liveZoom = Math.max(1.22, targetZoom + Math.sin(holdProg * Math.PI) * 0.10);
      driftX = Math.sin(holdProg * Math.PI) * 0.042;
      driftY = (Math.cos(holdProg * Math.PI) - 1) * 0.020;
      rotDeg = lerp(-4.5, 4.5, easeInOutCubic(holdProg));
      targetTilt = clamp(baseTilt + 10, 0, 40);
    } else if (camMode === 'pull_back') {
      liveZoom = Math.max(1.02, lerp(Math.min(1.68, targetZoom + 0.26), Math.max(1.02, targetZoom - 0.12), easeOutCubic(holdProg)));
      targetTilt = lerp(clamp(baseTilt + 8, 0, 40), Math.max(0, baseTilt - 8), easeOutCubic(holdProg));
    } else {
      liveZoom = targetZoom + holdProg * (isLong ? 0.14 : 0.09) + wave * 0.03;
      driftX = wave * 0.022;
      targetTilt = clamp(baseTilt + holdProg * 6, 0, 40);
    }

    const rawCx = cx + driftX;
    const rawCy = cy + driftY;
    const target = {
      cx: clamp(rawCx, 0.5 / liveZoom, 1 - 0.5 / liveZoom),
      cy: clamp(rawCy, 0.5 / liveZoom, 1 - 0.5 / liveZoom),
      zoom: liveZoom,
      angle: (cx - 0.5) * 24,
      rot: rotDeg,
      tilt: targetTilt
    };

    if (t >= u.startTime && t < u.startTime + transDur) {
      const k = easeInOutCubic((t - u.startTime) / transDur);
      return {
        cx: lerp(prev.cx, target.cx, k),
        cy: lerp(prev.cy, target.cy, k),
        zoom: lerp(prev.zoom, target.zoom, k),
        angle: lerp(prev.angle, target.angle, k),
        rot: lerp(prev.rot || 0, target.rot || 0, k),
        tilt: lerp(prev.tilt || 0, target.tilt || 0, k)
      };
    }

    if (t < nextStart) return target;
    prev = target;
  }

  // Pull-back transition to full wide overview
  if (t >= pullBackStart) {
    const k = easeInOutCubic(clamp((t - pullBackStart) / 1.1, 0, 1));
    return {
      cx: lerp(prev.cx, 0.5, k),
      cy: lerp(prev.cy, 0.5, k),
      zoom: lerp(prev.zoom, 1.02, k),
      angle: lerp(prev.angle, 0, k),
      rot: lerp(prev.rot || 0, 0, k),
      tilt: lerp(prev.tilt || 0, Math.max(0, (state.mapTiltDeg || 0) * 0.6), k)
    };
  }
  return prev;
}

/* ==========================================================================
   CANVAS RENDERER (1080x1920)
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

function drawCoverInRect(img, rx, ry, rw, rh, zoom = 1.0) {
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  if (!sw || !sh) return;
  const sRatio = sw / sh;
  const dRatio = rw / rh;
  let sx = 0, sy = 0, cw = sw, ch = sh;
  if (sRatio > dRatio) { cw = sh * dRatio; sx = (sw - cw) * 0.5; }
  else { ch = sw / dRatio; sy = (sh - ch) * 0.5; }
  if (zoom > 1.0) {
    const ncw = cw / zoom, nch = ch / zoom;
    sx += (cw - ncw) * 0.5;
    sy += (ch - nch) * 0.5;
    cw = ncw; ch = nch;
  }
  ctx.drawImage(img, sx, sy, cw, ch, rx, ry, rw, rh);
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

  ctx.fillStyle = '#e5b85b';
  ctx.font = `900 44px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('BĐS MAP STUDIO v3.9', W / 2, H * 0.43);

  ctx.fillStyle = '#94a3b8';
  ctx.font = `600 28px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  ctx.fillText('Bước 1: Nạp Google Earth & Giọng đọc ở Tab 1', W / 2, H * 0.49);
  ctx.fillText('Bước 2: Chọn kịch bản hoặc chấm điểm ở Tab 2', W / 2, H * 0.53);
}

/* Multi-layer aware Spotlight Scrim */
function renderSpotlightScrim(activeUnit, t, c = ctx) {
  if (!state.spotlightEnabled) return;
  const dimStrength = activeUnit ? state.spotlightDim : 0.14;
  if (!activeUnit) {
    c.fillStyle = `rgba(5, 9, 18, ${dimStrength})`;
    c.fillRect(0, 0, W, H);
    return;
  }

  const b = getLayersBounds(activeUnit.layers);
  const cx = b.cx * W, cy = b.cy * H;
  const elapsed = Math.max(0, t - activeUnit.startTime);
  const openK = easeOutCubic(clamp(elapsed / 0.55, 0, 1));
  const spanR = activeUnit.layers.length > 1
    ? Math.max(b.w * W, b.h * H) * 0.62
    : (activeUnit.layers[0].type === 'radar' ? (activeUnit.layers[0].radius || 0.27) * W * 0.92 : 180);

  const innerR = Math.max(120, spanR) * openK;
  const outerR = Math.max(innerR + 280, 600);

  const grad = c.createRadialGradient(cx, cy, Math.max(10, innerR * 0.42), cx, cy, outerR);
  grad.addColorStop(0, 'rgba(5, 9, 18, 0.0)');
  grad.addColorStop(0.55, `rgba(5, 9, 18, ${dimStrength * 0.68})`);
  grad.addColorStop(1, `rgba(5, 9, 18, ${dimStrength * 1.18})`);
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);

  const mainColor = activeUnit.layers[0].color || '#4fd1e8';
  const halo = c.createRadialGradient(cx, cy, 10, cx, cy, Math.max(140, innerR * 1.35));
  halo.addColorStop(0, hexToRgba(mainColor, 0.22 * openK));
  halo.addColorStop(1, hexToRgba(mainColor, 0));
  c.fillStyle = halo;
  c.fillRect(0, 0, W, H);
}


function formatAnimatedDistanceText(text, prog) {
  if (!text || prog >= 0.98) return text;
  // Matches e.g. "300m", "1,2km", "1.5 km", "850 m"
  return String(text).replace(/(\d+(?:[.,]\d+)?)\s*(km|m)/i, (full, numStr, unit) => {
    const usesComma = numStr.includes(',');
    const target = parseFloat(numStr.replace(',', '.'));
    if (!Number.isFinite(target)) return full;
    const cur = target * easeOutCubic(clamp(prog, 0, 1));
    const isKm = unit.toLowerCase() === 'km';
    let formatted = isKm ? cur.toFixed(1) : String(Math.round(cur));
    if (usesComma) formatted = formatted.replace('.', ',');
    return `${formatted}${unit}`;
  });
}

function renderBrandWatermark() {
  if (!state.wmEnabled || !state.wmText || !state.wmText.trim()) return;
  const txt = state.wmText.trim();
  ctx.save();
  ctx.font = `800 22px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  const tw = ctx.measureText(txt).width;
  const bw = Math.min(W - 180, tw + 38);
  const bh = 46;
  const bx = 30;
  const by = state.wmPos === 'bottom-left' ? H - 180 : 34;
  drawRoundedRect(ctx, bx, by, bw, bh, 23);
  ctx.fillStyle = 'rgba(8, 13, 25, 0.62)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tiny glowing dot
  ctx.beginPath();
  ctx.arc(bx + 18, by + bh / 2, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#e5b85b';
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, bx + 32, by + bh / 2 + 1, bw - 44);
  ctx.restore();
}

function queueScreenCallout(mapX, mapY, title, sub, accentColor, isActive = true, elapsed = 99, layerId = null, exitAlpha = 1.0, textColor = null) {
  state._screenCallouts.push({ mapX, mapY, title, sub, accentColor, isActive, elapsed, layerId, exitAlpha, textColor });
}

function queueFloatingPin(mapX, mapY, icon, color, isActive, elapsed, t, layerId) {
  state._floatingPins.push({ mapX, mapY, icon, color, isActive, elapsed, t, layerId });
}

function mapToScreen(mx, my, cam) {
  let dx = (mx - cam.cx * W) * cam.zoom;
  let dy = (my - cam.cy * H) * cam.zoom;
  if (cam.rot) {
    const rad = (cam.rot * Math.PI) / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    const rx = dx * cos - dy * sin;
    const ry = dx * sin + dy * cos;
    dx = rx; dy = ry;
  }
  const flatX = W / 2 + dx;
  const flatY = H / 2 + dy;
  return projectGroundPoint(flatX, flatY, cam.tilt || 0);
}

function renderFloatingPins(cam) {
  if (!state._floatingPins || !state._floatingPins.length) return;
  const hasFocusEdit = !state.isPlaying && !state.isExporting && (state.selectedLayerId || state.draggingCalloutId || state.draggingPoiId);
  const focusId = state.draggingCalloutId || state.draggingPoiId || state.selectedLayerId;

  state._floatingPins.forEach(pin => {
    const scr = mapToScreen(pin.mapX, pin.mapY, cam);
    const isSel = hasFocusEdit && pin.layerId === focusId;
    const dim = hasFocusEdit ? (isSel ? 1.0 : 0.28) : (pin.isActive ? 1.0 : 0.55);
    const bob = Math.sin(pin.t * 4.2) * (pin.isActive ? 6 : 2);
    const pillarH = (pin.isActive ? 92 : 60) * clamp(scr.scale || 1, 0.72, 1.2) + bob;
    const pinY = scr.y - pillarH;
    const sc = easeOutBack(clamp(pin.elapsed / 0.42, 0, 1)) * (pin.isActive || isSel ? 1.12 : 0.88);

    ctx.save();
    ctx.globalAlpha = dim;

    // Ground ellipse glow on tilted map plane
    ctx.beginPath();
    ctx.ellipse(scr.x, scr.y, 26, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(pin.color, 0.28);
    ctx.fill();
    ctx.strokeStyle = pin.color;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Vertical luminous pillar (light beam) rising from ground to upright floating pin
    const beam = ctx.createLinearGradient(scr.x, scr.y, scr.x, pinY);
    beam.addColorStop(0, pin.color);
    beam.addColorStop(1, 'rgba(255,255,255,0.92)');
    ctx.beginPath();
    ctx.moveTo(scr.x, scr.y);
    ctx.lineTo(scr.x, pinY);
    ctx.strokeStyle = beam;
    ctx.lineWidth = isSel || pin.isActive ? 5 : 3;
    ctx.shadowColor = pin.color;
    ctx.shadowBlur = isSel || pin.isActive ? 22 : 8;
    ctx.stroke();

    // Upright floating circular badge (never warped by 3D tilt!)
    ctx.translate(scr.x, pinY);
    ctx.scale(sc, sc);
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#09101f';
    ctx.fill();
    ctx.lineWidth = isSel ? 7 : (pin.isActive ? 5.5 : 3.5);
    ctx.strokeStyle = isSel ? '#ffffff' : pin.color;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.font = '30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pin.icon || '📍', 0, 2);
    ctx.restore();
  });
}

function measureCalloutDims(title, sub, isActive) {
  const fs = isActive ? 26 : 21;
  ctx.save();
  ctx.font = `800 ${fs}px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  const w1 = ctx.measureText(title || '').width;
  let w2 = 0;
  if (sub) {
    ctx.font = `600 ${Math.round(fs * 0.72)}px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    w2 = ctx.measureText(sub).width;
  }
  ctx.restore();
  const padX = 22, padY = 11;
  const bw = Math.min(W - EDGE_PAD * 2, Math.max(w1, w2) + padX * 2);
  const bh = sub ? (fs * 1.9 + padY * 2) : (fs + padY * 2);
  return { fs, bw, bh };
}

function renderScreenCallouts(cam) {
  state._renderedCalloutBoxes = [];
  if (!state._screenCallouts || !state._screenCallouts.length) return;

  const isLive = state.isPlaying || state.isExporting;
  const hasFocusEdit = !isLive && (state.selectedLayerId || state.draggingCalloutId || state.draggingPoiId);
  const focusId = state.draggingCalloutId || state.draggingPoiId || state.selectedLayerId;

  // Compute initial positions for each callout
  const cards = [];
  state._screenCallouts.forEach(item => {
    const isSel = hasFocusEdit && item.layerId === focusId;
    // Smooth fade-out instead of abrupt disappear when switching to a new point!
    const exitFade = (isLive && state.focusCalloutOnly && !item.isActive)
      ? clamp(item.exitAlpha ?? 0, 0, 1)
      : 1.0;
    if (isLive && state.focusCalloutOnly && !item.isActive && exitFade <= 0.02) return;

    const l = state.layers.find(x => x.id === item.layerId);
    const scr = mapToScreen(item.mapX, item.mapY, cam);
    const isPinLayer = l && l.type === 'poi';
    const liftY = isPinLayer ? -95 : -56;
    const ax = clamp(scr.x, EDGE_PAD + 14, W - EDGE_PAD - 14);
    const ay = clamp(scr.y + (isPinLayer ? -22 : 0), EDGE_PAD + 64, H - EDGE_PAD - 44);
    const showSub = (!isLive || item.isActive || !state.focusCalloutOnly) ? (item.sub || '') : '';
    const { fs, bw, bh } = measureCalloutDims(item.title, showSub, item.isActive || isSel);

    const goRight = ax < W * 0.52;
    const offX = (l && typeof l.calloutOffX === 'number') ? l.calloutOffX : 0;
    const offY = (l && typeof l.calloutOffY === 'number') ? l.calloutOffY : 0;

    let bx = (goRight ? (ax + 52) : (ax - 52 - bw)) + offX;
    let by = (ay + liftY - bh / 2) + offY;
    bx = clamp(bx, EDGE_PAD, W - bw - EDGE_PAD);
    by = clamp(by, EDGE_PAD + 56, H - bh - EDGE_PAD - 40);

    cards.push({
      item, l, isSel, ax, ay, bx, by, bw, bh, fs, showSub, exitFade,
      hasManualOffset: (Math.abs(offX) > 2 || Math.abs(offY) > 2)
    });
  });

  // Auto anti-overlap separation pass (repel overlapping cards vertically!)
  cards.sort((a, b) => a.by - b.by);
  const gapY = 12;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < cards.length; i++) {
      for (let j = i + 1; j < cards.length; j++) {
        const A = cards[i], B = cards[j];
        const overlapX = (A.bx < B.bx + B.bw + 8) && (A.bx + A.bw + 8 > B.bx);
        const overlapY = (A.by < B.by + B.bh + gapY) && (A.by + A.bh + gapY > B.by);
        if (overlapX && overlapY) {
          const push = ((A.by + A.bh + gapY) - B.by);
          if (!B.hasManualOffset) {
            B.by = clamp(B.by + push, EDGE_PAD + 56, H - B.bh - EDGE_PAD - 40);
          } else if (!A.hasManualOffset) {
            A.by = clamp(A.by - push, EDGE_PAD + 56, H - A.bh - EDGE_PAD - 40);
          } else {
            B.by = clamp(B.by + push * 0.5, EDGE_PAD + 56, H - B.bh - EDGE_PAD - 40);
          }
        }
      }
    }
  }

  // Draw cards & elastic leader lines (dim unselected during edit/drag for crystal-clear Focus Isolation!)
  cards.forEach(c => {
    const appear = easeOutCubic(clamp(c.item.elapsed / 0.48, 0, 1));
    const dim = hasFocusEdit ? (c.isSel ? 1.0 : 0.25) : 1.0;
    const finalAlpha = appear * dim * (c.exitFade ?? 1.0);
    if (finalAlpha > 0.02) {
      const txtCol = (c.l && c.l.textColor) || c.item.textColor || state.defaultTextColor || '#ffffff';
      drawCalloutBox(c.ax, c.ay, c.bx, c.by, c.bw, c.bh, c.fs, c.item.title, c.showSub, c.item.accentColor, c.item.isActive || c.isSel, finalAlpha, c.isSel, txtCol);
      state._renderedCalloutBoxes.push({ layerId: c.item.layerId, x: c.bx, y: c.by, w: c.bw, h: c.bh, ax: c.ax, ay: c.ay });
    }
  });
}

function drawCalloutBox(ax, ay, bx, by, bw, bh, fs, title, sub, accentColor, isActive, alpha, isSelectedEdit, textColor = '#ffffff') {
  ctx.save();
  ctx.globalAlpha = alpha;

  // Elastic leader line from card edge back to anchor dot
  const cardMidX = bx + bw / 2;
  const cardMidY = by + bh / 2;
  const attachX = ax < cardMidX ? bx : (bx + bw);
  const attachY = cardMidY;
  const elbowX = lerp(ax, attachX, 0.45);
  const elbowY = attachY;

  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(elbowX, elbowY);
  ctx.lineTo(attachX, attachY);
  ctx.strokeStyle = isSelectedEdit ? '#ffffff' : (accentColor || '#4fd1e8');
  ctx.lineWidth = isSelectedEdit ? 4.5 : (isActive ? 3.5 : 2);
  ctx.shadowColor = accentColor || '#4fd1e8';
  ctx.shadowBlur = isSelectedEdit ? 22 : (isActive ? 14 : 4);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(ax, ay, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Glass card body
  ctx.shadowColor = isSelectedEdit ? '#ffffff' : (isActive ? hexToRgba(accentColor, 0.58) : 'rgba(0,0,0,0.45)');
  ctx.shadowBlur = isSelectedEdit ? 28 : (isActive ? 22 : 10);
  drawRoundedRect(ctx, bx, by, bw, bh, 14);
  ctx.fillStyle = isSelectedEdit ? 'rgba(18, 28, 52, 0.97)' : (isActive ? 'rgba(9, 14, 26, 0.94)' : 'rgba(11, 15, 25, 0.80)');
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = isSelectedEdit ? '#ffffff' : hexToRgba(accentColor, isActive ? 0.96 : 0.55);
  ctx.lineWidth = isSelectedEdit ? 4 : (isActive ? 3 : 2);
  ctx.stroke();

  ctx.fillStyle = accentColor || '#4fd1e8';
  drawRoundedRect(ctx, bx + 4, by + 8, 6, bh - 16, 3);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${fs}px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  ctx.fillStyle = textColor || state.defaultTextColor || '#ffffff';
  const textX = bx + 20;
  const mainY = sub ? (by + bh * 0.36) : (by + bh / 2 + 1);
  ctx.fillText(title, textX, mainY, bw - 30);

  if (sub) {
    ctx.font = `600 ${Math.round(fs * 0.72)}px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    ctx.fillStyle = accentColor || '#f0c76e';
    ctx.fillText(sub, textX, by + bh * 0.72, bw - 30);
  }
  ctx.restore();
}

function drawShockwavesAndSparks(cx, cy, color, t, elapsed, c = ctx) {
  for (let k = 0; k < 2; k++) {
    const phase = ((t * 1.15 + k * 0.5) % 1);
    const r = 24 + phase * 112;
    c.save();
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.strokeStyle = color;
    c.globalAlpha = (1 - phase) * 0.78;
    c.lineWidth = 5 * (1 - phase) + 1.5;
    c.shadowColor = color;
    c.shadowBlur = 16;
    c.stroke();
    c.restore();
  }
  if (elapsed < 1.1) {
    const p = elapsed / 1.1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + p * 0.5;
      const dist = 24 + easeOutCubic(p) * 98;
      c.save();
      c.beginPath();
      c.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 5 * (1 - p), 0, Math.PI * 2);
      c.fillStyle = '#ffffff';
      c.shadowColor = color;
      c.shadowBlur = 12;
      c.globalAlpha = 1 - p;
      c.fill();
      c.restore();
    }
  }
}

function renderLayer(l, t, activeUnit, targetCtx = ctx) {
  const isLive = state.isPlaying || state.isExporting;
  // Never let late points peek out behind the Finale End-Card!
  if (isLive && state.finaleMode !== 'none' && l.startTime >= getFinaleStartSec() - 0.15) return;

  const activeStart = activeUnit ? activeUnit.startTime : l.startTime;
  const isActive = !activeUnit || activeUnit.layers.some(x => x.id === l.id);
  const effectiveStart = (isActive && activeUnit && activeUnit.layers.length > 1) ? activeStart : l.startTime;
  if (isLive && t < effectiveStart) return;

  const hasFocusEdit = !isLive && (state.selectedLayerId || state.draggingCalloutId || state.draggingPoiId);
  const focusId = state.draggingCalloutId || state.draggingPoiId || state.selectedLayerId;
  const isSelEdit = hasFocusEdit && l.id === focusId;

  const timeSinceLeave = (!isActive && activeUnit) ? Math.max(0, t - activeUnit.startTime) : 0;
  // Smooth 0.75s fade-out tail so points/callouts never cut off harshly!
  const exitAlpha = (!isActive && activeUnit) ? clamp(1.0 - timeSinceLeave / 0.75, 0, 1) : 1.0;
  const dimFactor = hasFocusEdit
    ? (isSelEdit ? 1.0 : 0.25)
    : ((isLive || state.spotlightEnabled) && activeUnit && !isActive ? lerp(0.28, 0.92, exitAlpha * 0.65) : 1.0);
  const elapsed = isLive ? Math.max(0, t - effectiveStart) : 99;
  const prog = clamp(elapsed / 1.15, 0, 1);
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);

  targetCtx.save();
  targetCtx.globalAlpha = dimFactor;

  if (l.type === 'plot' && l.points.length >= 3) {
    const pts = l.points.map(p => ({ x: p.x * W, y: p.y * H }));
    targetCtx.beginPath();
    pts.forEach((p, idx) => idx === 0 ? targetCtx.moveTo(p.x, p.y) : targetCtx.lineTo(p.x, p.y));
    targetCtx.closePath();

    targetCtx.fillStyle = hexToRgba(l.color, prog * (isActive ? (0.35 + pulse * 0.16) : 0.18));
    targetCtx.fill();

    targetCtx.shadowColor = l.color;
    targetCtx.shadowBlur = isActive ? 36 : 10;
    targetCtx.strokeStyle = l.color;
    targetCtx.lineWidth = (l.size || 10) * (isActive ? 1.25 : 0.9);
    targetCtx.lineJoin = 'round';
    targetCtx.stroke();

    targetCtx.shadowBlur = 0;
    targetCtx.strokeStyle = '#ffffff';
    targetCtx.lineWidth = isActive ? 4 : 2;
    targetCtx.stroke();

    const c = getLayerCenter(l);
    const cx = c.x * W, cy = c.y * H;
    if (isActive) drawShockwavesAndSparks(cx, cy, l.color, t, elapsed, targetCtx);
    if (l.label) queueScreenCallout(cx, cy, '📌 ' + l.label, l.sub || '', l.color, isActive, elapsed, l.id, exitAlpha);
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
      targetCtx.beginPath();
      targetCtx.moveTo(pts[0].x, pts[0].y);
      let acc = 0, head = pts[0];
      for (let i = 0; i < segLens.length; i++) {
        if (acc + segLens[i] <= drawLen) {
          targetCtx.lineTo(pts[i + 1].x, pts[i + 1].y);
          acc += segLens[i];
          head = pts[i + 1];
        } else {
          const frac = segLens[i] > 0 ? (drawLen - acc) / segLens[i] : 0;
          const hx = lerp(pts[i].x, pts[i + 1].x, frac);
          const hy = lerp(pts[i].y, pts[i + 1].y, frac);
          targetCtx.lineTo(hx, hy);
          head = { x: hx, y: hy };
          break;
        }
      }
      return head;
    };

    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';
    targetCtx.shadowColor = l.color;
    targetCtx.shadowBlur = isActive ? 36 : 12;
    targetCtx.strokeStyle = l.color;
    targetCtx.lineWidth = (l.size || 14) * (isActive ? 1.65 : 1.1);
    const head = buildPath();
    targetCtx.stroke();

    if (isActive || isSelEdit) {
      targetCtx.save();
      targetCtx.shadowBlur = 12;
      targetCtx.shadowColor = '#ffffff';
      targetCtx.setLineDash([22, 46]);
      targetCtx.lineDashOffset = -t * 185;
      targetCtx.strokeStyle = '#ffffff';
      targetCtx.lineWidth = Math.max(5, (l.size || 14) * 0.46);
      buildPath();
      targetCtx.stroke();

      // Secondary golden traffic flow dot
      targetCtx.setLineDash([8, 92]);
      targetCtx.lineDashOffset = -t * 260 + 40;
      targetCtx.strokeStyle = '#fef08a';
      targetCtx.lineWidth = Math.max(6, (l.size || 14) * 0.56);
      buildPath();
      targetCtx.stroke();
      targetCtx.restore();
    }

    if (prog < 0.99 && prog > 0.02) {
      targetCtx.beginPath();
      targetCtx.arc(head.x, head.y, (l.size || 14) * 1.15, 0, Math.PI * 2);
      targetCtx.fillStyle = '#ffffff';
      targetCtx.shadowColor = l.color;
      targetCtx.shadowBlur = 28;
      targetCtx.fill();
    }

    if (l.label && prog > 0.25) {
      const mid = pts[Math.floor(pts.length / 2)];
      queueScreenCallout(mid.x, mid.y, '🛣️ ' + l.label, l.sub || '', l.color, isActive, elapsed, l.id, exitAlpha);
    }
  }

  else if (l.type === 'radar' && l.points.length >= 1) {
    const cx = l.points[0].x * W, cy = l.points[0].y * H;
    const maxR = clamp(l.radius || 0.27, 0.08, 0.48) * W * easeOutCubic(prog);

    const rg = targetCtx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(12, maxR));
    rg.addColorStop(0, hexToRgba(l.color, 0.04));
    rg.addColorStop(0.8, hexToRgba(l.color, isActive ? 0.16 : 0.08));
    rg.addColorStop(1, hexToRgba(l.color, isActive ? 0.36 : 0.16));
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, maxR, 0, Math.PI * 2);
    targetCtx.fillStyle = rg;
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.arc(cx, cy, maxR * 0.55, 0, Math.PI * 2);
    targetCtx.strokeStyle = hexToRgba(l.color, 0.35);
    targetCtx.lineWidth = 2.5;
    targetCtx.stroke();

    targetCtx.save();
    targetCtx.setLineDash([20, 12]);
    targetCtx.lineDashOffset = -t * 50;
    targetCtx.strokeStyle = l.color;
    targetCtx.lineWidth = isActive ? 6 : 3.5;
    targetCtx.shadowColor = l.color;
    targetCtx.shadowBlur = isActive ? 22 : 8;
    targetCtx.stroke();
    targetCtx.restore();

    if (isActive) {
      const ang = (t * 2.4) % (Math.PI * 2);
      targetCtx.beginPath();
      targetCtx.moveTo(cx, cy);
      targetCtx.arc(cx, cy, maxR, ang - 0.85, ang);
      targetCtx.closePath();
      targetCtx.fillStyle = hexToRgba(l.color, 0.28);
      targetCtx.fill();

      targetCtx.beginPath();
      targetCtx.moveTo(cx, cy);
      targetCtx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
      targetCtx.strokeStyle = '#ffffff';
      targetCtx.lineWidth = 4.5;
      targetCtx.stroke();
    }

    if (l.label && prog > 0.35) {
      queueScreenCallout(cx, cy - maxR, '📡 ' + l.label, l.sub || '', l.color, isActive, elapsed, l.id, exitAlpha);
    }
  }

  else if (l.type === 'poi' && l.points.length >= 1) {
    const px = l.points[0].x * W, py = l.points[0].y * H;
    if (isActive || isSelEdit) drawShockwavesAndSparks(px, py, l.color, t, elapsed, targetCtx);
    // Queue upright 3D floating pin + vertical light beam (never squished by 3D tilt!)
    queueFloatingPin(px, py, l.icon || '📍', l.color, isActive || isSelEdit, elapsed, t, l.id);
    if (l.label) {
      queueScreenCallout(px, py, l.label, l.sub || '', l.color, isActive || isSelEdit, elapsed, l.id, exitAlpha);
    }
  }

  else if (l.type === 'arrow' && l.points.length >= 2) {
    const p0 = { x: l.points[0].x * W, y: l.points[0].y * H };
    const p1 = { x: l.points[1].x * W, y: l.points[1].y * H };
    const u = easeInOutCubic(prog);
    const style = l.arrowStyle || 'dashed';
    const baseW = (l.size || 12) * (isActive ? 1.25 : 0.9);

    let tipX, tipY, angle, labelX, labelY;

    if (style === 'curved') {
      // Gentle quadratic arc curving gracefully upward/outward
      const dx = p1.x - p0.x, dy = p1.y - p0.y;
      const dist = Math.hypot(dx, dy) || 1;
      // Normal vector pointing upward-ish for natural cinematic arc
      let nx = -dy / dist, ny = dx / dist;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const bow = clamp(dist * 0.22, 36, 150);
      const cp = { x: (p0.x + p1.x) * 0.5 + nx * bow, y: (p0.y + p1.y) * 0.5 + ny * bow };

      // De Casteljau split at parameter u for exact progressive curve growth
      const q0x = lerp(p0.x, cp.x, u), q0y = lerp(p0.y, cp.y, u);
      const q1x = lerp(cp.x, p1.x, u), q1y = lerp(cp.y, p1.y, u);
      tipX = lerp(q0x, q1x, u);
      tipY = lerp(q0y, q1y, u);
      angle = Math.atan2(tipY - q0y, tipX - q0x);
      labelX = 0.25 * p0.x + 0.5 * cp.x + 0.25 * p1.x;
      labelY = 0.25 * p0.y + 0.5 * cp.y + 0.25 * p1.y;

      // Base glowing curved path
      targetCtx.save();
      targetCtx.strokeStyle = l.color;
      targetCtx.lineWidth = baseW;
      targetCtx.lineCap = 'round';
      targetCtx.shadowColor = l.color;
      targetCtx.shadowBlur = isActive ? 28 : 10;
      targetCtx.beginPath();
      targetCtx.moveTo(p0.x, p0.y);
      targetCtx.quadraticCurveTo(q0x, q0y, tipX, tipY);
      targetCtx.stroke();

      // Animated bright flow streak along the curve
      targetCtx.shadowBlur = 10;
      targetCtx.shadowColor = '#ffffff';
      targetCtx.setLineDash([22, 42]);
      targetCtx.lineDashOffset = -t * 155;
      targetCtx.strokeStyle = 'rgba(255,255,255,0.9)';
      targetCtx.lineWidth = Math.max(3.5, baseW * 0.42);
      targetCtx.beginPath();
      targetCtx.moveTo(p0.x, p0.y);
      targetCtx.quadraticCurveTo(q0x, q0y, tipX, tipY);
      targetCtx.stroke();
      targetCtx.restore();
    } else if (style === 'solid') {
      // Straight solid glowing line with animated moving light pulse
      tipX = lerp(p0.x, p1.x, u);
      tipY = lerp(p0.y, p1.y, u);
      angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      labelX = (p0.x + p1.x) * 0.5;
      labelY = (p0.y + p1.y) * 0.5;

      targetCtx.save();
      targetCtx.strokeStyle = l.color;
      targetCtx.lineWidth = baseW;
      targetCtx.lineCap = 'round';
      targetCtx.shadowColor = l.color;
      targetCtx.shadowBlur = isActive ? 28 : 10;
      targetCtx.beginPath();
      targetCtx.moveTo(p0.x, p0.y);
      targetCtx.lineTo(tipX, tipY);
      targetCtx.stroke();

      // Moving energy pulse gliding continuously from start to tip
      targetCtx.shadowBlur = 14;
      targetCtx.shadowColor = '#ffffff';
      targetCtx.setLineDash([34, 78]);
      targetCtx.lineDashOffset = -t * 210;
      targetCtx.strokeStyle = 'rgba(255,255,255,0.92)';
      targetCtx.lineWidth = Math.max(4, baseW * 0.45);
      targetCtx.beginPath();
      targetCtx.moveTo(p0.x, p0.y);
      targetCtx.lineTo(tipX, tipY);
      targetCtx.stroke();
      targetCtx.restore();
    } else {
      // Default: dashed moving straight arrow
      tipX = lerp(p0.x, p1.x, u);
      tipY = lerp(p0.y, p1.y, u);
      angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      labelX = (p0.x + p1.x) * 0.5;
      labelY = (p0.y + p1.y) * 0.5;

      targetCtx.save();
      targetCtx.setLineDash([24, 14]);
      targetCtx.lineDashOffset = -t * 95;
      targetCtx.strokeStyle = l.color;
      targetCtx.lineWidth = baseW;
      targetCtx.lineCap = 'round';
      targetCtx.shadowColor = l.color;
      targetCtx.shadowBlur = isActive ? 28 : 10;
      targetCtx.beginPath();
      targetCtx.moveTo(p0.x, p0.y);
      targetCtx.lineTo(tipX, tipY);
      targetCtx.stroke();
      targetCtx.restore();
    }

    const headLen = clamp(baseW * 2.55, 22, 68);
    targetCtx.fillStyle = '#ffffff';
    targetCtx.strokeStyle = l.color;
    targetCtx.lineWidth = 4;
    targetCtx.beginPath();
    targetCtx.moveTo(tipX, tipY);
    targetCtx.lineTo(tipX - headLen * Math.cos(angle - Math.PI / 6), tipY - headLen * Math.sin(angle - Math.PI / 6));
    targetCtx.lineTo(tipX - headLen * Math.cos(angle + Math.PI / 6), tipY - headLen * Math.sin(angle + Math.PI / 6));
    targetCtx.closePath();
    targetCtx.fill();
    targetCtx.stroke();

    if (isActive && prog > 0.85) drawShockwavesAndSparks(p1.x, p1.y, l.color, t, Math.max(0, elapsed - 0.8), targetCtx);

    if (l.label && prog > 0.25) {
      const animTitle = '➡️ ' + formatAnimatedDistanceText(l.label, prog);
      const animSub = formatAnimatedDistanceText(l.sub || '', prog);
      queueScreenCallout(labelX, labelY, animTitle, animSub, l.color, isActive || isSelEdit, elapsed, l.id, exitAlpha);
    }
  }
  targetCtx.restore();
}

/* ==========================================================================
   SCREEN-SPACE PiP REAL PHOTO POP-UP (Shows smoothly when voice hits Chợ/Trường/Lô đất!)
   ========================================================================== */
function renderActivePipPhotos(activeUnit, t, cam) {
  if (!activeUnit) return;
  const photos = activeUnit.layers.filter(l => l.photo);
  if (!photos.length) return;

  // Show up to 2 photos nicely if multiple items in a group carry photos; normally 1
  const l = photos[0];
  const isLive = state.isPlaying || state.isExporting;
  const elapsed = isLive ? Math.max(0, t - activeUnit.startTime) : 0.6;
  const inK = easeOutBack(clamp(elapsed / 0.48, 0, 1));

  // Size presets (4:3 photo card with caption footer)
  const sizeMap = { sm: 360, md: 460, lg: 580 };
  const cardW = sizeMap[l.pipSize || 'md'] || 460;
  const imgH = Math.round(cardW * 0.66);
  const footH = 66;
  const cardH = imgH + footH;

  // Compute screen-space X of point for smart auto placement
  const c = getLayerCenter(l);
  const screenX = (c.x - cam.cx) * cam.zoom * W + W / 2;
  let pos = l.pipPos || 'auto';
  if (pos === 'auto') {
    pos = screenX < W * 0.5 ? 'top-right' : 'top-left';
  }

  let px, py;
  if (pos === 'top-left') {
    px = EDGE_PAD + 8;
    py = H * 0.14;
  } else if (pos === 'bottom-center') {
    px = (W - cardW) / 2;
    py = H * 0.72 - cardH;
  } else {
    px = W - cardW - EDGE_PAD - 8;
    py = H * 0.14;
  }
  // If Hook is visible during first ~3s at top, gently shift card down slightly
  if (state.hookEnabled && t < state.hookDuration && pos !== 'bottom-center') {
    py = H * 0.25;
  }

  const kbZoom = 1.0 + clamp(elapsed / 4.0, 0, 1) * 0.08;
  const slideOffset = (1 - easeOutCubic(clamp(elapsed / 0.4, 0, 1))) * 34;

  ctx.save();
  ctx.translate(px + cardW / 2, py + cardH / 2 + slideOffset);
  ctx.scale(inK, inK);
  ctx.translate(-(px + cardW / 2), -(py + cardH / 2));

  // Glow shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, px, py, cardW, cardH, 22);
  ctx.fillStyle = 'rgba(10, 15, 28, 0.96)';
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

  // Clipped photo area
  ctx.save();
  drawRoundedRect(ctx, px + 8, py + 8, cardW - 16, imgH - 8, 16);
  ctx.clip();
  drawCoverInRect(l.photo, px + 8, py + 8, cardW - 16, imgH - 8, kbZoom);
  ctx.restore();

  // Glass border matching layer color
  drawRoundedRect(ctx, px, py, cardW, cardH, 22);
  ctx.strokeStyle = l.color || '#4fd1e8';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Tiny corner badge "ẢNH THỰC TẾ"
  const tagW = 144, tagH = 30;
  drawRoundedRect(ctx, px + 18, py + 18, tagW, tagH, 15);
  ctx.fillStyle = 'rgba(9, 14, 26, 0.82)';
  ctx.fill();
  ctx.fillStyle = '#2dd4a0';
  ctx.font = `800 15px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('● ẢNH THỰC TẾ', px + 18 + tagW / 2, py + 18 + tagH / 2 + 1);

  // Caption footer
  ctx.textAlign = 'left';
  ctx.font = `800 22px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  ctx.fillStyle = '#ffffff';
  const titleTxt = (l.icon ? l.icon + ' ' : '') + (l.label || 'Hình thực tế');
  ctx.fillText(titleTxt, px + 20, py + imgH + (l.sub ? 22 : 34), cardW - 40);
  if (l.sub) {
    ctx.font = `600 17px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    ctx.fillStyle = l.color || '#f0c76e';
    ctx.fillText(l.sub, px + 20, py + imgH + 46, cardW - 40);
  }
  ctx.restore();
}

/* ==========================================================================
   4 OPENING HOOK LAYOUTS (Auto-hides cleanly after hookDuration!)
   ========================================================================== */
function renderHookOverlay(t) {
  if (!state.hookEnabled || !state.hookTitle) return;
  const dur = clamp(state.hookDuration || 3.2, 1.2, 8);
  const isLive = state.isPlaying || state.isExporting;
  if (isLive && t > dur) return;
  if (!isLive && t > dur) return;

  const fadeIn = isLive ? clamp((t + 0.14) / 0.32, 0, 1) : 1;
  const fadeOut = isLive ? clamp((dur - t) / 0.38, 0, 1) : 1;
  const alpha = Math.min(fadeIn, fadeOut);
  const col = state.hookColor || '#e5b85b';
  const style = state.hookStyle || 'impact';

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (style === 'impact') {
    // Dramatic subtle top-to-mid scrim + bold punchy headline + small pill sub
    const grad = ctx.createLinearGradient(0, 0, 0, H * 0.45);
    grad.addColorStop(0, 'rgba(4, 7, 15, 0.85)');
    grad.addColorStop(0.65, 'rgba(4, 7, 15, 0.45)');
    grad.addColorStop(1, 'rgba(4, 7, 15, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H * 0.45);

    const sc = isLive ? easeOutBack(clamp((t + 0.22) / 0.45, 0, 1)) : 1;
    ctx.translate(W / 2, H * 0.165);
    ctx.scale(sc, sc);
    ctx.translate(-W / 2, -H * 0.165);

    // Accent bar
    ctx.fillStyle = col;
    drawRoundedRect(ctx, W / 2 - 75, H * 0.115, 150, 9, 5);
    ctx.fill();

    // Big title
    ctx.font = `900 58px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(state.hookTitle.toUpperCase(), W / 2, H * 0.168, W - 90);
    ctx.shadowBlur = 0;

    if (state.hookSub) {
      ctx.font = `800 28px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
      const tw = Math.min(W - 140, ctx.measureText(state.hookSub).width + 52);
      drawRoundedRect(ctx, W / 2 - tw / 2, H * 0.212, tw, 56, 28);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.fillText(state.hookSub, W / 2, H * 0.212 + 29, tw - 28);
    }
  } else if (style === 'split') {
    const slide = (1 - easeOutCubic(fadeIn)) * -28;
    ctx.translate(0, slide);
    // Upper dark badge
    if (state.hookSub) {
      ctx.font = `800 26px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
      const sw = Math.min(W - 120, ctx.measureText(state.hookSub).width + 54);
      drawRoundedRect(ctx, W / 2 - sw / 2, H * 0.115, sw, 56, 16);
      ctx.fillStyle = 'rgba(10, 14, 24, 0.92)';
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillText(state.hookSub.toUpperCase(), W / 2, H * 0.115 + 29, sw - 28);
    }
    // Lower contrasting highlight block
    ctx.font = `900 44px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    const mw = Math.min(W - 96, ctx.measureText(state.hookTitle).width + 64);
    drawRoundedRect(ctx, W / 2 - mw / 2, H * 0.168, mw, 86, 20);
    ctx.fillStyle = col;
    ctx.shadowColor = hexToRgba(col, 0.55);
    ctx.shadowBlur = 24;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#090d16';
    ctx.fillText(state.hookTitle.toUpperCase(), W / 2, H * 0.168 + 44, mw - 36);
  } else if (style === 'minimal') {
    const slide = (1 - easeOutCubic(fadeIn)) * 22;
    ctx.translate(0, slide);
    const mw = W - 120, mh = state.hookSub ? 128 : 88;
    const mx = (W - mw) / 2, my = H * 0.115;
    drawRoundedRect(ctx, mx, my, mw, mh, 22);
    ctx.fillStyle = 'rgba(10, 15, 28, 0.88)';
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 24;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = `900 38px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(state.hookTitle, W / 2, state.hookSub ? (my + 48) : (my + mh / 2), mw - 44);
    if (state.hookSub) {
      ctx.font = `700 24px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
      ctx.fillStyle = col;
      ctx.fillText(state.hookSub, W / 2, my + 90, mw - 44);
    }
  } else {
    // clean: tiny pill at top so Google Earth footage breathes 100%
    ctx.font = `800 26px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    const txt = state.hookSub ? `${state.hookTitle} • ${state.hookSub}` : state.hookTitle;
    const tw = Math.min(W - 96, ctx.measureText(txt).width + 52);
    drawRoundedRect(ctx, W / 2 - tw / 2, H * 0.095, tw, 54, 27);
    ctx.fillStyle = 'rgba(9, 14, 26, 0.78)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(col, 0.85);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(txt, W / 2, H * 0.095 + 28, tw - 30);
  }
  ctx.restore();
}

/* Minimalist Flycam HUD */
function renderFlycamHud(t, cam) {
  if (!state.hudEnabled) return;
  const pct = clamp(t / Math.max(0.1, state.totalDuration), 0, 1);

  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 0, W, 6);
  const grad = ctx.createLinearGradient(0, 0, W * pct, 0);
  grad.addColorStop(0, '#e5b85b');
  grad.addColorStop(1, '#4fd1e8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W * pct, 6);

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
  ctx.beginPath();
  ctx.moveTo(0, -20); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath();
  ctx.fillStyle = '#ef4444'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 20); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();

  ctx.font = `800 13px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -23);
  ctx.restore();
}

/* ==========================================================================
   FLEXIBLE ENDING (photo_card | overview_cta | none)
   ========================================================================== */
function drawShimmerCta(cx, cy, w, h, text, elapsed) {
  const x = cx - w / 2, y = cy - h / 2;
  ctx.save();
  ctx.shadowColor = '#e5b85b';
  ctx.shadowBlur = 30;
  drawRoundedRect(ctx, x, y, w, h, h / 2);
  const btnGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  btnGrad.addColorStop(0, '#e5b85b');
  btnGrad.addColorStop(1, '#f07178');
  ctx.fillStyle = btnGrad;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, h / 2);
  ctx.clip();
  const sweepPos = ((elapsed * 0.75) % 1.4) - 0.2;
  const sx = x + sweepPos * w;
  const shGrad = ctx.createLinearGradient(sx - 90, y, sx + 90, y + h);
  shGrad.addColorStop(0, 'rgba(255,255,255,0)');
  shGrad.addColorStop(0.5, 'rgba(255,255,255,0.45)');
  shGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shGrad;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  ctx.font = `900 32px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  ctx.fillStyle = '#090d16';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text || 'NHẮN "VỊ TRÍ" NHẬN SỔ', cx, cy + 2, w - 50);
  ctx.restore();
}

function renderCinematicFinale(t) {
  if (state.finaleMode === 'none') return;
  const fStart = getFinaleStartSec();
  if (t < fStart) return;

  const elapsed = t - fStart;
  const dur = Math.max(1.5, state.totalDuration - fStart);
  const fade = easeOutCubic(clamp(elapsed / 0.55, 0, 1));

  // Mode B: Clean Overview Map + Floating Shimmer CTA Pill
  if (state.finaleMode === 'overview_cta') {
    const ctaProg = easeOutBack(clamp(elapsed / 0.5, 0, 1));
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(W / 2, H * 0.72);
    ctx.scale(ctaProg, ctaProg);
    ctx.translate(-W / 2, -H * 0.72);
    drawShimmerCta(W / 2, H * 0.72, W - 120, 102, state.finaleCta, elapsed);
    ctx.restore();
    return;
  }

  // Mode A: Full Finale Card (Real photo Ken Burns if uploaded, sleek blurred map overlay if not!)
  const kbZoom = 1.0 + clamp(elapsed / dur, 0, 1) * 0.12;
  ctx.save();
  ctx.globalAlpha = fade;

  if (state.finalePhoto) {
    drawCoverImage(state.finalePhoto, ctx, kbZoom);
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, 'rgba(6, 10, 20, 0.72)');
    scrim.addColorStop(0.45, 'rgba(6, 10, 20, 0.35)');
    scrim.addColorStop(0.75, 'rgba(6, 10, 20, 0.85)');
    scrim.addColorStop(1, 'rgba(6, 10, 20, 0.96)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  } else {
    const scrim = ctx.createRadialGradient(W / 2, H * 0.45, 80, W / 2, H * 0.45, H * 0.7);
    scrim.addColorStop(0, 'rgba(8, 13, 25, 0.74)');
    scrim.addColorStop(1, 'rgba(4, 7, 15, 0.94)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  }

  const titleSlide = (1 - easeOutCubic(clamp(elapsed / 0.55, 0, 1))) * 34;
  const titleY = H * 0.36 + titleSlide;

  ctx.fillStyle = '#e5b85b';
  drawRoundedRect(ctx, W / 2 - 70, titleY - 76, 140, 8, 4);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 48px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 20;
  ctx.fillText(state.finaleTitle || 'THÔNG TIN LÔ ĐẤT', W / 2, titleY, W - 96);
  ctx.shadowBlur = 0;

  const stats = [
    { lbl: 'DIỆN TÍCH', val: state.finaleStat1, col: '#e5b85b' },
    { lbl: 'PHÁP LÝ', val: state.finaleStat2, col: '#4fd1e8' },
    { lbl: 'MỨC GIÁ', val: state.finaleStat3, col: '#2dd4a0' }
  ];
  const cardW = 304, cardH = 152, gap = 24;
  const totalW = cardW * 3 + gap * 2;
  const startX = (W - totalW) / 2;
  const cardsY = H * 0.46;

  stats.forEach((st, idx) => {
    const stProg = easeOutBack(clamp((elapsed - 0.16 - idx * 0.12) / 0.46, 0, 1));
    if (stProg <= 0.01) return;
    const x = startX + idx * (cardW + gap);
    ctx.save();
    ctx.translate(x + cardW / 2, cardsY + cardH / 2);
    ctx.scale(stProg, stProg);
    ctx.translate(-(x + cardW / 2), -(cardsY + cardH / 2));

    drawRoundedRect(ctx, x, cardsY, cardW, cardH, 22);
    ctx.fillStyle = 'rgba(13, 20, 36, 0.88)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(st.col, 0.85);
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = `700 18px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(st.lbl, x + cardW / 2, cardsY + 46);

    ctx.font = `900 35px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    ctx.fillStyle = st.col;
    ctx.fillText(st.val || '—', x + cardW / 2, cardsY + 102, cardW - 28);
    ctx.restore();
  });

  const ctaProg = easeOutBack(clamp((elapsed - 0.5) / 0.48, 0, 1));
  if (ctaProg > 0.01) {
    ctx.save();
    ctx.translate(W / 2, H * 0.67);
    ctx.scale(ctaProg, ctaProg);
    ctx.translate(-W / 2, -H * 0.67);
    drawShimmerCta(W / 2, H * 0.67, W - 110, 110, state.finaleCta, elapsed);
    ctx.restore();
  }
  ctx.restore();
}

/* TIMED & EDGE-CLAMPED BADGES */
function getBadgeBox(b) {
  const fs = b.fontSize || 32;
  ctx.save();
  ctx.font = `900 ${fs}px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  const w1 = ctx.measureText(b.text || '').width;
  let w2 = 0;
  if (b.sub) {
    ctx.font = `700 ${Math.round(fs * 0.62)}px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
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
  if (isLive && state.finaleMode !== 'none' && t >= getFinaleStartSec()) return;

  state.badges.forEach(b => {
    const st = typeof b.startTime === 'number' ? b.startTime : 0;
    const en = typeof b.endTime === 'number' ? b.endTime : state.totalDuration;
    let alpha = 1, slideY = 0;
    if (isLive) {
      if (t < st || t > en) return;
      const fadeIn = clamp((t - st) / 0.50, 0, 1);
      const fadeOut = clamp((en - t) / 0.55, 0, 1);
      alpha = easeOutCubic(Math.min(fadeIn, fadeOut));
      slideY = (1 - easeOutCubic(fadeIn)) * 24 - (1 - easeOutCubic(fadeOut)) * 12;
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

    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = b.accent || '#e5b85b';
    ctx.lineWidth = (state.selectedBadgeId === b.id && !state.isExporting) ? 5 : 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${fs}px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
    ctx.fillStyle = b.textColor || state.defaultTextColor || '#ffffff';
    const mainY = b.sub ? (box.y + box.h * 0.37) : box.cy;
    ctx.fillText(b.text || '', box.cx, mainY, box.w - 36);

    if (b.sub) {
      ctx.font = `700 ${Math.round(fs * 0.62)}px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
      ctx.fillStyle = b.accent || '#f0c76e';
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
  const color = '#4fd1e8';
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
  ctx.font = `700 24px "${state.fontFamily || 'Be Vietnam Pro'}", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('VÙNG CHE BỞI CAPTION & NÚT TIKTOK / REELS', W / 2, H * 0.89);
  ctx.restore();
}

function renderFrameAtTime(t) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, W, H);

  const inEarthIntro = !!(state.earthVideoEl && t < state.earthIntroDur);

  if (!inEarthIntro && !state.mapImage) {
    drawEmptyPlaceholder();
    renderHookOverlay(t);
    renderBadges(t);
    renderBrandWatermark();
    renderCinematicFinale(t);
    renderSafeZone();
    return;
  }

  state._screenCallouts = [];
  state._floatingPins = [];
  const cam = computeCameraAtTime(t);
  const activeUnit = (state.isPlaying || state.isExporting || state.spotlightEnabled) ? getActiveUnitAtTime(t) : null;

  // Step 1: Render flat ground plane (map + spotlight + plots/roads/radar/arrows) onto offscreen groundCanvas
  gCtx.clearRect(0, 0, W, H);
  gCtx.fillStyle = '#070b14';
  gCtx.fillRect(0, 0, W, H);

  gCtx.save();
  gCtx.translate(W / 2, H / 2);
  if (cam.rot) gCtx.rotate((cam.rot * Math.PI) / 180);
  gCtx.scale(cam.zoom, cam.zoom);
  gCtx.translate(-cam.cx * W, -cam.cy * H);

  if (inEarthIntro) {
    drawCoverImage(state.earthVideoEl, gCtx);
  } else if (state.mapImage) {
    gCtx.save();
    gCtx.filter = `contrast(${state.mapContrast}) saturate(1.06)`;
    drawCoverImage(state.mapImage, gCtx);
    gCtx.restore();
  }

  if (!inEarthIntro) {
    renderSpotlightScrim(activeUnit, t, gCtx);
    const activeIds = new Set(activeUnit ? activeUnit.layers.map(x => x.id) : []);
    state.layers.forEach(l => {
      if (!activeIds.has(l.id)) renderLayer(l, t, activeUnit, gCtx);
    });
    if (activeUnit) {
      activeUnit.layers.forEach(l => renderLayer(l, t, activeUnit, gCtx));
    }
  }
  gCtx.restore();

  // Step 2: Blit groundCanvas onto stageCanvas with genuine 3D Perspective Tilt + Horizon Fog!
  blitTiltedGround(inEarthIntro ? 0 : (cam.tilt || 0));

  // Draw draft overlay cleanly on top when user is drawing (un-tilted)
  if (!inEarthIntro && state.draftPoints.length && !state.isExporting) {
    renderDraftOverlay();
  }

  const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.36, W / 2, H / 2, H * 0.65);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Step 3: Screen-space upright 3D layers (always razor sharp, anti-overlap, NEVER warped or clipped!)
  if (!inEarthIntro) {
    renderFloatingPins(cam);
    renderScreenCallouts(cam);
  }
  renderActivePipPhotos(activeUnit, t, cam);
  renderFlycamHud(t, cam);
  renderHookOverlay(t);
  renderBadges(t);
  renderBrandWatermark();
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
  if (state.isPlaying) stopPlayback();
  canvas.setPointerCapture(evt.pointerId);
  const pt = getNormCoords(evt);

  if (state.tool === 'select') {
    state.dragStartX = pt.x;
    state.dragStartY = pt.y;
    state.dragMoved = false;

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
    // Priority 1: Check Callout Cards so user can DRAG any Callout Card to avoid overlap (with elastic leader line!)
    const pxS = pt.x * W, pyS = pt.y * H;
    for (let i = (state._renderedCalloutBoxes || []).length - 1; i >= 0; i--) {
      const box = state._renderedCalloutBoxes[i];
      if (pxS >= box.x - 10 && pxS <= box.x + box.w + 10 && pyS >= box.y - 10 && pyS <= box.y + box.h + 10) {
        const l = state.layers.find(x => x.id === box.layerId);
        if (l) {
          state.draggingCalloutId = l.id;
          state.selectedLayerId = l.id;
          state._calloutStartOffX = l.calloutOffX || 0;
          state._calloutStartOffY = l.calloutOffY || 0;
          const qe = document.getElementById('btnQuickEditSelected');
          if (qe) qe.classList.remove('hidden');
          const rc = document.getElementById('btnResetCallouts');
          if (rc) rc.classList.remove('hidden');
          refreshLayerList();
          renderFrameAtTime(state.currentTime);
          return;
        }
      }
    }

    // Priority 2: Check ANY layer's center/pin so tapping any Plot/Road/POI/Radar/Arrow selects & allows quick tap-to-edit!
    for (let i = state.layers.length - 1; i >= 0; i--) {
      const l = state.layers[i];
      const c = getLayerCenter(l);
      const d = Math.hypot((pt.x - c.x) * W, (pt.y - c.y) * H);
      if (d < 85) {
        state.draggingPoiId = l.id;
        state.selectedLayerId = l.id;
        const quickEditBtn = document.getElementById('btnQuickEditSelected');
        if (quickEditBtn) quickEditBtn.classList.remove('hidden');
        refreshLayerList();
        renderFrameAtTime(state.currentTime);
        return;
      }
    }
    state.selectedBadgeId = null;
    state.selectedLayerId = null;
    const quickEditBtn = document.getElementById('btnQuickEditSelected');
    if (quickEditBtn) quickEditBtn.classList.add('hidden');
    renderFrameAtTime(state.currentTime);
    return;
  }

  const inQueue = state.queueIndex >= 0 && state.queueIndex < state.stepQueue.length;
  const qStep = inQueue ? state.stepQueue[state.queueIndex] : null;

  if (state.tool === 'poi') {
    if (inQueue) {
      addNewLayer({
        type: 'poi', label: qStep.label, sub: qStep.sub, icon: qStep.icon, color: qStep.color,
        size: qStep.size, cameraZoom: qStep.zoom, group: qStep.group, pipPos: qStep.pipPos,
        pipSize: qStep.pipSize, voice: qStep.voice, points: [pt]
      });
      advanceQueueStep();
    } else {
      openLayerModal({ type: 'poi', color: '#2dd4a0', size: 14, cameraZoom: 1.5, points: [pt] }, false);
    }
    return;
  }
  if (state.tool === 'radar') {
    if (inQueue) {
      addNewLayer({
        type: 'radar', label: qStep.label, sub: qStep.sub, color: qStep.color,
        size: qStep.size, cameraZoom: qStep.zoom || 1.05, group: qStep.group,
        voice: qStep.voice, points: [pt], radius: qStep.radius || 0.27
      });
      advanceQueueStep();
    } else {
      openLayerModal({ type: 'radar', color: '#f0c76e', size: 18, cameraZoom: 1.05, points: [pt], radius: 0.27 }, false);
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
  if (!state.draggingBadgeId && !state.draggingPoiId && !state.draggingCalloutId) return;
  const pt = getNormCoords(evt);
  if (Math.hypot((pt.x - state.dragStartX) * W, (pt.y - state.dragStartY) * H) > 10) {
    state.dragMoved = true;
  }
  if (state.draggingCalloutId) {
    const l = state.layers.find(x => x.id === state.draggingCalloutId);
    if (l) {
      l.calloutOffX = clamp((state._calloutStartOffX || 0) + (pt.x - state.dragStartX) * W, -480, 480);
      l.calloutOffY = clamp((state._calloutStartOffY || 0) + (pt.y - state.dragStartY) * H, -520, 520);
      renderFrameAtTime(state.currentTime);
    }
    return;
  }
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
  } else if (state.draggingPoiId && state.dragMoved) {
    const l = state.layers.find(x => x.id === state.draggingPoiId);
    if (l && (l.type === 'poi' || l.type === 'radar') && l.points[0]) {
      l.points[0].x = pt.x;
      l.points[0].y = pt.y;
      renderFrameAtTime(state.currentTime);
    }
  }
});

canvas.addEventListener('pointerup', () => {
  // If user tapped (didn't drag) a map layer OR callout card while paused in Select mode -> open Edit/Delete modal!
  const tapId = state.draggingCalloutId || state.draggingPoiId;
  if (tapId && !state.dragMoved && !state.isPlaying && state.tool === 'select') {
    const l = state.layers.find(x => x.id === tapId);
    if (l) openLayerModal(l, true);
  }
  state.draggingBadgeId = null;
  state.draggingPoiId = null;
  state.draggingCalloutId = null;
  state.dragMoved = false;
  renderFrameAtTime(state.currentTime);
});

function addNewLayer(partial) {
  const maxEnd = state.finaleMode !== 'none' ? getFinaleStartSec() - 1.2 : state.totalDuration - 1.5;
  const validStarts = state.layers.map(l => Number(l.startTime)).filter(n => Number.isFinite(n));
  const autoStart = validStarts.length
    ? Math.min(Math.max(1.0, maxEnd), Math.max(...validStarts) + 2.2)
    : Math.max(0.4, state.earthIntroDur || 0.4);
  const explicitStart = (typeof partial.startTime === 'number' && Number.isFinite(partial.startTime))
    ? partial.startTime
    : autoStart;
  const layer = {
    id: uid(),
    duration: 3.0,
    sub: '',
    voice: '',
    group: '',
    photo: null,
    photoName: '',
    pipPos: 'auto',
    pipSize: 'md',
    ...partial,
    startTime: parseFloat(Math.max(0.3, explicitStart).toFixed(2))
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
    const peer = qStep.group ? state.layers.find(x => x.group === qStep.group) : null;
    addNewLayer({
      type: state.tool, label: qStep.label, sub: qStep.sub, color: qStep.color,
      size: qStep.size, arrowStyle: qStep.arrowStyle || 'dashed', cameraZoom: qStep.zoom, group: qStep.group,
      pipPos: qStep.pipPos, pipSize: qStep.pipSize, voice: qStep.voice,
      startTime: peer ? peer.startTime : undefined, points: ptsCopy
    });
    advanceQueueStep();
  } else {
    const defColor = state.tool === 'plot' ? '#e5b85b' : (state.tool === 'arrow' ? '#5eb5f7' : '#4fd1e8');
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
   UI LISTS (WITH QUICK 1-TAP PHOTO PiP, INLINE RADAR RADIUS & GROUP SELECT)
   ========================================================================== */

/* ==========================================================================
   v3.9 DYNAMIC SCENE STRIP (Auto-split by JSON steps & Voiceover timestamps)
   ========================================================================== */
function renderSceneStrip() {
  const wrap = document.getElementById('sceneStripWrap');
  const strip = document.getElementById('sceneStrip');
  if (!wrap || !strip) return;

  const units = getTimelineUnits();
  const hasContent = units.length > 0 || state.hookEnabled || state.finaleMode !== 'none';
  if (!hasContent) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');

  const scenes = [];
  if (state.hookEnabled && state.hookTitle) {
    scenes.push({ id: 'HOOK', label: '🎣 Hook', time: 0.0, layerId: null });
  }
  units.forEach((u, idx) => {
    const shortName = u.group
      ? `Nhóm ${u.group} (${u.layers.length})`
      : String(u.layers[0].label || `Cảnh ${idx + 1}`).slice(0, 14);
    scenes.push({
      id: u.key,
      label: `${idx + 1}. ${shortName}`,
      time: u.startTime,
      layerId: u.layers[0].id
    });
  });
  if (state.finaleMode !== 'none') {
    scenes.push({ id: 'FINALE', label: '🏆 Chốt', time: getFinaleStartSec(), layerId: null });
  }

  // Determine which scene matches currentTime
  let activeIdx = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (state.currentTime >= scenes[i].time - 0.08) activeIdx = i;
  }

  strip.innerHTML = '';
  scenes.forEach((sc, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scene-chip' + (idx === activeIdx ? ' active' : '');
    btn.innerHTML = `<span>${escapeHtml(sc.label)}</span><span class="sc-time">${sc.time.toFixed(1)}s</span>`;
    btn.onclick = () => {
      // Clicking a scene ALWAYS pauses video immediately and jumps to that exact scene start
      state._stopAtTime = null;
      stopPlayback();
      state.selectedLayerId = sc.layerId || null;
      const qe = document.getElementById('btnQuickEditSelected');
      if (qe) qe.classList.toggle('hidden', !sc.layerId);
      const jumpT = Math.min(state.totalDuration - 0.05, sc.time + (sc.layerId ? 0.25 : 0.1));
      seekToTime(Math.max(0, jumpT));
      refreshLayerList();
      renderSceneStrip();
      showToast(`Đã dừng tại: ${sc.label} (${sc.time.toFixed(1)}s)`);
    };
    strip.appendChild(btn);
  });
}

function refreshLayerList() {
  const wrap = document.getElementById('layerList');
  document.getElementById('layerCount').textContent = state.layers.length;
  wrap.innerHTML = '';
  const typeIcons = { plot: '📐', road: '🛣️', poi: '📍', radar: '📡', arrow: '➡️' };

  state.layers.forEach((l, idx) => {
    const div = document.createElement('div');
    div.className = 'layer-item' + (state.selectedLayerId === l.id ? ' selected' : '');

    const camNames = { zoom_in: 'Zoom', pan_slide: 'Lia', orbit_arc: 'Orbit', pull_back: 'Thu' };
    const camBadge = `<span class="cam-pill">${camNames[l.camMode] || 'Zoom'}</span>`;
    const grpBadge = l.group ? `<span class="group-pill">Nhóm ${l.group}</span>` : '';
    const photoRow = l.photo
      ? `<div class="row-between"><span class="photo-tag">📸 ${escapeHtml(l.photoName || 'Đã gắn ảnh')}</span><button class="btn-danger btn-xs" data-delphoto="1">Bỏ ảnh</button></div>`
      : '';
    const radiusRow = l.type === 'radar'
      ? `<div class="radius-inline"><span>Bán kính: <b data-rval="1">${Math.round((l.radius || 0.27) * 100)}%</b></span><input type="range" min="0.08" max="0.48" step="0.01" value="${l.radius || 0.27}" data-f="radius" style="flex:1" /></div>`
      : '';
    const roadWidthRow = (l.type === 'road' || l.type === 'arrow')
      ? `<div class="road-width-inline"><span>${l.type === 'arrow' ? 'Cỡ mũi tên' : 'Độ rộng'}: <b data-rwval="1">${Math.round(l.size || (l.type === 'arrow' ? 12 : 14))}px</b></span><input type="range" min="6" max="34" step="1" value="${l.size || (l.type === 'arrow' ? 12 : 14)}" data-f="size" style="flex:1" /></div>`
      : '';
    const arrowStyleRow = l.type === 'arrow'
      ? `<div class="arrow-style-inline"><span>Kiểu mũi tên:</span><select data-f="arrowStyle"><option value="dashed" ${(l.arrowStyle || 'dashed') === 'dashed' ? 'selected' : ''}>Nét đứt</option><option value="curved" ${l.arrowStyle === 'curved' ? 'selected' : ''}>Cong nhẹ</option><option value="solid" ${l.arrowStyle === 'solid' ? 'selected' : ''}>Thẳng liền</option></select></div>`
      : '';

    div.innerHTML = `
      <div class="item-head">
        <span>${idx + 1}. ${l.icon || typeIcons[l.type] || '•'} <b>${escapeHtml(l.label)}</b> ${grpBadge} ${camBadge}</span>
        <div class="item-actions">
          <button class="btn-accent btn-xs" data-photo="1" title="Gắn ảnh nhỏ thực tế bật lên khi nói tới điểm này">📸 Ảnh</button>
          <button class="btn-ghost btn-xs" data-edit="1">✏️</button>
          <button class="btn-danger btn-xs" data-del="1">✕</button>
        </div>
      </div>
      ${photoRow}
      ${radiusRow}
      ${roadWidthRow}
      ${arrowStyleRow}
      <div class="item-meta-4">
        <div><label class="lbl">Giây (s)</label><input type="number" step="0.1" min="0" value="${l.startTime}" data-f="startTime" /></div>
        <div><label class="lbl">Zoom</label><input type="number" step="0.05" min="1" max="2.5" value="${l.cameraZoom || 1.3}" data-f="cameraZoom" /></div>
        <div><label class="lbl">Nhóm</label>
          <select data-f="group">
            <option value="" ${!l.group ? 'selected' : ''}>—</option>
            <option value="A" ${l.group === 'A' ? 'selected' : ''}>A</option>
            <option value="B" ${l.group === 'B' ? 'selected' : ''}>B</option>
            <option value="C" ${l.group === 'C' ? 'selected' : ''}>C</option>
          </select>
        </div>
        <div><label class="lbl">Màu</label><input type="color" value="${l.color}" data-f="color" style="height:28px" /></div>
      </div>
    `;

    div.querySelector('[data-photo]').onclick = () => {
      state.quickPhotoTargetLayerId = l.id;
      const inp = document.getElementById('quickLayerPhotoInput');
      inp.value = '';
      inp.click();
    };
    const delPh = div.querySelector('[data-delphoto]');
    if (delPh) {
      delPh.onclick = () => {
        l.photo = null; l.photoName = '';
        refreshLayerList();
        renderFrameAtTime(state.currentTime);
      };
    }
    div.querySelector('[data-edit]').onclick = () => openLayerModal(l, true);
    div.querySelector('[data-del]').onclick = () => {
      state.layers = state.layers.filter(x => x.id !== l.id);
      refreshLayerList();
      renderFrameAtTime(state.currentTime);
    };
    div.querySelectorAll('input, select').forEach(inp => {
      inp.oninput = inp.onchange = () => {
        const f = inp.dataset.f;
        if (!f) return;
        if (f === 'startTime' || f === 'cameraZoom') {
          l[f] = parseFloat(inp.value) || 0;
          if (f === 'startTime' && l.group) {
            state.layers.forEach(x => { if (x.group === l.group) x.startTime = l.startTime; });
          }
        } else if (f === 'radius') {
          l.radius = clamp(parseFloat(inp.value) || 0.27, 0.08, 0.48);
          const rv = div.querySelector('[data-rval]');
          if (rv) rv.textContent = Math.round(l.radius * 100) + '%';
        } else if (f === 'size') {
          l.size = clamp(parseFloat(inp.value) || 14, 6, 34);
          const rwv = div.querySelector('[data-rwval]');
          if (rwv) rwv.textContent = Math.round(l.size) + 'px';
        } else if (f === 'arrowStyle') {
          l.arrowStyle = inp.value || 'dashed';
        } else if (f === 'group') {
          l.group = inp.value;
          if (l.group) {
            const peer = state.layers.find(x => x.id !== l.id && x.group === l.group);
            if (peer) l.startTime = peer.startTime;
          }
          refreshLayerList();
        } else {
          l[f] = inp.value;
        }
        renderFrameAtTime(state.currentTime);
      };
    });
    wrap.appendChild(div);
  });
  renderSceneStrip();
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
      <div class="badge-color-row">
        <div><label class="lbl">Màu chữ chính</label><input type="color" value="${b.textColor || state.defaultTextColor || '#ffffff'}" data-f="textColor" /></div>
        <div><label class="lbl">Màu viền / chữ phụ</label><input type="color" value="${b.accent || '#e5b85b'}" data-f="accent" /></div>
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
   GEMINI 3.5 AI AUDIO SYNC (Auto-Fallback + Group-Aware Semantic Matching)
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
  if (!state.audioFileRaw) {
    statusEl.innerHTML = '⚠️ Hãy nạp file giọng đọc (.mp3/.wav) ở Tab 1 trước.';
    return;
  }
  if (!state.layers.length) {
    statusEl.innerHTML = '⚠️ Hãy vẽ ít nhất 1 điểm/đường trên bản đồ trước.';
    return;
  }

  btn.disabled = true;
  statusEl.innerHTML = `⏳ Đang gọi <b>${chosenModel}</b> nghe giọng & tự khớp toàn bộ lớp/nhóm...`;

  try {
    const b64 = await fileToBase64(state.audioFileRaw);
    const mime = state.audioFileRaw.type || 'audio/mp3';
    const rawDur = (state.audioBuffer && state.audioBuffer.duration) || (state.audioFallbackEl && state.audioFallbackEl.duration) || (state.totalDuration * (state.audioSpeed || 1.0));
    const speed = state.audioSpeed || 1.0;
    const effDur = rawDur / speed;
    const introOffset = state.earthVideoEl ? state.earthIntroDur : 0;

    const outline = state.layers.map((l, i) => ({
      index: i,
      type: l.type,
      group: l.group || '',
      label: l.label,
      sub: l.sub || '',
      expectedVoice: l.voice || l.label
    }));

    const prompt = `Listen carefully to this Vietnamese real-estate voiceover audio (original audio length: ${rawDur.toFixed(2)}s).
Find the EXACT timestamp (in seconds of the ORIGINAL audio file, from 0.0 to ${rawDur.toFixed(2)}) when the narrator mentions each of these ${outline.length} map features/POIs.
IMPORTANT:
- Match strictly by WHAT the narrator is saying at that exact second, even if the user added POIs (like Chợ, Trường học, Bệnh viện...) out of order!
- If several items share the same non-empty "group" (e.g. "A"), assign ALL of them the EXACT same "audioStartSec" when that group begins being mentioned so they illuminate together!
- Also identify "finaleStartSec": the timestamp when the narrator starts the closing CTA / price summary (usually last 3-5 seconds).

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

    // Lock layers within the same group to the earliest startTime in their group
    const grpMin = {};
    state.layers.forEach(l => {
      if (l.group) grpMin[l.group] = grpMin[l.group] === undefined ? l.startTime : Math.min(grpMin[l.group], l.startTime);
    });
    state.layers.forEach(l => { if (l.group) l.startTime = grpMin[l.group]; });

    state.layers.sort((a, b) => a.startTime - b.startTime);

    // Ensure distinct timeline units are spaced >= 0.6s apart
    const units = getTimelineUnits();
    for (let i = 1; i < units.length; i++) {
      if (units[i].startTime < units[i - 1].startTime + 0.55) {
        const newT = parseFloat((units[i - 1].startTime + 0.6).toFixed(2));
        units[i].layers.forEach(l => { l.startTime = newT; });
      }
    }

    if (state.finaleMode !== 'none' && typeof parsed.finaleStartSec === 'number') {
      const scaledFinaleStart = parsed.finaleStartSec / speed;
      const calcDur = clamp(effDur - scaledFinaleStart, 2.5, 6.5);
      state.finaleDuration = parseFloat(calcDur.toFixed(1));
      document.getElementById('finaleDurInput').value = state.finaleDuration;
    }

    refreshLayerList();
    renderFrameAtTime(0);
    statusEl.innerHTML = `✅ <b>Đã khớp xong ${state.layers.length} điểm (${units.length} nhịp camera) bằng ${modEl.value}!</b> Bấm <b>▶ Phát</b> kiểm tra ngay.`;
    showToast('AI đã khớp xong toàn bộ tiện ích, nhóm đường & cảnh cuối!');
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
    // 1 clean SFX per timeline unit (never double-stacks for grouped roads!)
    const units = getTimelineUnits();
    units.forEach(u => {
      scheduleOrganicSfx(oac, master, sfxBus, u.startTime, u.layers[0].type, state.sfxVolume);
    });
    if (state.finaleMode !== 'none') {
      scheduleOrganicSfx(oac, master, sfxBus, getFinaleStartSec(), 'finale', state.sfxVolume);
    }
  }
  return await oac.startRendering();
}

/* ==========================================================================
   PLAYBACK & GROUP-AWARE TAP-TO-SYNC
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
    else if (state.audioFallbackEl) {
      try {
        state.audioFallbackEl.playbackRate = state.audioSpeed;
        state.audioFallbackEl.currentTime = state.currentTime * state.audioSpeed;
        state.audioFallbackEl.play().catch(() => {});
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
  const units = getTimelineUnits();

  const tick = () => {
    if (!state.isPlaying) return;
    const elapsed = (performance.now() - state.playStartPerf) / 1000;
    state.currentTime = state.playStartOffset + elapsed;
    if (state._stopAtTime !== null && state.currentTime >= state._stopAtTime) {
      const endT = state._stopAtTime;
      state._stopAtTime = null;
      stopPlayback();
      seekToTime(endT);
      return;
    }
    if (state.currentTime >= state.totalDuration) {
      state._stopAtTime = null;
      stopPlayback();
      seekToTime(state.totalDuration);
      return;
    }
    if (state.earthVideoEl && state.currentTime >= state.earthIntroDur && !state.earthVideoEl.paused) {
      state.earthVideoEl.pause();
    }
    if (state.sfxEnabled && ac && state.liveSfxBus) {
      for (let i = lastSfxTriggeredIdx + 1; i < units.length; i++) {
        if (state.currentTime >= units[i].startTime && units[i].startTime >= state.playStartOffset) {
          scheduleOrganicSfx(ac, ac.destination, state.liveSfxBus, ac.currentTime, units[i].layers[0].type, state.sfxVolume);
          lastSfxTriggeredIdx = i;
        }
      }
      if (state.finaleMode !== 'none' && !finaleSfxTriggered && state.currentTime >= getFinaleStartSec() && getFinaleStartSec() >= state.playStartOffset) {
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
  if (state.audioFallbackEl && !state.audioFallbackEl.paused) { try { state.audioFallbackEl.pause(); } catch (e) {} }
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
    const filename = `bds_map_v3.9_1080p_${fps}fps_${Date.now().toString().slice(-4)}.mp4`;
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
  document.getElementById('mapImgActions').classList.add('hidden');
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
  document.getElementById('modalRadiusRange').oninput = e => {
    const r = parseFloat(e.target.value) || 0.27;
    document.getElementById('modalRadiusVal').textContent = Math.round(r * 100) + '%';
    if (state.editingLayerId) {
      const l = state.layers.find(x => x.id === state.editingLayerId);
      if (l && l.type === 'radar') {
        l.radius = r;
        renderFrameAtTime(state.currentTime);
      }
    }
  };
  document.getElementById('modalRoadWidthRange').oninput = e => {
    const rw = clamp(parseFloat(e.target.value) || 14, 6, 34);
    document.getElementById('modalRoadWidthVal').textContent = Math.round(rw) + 'px';
    if (state.editingLayerId) {
      const l = state.layers.find(x => x.id === state.editingLayerId);
      if (l && (l.type === 'road' || l.type === 'arrow')) {
        l.size = rw;
        renderFrameAtTime(state.currentTime);
      }
    }
  };
  document.getElementById('modalArrowStyleSelect').onchange = e => {
    const st = e.target.value || 'dashed';
    if (state.editingLayerId) {
      const l = state.layers.find(x => x.id === state.editingLayerId);
      if (l && l.type === 'arrow') {
        l.arrowStyle = st;
        renderFrameAtTime(state.currentTime);
      }
    }
  };
  document.getElementById('modalPhotoInput').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const { img, name } = await loadImageFile(file);
      state.modalTempPhoto = img;
      state.modalTempPhotoName = name;
      document.getElementById('modalPhotoLabel').textContent = '✅ Ảnh: ' + name.slice(0, 22);
      document.getElementById('btnModalClearPhoto').classList.remove('hidden');
    } catch (err) {
      showToast('Không nạp được ảnh này!');
    }
  };
  document.getElementById('btnModalClearPhoto').onclick = () => {
    state.modalTempPhoto = null;
    state.modalTempPhotoName = '';
    document.getElementById('modalPhotoInput').value = '';
    document.getElementById('modalPhotoLabel').textContent = '➕ Chọn ảnh (Chợ / Trường / Lô đất...)';
    document.getElementById('btnModalClearPhoto').classList.add('hidden');
  };
  document.getElementById('btnModalCancel').onclick = closeLayerModal;
  document.getElementById('btnModalSave').onclick = saveLayerModal;
  document.getElementById('btnModalDelete').onclick = () => {
    if (!state.editingLayerId) return;
    const removed = state.layers.find(x => x.id === state.editingLayerId);
    state.layers = state.layers.filter(x => x.id !== state.editingLayerId);
    state.selectedLayerId = null;
    document.getElementById('btnQuickEditSelected').classList.add('hidden');
    closeLayerModal();
    refreshLayerList();
    renderFrameAtTime(state.currentTime);
    if (removed) showToast(`Đã xóa: ${removed.label}`);
  };

  // v3.3 Quick Undo Layer (removes last added layer or cancels draft points!)
  document.getElementById('btnUndoLayer').onclick = () => {
    if (state.draftPoints.length > 0) {
      state.draftPoints.pop();
      updateDrawBar();
      renderFrameAtTime(state.currentTime);
      showToast('Đã lùi 1 điểm nháp vừa chấm!');
      return;
    }
    if (!state.layers.length) {
      showToast('Chưa có lớp nào để hoàn tác.');
      return;
    }
    const last = state.layers.pop();
    if (state.selectedLayerId === last.id) {
      state.selectedLayerId = null;
      document.getElementById('btnQuickEditSelected').classList.add('hidden');
    }
    refreshLayerList();
    renderFrameAtTime(state.currentTime);
    showToast(`↩ Đã hoàn tác: "${last.label}"`);
  };

  // v3.3 Replay current active segment / selected layer camera animation
  document.getElementById('btnReplaySegment').onclick = () => {
    if (!state.layers.length) {
      seekToTime(0);
      startPlayback();
      return;
    }
    let targetLayer = state.layers.find(x => x.id === state.selectedLayerId);
    if (!targetLayer) {
      const unit = getActiveUnitAtTime(state.currentTime);
      targetLayer = unit ? unit.layers[0] : state.layers[state.layers.length - 1];
    }
    const units = getTimelineUnits();
    const uIdx = units.findIndex(u => u.layers.some(l => l.id === targetLayer.id));
    const startT = Math.max(0, (targetLayer.startTime || 0) - 0.15);
    const nextStart = (uIdx >= 0 && uIdx + 1 < units.length)
      ? units[uIdx + 1].startTime
      : Math.min(state.totalDuration, startT + 3.8);
    state._stopAtTime = Math.min(state.totalDuration, nextStart + 0.1);
    seekToTime(startT);
    startPlayback();
    showToast(`🔁 Phát lại nhịp: "${targetLayer.label}"`);
  };

  document.getElementById('btnQuickEditSelected').onclick = () => {
    const l = state.layers.find(x => x.id === state.selectedLayerId);
    if (l) openLayerModal(l, true);
  };

  // Quick 1-tap photo upload from layer list
  document.getElementById('quickLayerPhotoInput').onchange = async e => {
    const file = e.target.files[0];
    if (!file || !state.quickPhotoTargetLayerId) return;
    const l = state.layers.find(x => x.id === state.quickPhotoTargetLayerId);
    if (!l) return;
    try {
      const { img, name } = await loadImageFile(file);
      l.photo = img;
      l.photoName = name;
      refreshLayerList();
      // Jump preview right to that layer so user sees the PiP card immediately!
      seekToTime(Math.min(state.totalDuration - 0.1, l.startTime + 0.6));
      showToast(`Đã gắn ảnh thực tế cho "${l.label}"!`);
    } catch (err) {
      showToast('Không đọc được file ảnh!');
    } finally {
      state.quickPhotoTargetLayerId = null;
    }
  };

  // Queue controls
  document.getElementById('btnSkipQueueStep').onclick = advanceQueueStep;
  document.getElementById('btnExitQueue').onclick = () => exitStepQueue(false);

  // Preset & AI Prompt controls
  document.getElementById('btnLoadPresetJson').onclick = () => {
    const key = document.getElementById('presetSelect').value;
    const preset = SCENARIO_PRESETS[key] || SCENARIO_PRESETS.coastal;
    document.getElementById('jsonScriptInput').value = JSON.stringify(preset, null, 2);
    document.getElementById('jsonStatus').innerHTML = '📋 Đã điền JSON mẫu — bạn sửa tên/thoại cho đúng đất thật rồi bấm <b>⚡ Nạp JSON & Chấm điểm</b>.';
    showToast('Đã điền sẵn mẫu kịch bản!');
  };
  document.getElementById('btnCopyAiPrompt').onclick = async () => {
    const p = buildAiPromptForScenario();
    try {
      await navigator.clipboard.writeText(p);
      showToast('Đã copy Prompt AI v3.2! Dán sang Gemini/ChatGPT để tạo JSON chuẩn.');
    } catch (e) {
      document.getElementById('jsonScriptInput').value = p;
      showToast('Đã dán Prompt AI vào ô bên dưới để bạn copy!');
    }
  };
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
  document.getElementById('btnPlayPause').onclick = () => { state._stopAtTime = null; state.isPlaying ? stopPlayback() : startPlayback(); };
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
    document.getElementById('earthVideoLabel').textContent = '✅ ' + file.name.slice(0, 16);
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
  document.getElementById('inputMapImage').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const { img, name } = await loadImageFile(file);
      state.mapImage = img;
      state.mapImageName = name;
      document.getElementById('mapImageLabel').textContent = '✅ ' + name.slice(0, 16);
      document.getElementById('mapImgNameHint').textContent = 'Ảnh nền: ' + name;
      document.getElementById('mapImgActions').classList.remove('hidden');
      renderFrameAtTime(state.currentTime);
      showToast('Đã nạp ảnh bản đồ vệ tinh!');
    } catch (err) {
      showToast('Không đọc được ảnh vệ tinh!');
    }
  };
  document.getElementById('btnClearMapImage').onclick = () => {
    state.mapImage = null;
    state.mapImageName = '';
    document.getElementById('mapImageLabel').textContent = '🛰️ Ảnh vệ tinh tĩnh';
    document.getElementById('mapImgActions').classList.add('hidden');
    renderFrameAtTime(state.currentTime);
  };

  document.getElementById('spotlightDimRange').oninput = e => {
    state.spotlightDim = parseFloat(e.target.value);
    document.getElementById('spotDimVal').textContent = Math.round(state.spotlightDim * 100) + '%';
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('mapTiltRange').oninput = e => {
    state.mapTiltDeg = parseFloat(e.target.value) || 0;
    document.getElementById('tiltVal').textContent = Math.round(state.mapTiltDeg) + '°';
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('focusCalloutOnlyCheck').onchange = e => {
    state.focusCalloutOnly = e.target.checked;
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('btnResetCallouts').onclick = () => {
    state.layers.forEach(l => { l.calloutOffX = 0; l.calloutOffY = 0; });
    document.getElementById('btnResetCallouts').classList.add('hidden');
    renderFrameAtTime(state.currentTime);
    showToast('↺ Đã xếp lại toàn bộ thẻ chữ về vị trí mặc định!');
  };
  document.getElementById('wmEnableCheck').onchange = e => {
    state.wmEnabled = e.target.checked;
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('wmTextInput').oninput = e => {
    state.wmText = e.target.value;
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('wmPosSelect').onchange = e => {
    state.wmPos = e.target.value;
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('mapContrastRange').oninput = e => {
    state.mapContrast = parseFloat(e.target.value);
    renderFrameAtTime(state.currentTime);
  };

  // Voiceover Upload (Bulletproof iOS Safari + HTML5 <audio> fallback)
  document.getElementById('inputAudioFile').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    state.audioFileRaw = file;
    if (state.audioFallbackUrl) {
      try { URL.revokeObjectURL(state.audioFallbackUrl); } catch (_) {}
      state.audioFallbackUrl = null;
    }
    state.audioFallbackEl = null;
    let decodedDur = 0;

    try {
      const ac = ensureAudioCtx();
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
      const buf = await file.arrayBuffer();
      state.audioBuffer = await new Promise((resolve, reject) => {
        const res = ac.decodeAudioData(buf.slice(0), resolve, reject);
        if (res && typeof res.then === 'function') res.then(resolve).catch(reject);
      });
      decodedDur = state.audioBuffer.duration;
    } catch (err) {
      state.audioBuffer = null;
      // Fallback: tạo thẻ <audio> gốc cho iOS Safari (vừa lấy thời lượng, vừa phát được khi bấm ▶ Phát)
      try {
        const url = URL.createObjectURL(file);
        const el = new Audio();
        el.preload = 'auto';
        el.playsInline = true;
        el.src = url;
        state.audioFallbackUrl = url;
        state.audioFallbackEl = el;
        el.load();
        decodedDur = await new Promise(resolve => {
          let done = false;
          const finish = d => { if (!done) { done = true; resolve(Number.isFinite(d) && d > 0 ? d : 0); } };
          el.onloadedmetadata = () => finish(el.duration);
          el.ondurationchange = () => { if (el.duration > 0) finish(el.duration); };
          el.onerror = () => finish(0);
          setTimeout(() => finish(el.duration || 0), 2500);
        });
      } catch (_) {
        decodedDur = 0;
      }
    }

    const effDur = decodedDur > 0 ? parseFloat((decodedDur / state.audioSpeed).toFixed(1)) : 0;
    if (effDur > 0) {
      state.totalDuration = Math.max(5, effDur);
      document.getElementById('totalDurationInput').value = state.totalDuration;
      document.getElementById('seekBar').max = state.totalDuration;
    }
    document.getElementById('audioFileLabel').textContent = `✅ ${file.name}${effDur > 0 ? ` (${effDur}s)` : ' (iOS)'}`;
    showToast(effDur > 0 ? `Đã nạp giọng đọc: ${effDur}s!` : 'Đã nạp file (nếu cần, nhập tay tổng số giây ở ô bên dưới).');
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

  // Global Font & Text Color controls
  document.getElementById('globalFontSelect').onchange = e => {
    state.fontFamily = e.target.value || 'Be Vietnam Pro';
    document.body.style.fontFamily = `"${state.fontFamily}", 'Be Vietnam Pro', system-ui, sans-serif`;
    if (document.fonts && document.fonts.load) {
      document.fonts.load(`800 32px "${state.fontFamily}"`).then(() => renderFrameAtTime(state.currentTime)).catch(() => {});
    }
    renderFrameAtTime(state.currentTime);
    showToast(`🔤 Đã đổi font: ${state.fontFamily}`);
  };
  document.getElementById('globalTextColorInput').oninput = e => {
    state.defaultTextColor = e.target.value || '#ffffff';
    renderFrameAtTime(state.currentTime);
  };

  // Hook controls
  document.getElementById('hookEnableCheck').onchange = e => { state.hookEnabled = e.target.checked; renderFrameAtTime(state.currentTime); };
  document.getElementById('hookStyleSelect').onchange = e => { state.hookStyle = e.target.value; seekToTime(Math.min(state.hookDuration - 0.5, 1.0)); };
  document.getElementById('hookDurInput').oninput = e => { state.hookDuration = clamp(parseFloat(e.target.value) || 3.2, 1.2, 8); renderFrameAtTime(state.currentTime); };
  document.getElementById('hookTitleInput').oninput = e => { state.hookTitle = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('hookSubInput').oninput = e => { state.hookSub = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('hookColorInput').oninput = e => { state.hookColor = e.target.value; renderFrameAtTime(state.currentTime); };

  // Finale controls
  document.getElementById('finaleModeSelect').onchange = e => {
    state.finaleMode = e.target.value;
    updateFinaleUiVisibility();
    if (state.finaleMode !== 'none') {
      seekToTime(Math.min(state.totalDuration - 0.4, getFinaleStartSec() + 1.2));
    } else {
      renderFrameAtTime(state.currentTime);
    }
  };
  document.getElementById('inputFinalePhoto').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const { img, name } = await loadImageFile(file);
      state.finalePhoto = img;
      document.getElementById('finalePhotoLabel').textContent = '✅ Ảnh cuối: ' + name.slice(0, 18);
      document.getElementById('btnClearFinalePhoto').classList.remove('hidden');
      seekToTime(Math.min(state.totalDuration - 0.4, getFinaleStartSec() + 1.4));
      showToast('Đã nạp ảnh thực tế cho cảnh chốt cuối!');
    } catch (err) {
      showToast('Không đọc được ảnh cuối!');
    }
  };
  document.getElementById('btnClearFinalePhoto').onclick = () => {
    state.finalePhoto = null;
    document.getElementById('inputFinalePhoto').value = '';
    document.getElementById('finalePhotoLabel').textContent = '📸 (Tùy chọn) Ảnh đất thật / Sổ đỏ cuối';
    document.getElementById('btnClearFinalePhoto').classList.add('hidden');
    renderFrameAtTime(state.currentTime);
  };
  document.getElementById('finaleDurInput').oninput = e => { state.finaleDuration = parseFloat(e.target.value) || 4.0; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleTitleInput').oninput = e => { state.finaleTitle = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleStat1').oninput = e => { state.finaleStat1 = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleStat2').oninput = e => { state.finaleStat2 = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleStat3').oninput = e => { state.finaleStat3 = e.target.value; renderFrameAtTime(state.currentTime); };
  document.getElementById('finaleCtaInput').oninput = e => { state.finaleCta = e.target.value; renderFrameAtTime(state.currentTime); };

  // Gemini AI Sync
  document.getElementById('btnAiAudioSync').onclick = runGeminiAudioSync;

  // Group-aware Tap-to-Sync
  document.getElementById('btnStartTapSync').onclick = () => {
    const units = getTimelineUnits();
    if (!units.length) { showToast('Hãy vẽ ít nhất 1 điểm trên bản đồ trước!'); return; }
    state.isTapSyncing = true;
    state.tapSyncIndex = 0;
    state._tapUnits = units;
    document.getElementById('btnTapMark').classList.remove('hidden');
    const firstLbl = units[0].group ? `Nhóm ${units[0].group} (${units[0].layers.length} lớp)` : units[0].layers[0].label;
    document.getElementById('tapNextName').textContent = firstLbl;
    document.getElementById('syncStatus').textContent = 'Đang phát... Nghe tới đâu bấm nút xanh tới đó!';
    startPlayback(true);
  };

  document.getElementById('btnTapMark').onclick = () => {
    const units = state._tapUnits || [];
    if (!state.isTapSyncing || state.tapSyncIndex >= units.length) return;
    const u = units[state.tapSyncIndex];
    const nowT = parseFloat(state.currentTime.toFixed(2));
    u.layers.forEach(l => { l.startTime = nowT; });
    state.tapSyncIndex++;
    refreshLayerList();
    if (state.tapSyncIndex < units.length) {
      const nextU = units[state.tapSyncIndex];
      const nextLbl = nextU.group ? `Nhóm ${nextU.group} (${nextU.layers.length} lớp)` : nextU.layers[0].label;
      document.getElementById('tapNextName').textContent = nextLbl;
    } else {
      document.getElementById('syncStatus').textContent = '✅ Đã khóa xong toàn bộ nhịp!';
      document.getElementById('btnTapMark').classList.add('hidden');
      state.isTapSyncing = false;
      showToast('Đã khớp nhịp toàn bộ lớp & nhóm đường!');
    }
  };

  document.getElementById('btnAutoDistribute').onclick = () => { autoDistributeLayers(); showToast('Đã chia đều mốc giây theo từng nhịp/nhóm!'); };
  document.getElementById('btnClearLayers').onclick = () => { state.layers = []; refreshLayerList(); renderFrameAtTime(state.currentTime); };

  document.getElementById('btnAddBadge').onclick = () => {
    const nb = {
      id: uid(), text: 'Thông tin nổi bật', sub: 'Kéo thả để đặt vị trí',
      x: 0.5, y: 0.25, fontSize: 30, bgAlpha: 0.85, accent: '#4fd1e8',
      startTime: 0, endTime: Math.max(2, getFinaleStartSec() - 0.3)
    };
    state.badges.push(nb);
    state.selectedBadgeId = nb.id;
    refreshBadgeList();
    renderFrameAtTime(state.currentTime);
  };

  document.getElementById('btnExportMp4').onclick = exportMp41080p;

  // Boot UI sync & clean initial frame
  syncHookInputsToUi();
  syncFinaleInputsToUi();
  renderSceneStrip();
  renderFrameAtTime(0);
});
