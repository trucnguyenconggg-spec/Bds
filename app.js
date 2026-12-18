/* ==========================================================================
   BĐS MAP STUDIO v1.4 — FLYCAM ORBIT 180°, SPEED-RAMP, ZOOM-PUNCH & LIVE HUD
   - True Orbital Camera around land plot:
       * orbit_arc: Orbital elliptical sweep + 40deg rotation (crisp for Google Maps)
       * orbit_180: Dramatic 180deg spin around plot centroid + upright counter-rotated badges!
       * speed_zoom_in / speed_zoom_out: Punchy fast-in, smooth-settle Speed-Ramp curve
   - Zoom-Punch transitions between scenes (fast push + brief sheen + whoosh)
   - Live Rotating Flycam Compass & Altitude HUD (toggleable, pure lightweight 2D vectors)
   - Light Sweep shine across 2.5D plot & CTA button
   - Fixed radius label overlap (smart auto-flip below title) + improved wireframe hook
   ========================================================================== */

const THEMES = {
  amber_orange: {
    name: 'Cam • Vàng (Chuẩn)',
    topFill: 'rgba(249, 115, 22, 0.72)',
    sideFill: 'rgba(154, 52, 18, 0.92)',
    stroke: '#fde047',
    route: '#ef4444',
    routeGlow: 'rgba(239, 68, 68, 0.45)',
    radiusFill: 'rgba(16, 185, 129, 0.22)',
    radiusStroke: '#34d399',
    accent: '#facc15',
    badgeBg: '#dc2626',
    pillBg: 'rgba(9, 13, 22, 0.88)',
    ctaBg: '#f59e0b',
    ctaText: '#090d14'
  },
  emerald_gold: {
    name: 'Ngọc • Vàng Biển',
    topFill: 'rgba(16, 185, 129, 0.68)',
    sideFill: 'rgba(6, 95, 70, 0.92)',
    stroke: '#fde047',
    route: '#facc15',
    routeGlow: 'rgba(250, 204, 21, 0.42)',
    radiusFill: 'rgba(56, 189, 248, 0.22)',
    radiusStroke: '#38bdf8',
    accent: '#34d399',
    badgeBg: '#059669',
    pillBg: 'rgba(6, 24, 19, 0.90)',
    ctaBg: '#10b981',
    ctaText: '#03120c'
  },
  crimson_gold: {
    name: 'Đỏ • Vàng (Nổi)',
    topFill: 'rgba(239, 68, 68, 0.70)',
    sideFill: 'rgba(127, 29, 29, 0.92)',
    stroke: '#fde047',
    route: '#f59e0b',
    routeGlow: 'rgba(245, 158, 11, 0.45)',
    radiusFill: 'rgba(250, 204, 21, 0.20)',
    radiusStroke: '#facc15',
    accent: '#fbbf24',
    badgeBg: '#b91c1c',
    pillBg: 'rgba(20, 10, 12, 0.90)',
    ctaBg: '#ef4444',
    ctaText: '#ffffff'
  },
  cyan_neon: {
    name: 'Xanh Cyan • Trắng',
    topFill: 'rgba(14, 165, 233, 0.68)',
    sideFill: 'rgba(7, 89, 133, 0.92)',
    stroke: '#e0f2fe',
    route: '#38bdf8',
    routeGlow: 'rgba(56, 189, 248, 0.45)',
    radiusFill: 'rgba(56, 189, 248, 0.22)',
    radiusStroke: '#7dd3fc',
    accent: '#38bdf8',
    badgeBg: '#0284c7',
    pillBg: 'rgba(8, 18, 36, 0.90)',
    ctaBg: '#38bdf8',
    ctaText: '#030712'
  }
};

const LAYOUT_ORDER = [
  'wireframe_hook',
  'plot_extrude',
  'route_trace',
  'radius_zone',
  'price_hook',
  'land_doc_reveal',
  'price_cta'
];

const LAYOUT_LABELS = {
  wireframe_hook: '1. Hook Viền Đất Phát Sáng (Nền Tối)',
  plot_extrude: '2. Khối Đất Nổi 2.5D & Đo Đường',
  route_trace: '3. Vẽ Tuyến Đường Thật + Thẻ Phút Gọn',
  radius_zone: '4. Vòng Tròn Bán Kính Tiện Ích',
  price_hook: '5. Hook Sốc Giá & Dấu Đỏ',
  land_doc_reveal: '6. Sổ Đỏ / Ảnh Thực Địa Trượt Lên',
  price_cta: '7. Chốt Giá Lớn & CTA Liên Hệ'
};

const CAMERA_MODES = {
  auto: 'Cam: Tự động Speed-Ramp',
  orbit_arc: 'Cam: Lia vòng cung cân bằng (Gimbal)',
  orbit_180: 'Cam: Xoay 180° quanh đất',
  speed_zoom_in: 'Cam: Lao mạnh vào đất',
  speed_zoom_out: 'Cam: Rút mạnh toàn cảnh',
  pan_lr: 'Cam: Lia ngang mạnh',
  static: 'Cam: Đứng yên'
};

const HOOK_NAMES = {
  wireframe_hook: 'Viền phát sáng',
  plot_extrude: 'Khối 2.5D Orbit',
  price_hook: 'Sốc giá & Dấu đỏ',
  route_trace: 'Chạy đường thật'
};

const SAFE = {
  left: 72,
  right: 954,
  top: 320,
  bottom: 1545,
  get width() { return this.right - this.left; },
  get cx() { return (this.left + this.right) / 2; }
};

/* ==========================================================================
   PRESETS — WITH DYNAMIC ORBIT & SPEED-RAMP CAMERA DEFAULTS
   ========================================================================== */
const PRESETS = {
  hon_yen_159m2: {
    series: 'HÒN YẾN • PHÚ YÊN',
    ctaLabel: 'ZALO THANH HỮU:',
    nextTopic: '0796.686.655 — Nhận sổ & định vị (DL-1265)',
    theme: 'emerald_gold',
    scenes: [
      {
        layout: 'wireframe_hook',
        camera: 'speed_zoom_in',
        title: 'TẦM 6XX TRIỆU Ở TUY AN',
        statMain: '6XX TRIỆU',
        statSub: 'MUA ĐƯỢC ĐẤT GẦN BIỂN?',
        stamp: 'FULL THỔ CƯ',
        polygon: [
          { x: 0.34, y: 0.44 }, { x: 0.62, y: 0.42 },
          { x: 0.66, y: 0.56 }, { x: 0.32, y: 0.58 }
        ],
        duration: 4.8,
        voice: 'Tầm hơn sáu trăm triệu ở Tuy An bây giờ có mua được đất thổ cư gần biển không? Xem nhanh lô một trăm năm mươi chín mét vuông này.'
      },
      {
        layout: 'plot_extrude',
        camera: 'orbit_arc',
        title: '159M² • NGANG 6,5M',
        areaText: '159 m²',
        areaSub: 'FULL THỔ CƯ',
        roadText: 'ĐƯỜNG Ô TÔ TỚI ĐẤT',
        polygon: [
          { x: 0.32, y: 0.44 }, { x: 0.62, y: 0.42 },
          { x: 0.66, y: 0.57 }, { x: 0.30, y: 0.59 }
        ],
        roadLine: [
          { x: 0.22, y: 0.67 }, { x: 0.72, y: 0.66 }
        ],
        duration: 6.0,
        voice: 'Điểm cộng lớn là khuôn đất vuông vức ngang sáu mét rưỡi, một trăm năm mươi chín mét vuông full thổ cư, đường bê tông ô tô vào tận nơi.'
      },
      {
        layout: 'route_trace',
        camera: 'auto',
        title: 'CÁCH BIỂN HÒN YẾN 1,2 KM',
        pinLabel: 'LÔ ĐẤT',
        routeEndLabel: 'BIỂN HÒN YẾN',
        routePoints: [
          { x: 0.34, y: 0.68 },
          { x: 0.42, y: 0.56 },
          { x: 0.50, y: 0.44 },
          { x: 0.62, y: 0.34 },
          { x: 0.76, y: 0.26 }
        ],
        timeCards: [
          { time: '1,2 KM', label: 'Biển Hòn Yến' },
          { time: '2 PHÚT', label: 'Đường ven biển 42m' }
        ],
        duration: 6.8,
        voice: 'Nói thẳng luôn, đất cách biển một phẩy hai cây số nên không phải đất mặt biển giá vài tỷ. Bù lại chạy hai phút là ra thẳng trục đường ven biển bốn mươi hai mét.'
      },
      {
        layout: 'radius_zone',
        camera: 'speed_zoom_out',
        title: 'KHU DÂN CƯ XÃ Ô LOAN',
        origin: { x: 0.48, y: 0.56 },
        radiusLabel: 'BÁN KÍNH 1,2 KM',
        radiusRatio: 0.29,
        timeCards: [
          { time: 'LIỀN KỀ', label: 'Khu dân cư hiện hữu' },
          { time: '3 PHÚT', label: 'Chợ & Trường học' },
          { time: '5 PHÚT', label: 'Biển Hòn Yến' }
        ],
        duration: 5.8,
        voice: 'Nằm sát khu dân cư hiện hữu xã Ô Loan, không phải đất đồng không mông quạnh, bán kính hơn một cây số đủ chợ, trường và bãi biển.'
      },
      {
        layout: 'price_cta',
        camera: 'speed_zoom_in',
        title: 'TÀI CHÍNH MỀM DỄ GIỮ',
        priceMain: '6XX TRIỆU',
        priceSub: 'Xã Ô Loan • Tuy An, Phú Yên',
        stamp: 'MÃ DL-1265',
        duration: 5.5,
        voice: 'Tầm hơn sáu trăm triệu đã có sổ đỏ riêng full thổ cư gần biển. Nhắn Zalo Thanh Hữu trên màn hình để nhận sổ và định vị thực tế nhé.'
      }
    ]
  },

  dat_nen_dautu: {
    series: 'ĐẤT NỀN MẶT TIỀN',
    ctaLabel: 'LIÊN HỆ XEM ĐẤT:',
    nextTopic: 'Nhắn tin nhận sổ đỏ & định vị thực tế',
    theme: 'amber_orange',
    scenes: [
      {
        layout: 'plot_extrude',
        camera: 'orbit_180',
        title: 'LÔ ĐẤT 348M² MẶT TIỀN LỚN',
        areaText: '348 m²',
        areaSub: 'ĐẤT Ở ĐÔ THỊ',
        roadText: 'ĐƯỜNG NHỰA 7M',
        polygon: [
          { x: 0.30, y: 0.43 }, { x: 0.66, y: 0.41 },
          { x: 0.70, y: 0.56 }, { x: 0.28, y: 0.58 }
        ],
        roadLine: [
          { x: 0.22, y: 0.66 }, { x: 0.74, y: 0.65 }
        ],
        duration: 6.2,
        voice: 'Lô đất diện tích ba trăm bốn mươi tám mét vuông, mặt tiền đường nhựa rộng bảy mét xe hơi tránh nhau thoải mái.'
      },
      {
        layout: 'route_trace',
        camera: 'auto',
        title: 'TRỤC KẾT NỐI TRUNG TÂM',
        pinLabel: 'VỊ TRÍ ĐẤT',
        routeEndLabel: 'TRUNG TÂM',
        routePoints: [
          { x: 0.42, y: 0.66 },
          { x: 0.48, y: 0.54 },
          { x: 0.58, y: 0.44 },
          { x: 0.72, y: 0.30 }
        ],
        timeCards: [
          { time: '5 PHÚT', label: 'Chợ & Trường học' },
          { time: '10 PHÚT', label: 'Khu đô thị lớn' },
          { time: '15 PHÚT', label: 'Trung tâm thành phố' }
        ],
        duration: 7.0,
        voice: 'Chỉ năm phút ra chợ, mười phút tới khu đô thị và mười lăm phút vào thẳng trung tâm thành phố.'
      },
      {
        layout: 'radius_zone',
        camera: 'speed_zoom_out',
        title: 'BÁN KÍNH DÂN CƯ HIỆN HỮU',
        origin: { x: 0.50, y: 0.56 },
        radiusLabel: 'BÁN KÍNH 5 PHÚT',
        radiusRatio: 0.28,
        timeCards: [
          { time: '100%', label: 'Dân cư ở kín' },
          { time: 'SỔ SẴN', label: 'Công chứng ngay' }
        ],
        duration: 5.5,
        voice: 'Trong bán kính năm phút dân cư đã ở kín, nhu cầu ở và thuê cao, sổ đỏ sẵn công chứng ngay.'
      },
      {
        layout: 'land_doc_reveal',
        camera: 'speed_zoom_in',
        title: 'PHÁP LÝ & QUY HOẠCH',
        ribbonText: 'PHỦ HỒNG • SỔ RIÊNG',
        captionText: 'Không dính quy hoạch • Ranh mốc rõ ràng',
        duration: 5.8,
        voice: 'Đất phủ hồng quy hoạch ở, không tranh chấp, bao kiểm tra quy hoạch trước khi cọc.'
      },
      {
        layout: 'price_cta',
        camera: 'speed_zoom_in',
        title: 'GIÁ TỐT NHẤT KHU VỰC',
        priceMain: '10 TRIỆU/m²',
        priceSub: 'Thương lượng trực tiếp chủ đất',
        stamp: 'SỔ ĐỎ SẴN',
        duration: 5.5,
        voice: 'Mức giá chỉ mười triệu mỗi mét vuông, làm việc trực tiếp chủ đất. Nhắn tin ngay để nhận sổ và định vị nhé.'
      }
    ]
  }
};

/* ==========================================================================
   STATE
   ========================================================================== */
const state = {
  theme: 'emerald_gold',
  seriesTag: 'HÒN YẾN • PHÚ YÊN',
  ctaLabel: 'ZALO THANH HỮU:',
  nextTopic: '0796.686.655 — Nhận sổ & định vị (DL-1265)',
  darkMap: true,
  flycamHud: true,
  sfxEnabled: true,
  sfxVolume: 0.9,
  scenes: [],
  activeSceneIdx: 0,
  sceneProgress: 0.72,
  touchMode: 'none',
  playSingleSceneOnly: false,
  isPlaying: false,
  isExporting: false,
  totalDuration: 29,
  currentTime: 0,
  playStartWallMs: 0,
  audioStartCtxTime: 0,
  audioCtxStartedRunning: false,
  playbackRate: 1.0,
  audioBuffer: null,
  audioFileName: '',
  audioCtx: null,
  voiceSource: null,
  keepAliveSource: null,
  exportAudioDest: null,
  micRecorder: null,
  micStream: null,
  micChunks: [],
  isRecordingMic: false,
  rafId: null,
  lastFrameTs: 0,
  lastTriggeredScene: -1,
  lastPopStep: -1,
  lastDrawTickIdx: -1,
  lastRouteWpIdx: -1,
  shimmerPlayed: false,
  secondRadarPlayed: false,
  stampPlayed: false,
  isScrubbing: false
};

let compositeCanvas = null;
let ctx = null;
let mockMapCanvas = null;

function initDomRefs() {
  compositeCanvas = document.getElementById('compositeCanvas');
  ctx = compositeCanvas ? compositeCanvas.getContext('2d') : null;
}

/* ==========================================================================
   HELPERS & SPEED-RAMP EASING
   ========================================================================== */
function escapeAttr(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }
function easeOutExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -9 * t); }
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function easeInOutSine(t) { return -(Math.cos(Math.PI * clamp01(t)) - 1) / 2; }
function easeOutBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
// Speed-ramp curve: 78% of motion happens punchily in first 35% of scene, then glides smoothly!
function speedRamp(t) {
  const c = clamp01(t);
  return 0.78 * easeOutExpo(c) + 0.22 * c;
}
function slugify(str) {
  return String(str || 'bandat').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'bandat';
}
function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function getSelectedSpeed() {
  const sel = document.getElementById('voiceSpeed');
  const v = sel ? parseFloat(sel.value) : 1.0;
  return Number.isFinite(v) && v >= 0.7 && v <= 1.6 ? v : 1.0;
}
function getExportFps() {
  const sel = document.getElementById('exportFps');
  return sel && parseInt(sel.value, 10) === 30 ? 30 : 24;
}
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2400);
}
function setExportStatus(msg) {
  const el = document.getElementById('exportStatus');
  if (el) el.textContent = msg;
}
function setAudioStatus(msg, attached = false) {
  const box = document.getElementById('audioStatusBox');
  if (box) box.textContent = msg;
  const pill = document.getElementById('audioStatusPill');
  if (pill) {
    pill.className = attached ? 'pill pill-ok' : 'pill pill-warn';
    pill.textContent = attached ? `Giọng: ${state.audioFileName || 'Đã nạp'}` : 'Chưa nạp giọng';
  }
  updateReadinessChecklist();
}
function drawRoundRect(c, x, y, w, h, r) {
  const sw = Math.max(0, w), sh = Math.max(0, h);
  const rad = Math.max(0, Math.min(r, sw / 2, sh / 2));
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + sw, y, x + sw, y + sh, rad);
  c.arcTo(x + sw, y + sh, x, y + sh, rad);
  c.arcTo(x, y + sh, x, y, rad);
  c.arcTo(x, y, x + sw, y, rad);
  c.closePath();
}
function wrapLines(c, text, maxWidth) {
  const pars = String(text || '').split('\n');
  const out = [];
  pars.forEach(par => {
    const words = par.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (c.measureText(test).width > maxWidth && line) { out.push(line); line = words[i]; }
      else line = test;
    }
    if (line) out.push(line);
  });
  return out;
}
function fitLinesToBox(c, text, maxWidth, maxLines, startSize, minSize, weight = 800) {
  const clean = String(text || '').trim();
  let size = startSize;
  c.font = `${weight} ${size}px "Be Vietnam Pro", sans-serif`;
  let lines = wrapLines(c, clean, maxWidth);
  while (size > minSize && (lines.length > maxLines || lines.some(ln => c.measureText(ln).width > maxWidth))) {
    size -= 2;
    c.font = `${weight} ${size}px "Be Vietnam Pro", sans-serif`;
    lines = wrapLines(c, clean, maxWidth);
  }
  return { size, lines: lines.slice(0, maxLines) };
}
function estimateSpeechDuration(voiceText) {
  const words = String(voiceText || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3.5, +(words / 3.0 + 0.9).toFixed(1));
}
function getSubProg(p, startP, spanP = 0.16, isGhost = false) {
  if (isGhost) return 1.0;
  if (!state.isPlaying && p >= 0.25) return 1.0;
  if (p < startP) return 0;
  return clamp01((p - startP) / Math.max(0.05, spanP));
}

/* ==========================================================================
   CACHED DARK MOODY SATELLITE + ORBITAL / SPEED-RAMP CAMERA ENGINE
   ========================================================================== */
function buildDarkGradedCache(img) {
  try {
    const maxDim = 1440;
    const iw = img.naturalWidth || img.width || 1080;
    const ih = img.naturalHeight || img.height || 1920;
    const scale = Math.min(1, maxDim / Math.max(iw, ih));
    const cw = Math.max(2, Math.round(iw * scale));
    const ch = Math.max(2, Math.round(ih * scale));
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const g = c.getContext('2d');
    if ('filter' in g) {
      g.filter = 'brightness(0.62) contrast(1.16) saturate(0.62)';
      g.drawImage(img, 0, 0, cw, ch);
      g.filter = 'none';
    } else {
      g.drawImage(img, 0, 0, cw, ch);
      g.fillStyle = 'rgba(6, 12, 22, 0.42)';
      g.fillRect(0, 0, cw, ch);
    }
    return c;
  } catch (e) {
    return img;
  }
}

function ensureMockSatelliteCanvas() {
  if (mockMapCanvas) return mockMapCanvas;
  const c = document.createElement('canvas');
  c.width = 540; c.height = 960;
  const g = c.getContext('2d');
  g.fillStyle = '#11181e'; g.fillRect(0, 0, 540, 960);

  g.fillStyle = '#0c1e2e';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(540, 0); g.lineTo(540, 210); g.quadraticCurveTo(320, 170, 0, 230); g.closePath(); g.fill();

  const patches = [
    [0, 220, 260, 240, '#162022'], [260, 210, 280, 250, '#192524'],
    [0, 460, 230, 260, '#1a2320'], [230, 460, 310, 260, '#141d1e'],
    [0, 720, 540, 240, '#12191c']
  ];
  patches.forEach(([x, y, w, h, col]) => { g.fillStyle = col; g.fillRect(x, y, w, h); });

  g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 1.5;
  for (let x = 0; x < 540; x += 60) { g.beginPath(); g.moveTo(x, 210); g.lineTo(x, 960); g.stroke(); }
  for (let y = 210; y < 960; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(540, y); g.stroke(); }

  g.strokeStyle = '#2d3748'; g.lineWidth = 26;
  g.beginPath(); g.moveTo(0, 340); g.lineTo(540, 315); g.stroke();
  g.strokeStyle = '#334155'; g.lineWidth = 16;
  g.beginPath(); g.moveTo(145, 335); g.lineTo(130, 960); g.stroke();
  g.beginPath(); g.moveTo(0, 640); g.lineTo(540, 625); g.stroke();

  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 2; g.setLineDash([10, 10]);
  g.beginPath(); g.moveTo(0, 340); g.lineTo(540, 315); g.stroke();
  g.setLineDash([]);

  mockMapCanvas = c;
  return c;
}

// Compute minimum zoom factor so rotating a 1080x1920 image by `rot` never leaves black corners
function minCoverScaleForRotation(rot) {
  const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
  const W = 1080, H = 1920;
  return Math.max(c + (H / W) * s, c + (W / H) * s);
}

// Gimbal-stabilized camera: smooth continuous curves with pre-allocated rotation margin (zero wobble/jerk!)
function computeCameraTransform(sc, p) {
  if (!state.isPlaying) return { scale: 1.0, fx: 540, fy: 960, panX: 0, panY: 0, rot: 0, maxRot: 0 };
  const W = 1080, H = 1920;
  const mode = sc.camera || 'auto';
  const cp = clamp01(p);
  const sr = speedRamp(cp);
  const sine = easeInOutSine(cp);
  const smooth = easeInOutCubic(cp);

  if (mode === 'static') return { scale: 1.0, fx: W * 0.5, fy: H * 0.5, panX: 0, panY: 0, rot: 0, maxRot: 0 };

  const getFocus = () => {
    if ((sc.layout === 'plot_extrude' || sc.layout === 'wireframe_hook') && Array.isArray(sc.polygon) && sc.polygon.length >= 3) {
      return {
        fx: (sc.polygon.reduce((s, pt) => s + pt.x, 0) / sc.polygon.length) * W,
        fy: (sc.polygon.reduce((s, pt) => s + pt.y, 0) / sc.polygon.length) * H
      };
    }
    if (sc.layout === 'radius_zone' && sc.origin) return { fx: sc.origin.x * W, fy: sc.origin.y * H };
    if (sc.layout === 'route_trace' && Array.isArray(sc.routePoints) && sc.routePoints.length >= 2) {
      const pts = sc.routePoints;
      const trackP = clamp01((cp - 0.06) / 0.66);
      const fIdx = trackP * (pts.length - 1);
      const i0 = Math.min(pts.length - 1, Math.floor(fIdx));
      const i1 = Math.min(pts.length - 1, i0 + 1);
      const frac = fIdx - i0;
      return {
        fx: (pts[i0].x + (pts[i1].x - pts[i0].x) * frac) * W,
        fy: (pts[i0].y + (pts[i1].y - pts[i0].y) * frac) * H
      };
    }
    return { fx: W * 0.5, fy: H * 0.5 };
  };

  const f = getFocus();

  if (mode === 'orbit_180') {
    // Silky-smooth 180-degree gimbal spin with bell-curve scale (always > coverScale, zero kink!)
    const rot = sine * Math.PI;
    const scale = 1.46 + Math.sin(rot) * 0.68; // 1.46 -> 2.14 at 90deg -> 1.46 at 180deg
    return { scale, fx: f.fx, fy: f.fy, panX: 0, panY: 0, rot, maxRot: Math.PI / 2 };
  }

  if (mode === 'orbit_arc') {
    // Balanced gimbal sweep: -14deg -> +14deg with constant monotonic zoom (1.44 -> 1.56), zero shake!
    const maxAngle = 14 * Math.PI / 180;
    const angle = (sine - 0.5) * 2 * maxAngle;
    const scale = 1.44 + sine * 0.12;
    const orbitPanX = (sine - 0.5) * 44;
    return { scale, fx: f.fx, fy: f.fy, panX: orbitPanX, panY: 0, rot: angle, maxRot: maxAngle };
  }

  if (mode === 'speed_zoom_in') {
    return { scale: 1.0 + sr * 0.50, fx: f.fx, fy: f.fy, panX: 0, panY: 0, rot: 0, maxRot: 0 };
  }
  if (mode === 'speed_zoom_out') {
    return { scale: 1.52 - sr * 0.52, fx: f.fx, fy: f.fy, panX: 0, panY: 0, rot: 0, maxRot: 0 };
  }
  if (mode === 'pan_lr') {
    return { scale: 1.24, fx: W * 0.5, fy: H * 0.5, panX: (sine - 0.5) * -160, panY: 0, rot: 0, maxRot: 0 };
  }

  // 'auto' — stabilized gimbal motion per layout
  if (sc.layout === 'plot_extrude') {
    const maxAngle = 11 * Math.PI / 180;
    const angle = (sine - 0.5) * 2 * maxAngle;
    const scale = 1.38 + sine * 0.14;
    return { scale, fx: f.fx, fy: f.fy, panX: (sine - 0.5) * 32, panY: 0, rot: angle, maxRot: maxAngle };
  }
  if (sc.layout === 'route_trace') {
    const pullBack = clamp01((cp - 0.72) / 0.28);
    const scale = 1.38 - easeInOutSine(pullBack) * 0.32;
    return { scale, fx: f.fx, fy: f.fy, panX: 0, panY: 0, rot: 0, maxRot: 0 };
  }
  if (sc.layout === 'radius_zone') {
    return { scale: 1.50 - sr * 0.50, fx: f.fx, fy: f.fy, panX: 0, panY: 0, rot: 0, maxRot: 0 };
  }
  return { scale: 1.0 + sr * 0.18, fx: W * 0.5, fy: H * 0.5, panX: 0, panY: 0, rot: 0, maxRot: 0 };
}

function applyCameraTransform(g, cam) {
  if (cam.scale === 1.0 && cam.panX === 0 && cam.panY === 0 && cam.rot === 0) return;
  const W = 1080, H = 1920;
  const s = cam.scale;
  // Use peak-rotation margin so clamp boundary stays smooth and never jerks during orbit!
  const coverRef = cam.maxRot ? minCoverScaleForRotation(cam.maxRot) : minCoverScaleForRotation(cam.rot);
  const availScale = Math.max(0, s - coverRef);
  const maxShiftX = (W * availScale) * 0.48;
  const maxShiftY = (H * availScale) * 0.48;

  // Soft-clamped focus shift using tanh so it glides smoothly instead of hitting a hard wall
  const rawTx = (W / 2 - cam.fx) * Math.min(0.45, Math.max(0, s - 1)) + (cam.panX || 0);
  const rawTy = (H / 2 - cam.fy) * Math.min(0.45, Math.max(0, s - 1)) + (cam.panY || 0);
  const tx = maxShiftX > 1 ? maxShiftX * Math.tanh(rawTx / maxShiftX) : 0;
  const ty = maxShiftY > 1 ? maxShiftY * Math.tanh(rawTy / maxShiftY) : 0;

  g.translate(W / 2 + tx, H / 2 + ty);
  if (cam.rot) g.rotate(cam.rot);
  g.scale(s, s);
  g.translate(-W / 2, -H / 2);
}

function drawCoverBackground(g, sc, p, extraDark = 0.08) {
  const W = 1080, H = 1920;
  let src = null, iw = 540, ih = 960;
  if (sc.mediaType === 'video' && sc.videoEl && sc.videoEl.readyState >= 2) {
    const vid = sc.videoEl;
    if (state.isPlaying) { if (vid.paused) vid.play().catch(() => {}); }
    else {
      if (!vid.paused) vid.pause();
      if (Number.isFinite(vid.duration) && vid.duration > 0.1) {
        const target = (p * sc.duration) % vid.duration;
        if (Math.abs(vid.currentTime - target) > 0.15) { try { vid.currentTime = target; } catch (e) {} }
      }
    }
    src = vid; iw = vid.videoWidth || 1080; ih = vid.videoHeight || 1920;
  } else if (sc.imageObj) {
    src = (state.darkMap && sc.darkImageCache) ? sc.darkImageCache : sc.imageObj;
    iw = src.naturalWidth || src.width || 1080;
    ih = src.naturalHeight || src.height || 1920;
  } else {
    src = ensureMockSatelliteCanvas();
  }

  const ir = iw / ih, br = W / H;
  let dw = W, dh = H;
  if (ir > br) dw = dh * ir; else dh = dw / ir;
  g.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);

  const wash = (sc.mediaType === 'video' && state.darkMap) ? Math.max(0.36, extraDark) : extraDark;
  if (wash > 0) {
    g.fillStyle = `rgba(5, 9, 17, ${wash})`;
    g.fillRect(0, 0, W, H);
  }
}

function drawSpotlightVignette(g, sc) {
  const W = 1080, H = 1920;
  const vig = g.createRadialGradient(W * 0.5, H * 0.5, 290, W * 0.5, H * 0.5, 1150);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(3, 6, 12, 0.64)');
  g.fillStyle = vig; g.fillRect(0, 0, W, H);

  if (!sc.imageObj && !sc.videoEl && !state.isExporting) {
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.68)';
    drawRoundRect(g, SAFE.cx - 265, SAFE.bottom - 48, 530, 40, 20); g.fill();
    g.font = '700 19px "Be Vietnam Pro", sans-serif';
    g.fillStyle = '#fde047'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Bản đồ mẫu — Vào Tab 2 bấm 📷 Ảnh nền để nạp ảnh thật', SAFE.cx, SAFE.bottom - 27);
    g.restore();
  }
}

// Lightweight Flycam Telemetry & Live Rotating Compass HUD (0% lag!)
function drawFlycamHud(g, cam, th) {
  if (!state.flycamHud) return;
  const deg = Math.round((((cam.rot * 180 / Math.PI) % 360) + 360) % 360);
  const altM = Math.max(45, Math.round(145 / Math.max(0.85, cam.scale)));

  g.save();
  // Top-right mini rotating compass inside SAFE zone
  const cx = SAFE.right - 38, cy = SAFE.top + 34;
  g.fillStyle = 'rgba(7, 11, 18, 0.72)';
  g.beginPath(); g.arc(cx, cy, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = th.accent + 'AA'; g.lineWidth = 2; g.stroke();

  g.save();
  g.translate(cx, cy);
  g.rotate(cam.rot);
  // North red needle
  g.fillStyle = '#ef4444';
  g.beginPath(); g.moveTo(0, -21); g.lineTo(-5, 0); g.lineTo(5, 0); g.closePath(); g.fill();
  // South white needle
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.beginPath(); g.moveTo(0, 21); g.lineTo(-5, 0); g.lineTo(5, 0); g.closePath(); g.fill();
  g.restore();

  // Top-left compact altitude / heading telemetry
  g.font = '700 19px "JetBrains Mono", monospace';
  g.fillStyle = 'rgba(255,255,255,0.78)';
  g.textAlign = 'left'; g.textBaseline = 'middle';
  const hudTxt = `ALT ${altM}m • ${String(deg).padStart(3, '0')}°`;
  g.fillStyle = 'rgba(7, 11, 18, 0.65)';
  drawRoundRect(g, SAFE.left + 6, SAFE.top + 16, 206, 34, 10); g.fill();
  g.fillStyle = '#ef4444'; g.beginPath(); g.arc(SAFE.left + 22, SAFE.top + 33, 5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f8fafc';
  g.fillText(hudTxt, SAFE.left + 35, SAFE.top + 34);
  g.restore();
}

function drawMinimalTopHeader(g, sc, th, p) {
  const enter = easeOutQuart(clamp01(p * 6.5));
  let curY = SAFE.top + (state.flycamHud ? 62 : 8) + (1 - enter) * 12;

  const chkClean = document.getElementById('chkCleanNoWatermark');
  const chName = (document.getElementById('channelName')?.value || '').trim();
  if (chkClean && !chkClean.checked && chName) {
    g.font = '700 22px "Be Vietnam Pro", sans-serif';
    g.fillStyle = 'rgba(255,255,255,0.78)'; g.textAlign = 'center';
    g.fillText(chName, SAFE.cx, curY);
    curY += 26;
  }

  const series = (state.seriesTag || '').trim().toUpperCase();
  if (series) {
    g.font = '800 23px "Be Vietnam Pro", sans-serif';
    const sw = g.measureText(series).width + 40;
    g.fillStyle = th.pillBg; drawRoundRect(g, SAFE.cx - sw / 2, curY, sw, 42, 21); g.fill();
    g.strokeStyle = th.accent; g.lineWidth = 2; g.stroke();
    g.fillStyle = th.accent; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(series, SAFE.cx, curY + 22);
    curY += 56;
  }

  if (sc.title) {
    const tFit = fitLinesToBox(g, sc.title.toUpperCase(), SAFE.width - 28, 2, 42, 28, 900);
    g.font = `900 ${tFit.size}px "Be Vietnam Pro", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,0.85)';
    tFit.lines.forEach((ln, idx) => {
      const ly = curY + 38 + idx * (tFit.size + 10);
      g.strokeText(ln, SAFE.cx, ly);
      g.fillStyle = '#ffffff';
      g.fillText(ln, SAFE.cx, ly);
    });
    curY += 38 + tFit.lines.length * (tFit.size + 10) + 12;
  }
  return curY;
}

function drawCompactTimeCards(g, cards, th, p, isGhost) {
  if (!Array.isArray(cards) || !cards.length) return;
  const list = cards.slice(0, 3);
  const pillH = 74, gap = 12;
  const totalH = list.length * pillH + (list.length - 1) * gap;
  const startY = SAFE.bottom - totalH - 18;
  const startX = SAFE.left + 10;

  list.forEach((cd, idx) => {
    const prog = getSubProg(p, 0.22 + idx * 0.20, 0.18, isGhost);
    if (prog <= 0.01) return;
    if (!isGhost && prog > 0.25 && state.isPlaying && state.lastPopStep < idx + 10) {
      state.lastPopStep = idx + 10; playSfx('pop');
    }
    const ce = easeOutBack(prog);
    const y = startY + idx * (pillH + gap);

    g.save();
    g.translate(startX + (1 - ce) * -36, y);
    g.globalAlpha = clamp01(prog * 2);

    g.font = '900 28px "JetBrains Mono", monospace';
    const timeStr = String(cd.time || '5 PHÚT').toUpperCase();
    const tw = g.measureText(timeStr).width;
    g.font = '800 24px "Be Vietnam Pro", sans-serif';
    const lblStr = String(cd.label || '').trim();
    const lw = Math.min(430, g.measureText(lblStr).width);
    const pillW = Math.min(SAFE.width - 20, tw + lw + 102);

    g.fillStyle = th.pillBg; drawRoundRect(g, 0, 0, pillW, pillH, 18); g.fill();
    g.strokeStyle = th.accent; g.lineWidth = 2.5; g.stroke();

    g.fillStyle = th.accent; drawRoundRect(g, 10, 11, tw + 34, pillH - 22, 12); g.fill();
    g.font = '900 25px "JetBrains Mono", monospace';
    g.fillStyle = '#090d14'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(timeStr, 10 + (tw + 34) / 2, pillH / 2 + 1);

    const lFit = fitLinesToBox(g, lblStr, pillW - (tw + 68), 1, 25, 18, 800);
    g.font = `800 ${lFit.size}px "Be Vietnam Pro", sans-serif`;
    g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(lFit.lines[0] || lblStr, tw + 58, pillH / 2 + 1);
    g.restore();
  });
}

/* ==========================================================================
   7 CINEMATIC LAND-SALES LAYOUT DRAWERS (WITH COUNTER-ROTATED LABELS!)
   ========================================================================== */

// 1. WIREFRAME HOOK (Polished: translucent fill + corner nodes + clean stat spacing)
function drawWireframeHookGeo(g, sc, th, p, isGhost) {
  const poly = Array.isArray(sc.polygon) ? sc.polygon : [];
  if (poly.length < 3) return;
  const W = 1080, H = 1920;
  const drawFrac = isGhost ? 1 : easeOutCubic(clamp01(p * 2.6));
  const segs = poly.length;
  const curSeg = Math.floor(segs * drawFrac);
  if (!isGhost && state.isPlaying && curSeg > state.lastDrawTickIdx && curSeg <= segs) {
    state.lastDrawTickIdx = curSeg; playSfx('draw_tick');
  }

  g.save();
  // Subtle translucent fill so viewers immediately recognize it's a land plot
  g.fillStyle = th.topFill.replace(/[\d.]+\)$/, '0.22)');
  g.globalAlpha = (isGhost || !state.isPlaying) ? 1 : clamp01((p - 0.14) * 3.0);
  g.beginPath();
  g.moveTo(poly[0].x * W, poly[0].y * H);
  for (let i = 1; i < poly.length; i++) g.lineTo(poly[i].x * W, poly[i].y * H);
  g.closePath(); g.fill();

  g.globalAlpha = 1;
  g.lineJoin = 'round'; g.lineCap = 'round';
  const trace = () => {
    g.beginPath();
    const tot = segs * drawFrac;
    g.moveTo(poly[0].x * W, poly[0].y * H);
    for (let i = 0; i < segs; i++) {
      if (tot <= i) break;
      const a = poly[i], b = poly[(i + 1) % segs];
      const f = Math.min(1, tot - i);
      g.lineTo((a.x + (b.x - a.x) * f) * W, (a.y + (b.y - a.y) * f) * H);
    }
  };
  g.strokeStyle = th.accent + '44'; g.lineWidth = 18; trace(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 6; trace(); g.stroke();

  // Glowing corner boundary pegs
  if (drawFrac > 0.3) {
    poly.forEach(pt => {
      g.fillStyle = th.accent; g.beginPath(); g.arc(pt.x * W, pt.y * H, 9, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke();
    });
  }
  g.restore();
}

function drawWireframeHookUI(g, sc, th, p, contentTop, isGhost) {
  const cx = SAFE.cx;
  const slam = isGhost ? 1 : easeOutBack(clamp01(p * 4.2));
  const yCenter = 1040; // slightly lower so plot polygon above stays super clear

  g.save();
  g.translate(cx, yCenter);
  g.scale(0.8 + slam * 0.2, 0.8 + slam * 0.2);
  const st = (sc.statMain || '6XX TRIỆU').toUpperCase();
  let fSize = 118;
  g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`;
  while (g.measureText(st).width > SAFE.width - 36 && fSize > 56) { fSize -= 6; g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,0.92)';
  g.strokeText(st, 0, 0);
  g.fillStyle = th.accent; g.fillText(st, 0, 0);
  g.restore();

  const subP = getSubProg(p, 0.24, 0.16, isGhost);
  if (sc.statSub && subP > 0.01) {
    if (!isGhost && subP > 0.2 && state.isPlaying && state.lastPopStep < 0) { state.lastPopStep = 0; playSfx('pop'); }
    const se = easeOutBack(subP);
    g.save();
    g.translate(cx, yCenter + 114);
    g.scale(0.86 + se * 0.14, 0.86 + se * 0.14);
    g.font = '900 32px "Be Vietnam Pro", sans-serif';
    const sw = Math.min(SAFE.width - 40, g.measureText(sc.statSub.toUpperCase()).width + 54);
    g.fillStyle = th.pillBg; drawRoundRect(g, -sw / 2, -32, sw, 64, 18); g.fill();
    g.strokeStyle = th.accent; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(sc.statSub.toUpperCase(), 0, 2);
    g.restore();
  }

  const stTxt = (sc.stamp || '').trim().toUpperCase();
  const stProg = getSubProg(p, 0.36, 0.14, isGhost);
  if (stTxt && stProg > 0.01) {
    if (!isGhost && state.isPlaying && !state.stampPlayed) { state.stampPlayed = true; playSfx('stamp_slam'); }
    const sScale = 1 + (1 - easeOutCubic(stProg)) * 0.75;
    g.save();
    g.translate(cx + 150, yCenter - 108);
    g.rotate(-0.12); g.scale(sScale, sScale);
    g.font = '900 36px "Be Vietnam Pro", sans-serif';
    const sw = g.measureText(stTxt).width + 46;
    g.fillStyle = 'rgba(185, 28, 28, 0.94)'; drawRoundRect(g, -sw / 2, -32, sw, 64, 14); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(stTxt, 0, 2);
    g.restore();
  }
}

// 2. 2.5D EXTRUDED PLOT BLOCK (With Light Sweep Shine + Counter-Rotated Upright Badges!)
function drawPlotExtrudeGeo(g, sc, th, p, isGhost, camRot = 0) {
  const poly = Array.isArray(sc.polygon) ? sc.polygon : [];
  const W = 1080, H = 1920;

  if (poly.length >= 2) {
    const drawFrac = isGhost ? 1 : easeOutCubic(clamp01(p * 2.8));
    const segs = poly.length >= 3 ? poly.length : poly.length - 1;
    const curSeg = Math.floor(segs * drawFrac);
    if (!isGhost && state.isPlaying && curSeg > state.lastDrawTickIdx && curSeg <= segs) {
      state.lastDrawTickIdx = curSeg; playSfx('draw_tick');
    }

    const rise = (isGhost || !state.isPlaying) ? 1.0 : easeOutBack(clamp01((p - 0.10) * 3.0));
    const extrudeH = 24 * Math.max(0, rise);
    const pts = poly.map(pt => ({ x: pt.x * W, y: pt.y * H }));

    g.save();
    if (pts.length >= 3 && rise > 0.02) {
      // Ground shadow
      g.fillStyle = 'rgba(0, 0, 0, 0.48)';
      g.beginPath();
      g.moveTo(pts[0].x + 12, pts[0].y + 15);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x + 12, pts[i].y + 15);
      g.closePath(); g.fill();

      // 2.5D Side Walls
      g.fillStyle = th.sideFill;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        g.beginPath();
        g.moveTo(a.x, a.y); g.lineTo(b.x, b.y);
        g.lineTo(b.x, b.y - extrudeH); g.lineTo(a.x, a.y - extrudeH);
        g.closePath(); g.fill();
      }

      // Luminous Top Face + Diagonal Light Sweep Shine!
      g.save();
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y - extrudeH);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y - extrudeH);
      g.closePath();
      g.fillStyle = th.topFill; g.fill();
      if (state.isPlaying) {
        if (!isGhost && p > 0.34 && !state.shimmerPlayed) { state.shimmerPlayed = true; playSfx('shimmer'); }
        g.clip();
        const sweepX = ((p * 2.2) % 1.4 - 0.2) * W;
        const shine = g.createLinearGradient(sweepX - 110, 0, sweepX + 110, 240);
        shine.addColorStop(0, 'rgba(255,255,255,0)');
        shine.addColorStop(0.5, 'rgba(255,255,255,0.36)');
        shine.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = shine; g.fillRect(0, 0, W, H);
      }
      g.restore();
    }

    // Crisp Glowing Top Border
    g.lineJoin = 'round'; g.lineCap = 'round';
    const traceTop = () => {
      g.beginPath();
      const tot = segs * drawFrac;
      g.moveTo(pts[0].x, pts[0].y - extrudeH);
      for (let i = 0; i < segs; i++) {
        if (tot <= i) break;
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const f = Math.min(1, tot - i);
        g.lineTo(a.x + (b.x - a.x) * f, (a.y + (b.y - a.y) * f) - extrudeH);
      }
    };
    g.strokeStyle = th.stroke + '55'; g.lineWidth = 16; traceTop(); g.stroke();
    g.strokeStyle = th.stroke; g.lineWidth = 7; traceTop(); g.stroke();

    if (!state.isPlaying && !state.isExporting && state.touchMode === 'poly') {
      pts.forEach((pt, idx) => {
        g.fillStyle = '#ffffff'; g.strokeStyle = '#ef4444'; g.lineWidth = 4;
        g.beginPath(); g.arc(pt.x, pt.y - extrudeH, 16, 0, Math.PI * 2); g.fill(); g.stroke();
        g.font = '800 18px "JetBrains Mono", monospace'; g.fillStyle = '#090d14';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(idx + 1), pt.x, pt.y - extrudeH + 1);
      });
    }
    g.restore();

    // Floating Area Badge — counter-rotated by -camRot so it stays 100% upright even during 180deg spin!
    const areaProg = getSubProg(p, 0.22, 0.18, isGhost);
    if (sc.areaText && pts.length >= 3 && areaProg > 0.01) {
      if (!isGhost && areaProg > 0.25 && state.isPlaying && state.lastPopStep < 1) { state.lastPopStep = 1; playSfx('pop'); }
      const cx = pts.reduce((s, pt) => s + pt.x, 0) / pts.length;
      const cy = (pts.reduce((s, pt) => s + pt.y, 0) / pts.length) - extrudeH;
      const ae = easeOutBack(areaProg);
      g.save();
      g.translate(cx, cy);
      if (camRot) g.rotate(-camRot);
      g.scale(0.84 + ae * 0.16, 0.84 + ae * 0.16);
      const hasSub = Boolean(sc.areaSub);
      g.font = '900 40px "Be Vietnam Pro", sans-serif';
      const w1 = g.measureText(sc.areaText.toUpperCase()).width;
      g.font = '800 22px "Be Vietnam Pro", sans-serif';
      const w2 = hasSub ? g.measureText(sc.areaSub.toUpperCase()).width : 0;
      const bw = Math.max(w1, w2) + 52;
      const bh = hasSub ? 102 : 68;
      g.fillStyle = th.pillBg; drawRoundRect(g, -bw / 2, -bh / 2, bw, bh, 18); g.fill();
      g.strokeStyle = th.stroke; g.lineWidth = 3.5; g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '900 38px "Be Vietnam Pro", sans-serif'; g.fillStyle = '#ffffff';
      g.fillText(sc.areaText.toUpperCase(), 0, hasSub ? -15 : 2);
      if (hasSub) {
        g.font = '800 21px "Be Vietnam Pro", sans-serif'; g.fillStyle = th.accent;
        g.fillText(sc.areaSub.toUpperCase(), 0, 25);
      }
      g.restore();
    }
  }

  // Road Width Double-Headed Arrow (counter-rotated text label!)
  const road = Array.isArray(sc.roadLine) ? sc.roadLine : [];
  const roadProg = getSubProg(p, 0.48, 0.20, isGhost);
  if (road.length === 2 && roadProg > 0.01) {
    if (!isGhost && roadProg > 0.25 && state.isPlaying && state.lastPopStep < 2) { state.lastPopStep = 2; playSfx('chime'); }
    const x1 = road[0].x * W, y1 = road[0].y * H, x2 = road[1].x * W, y2 = road[1].y * H;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const re = easeOutCubic(roadProg);
    const ax1 = mx + (x1 - mx) * re, ay1 = my + (y1 - my) * re;
    const ax2 = mx + (x2 - mx) * re, ay2 = my + (y2 - my) * re;
    const ang = Math.atan2(y2 - y1, x2 - x1);

    g.save();
    g.strokeStyle = th.stroke; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ax1, ay1); g.lineTo(ax2, ay2); g.stroke();

    const head = (x, y, a) => {
      g.fillStyle = th.stroke; g.beginPath(); g.moveTo(x, y);
      g.lineTo(x - 20 * Math.cos(a - 0.42), y - 20 * Math.sin(a - 0.42));
      g.lineTo(x - 20 * Math.cos(a + 0.42), y - 20 * Math.sin(a + 0.42));
      g.closePath(); g.fill();
    };
    head(ax2, ay2, ang); head(ax1, ay1, ang + Math.PI);

    if (sc.roadText) {
      g.save();
      g.translate(mx, my);
      if (camRot) g.rotate(-camRot);
      g.font = '900 28px "Be Vietnam Pro", sans-serif';
      const rw = g.measureText(sc.roadText.toUpperCase()).width + 40;
      g.fillStyle = th.pillBg; drawRoundRect(g, -rw / 2, -24, rw, 48, 14); g.fill();
      g.strokeStyle = th.stroke; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = th.accent; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(sc.roadText.toUpperCase(), 0, 2);
      g.restore();
    }
    g.restore();
  }
}

// 3. REAL-ROAD POLYLINE ROUTE TRACE (Counter-rotated pins & end label!)
function drawRouteTraceGeo(g, sc, th, p, isGhost, camRot = 0) {
  const pts = Array.isArray(sc.routePoints) ? sc.routePoints : [];
  if (pts.length < 1) return;
  const W = 1080, H = 1920;
  const pxPts = pts.map(pt => ({ x: pt.x * W, y: pt.y * H }));

  if (pxPts.length >= 2) {
    const drawFrac = isGhost ? 1 : easeOutCubic(clamp01((p - 0.06) / 0.64));
    const segLens = [];
    let totalLen = 0;
    for (let i = 0; i < pxPts.length - 1; i++) {
      const len = Math.hypot(pxPts[i + 1].x - pxPts[i].x, pxPts[i + 1].y - pxPts[i].y);
      segLens.push(len); totalLen += len;
    }
    const targetLen = totalLen * drawFrac;
    const curWp = Math.floor((pxPts.length - 1) * drawFrac);
    if (!isGhost && state.isPlaying && curWp > state.lastRouteWpIdx && curWp > 0 && curWp < pxPts.length - 1) { state.lastRouteWpIdx = curWp; playSfx('draw_tick'); }
    let tipX = pxPts[0].x, tipY = pxPts[0].y;

    const tracePolyline = () => {
      g.beginPath();
      g.moveTo(pxPts[0].x, pxPts[0].y);
      let acc = 0;
      for (let i = 0; i < segLens.length; i++) {
        if (acc + segLens[i] <= targetLen) {
          g.lineTo(pxPts[i + 1].x, pxPts[i + 1].y);
          tipX = pxPts[i + 1].x; tipY = pxPts[i + 1].y;
          acc += segLens[i];
        } else {
          const f = segLens[i] > 0 ? Math.max(0, (targetLen - acc) / segLens[i]) : 0;
          tipX = pxPts[i].x + (pxPts[i + 1].x - pxPts[i].x) * f;
          tipY = pxPts[i].y + (pxPts[i + 1].y - pxPts[i].y) * f;
          g.lineTo(tipX, tipY);
          break;
        }
      }
    };

    g.save();
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = th.routeGlow; g.lineWidth = 26; tracePolyline(); g.stroke();
    g.strokeStyle = th.route; g.lineWidth = 10; tracePolyline(); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.setLineDash([16, 14]); tracePolyline(); g.stroke();
    g.setLineDash([]);

    // Moving beacon with pulse ring
    const pulseR = 14 + Math.sin(performance.now() * 0.012) * 5;
    g.strokeStyle = th.route; g.lineWidth = 3.5;
    g.beginPath(); g.arc(tipX, tipY, pulseR + 8, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(tipX, tipY, 13, 0, Math.PI * 2); g.fill();
    g.strokeStyle = th.route; g.lineWidth = 5; g.stroke();
    g.restore();

    if (drawFrac > 0.85 && sc.routeEndLabel) {
      if (!isGhost && state.isPlaying && state.lastPopStep < 1) { state.lastPopStep = 1; playSfx('pin_drop'); }
      const endPt = pxPts[pxPts.length - 1];
      const lbl = sc.routeEndLabel.toUpperCase();
      g.save();
      g.font = '900 26px "Be Vietnam Pro", sans-serif';
      const rw = g.measureText(lbl).width + 42;
      const lx = Math.max(SAFE.left + rw / 2, Math.min(SAFE.right - rw / 2, endPt.x));
      const ly = Math.max(SAFE.top + 130, endPt.y - 44);
      g.translate(lx, ly);
      if (camRot) g.rotate(-camRot);
      g.fillStyle = th.pillBg; drawRoundRect(g, -rw / 2, -24, rw, 48, 14); g.fill();
      g.strokeStyle = th.accent; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(lbl, 0, 1);
      g.restore();
    }
  }

  if (!state.isPlaying && !state.isExporting && state.touchMode === 'route') {
    pxPts.forEach((pt, idx) => {
      g.fillStyle = '#ffffff'; g.strokeStyle = th.route; g.lineWidth = 4;
      g.beginPath(); g.arc(pt.x, pt.y, 15, 0, Math.PI * 2); g.fill(); g.stroke();
      g.font = '800 18px "JetBrains Mono", monospace'; g.fillStyle = '#090d14';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(idx + 1), pt.x, pt.y + 1);
    });
  }

  const startPt = pxPts[0];
  g.save();
  g.translate(startPt.x, startPt.y);
  if (camRot) g.rotate(-camRot);
  g.fillStyle = '#ef4444';
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(-28, -30, -30, -64, 0, -64);
  g.bezierCurveTo(30, -64, 28, -30, 0, 0); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, -40, 9, 0, Math.PI * 2); g.fill();

  const pLbl = (sc.pinLabel || 'LÔ ĐẤT').toUpperCase();
  g.font = '900 22px "Be Vietnam Pro", sans-serif';
  const pw = g.measureText(pLbl).width + 32;
  g.fillStyle = '#dc2626'; drawRoundRect(g, -pw / 2, 12, pw, 40, 12); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(pLbl, 0, 33);
  g.restore();
}

// 4. EXPANDING RADIUS ZONE (FIXED: label NEVER overlaps top title!)
function drawRadiusZoneGeo(g, sc, th, p, isGhost, camRot = 0) {
  const W = 1080, H = 1920;
  const orig = sc.origin || { x: 0.5, y: 0.56 };
  const ox = orig.x * W, oy = orig.y * H;
  const maxR = Math.max(150, Math.min(430, (Number(sc.radiusRatio) || 0.29) * W));
  const expand = isGhost ? 1 : easeOutQuart(clamp01(p * 2.2));
  const curR = maxR * expand;

  if (!isGhost && p > 0.14 && state.isPlaying && state.lastPopStep < 1) {
    state.lastPopStep = 1; playSfx('radar_ping');
  }

  g.save();
  g.fillStyle = th.radiusFill;
  g.beginPath(); g.arc(ox, oy, curR, 0, Math.PI * 2); g.fill();

  g.strokeStyle = th.radiusStroke; g.lineWidth = 6;
  g.beginPath(); g.arc(ox, oy, curR, 0, Math.PI * 2); g.stroke();

  g.strokeStyle = th.radiusStroke + '88'; g.lineWidth = 3; g.setLineDash([12, 12]);
  g.beginPath(); g.arc(ox, oy, curR * 0.55, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);

  // Radar sweep wave
  if (!isGhost && state.isPlaying && p > 0.56 && !state.secondRadarPlayed) { state.secondRadarPlayed = true; playSfx('radar_ping'); }
  if (state.isPlaying && expand > 0.35) {
    const waveR = ((p * 2.0) % 1.0) * curR;
    g.strokeStyle = th.radiusStroke; g.lineWidth = 3;
    g.globalAlpha = 1 - (waveR / Math.max(1, curR));
    g.beginPath(); g.arc(ox, oy, waveR, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 1;

    const ang = (p * Math.PI * 2.4) - Math.PI / 2;
    g.strokeStyle = th.radiusStroke; g.lineWidth = 4;
    g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(ang) * curR, oy + Math.sin(ang) * curR); g.stroke();
  }

  // Center Origin Dot
  g.fillStyle = '#ef4444'; g.beginPath(); g.arc(ox, oy, 18, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke();

  // Radius label placed cleanly JUST BELOW center pin (never collides with top title even at 1.55x zoom!)
  if (sc.radiusLabel && expand > 0.45) {
    const lbl = sc.radiusLabel.toUpperCase();
    g.save();
    g.translate(ox, oy + 54);
    if (camRot) g.rotate(-camRot);
    g.font = '900 26px "JetBrains Mono", monospace';
    const lw = g.measureText(lbl).width + 40;
    g.fillStyle = th.pillBg; drawRoundRect(g, -lw / 2, -24, lw, 48, 15); g.fill();
    g.strokeStyle = th.radiusStroke; g.lineWidth = 3; g.stroke();
    g.fillStyle = th.radiusStroke; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(lbl, 0, 1);
    g.restore();
  }
  g.restore();
}

// 5. PRICE HOOK
function drawPriceHook(g, sc, th, p, contentTop, isGhost) {
  const cx = SAFE.cx;
  const slam = isGhost ? 1 : easeOutBack(clamp01(p * 4.5));
  const priceY = contentTop + 250;

  g.save();
  g.translate(cx, priceY); g.scale(0.78 + slam * 0.22, 0.78 + slam * 0.22);
  const pTxt = (sc.priceMain || '6XX TRIỆU').toUpperCase();
  let fSize = 114;
  g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`;
  while (g.measureText(pTxt).width > SAFE.width - 32 && fSize > 52) { fSize -= 6; g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 15; g.strokeStyle = 'rgba(0,0,0,0.9)';
  g.strokeText(pTxt, 0, 0); g.fillStyle = th.accent; g.fillText(pTxt, 0, 0);
  g.restore();

  const stTxt = (sc.stamp || 'FULL THỔ CƯ').trim().toUpperCase();
  const stProg = getSubProg(p, 0.18, 0.14, isGhost);
  if (stTxt && stProg > 0.01) {
    if (!isGhost && state.isPlaying && !state.stampPlayed) { state.stampPlayed = true; playSfx('stamp_slam'); }
    const sScale = 1 + (1 - easeOutCubic(stProg)) * 0.8;
    g.save();
    g.translate(cx + 125, priceY - 112); g.rotate(-0.14); g.scale(sScale, sScale);
    g.font = '900 40px "Be Vietnam Pro", sans-serif';
    const sw = g.measureText(stTxt).width + 50;
    g.fillStyle = 'rgba(185, 28, 28, 0.94)'; drawRoundRect(g, -sw / 2, -35, sw, 70, 14); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(stTxt, 0, 2);
    g.restore();
  }

  const badges = (Array.isArray(sc.hookBadges) && sc.hookBadges.length ? sc.hookBadges : ['159m²', 'Ngang 6,5m', 'Đường ô tô']).slice(0, 3);
  const gap = 12, totalW = SAFE.width - 20;
  const bw = Math.floor((totalW - gap * (badges.length - 1)) / badges.length);
  const by = priceY + 128;

  badges.forEach((txt, i) => {
    const bp = getSubProg(p, 0.34 + i * 0.12, 0.16, isGhost);
    if (bp <= 0.01) return;
    if (!isGhost && bp > 0.25 && state.isPlaying && state.lastPopStep < i) { state.lastPopStep = i; playSfx('pop'); }
    const be = easeOutBack(bp);
    const x = cx - totalW / 2 + i * (bw + gap);
    g.save();
    g.translate(x + bw / 2, by + 44); g.scale(0.84 + be * 0.16, 0.84 + be * 0.16);
    g.fillStyle = th.pillBg; drawRoundRect(g, -bw / 2, -44, bw, 88, 16); g.fill();
    g.strokeStyle = th.accent; g.lineWidth = 2.5; g.stroke();
    const f = fitLinesToBox(g, txt, bw - 18, 2, 26, 18, 800);
    g.font = `800 ${f.size}px "Be Vietnam Pro", sans-serif`;
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const step = f.size + 4;
    f.lines.forEach((ln, li) => g.fillText(ln, 0, (li - (f.lines.length - 1) / 2) * step));
    g.restore();
  });
}

// 6. LAND DOC / REAL PHOTO SLIDE-UP
function drawLandDocReveal(g, sc, th, p, contentTop, isGhost) {
  const enter = isGhost ? 1 : easeOutQuart(clamp01(p * 3.4));
  const boxW = SAFE.width - 24;
  const boxH = Math.min(680, SAFE.bottom - contentTop - 130);
  const bx = SAFE.cx;
  const by = contentTop + (SAFE.bottom - contentTop - boxH) / 2 + 10 + (1 - enter) * 140;

  if (!isGhost && p > 0.15 && state.isPlaying && state.lastPopStep < 0) { state.lastPopStep = 0; playSfx('stamp_slam'); }

  g.save();
  g.translate(bx, by);
  g.fillStyle = '#ffffff'; drawRoundRect(g, -boxW / 2, -boxH / 2, boxW, boxH, 24); g.fill();
  g.strokeStyle = th.accent; g.lineWidth = 6; g.stroke();

  const pad = 14, vw = boxW - pad * 2, vh = boxH - pad * 2;
  g.save();
  drawRoundRect(g, -vw / 2, -vh / 2, vw, vh, 14); g.clip();
  if (sc.fgImageObj) {
    const img = sc.fgImageObj;
    const iw = img.naturalWidth || img.width || 16, ih = img.naturalHeight || img.height || 9;
    const ir = iw / ih, br = vw / vh;
    let dw = vw, dh = vh;
    if (ir > br) dw = dh * ir; else dh = dw / ir;
    g.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  } else {
    g.fillStyle = '#0f172a'; g.fillRect(-vw / 2, -vh / 2, vw, vh);
    g.strokeStyle = th.accent; g.lineWidth = 3;
    g.strokeRect(-vw * 0.34, -vh * 0.28, vw * 0.68, vh * 0.52);
    g.font = '900 28px "Be Vietnam Pro", sans-serif';
    g.fillStyle = th.accent; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('ẢNH SỔ ĐỎ / THỰC ĐỊA', 0, -20);
    g.font = '600 21px "Be Vietnam Pro", sans-serif';
    g.fillStyle = '#cbd5e1';
    g.fillText('Bấm 📜 Nạp ảnh nổi ở Tab 2 để thay', 0, 22);
  }
  g.restore();

  if (sc.ribbonText) {
    const rTxt = sc.ribbonText.toUpperCase();
    g.font = '900 26px "Be Vietnam Pro", sans-serif';
    const rw = Math.min(boxW - 36, g.measureText(rTxt).width + 56);
    g.fillStyle = th.badgeBg; drawRoundRect(g, -rw / 2, -boxH / 2 - 26, rw, 54, 15); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(rTxt, 0, -boxH / 2 + 1);
  }
  g.restore();

  if (sc.captionText) {
    const cy = Math.min(SAFE.bottom - 52, by + boxH / 2 + 42);
    const cFit = fitLinesToBox(g, sc.captionText, SAFE.width - 56, 2, 26, 20, 800);
    g.fillStyle = th.pillBg; drawRoundRect(g, SAFE.left + 12, cy - 34, SAFE.width - 24, 68, 16); g.fill();
    g.font = `800 ${cFit.size}px "Be Vietnam Pro", sans-serif`;
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(cFit.lines[0] || sc.captionText, SAFE.cx, cy + 1);
  }
}

// 7. PRICE CTA (with animated Light Sweep across CTA button!)
function drawPriceCta(g, sc, th, p, contentTop, isGhost) {
  const cx = SAFE.cx;
  const slam = isGhost ? 1 : easeOutBack(clamp01(p * 4.5));
  const priceY = contentTop + 215;

  g.save();
  g.translate(cx, priceY); g.scale(0.8 + slam * 0.2, 0.8 + slam * 0.2);
  const pTxt = (sc.priceMain || '6XX TRIỆU').toUpperCase();
  let fSize = 112;
  g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`;
  while (g.measureText(pTxt).width > SAFE.width - 36 && fSize > 52) { fSize -= 6; g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,0.88)';
  g.strokeText(pTxt, 0, 0); g.fillStyle = th.accent; g.fillText(pTxt, 0, 0);
  g.restore();

  if (sc.priceSub) {
    const sFit = fitLinesToBox(g, sc.priceSub, SAFE.width - 56, 2, 32, 24, 800);
    g.font = `800 ${sFit.size}px "Be Vietnam Pro", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.85)';
    sFit.lines.forEach((ln, i) => {
      const ly = priceY + 100 + i * (sFit.size + 10);
      g.strokeText(ln, cx, ly); g.fillStyle = '#ffffff'; g.fillText(ln, cx, ly);
    });
  }

  const stTxt = (sc.stamp || '').trim().toUpperCase();
  const stProg = getSubProg(p, 0.22, 0.14, isGhost);
  if (stTxt && stProg > 0.01) {
    if (!isGhost && state.isPlaying && !state.stampPlayed) { state.stampPlayed = true; playSfx('stamp_slam'); }
    const sScale = 1 + (1 - easeOutCubic(stProg)) * 0.78;
    g.save();
    g.translate(cx + 150, priceY - 108); g.rotate(-0.14); g.scale(sScale, sScale);
    g.font = '900 38px "Be Vietnam Pro", sans-serif';
    const sw = g.measureText(stTxt).width + 48;
    g.fillStyle = 'rgba(185, 28, 28, 0.94)'; drawRoundRect(g, -sw / 2, -34, sw, 68, 14); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(stTxt, 0, 2);
    g.restore();
  }

  const ctaProg = getSubProg(p, 0.42, 0.2, isGhost);
  const ctaHdr = (state.ctaLabel || '').trim().toUpperCase();
  const ctaBody = (state.nextTopic || '').trim();
  if (ctaProg > 0.01 && (ctaHdr || ctaBody)) {
    if (!isGhost && state.isPlaying && state.lastPopStep < 2) { state.lastPopStep = 2; playSfx('chime'); setTimeout(() => { if (state.isPlaying) playSfx('shimmer'); }, 180); }
    const ce = easeOutBack(ctaProg);
    const boxW = SAFE.width - 36;
    const tFit = fitLinesToBox(g, ctaBody || ctaHdr, boxW - 56, 2, 33, 23, 900);
    const boxH = (ctaHdr && ctaBody) ? (tFit.lines.length > 1 ? 174 : 144) : 114;

    g.save();
    g.translate(cx, Math.min(SAFE.bottom - boxH / 2 - 22, priceY + 305));
    g.scale(0.86 + ce * 0.14, 0.86 + ce * 0.14);
    g.fillStyle = th.ctaBg; drawRoundRect(g, -boxW / 2, -boxH / 2, boxW, boxH, 24); g.fill();

    // Animated diagonal shine across CTA box
    if (state.isPlaying) {
      g.save();
      drawRoundRect(g, -boxW / 2, -boxH / 2, boxW, boxH, 24); g.clip();
      const sx = (((p * 1.8) % 1.3) - 0.15) * boxW - boxW / 2;
      const sh = g.createLinearGradient(sx - 70, -boxH / 2, sx + 70, boxH / 2);
      sh.addColorStop(0, 'rgba(255,255,255,0)');
      sh.addColorStop(0.5, 'rgba(255,255,255,0.34)');
      sh.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sh; g.fillRect(-boxW / 2, -boxH / 2, boxW, boxH);
      g.restore();
    }

    g.strokeStyle = '#ffffff'; g.lineWidth = 3.5;
    drawRoundRect(g, -boxW / 2, -boxH / 2, boxW, boxH, 24); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ctaHdr && ctaBody) {
      g.font = '800 23px "Be Vietnam Pro", sans-serif';
      g.fillStyle = th.ctaText; g.globalAlpha = 0.85;
      g.fillText(ctaHdr, 0, -boxH / 2 + 36); g.globalAlpha = 1;
      g.font = `900 ${tFit.size}px "Be Vietnam Pro", sans-serif`;
      const by = tFit.lines.length === 1 ? 18 : 2;
      tFit.lines.forEach((ln, i) => g.fillText(ln, 0, by + i * (tFit.size + 8)));
    } else {
      g.font = `900 ${tFit.size}px "Be Vietnam Pro", sans-serif`;
      g.fillStyle = th.ctaText;
      tFit.lines.forEach((ln, i) => g.fillText(ln, 0, (i - (tFit.lines.length - 1) / 2) * (tFit.size + 8)));
    }
    g.restore();
  }
}

function drawSafeZoneGuide(g) {
  const chk = document.getElementById('chkSafeZone');
  if (!chk || !chk.checked || state.isExporting) return;
  g.save();
  g.fillStyle = 'rgba(239, 68, 68, 0.18)';
  g.fillRect(0, 0, 1080, SAFE.top);
  g.fillRect(0, SAFE.bottom, 1080, 1920 - SAFE.bottom);
  g.fillStyle = 'rgba(245, 158, 11, 0.14)';
  g.fillRect(0, SAFE.top, SAFE.left, SAFE.bottom - SAFE.top);
  g.fillRect(SAFE.right, SAFE.top, 1080 - SAFE.right, SAFE.bottom - SAFE.top);
  g.strokeStyle = '#10b981'; g.lineWidth = 4; g.setLineDash([14, 10]);
  g.strokeRect(SAFE.left, SAFE.top, SAFE.width, SAFE.bottom - SAFE.top);
  g.restore();
}

/* ==========================================================================
   MASTER RENDER LOOP WITH ZOOM-PUNCH TRANSITIONS
   ========================================================================== */
function renderCompositeFrame(nowTs, dt) {
  if (!ctx) return;
  const th = THEMES[state.theme] || THEMES.amber_orange;
  const sc = state.scenes[state.activeSceneIdx] || state.scenes[0];
  if (!sc) return;

  if (state.isPlaying && state.lastTriggeredScene !== state.activeSceneIdx) {
    state.lastTriggeredScene = state.activeSceneIdx;
    state.lastPopStep = -1;
    state.lastDrawTickIdx = -1;
    state.lastRouteWpIdx = -1;
    state.shimmerPlayed = false;
    state.secondRadarPlayed = false;
    state.stampPlayed = false;
    if (state.activeSceneIdx === 0) {
      playSfx('sub_hit');
      setTimeout(() => { if (state.isPlaying) playSfx('riser'); }, 180);
    } else if (sc.layout === 'price_cta' || sc.layout === 'price_hook') {
      playSfx('whoosh');
      setTimeout(() => { if (state.isPlaying) playSfx('sub_hit'); }, 120);
    } else if (sc.layout === 'route_trace') {
      playSfx('whoosh');
      setTimeout(() => { if (state.isPlaying) playSfx('pin_drop'); }, 180);
    } else if (sc.layout === 'plot_extrude') {
      playSfx('whoosh');
      setTimeout(() => { if (state.isPlaying) playSfx('whoosh_soft'); }, 220);
    } else {
      playSfx('whoosh');
    }
  }

  const renderSingle = (targetSc, prog, alpha, isGhost, transScale = 1.0) => {
    if (!targetSc || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    if (transScale !== 1.0) {
      ctx.translate(540, 960);
      ctx.scale(transScale, transScale);
      ctx.translate(-540, -960);
    }

    const extraDark = targetSc.layout === 'wireframe_hook' ? 0.50
      : ((targetSc.layout === 'land_doc_reveal' || targetSc.layout === 'price_cta' || targetSc.layout === 'price_hook') ? 0.42 : 0.08);

    // 1. Geo-locked World Layer (Satellite + 2.5D Plot + Traced Road + Radius Circle)
    const cam = computeCameraTransform(targetSc, prog);
    ctx.save();
    applyCameraTransform(ctx, cam);
    drawCoverBackground(ctx, targetSc, prog, extraDark);
    if (targetSc.layout === 'wireframe_hook') drawWireframeHookGeo(ctx, targetSc, th, prog, isGhost);
    else if (targetSc.layout === 'plot_extrude') drawPlotExtrudeGeo(ctx, targetSc, th, prog, isGhost, cam.rot);
    else if (targetSc.layout === 'route_trace') drawRouteTraceGeo(ctx, targetSc, th, prog, isGhost, cam.rot);
    else if (targetSc.layout === 'radius_zone') drawRadiusZoneGeo(ctx, targetSc, th, prog, isGhost, cam.rot);
    ctx.restore();

    // 2. Screen-locked UI Layer (always crisp & upright inside SAFE zone!)
    drawSpotlightVignette(ctx, targetSc);
    drawFlycamHud(ctx, cam, th);
    const cTop = drawMinimalTopHeader(ctx, targetSc, th, prog);

    if (targetSc.layout === 'wireframe_hook') drawWireframeHookUI(ctx, targetSc, th, prog, cTop, isGhost);
    else if (targetSc.layout === 'route_trace' || targetSc.layout === 'radius_zone') drawCompactTimeCards(ctx, targetSc.timeCards, th, prog, isGhost);
    else if (targetSc.layout === 'price_hook') drawPriceHook(ctx, targetSc, th, prog, cTop, isGhost);
    else if (targetSc.layout === 'land_doc_reveal') drawLandDocReveal(ctx, targetSc, th, prog, cTop, isGhost);
    else if (targetSc.layout === 'price_cta') drawPriceCta(ctx, targetSc, th, prog, cTop, isGhost);
    ctx.restore();
  };

  // Zoom-Punch Transition between scenes!
  const scElapsed = Math.max(0, state.currentTime - (sc.startTime || 0));
  const TRANS_SEC = 0.36;
  if (state.isPlaying && state.activeSceneIdx > 0 && scElapsed < TRANS_SEC && !state.playSingleSceneOnly) {
    const prevSc = state.scenes[state.activeSceneIdx - 1];
    const tf = easeOutCubic(clamp01(scElapsed / TRANS_SEC));
    renderSingle(prevSc, 1.0, 1.0 - tf, true, 1.0 + tf * 0.14);
    renderSingle(sc, state.sceneProgress, tf, false, 0.90 + tf * 0.10);
    // Subtle cinematic flash peak at midpoint
    const flash = Math.sin(tf * Math.PI) * 0.11;
    if (flash > 0.005) {
      ctx.fillStyle = `rgba(255, 255, 255, ${flash})`;
      ctx.fillRect(0, 0, 1080, 1920);
    }
  } else {
    renderSingle(sc, state.sceneProgress, 1.0, false, 1.0);
  }


  drawSafeZoneGuide(ctx);

  const badge = document.getElementById('sceneOverlayBadge');
  if (badge) badge.textContent = `${formatTime(state.currentTime)} / ${formatTime(state.totalDuration)}`;
  if (!state.isScrubbing) {
    const scrub = document.getElementById('timelineScrub');
    if (scrub && state.totalDuration > 0) scrub.value = String(Math.round((state.currentTime / state.totalDuration) * 1000));
  }
  const sLbl = document.getElementById('scrubSceneLabel');
  if (sLbl) sLbl.textContent = `Cảnh ${state.activeSceneIdx + 1}/${state.scenes.length}`;
  const cLbl = document.getElementById('scrubClockLabel');
  if (cLbl) cLbl.textContent = `${state.currentTime.toFixed(1)}s / ${state.totalDuration.toFixed(1)}s`;
}

/* ==========================================================================
   INTERACTIVE TOUCH TOOLS + UNDO / RESET POSITION
   ========================================================================== */
function updateInteractiveToolbar() {
  const host = document.getElementById('touchToolsHost');
  const banner = document.getElementById('touchModeBanner');
  if (!host || !banner) return;
  const sc = state.scenes[state.activeSceneIdx];
  host.innerHTML = '';
  if (!sc) { banner.classList.add('hidden'); return; }

  const makeBtn = (label, mode, action, extraCls = '') => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `tool-chip ${extraCls} ${mode && state.touchMode === mode ? 'active' : ''}`.trim();
    b.textContent = label;
    b.addEventListener('click', () => {
      stopPlayback();
      if (action) action();
      else state.touchMode = (state.touchMode === mode ? 'none' : mode);
      updateInteractiveToolbar();
    });
    host.appendChild(b);
  };

  if (sc.layout === 'plot_extrude' || sc.layout === 'wireframe_hook') {
    makeBtn('✏️ Chấm góc đất', 'poly');
    if (sc.layout === 'plot_extrude') makeBtn('↔️ Đo đường (2 điểm)', 'road');
    makeBtn('↩ Lùi 1 điểm', null, () => {
      if (state.touchMode === 'road' && sc.roadLine && sc.roadLine.length) { sc.roadLine.pop(); showToast('Đã bỏ 1 điểm đường!'); }
      else if (sc.polygon && sc.polygon.length) { sc.polygon.pop(); showToast('Đã bỏ 1 góc đất!'); }
    });
    makeBtn('🔄 Chấm lại vị trí', null, () => {
      if (state.touchMode === 'road') { sc.roadLine = []; showToast('Đã xóa đường — chạm 2 điểm mới!'); }
      else { sc.polygon = []; state.touchMode = 'poly'; showToast('Đã xóa khoanh — chạm lại từng góc đất!'); }
    }, 'warn-chip');
  } else if (sc.layout === 'route_trace') {
    makeBtn('🛣️ Chấm dọc đường thật', 'route');
    makeBtn('↩ Lùi 1 điểm', null, () => {
      if (sc.routePoints && sc.routePoints.length) { sc.routePoints.pop(); showToast('Đã bỏ 1 điểm đường!'); }
    });
    makeBtn('🔄 Chấm lại đường', null, () => {
      sc.routePoints = []; state.touchMode = 'route';
      showToast('Đã xóa đường — chạm điểm xuất phát (Lô đất) rồi chấm dọc đường!');
    }, 'warn-chip');
  } else if (sc.layout === 'radius_zone') {
    makeBtn('📍 Chọn tâm vòng tròn', 'origin');
    makeBtn('🔄 Đặt lại giữa ảnh', null, () => {
      sc.origin = { x: 0.5, y: 0.56 }; showToast('Đã đưa tâm bán kính về giữa ảnh!');
    }, 'warn-chip');
  } else {
    state.touchMode = 'none';
  }

  const tips = {
    poly: 'Chạm từng góc lô đất trên ảnh (tối thiểu 3 điểm)',
    road: 'Chạm điểm 1 rồi điểm 2 để vẽ mũi tên đo đường',
    route: 'Chạm vị trí Lô Đất trước, rồi chấm tiếp 3–5 điểm dọc theo con đường tới đích',
    origin: 'Chạm vào đúng vị trí Lô Đất để đặt tâm vòng bán kính'
  };
  if (state.touchMode !== 'none' && tips[state.touchMode]) {
    banner.textContent = tips[state.touchMode];
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function handleCanvasPointerDown(e) {
  if (state.isPlaying || state.touchMode === 'none') return;
  const sc = state.scenes[state.activeSceneIdx];
  if (!sc || !compositeCanvas) return;
  const rect = compositeCanvas.getBoundingClientRect();
  const nx = clamp01((e.clientX - rect.left) / rect.width);
  const ny = clamp01((e.clientY - rect.top) / rect.height);

  if (state.touchMode === 'poly' && (sc.layout === 'plot_extrude' || sc.layout === 'wireframe_hook')) {
    if (!Array.isArray(sc.polygon)) sc.polygon = [];
    sc.polygon.push({ x: +nx.toFixed(3), y: +ny.toFixed(3) });
    playSfx('draw_tick');
  } else if (state.touchMode === 'road' && sc.layout === 'plot_extrude') {
    if (!Array.isArray(sc.roadLine) || sc.roadLine.length >= 2) sc.roadLine = [];
    sc.roadLine.push({ x: +nx.toFixed(3), y: +ny.toFixed(3) });
    playSfx('draw_tick');
    if (sc.roadLine.length === 2) { state.touchMode = 'none'; updateInteractiveToolbar(); showToast('Đã đặt xong mũi tên đo đường!'); }
  } else if (state.touchMode === 'route' && sc.layout === 'route_trace') {
    if (!Array.isArray(sc.routePoints)) sc.routePoints = [];
    sc.routePoints.push({ x: +nx.toFixed(3), y: +ny.toFixed(3) });
    playSfx('draw_tick');
  } else if (state.touchMode === 'origin' && sc.layout === 'radius_zone') {
    sc.origin = { x: +nx.toFixed(3), y: +ny.toFixed(3) };
    playSfx('radar_ping');
    showToast('Đã đặt tâm vòng bán kính!');
  }
}

/* ==========================================================================
   CINEMATIC DEEP SFX ENGINE
   ========================================================================== */
function ensureAudioCtx() {
  try {
    if (!state.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      state.audioCtx = new AC();
    }
    if (state.audioCtx.state === 'suspended') state.audioCtx.resume().catch(() => {});
    return state.audioCtx;
  } catch (e) { return null; }
}
function startSilentKeepAlive(ac, dest) {
  stopSilentKeepAlive();
  if (!ac || !dest) return;
  try {
    const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const src = ac.createBufferSource();
    src.buffer = buf; src.loop = true; src.connect(dest); src.start(0);
    state.keepAliveSource = src;
  } catch (e) {}
}
function stopSilentKeepAlive() {
  if (state.keepAliveSource) {
    try { state.keepAliveSource.stop(); state.keepAliveSource.disconnect(); } catch (e) {}
    state.keepAliveSource = null;
  }
}

function playSfx(type, forcePreview = false) {
  if (!forcePreview && !state.sfxEnabled) return;
  const vol = Math.max(0, Math.min(1.5, Number(state.sfxVolume) || 0));
  if (!forcePreview && vol <= 0.01) return;
  const v = forcePreview ? Math.max(0.65, vol) : vol;

  try {
    const ac = ensureAudioCtx();
    if (!ac) return;
    const targets = (state.exportAudioDest && state.exportAudioDest !== ac.destination)
      ? [ac.destination, state.exportAudioDest] : [ac.destination];
    const connectAll = n => targets.forEach(t => n.connect(t));
    const now = ac.currentTime;

    if (type === 'sub_hit') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(115, now); o.frequency.exponentialRampToValueAtTime(34, now + 0.42);
      g.gain.setValueAtTime(0.38 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.48);
    } else if (type === 'whoosh') {
      const sz = Math.max(1, Math.floor(ac.sampleRate * 0.28));
      const buf = ac.createBuffer(1, sz, ac.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < sz; i++) d[i] = Math.random() * 2 - 1;
      const n = ac.createBufferSource(); n.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1;
      f.frequency.setValueAtTime(220, now); f.frequency.exponentialRampToValueAtTime(1350, now + 0.13); f.frequency.exponentialRampToValueAtTime(260, now + 0.28);
      const g = ac.createGain(); g.gain.setValueAtTime(0.008, now); g.gain.linearRampToValueAtTime(0.18 * v, now + 0.10); g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      n.connect(f); f.connect(g); connectAll(g); n.start(now);
    } else if (type === 'draw_tick') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(680, now); o.frequency.exponentialRampToValueAtTime(320, now + 0.035);
      g.gain.setValueAtTime(0.11 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.045);
    } else if (type === 'pin_drop' || type === 'radar_ping') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(type === 'radar_ping' ? 520 : 660, now);
      o.frequency.exponentialRampToValueAtTime(type === 'radar_ping' ? 780 : 880, now + 0.12);
      g.gain.setValueAtTime(0.16 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.30);
    } else if (type === 'stamp_slam') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(135, now); o.frequency.exponentialRampToValueAtTime(42, now + 0.18);
      g.gain.setValueAtTime(0.36 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.22);
    } else if (type === 'pop') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(340, now); o.frequency.exponentialRampToValueAtTime(620, now + 0.06);
      g.gain.setValueAtTime(0.14 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.08);
    } else if (type === 'chime') {
      [440, 659.25, 880].forEach((fr, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(fr, now + i * 0.055);
        g.gain.setValueAtTime(0.09 * v, now + i * 0.055); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.34);
        o.connect(g); connectAll(g); o.start(now + i * 0.055); o.stop(now + i * 0.055 + 0.36);
      });
    } else if (type === 'riser') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(420, now + 0.36);
      g.gain.setValueAtTime(0.01 * v, now); g.gain.linearRampToValueAtTime(0.11 * v, now + 0.26); g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.40);
    } else if (type === 'shimmer') {
      [1046.5, 1318.5, 1567.98].forEach((fr, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(fr, now + i * 0.04);
        g.gain.setValueAtTime(0.055 * v, now + i * 0.04); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.28);
        o.connect(g); connectAll(g); o.start(now + i * 0.04); o.stop(now + i * 0.04 + 0.30);
      });
    } else if (type === 'whoosh_soft') {
      const sz = Math.max(1, Math.floor(ac.sampleRate * 0.36));
      const buf = ac.createBuffer(1, sz, ac.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < sz; i++) d[i] = Math.random() * 2 - 1;
      const n = ac.createBufferSource(); n.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(320, now); f.frequency.exponentialRampToValueAtTime(760, now + 0.16); f.frequency.exponentialRampToValueAtTime(240, now + 0.36);
      const g = ac.createGain(); g.gain.setValueAtTime(0.006, now); g.gain.linearRampToValueAtTime(0.10 * v, now + 0.14); g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      n.connect(f); f.connect(g); connectAll(g); n.start(now);
    }
  } catch (e) {}
}

function playAllDemoSfx() {
  ensureAudioCtx();
  ['sub_hit', 'riser', 'whoosh', 'whoosh_soft', 'draw_tick', 'radar_ping', 'stamp_slam', 'pop', 'shimmer', 'chime'].forEach((s, i) => {
    setTimeout(() => playSfx(s, true), i * 260);
  });
  showToast('Đang phát thử bộ SFX điện ảnh!');
}

function autoSyncScenesBySilence(audioBuffer, rate) {
  if (!audioBuffer || state.scenes.length < 2) return false;
  const sr = audioBuffer.sampleRate, data = audioBuffer.getChannelData(0), totalSec = audioBuffer.duration;
  const winSec = 0.025, winSamples = Math.max(1, Math.floor(sr * winSec));
  const numWins = Math.floor(data.length / winSamples);
  if (numWins < 20) return false;
  const rms = new Float32Array(numWins);
  let maxRms = 0;
  for (let w = 0; w < numWins; w++) {
    let sum = 0; const base = w * winSamples;
    for (let j = 0; j < winSamples; j += 4) { const v = data[base + j]; sum += v * v; }
    rms[w] = Math.sqrt(sum / (winSamples / 4));
    if (rms[w] > maxRms) maxRms = rms[w];
  }
  if (maxRms < 0.005) return false;
  const thresh = maxRms * 0.10, silences = [];
  let inSil = false, silStart = 0;
  for (let w = 0; w < numWins; w++) {
    if (rms[w] < thresh) { if (!inSil) { inSil = true; silStart = w; } }
    else if (inSil) {
      if (w - silStart >= 6) silences.push({ midSec: ((silStart + w) * 0.5) * winSec, lenSec: (w - silStart) * winSec });
      inSil = false;
    }
  }
  const totalChars = state.scenes.reduce((s, sc) => s + Math.max(8, (sc.voice || sc.title || '').length), 0);
  let accChar = 0; const cuts = [0];
  for (let i = 0; i < state.scenes.length - 1; i++) {
    accChar += Math.max(8, (state.scenes[i].voice || state.scenes[i].title || '').length);
    const exp = (accChar / totalChars) * totalSec, prev = cuts[cuts.length - 1];
    let best = exp, bestScore = -1;
    for (let k = 0; k < silences.length; k++) {
      const sil = silences[k];
      if (sil.midSec <= prev + 1.2 || sil.midSec >= totalSec - 1.2) continue;
      const dist = Math.abs(sil.midSec - exp);
      if (dist <= 2.2) {
        const score = sil.lenSec * 3.0 - dist * 0.6;
        if (score > bestScore) { bestScore = score; best = sil.midSec; }
      }
    }
    cuts.push(best);
  }
  cuts.push(totalSec);
  for (let i = 0; i < state.scenes.length; i++) {
    state.scenes[i].duration = +(Math.max(1.2, cuts[i + 1] - cuts[i]) / Math.max(0.7, rate)).toFixed(2);
  }
  recalcTimeline();
  return silences.length > 0;
}

function syncScenesToAudioDuration(audioDurSec, rate) {
  const eff = audioDurSec / Math.max(0.7, rate);
  const totalChars = state.scenes.reduce((s, sc) => s + Math.max(8, (sc.voice || sc.title || '').length), 0);
  state.scenes.forEach(sc => {
    sc.duration = Math.max(1.4, +(eff * (Math.max(8, (sc.voice || sc.title || '').length) / totalChars)).toFixed(2));
  });
  recalcTimeline();
}

async function decodeAndAttachAudio(ab, labelName) {
  const ac = ensureAudioCtx();
  if (!ac) return setAudioStatus('⚠️ Trình duyệt không hỗ trợ AudioContext.', false);
  if (ac.state === 'suspended') { try { await ac.resume(); } catch (e) {} }
  const decoded = await ac.decodeAudioData(ab.slice(0));
  state.audioBuffer = decoded; state.audioFileName = labelName;
  const rate = getSelectedSpeed(); state.playbackRate = rate;
  const snapped = state.scenes.length ? autoSyncScenesBySilence(decoded, rate) : false;
  if (state.scenes.length && !snapped) syncScenesToAudioDuration(decoded.duration, rate);
  renderSceneEditorList();
  setAudioStatus(`✅ Đã nạp "${labelName}" (${(decoded.duration / rate).toFixed(1)}s @ ${rate}x).`, true);
  showToast('Đã nạp giọng đọc & khớp cảnh!');
}

async function toggleMicRecording() {
  const btn = document.getElementById('btnRecordMic');
  if (state.isRecordingMic && state.micRecorder) { try { state.micRecorder.stop(); } catch (e) {} return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return showToast('Không hỗ trợ micro.');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.micStream = stream; state.micChunks = [];
    const rec = new MediaRecorder(stream);
    state.micRecorder = rec; state.isRecordingMic = true;
    rec.ondataavailable = e => { if (e.data && e.data.size > 0) state.micChunks.push(e.data); };
    rec.onstop = async () => {
      state.isRecordingMic = false;
      if (state.micStream) { state.micStream.getTracks().forEach(t => t.stop()); state.micStream = null; }
      if (btn) { btn.className = 'btn btn-xs btn-primary'; btn.textContent = '🎙️ Thu giọng'; }
      const blob = new Blob(state.micChunks, { type: rec.mimeType || 'audio/webm' });
      try { await decodeAndAttachAudio(await blob.arrayBuffer(), 'Giọng thu trực tiếp'); }
      catch (err) { setAudioStatus(`⚠️ Lỗi giải mã: ${err.message || err}`, false); }
    };
    rec.start();
    if (btn) { btn.className = 'btn btn-xs btn-recording'; btn.textContent = '⏹ Dừng thu'; }
    setAudioStatus('🔴 Đang thu giọng... bấm Dừng thu khi đọc xong.', false);
  } catch (err) {
    state.isRecordingMic = false;
    setAudioStatus(`⚠️ Không mở được micro: ${err.message || err}`, false);
  }
}

/* ==========================================================================
   FAST-START MP4 REMUXER (PROVEN FOR REELS / SHORTS / TIKTOK)
   ========================================================================== */
function readAscii4(bytes, offset) {
  return String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);
}
function readU24(bytes, offset) {
  return (bytes[offset] << 16) | (bytes[offset + 1] << 8) | bytes[offset + 2];
}
function readU64(dv, offset) {
  return dv.getUint32(offset, false) * 4294967296 + dv.getUint32(offset + 4, false);
}
function writeU64(dv, offset, value) {
  const safe = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  const hi = Math.floor(safe / 4294967296) >>> 0;
  const lo = (safe - hi * 4294967296) >>> 0;
  dv.setUint32(offset, hi, false);
  dv.setUint32(offset + 4, lo, false);
}
function readBoxHeader(bytes, dv, pos, end) {
  if (pos + 8 > end) return null;
  let size = dv.getUint32(pos, false);
  const type = readAscii4(bytes, pos + 4);
  let hdrLen = 8;
  if (size === 1) {
    if (pos + 16 > end) return null;
    size = readU64(dv, pos + 8);
    hdrLen = 16;
  } else if (size === 0) {
    size = end - pos;
  }
  if (size < hdrLen || pos + size > end) return null;
  return { pos, size, hdrLen, type, dataStart: pos + hdrLen, end: pos + size };
}
function writeBoxType(bytes, offset, typeStr) {
  for (let i = 0; i < 4; i++) bytes[offset + i] = typeStr.charCodeAt(i);
}
function makeMp4Box(typeStr, payload) {
  const out = new Uint8Array(8 + payload.length);
  new DataView(out.buffer).setUint32(0, out.length, false);
  writeBoxType(out, 4, typeStr);
  out.set(payload, 8);
  return out;
}
function makeMp4FullBox(typeStr, version, flags, payload) {
  const out = new Uint8Array(12 + payload.length);
  new DataView(out.buffer).setUint32(0, out.length, false);
  writeBoxType(out, 4, typeStr);
  out[8] = version & 0xFF;
  out[9] = (flags >>> 16) & 0xFF;
  out[10] = (flags >>> 8) & 0xFF;
  out[11] = flags & 0xFF;
  out.set(payload, 12);
  return out;
}
function concatUint8(arrays) {
  let total = 0;
  for (let i = 0; i < arrays.length; i++) total += arrays[i].length;
  const out = new Uint8Array(total);
  let off = 0;
  for (let i = 0; i < arrays.length; i++) { out.set(arrays[i], off); off += arrays[i].length; }
  return out;
}

function convertFmp4ToStandardMp4(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const len = bytes.length;
  if (len < 64) return { converted: false, reason: 'Tệp quá nhỏ' };
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  function walkRange(start, end, cb) {
    let p = start;
    while (p < end) {
      const b = readBoxHeader(bytes, dv, p, end);
      if (!b) break;
      cb(b);
      p = b.end;
    }
  }

  let moov = null;
  const moofBoxes = [];
  walkRange(0, len, b => {
    if (b.type === 'moov') moov = b;
    else if (b.type === 'moof') moofBoxes.push(b);
  });
  if (!moov || moofBoxes.length === 0) {
    return { converted: false, reason: 'Đã là MP4 chuẩn (không có phân đoạn moof)' };
  }

  let mvhdRaw = null, mvhdVer = 0, mvhdTs = 1000;
  const trexDefaults = new Map();
  const traks = [];

  walkRange(moov.dataStart, moov.end, b => {
    if (b.type === 'mvhd') {
      mvhdRaw = bytes.slice(b.pos, b.end);
      mvhdVer = mvhdRaw[8];
      const mdv = new DataView(mvhdRaw.buffer);
      mvhdTs = mvhdVer === 0 ? mdv.getUint32(20, false) : mdv.getUint32(28, false);
    } else if (b.type === 'mvex') {
      walkRange(b.dataStart, b.end, sb => {
        if (sb.type === 'trex' && sb.size >= sb.hdrLen + 24) {
          trexDefaults.set(dv.getUint32(sb.dataStart + 4, false), {
            defDur: dv.getUint32(sb.dataStart + 12, false),
            defSize: dv.getUint32(sb.dataStart + 16, false),
            defFlags: dv.getUint32(sb.dataStart + 20, false)
          });
        }
      });
    } else if (b.type === 'trak') {
      const t = {
        tid: null, tkhd: null, tkhdVer: 0, mdhd: null, mdhdVer: 0, mdhdTs: 0,
        hdlr: null, handler: '', mediaHdr: null, dinf: null, stsd: null,
        chunks: [], chunkRelOffsets: [], sampleDurs: [], sampleSizes: [],
        sampleCtos: [], syncSamples: [], hasNonZeroCto: false, totalTicks: 0
      };
      walkRange(b.dataStart, b.end, sb => {
        if (sb.type === 'tkhd') {
          t.tkhd = bytes.slice(sb.pos, sb.end);
          t.tkhdVer = t.tkhd[8];
          const tdv = new DataView(t.tkhd.buffer);
          t.tid = t.tkhdVer === 0 ? tdv.getUint32(20, false) : tdv.getUint32(28, false);
        } else if (sb.type === 'mdia') {
          walkRange(sb.dataStart, sb.end, mb => {
            if (mb.type === 'mdhd') {
              t.mdhd = bytes.slice(mb.pos, mb.end);
              t.mdhdVer = t.mdhd[8];
              const mdv = new DataView(t.mdhd.buffer);
              t.mdhdTs = t.mdhdVer === 0 ? mdv.getUint32(20, false) : mdv.getUint32(28, false);
            } else if (mb.type === 'hdlr') {
              t.hdlr = bytes.slice(mb.pos, mb.end);
              if (mb.size >= mb.hdrLen + 12) t.handler = readAscii4(bytes, mb.dataStart + 8);
            } else if (mb.type === 'minf') {
              walkRange(mb.dataStart, mb.end, mnb => {
                if (mnb.type === 'vmhd' || mnb.type === 'smhd' || mnb.type === 'nmhd' || mnb.type === 'hmhd') t.mediaHdr = bytes.slice(mnb.pos, mnb.end);
                else if (mnb.type === 'dinf') t.dinf = bytes.slice(mnb.pos, mnb.end);
                else if (mnb.type === 'stbl') {
                  walkRange(mnb.dataStart, mnb.end, stb => { if (stb.type === 'stsd') t.stsd = bytes.slice(stb.pos, stb.end); });
                }
              });
            }
          });
        }
      });
      if (t.tid !== null && t.stsd && t.mdhd && t.tkhd && t.hdlr) traks.push(t);
    }
  });

  if (!mvhdRaw || mvhdTs <= 0 || traks.length === 0) return { converted: false, reason: 'Thiếu moov/trak hợp lệ' };

  const byTid = new Map();
  traks.forEach(t => byTid.set(t.tid, t));
  const interleavedChunks = [];

  for (let mi = 0; mi < moofBoxes.length; mi++) {
    const moof = moofBoxes[mi];
    let prevDataEnd = moof.pos;
    let abortReason = '';
    walkRange(moof.dataStart, moof.end, ch => {
      if (abortReason || ch.type !== 'traf') return;
      let tid = null, baseOff = null, defaultBaseMoof = false;
      let tfhdDefDur = 0, tfhdDefSize = 0, tfhdDefFlags = null;
      const truns = [];
      walkRange(ch.dataStart, ch.end, sb => {
        if (sb.type === 'tfhd' && sb.size >= sb.hdrLen + 8) {
          const fl = readU24(bytes, sb.dataStart + 1);
          tid = dv.getUint32(sb.dataStart + 4, false);
          let cur = sb.dataStart + 8;
          if (fl & 0x000001) { baseOff = readU64(dv, cur); cur += 8; }
          if (fl & 0x000002) cur += 4;
          if (fl & 0x000008) { tfhdDefDur = dv.getUint32(cur, false); cur += 4; }
          if (fl & 0x000010) { tfhdDefSize = dv.getUint32(cur, false); cur += 4; }
          if (fl & 0x000020) { tfhdDefFlags = dv.getUint32(cur, false); cur += 4; }
          defaultBaseMoof = Boolean(fl & 0x020000);
        } else if (sb.type === 'trun' && sb.size >= sb.hdrLen + 8) {
          truns.push(sb);
        }
      });

      const t = tid !== null ? byTid.get(tid) : null;
      if (!t) return;
      const td = trexDefaults.get(tid) || { defDur: 0, defSize: 0, defFlags: 0 };
      const defDur = tfhdDefDur || td.defDur || 0;
      const defSize = tfhdDefSize || td.defSize || 0;
      const defFlags = tfhdDefFlags !== null ? tfhdDefFlags : td.defFlags;
      const trafBase = baseOff !== null ? baseOff : (defaultBaseMoof ? moof.pos : prevDataEnd);

      for (let ti = 0; ti < truns.length; ti++) {
        const trun = truns[ti];
        const fl = readU24(bytes, trun.dataStart + 1);
        const sc = dv.getUint32(trun.dataStart + 4, false);
        if (sc === 0) continue;
        let cur = trun.dataStart + 8;
        let dataOff = 0;
        if (fl & 0x000001) { dataOff = dv.getInt32(cur, false); cur += 4; }
        let firstFl = null;
        if (fl & 0x000004) { firstFl = dv.getUint32(cur, false); cur += 4; }
        const hd = Boolean(fl & 0x000100), hs = Boolean(fl & 0x000200), hf = Boolean(fl & 0x000400), hc = Boolean(fl & 0x000800);
        const srcStart = trafBase + dataOff;
        let chunkBytes = 0;
        for (let s = 0; s < sc; s++) {
          const sd = hd ? dv.getUint32(cur, false) : defDur; if (hd) cur += 4;
          const ssz = hs ? dv.getUint32(cur, false) : defSize; if (hs) cur += 4;
          const sfl = hf ? dv.getUint32(cur, false) : ((s === 0 && firstFl !== null) ? firstFl : defFlags); if (hf) cur += 4;
          const scto = hc ? dv.getInt32(cur, false) : 0; if (hc) cur += 4;
          if (scto !== 0) t.hasNonZeroCto = true;
          const sampleNum1 = t.sampleSizes.length + 1;
          t.sampleDurs.push(sd); t.sampleSizes.push(ssz); t.sampleCtos.push(scto);
          if (t.handler === 'vide' && !(sfl & 0x00010000)) t.syncSamples.push(sampleNum1);
          chunkBytes += ssz;
        }
        if (srcStart < 0 || srcStart + chunkBytes > len) { abortReason = 'Offset chunk vượt biên'; return; }
        t.chunks.push(sc);
        interleavedChunks.push({ track: t, srcStart, byteLen: chunkBytes });
        prevDataEnd = srcStart + chunkBytes;
      }
    });
    if (abortReason) return { converted: false, reason: abortReason };
  }

  let maxSec = 0;
  traks.forEach(t => {
    let sum = 0; for (let i = 0; i < t.sampleDurs.length; i++) sum += t.sampleDurs[i];
    t.totalTicks = sum;
    if (t.mdhdTs > 0 && sum > 0) maxSec = Math.max(maxSec, sum / t.mdhdTs);
  });
  if (maxSec <= 0 || !interleavedChunks.length) return { converted: false, reason: 'Không tìm thấy sample' };

  const mvhdDur = Math.round(maxSec * mvhdTs);
  const mvhdDv = new DataView(mvhdRaw.buffer);
  if (mvhdVer === 0) mvhdDv.setUint32(24, Math.min(0xFFFFFFFF, mvhdDur), false);
  else writeU64(mvhdDv, 32, mvhdDur);

  traks.forEach(t => {
    const tkhdDur = Math.round((t.mdhdTs > 0 ? t.totalTicks / t.mdhdTs : 0) * mvhdTs);
    const tdv = new DataView(t.tkhd.buffer);
    if (t.tkhdVer === 0) tdv.setUint32(28, Math.min(0xFFFFFFFF, tkhdDur), false);
    else writeU64(tdv, 36, tkhdDur);
    const mdv = new DataView(t.mdhd.buffer);
    if (t.mdhdVer === 0) mdv.setUint32(24, Math.min(0xFFFFFFFF, t.totalTicks), false);
    else writeU64(mdv, 32, t.totalTicks);
  });

  let relOff = 0;
  for (let i = 0; i < interleavedChunks.length; i++) {
    interleavedChunks[i].track.chunkRelOffsets.push(relOff);
    relOff += interleavedChunks[i].byteLen;
  }
  const totalMdatPayload = relOff;

  function buildMoov(mdatStart) {
    const trakBoxes = traks.map(t => {
      const sttsRuns = [];
      for (let i = 0; i < t.sampleDurs.length; i++) {
        const d = t.sampleDurs[i];
        if (sttsRuns.length && sttsRuns[sttsRuns.length - 1][1] === d) sttsRuns[sttsRuns.length - 1][0]++;
        else sttsRuns.push([1, d]);
      }
      const sttsPl = new Uint8Array(4 + sttsRuns.length * 8);
      const sttsDv = new DataView(sttsPl.buffer);
      sttsDv.setUint32(0, sttsRuns.length, false);
      for (let i = 0; i < sttsRuns.length; i++) { sttsDv.setUint32(4 + i * 8, sttsRuns[i][0], false); sttsDv.setUint32(8 + i * 8, sttsRuns[i][1], false); }
      const stts = makeMp4FullBox('stts', 0, 0, sttsPl);

      let ctts = new Uint8Array(0);
      if (t.hasNonZeroCto) {
        const cttsRuns = [];
        for (let i = 0; i < t.sampleCtos.length; i++) {
          const o = t.sampleCtos[i];
          if (cttsRuns.length && cttsRuns[cttsRuns.length - 1][1] === o) cttsRuns[cttsRuns.length - 1][0]++;
          else cttsRuns.push([1, o]);
        }
        const cttsPl = new Uint8Array(4 + cttsRuns.length * 8);
        const cttsDv = new DataView(cttsPl.buffer);
        cttsDv.setUint32(0, cttsRuns.length, false);
        for (let i = 0; i < cttsRuns.length; i++) { cttsDv.setUint32(4 + i * 8, cttsRuns[i][0], false); cttsDv.setInt32(8 + i * 8, cttsRuns[i][1], false); }
        ctts = makeMp4FullBox('ctts', 1, 0, cttsPl);
      }

      let stss = new Uint8Array(0);
      if (t.handler === 'vide' && t.syncSamples.length) {
        const stssPl = new Uint8Array(4 + t.syncSamples.length * 4);
        const stssDv = new DataView(stssPl.buffer);
        stssDv.setUint32(0, t.syncSamples.length, false);
        for (let i = 0; i < t.syncSamples.length; i++) stssDv.setUint32(4 + i * 4, t.syncSamples[i], false);
        stss = makeMp4FullBox('stss', 0, 0, stssPl);
      }

      const stscEntries = [];
      for (let i = 0; i < t.chunks.length; i++) {
        if (!stscEntries.length || stscEntries[stscEntries.length - 1][1] !== t.chunks[i]) stscEntries.push([i + 1, t.chunks[i], 1]);
      }
      const stscPl = new Uint8Array(4 + stscEntries.length * 12);
      const stscDv = new DataView(stscPl.buffer);
      stscDv.setUint32(0, stscEntries.length, false);
      for (let i = 0; i < stscEntries.length; i++) {
        stscDv.setUint32(4 + i * 12, stscEntries[i][0], false);
        stscDv.setUint32(8 + i * 12, stscEntries[i][1], false);
        stscDv.setUint32(12 + i * 12, stscEntries[i][2], false);
      }
      const stsc = makeMp4FullBox('stsc', 0, 0, stscPl);

      const stszPl = new Uint8Array(8 + t.sampleSizes.length * 4);
      const stszDv = new DataView(stszPl.buffer);
      stszDv.setUint32(0, 0, false); stszDv.setUint32(4, t.sampleSizes.length, false);
      for (let i = 0; i < t.sampleSizes.length; i++) stszDv.setUint32(8 + i * 4, t.sampleSizes[i], false);
      const stsz = makeMp4FullBox('stsz', 0, 0, stszPl);

      const stcoPl = new Uint8Array(4 + t.chunkRelOffsets.length * 4);
      const stcoDv = new DataView(stcoPl.buffer);
      stcoDv.setUint32(0, t.chunkRelOffsets.length, false);
      for (let i = 0; i < t.chunkRelOffsets.length; i++) stcoDv.setUint32(4 + i * 4, mdatStart + t.chunkRelOffsets[i], false);
      const stco = makeMp4FullBox('stco', 0, 0, stcoPl);

      const stbl = makeMp4Box('stbl', concatUint8([t.stsd, stts, ctts, stss, stsc, stsz, stco]));
      const minf = makeMp4Box('minf', concatUint8([t.mediaHdr || new Uint8Array(0), t.dinf || new Uint8Array(0), stbl]));
      const mdia = makeMp4Box('mdia', concatUint8([t.mdhd, t.hdlr, minf]));
      return makeMp4Box('trak', concatUint8([t.tkhd, mdia]));
    });
    return makeMp4Box('moov', concatUint8([mvhdRaw, ...trakBoxes]));
  }

  const ftypPl = new Uint8Array(28);
  writeBoxType(ftypPl, 0, 'mp42');
  writeBoxType(ftypPl, 8, 'isom'); writeBoxType(ftypPl, 12, 'iso2');
  writeBoxType(ftypPl, 16, 'avc1'); writeBoxType(ftypPl, 20, 'mp41'); writeBoxType(ftypPl, 24, 'mp42');
  const ftyp = makeMp4Box('ftyp', ftypPl);

  const moovPass1 = buildMoov(0);
  const mdatPayloadStart = ftyp.length + moovPass1.length + 8;
  const moovFinal = buildMoov(mdatPayloadStart);

  const finalBytes = new Uint8Array(ftyp.length + moovFinal.length + 8 + totalMdatPayload);
  let cursor = 0;
  finalBytes.set(ftyp, cursor); cursor += ftyp.length;
  finalBytes.set(moovFinal, cursor); cursor += moovFinal.length;
  const fdv = new DataView(finalBytes.buffer);
  fdv.setUint32(cursor, 8 + totalMdatPayload, false);
  writeBoxType(finalBytes, cursor + 4, 'mdat');
  cursor += 8;
  for (let i = 0; i < interleavedChunks.length; i++) {
    const it = interleavedChunks[i];
    finalBytes.set(bytes.subarray(it.srcStart, it.srcStart + it.byteLen), cursor);
    cursor += it.byteLen;
  }
  return { converted: true, patched: true, isStandardMp4: true, bytes: finalBytes, maxDurationSec: maxSec, moofCount: moofBoxes.length };
}

function fixWebmDuration(arrayBuffer, durationMs) {
  const bytes = new Uint8Array(arrayBuffer).slice();
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const limit = Math.min(bytes.length - 12, 4096);
  let timecodeScaleNs = 1000000;
  for (let i = 0; i < limit; i++) {
    if (bytes[i] === 0x2A && bytes[i + 1] === 0xD7 && bytes[i + 2] === 0xB1) {
      const sz = bytes[i + 3] & 0x7F;
      if (sz >= 1 && sz <= 4 && i + 4 + sz <= bytes.length) {
        let val = 0; for (let k = 0; k < sz; k++) val = val * 256 + bytes[i + 4 + k];
        if (val > 0) timecodeScaleNs = val;
      }
      break;
    }
  }
  const targetVal = (durationMs * 1000000) / timecodeScaleNs;
  for (let i = 0; i < limit; i++) {
    if (bytes[i] === 0x44 && bytes[i + 1] === 0x89) {
      if (bytes[i + 2] === 0x84 && i + 7 <= bytes.length) { dv.setFloat32(i + 3, targetVal, false); return { patched: true, bytes, maxDurationSec: durationMs / 1000 }; }
      if (bytes[i + 2] === 0x88 && i + 11 <= bytes.length) { dv.setFloat64(i + 3, targetVal, false); return { patched: true, bytes, maxDurationSec: durationMs / 1000 }; }
    }
  }
  return { patched: false, bytes };
}

async function patchExportedVideoBlob(blob, mimeType, fallbackDurationSec) {
  try {
    const ab = await blob.arrayBuffer();
    const headBytes = new Uint8Array(ab, 0, Math.min(12, ab.byteLength));
    const isMp4 = (headBytes.length >= 8 && readAscii4(headBytes, 4) === 'ftyp') || String(mimeType).includes('mp4');
    if (isMp4) {
      const stdRes = convertFmp4ToStandardMp4(ab);
      if (stdRes.converted) return { blob: new Blob([stdRes.bytes], { type: 'video/mp4' }), info: stdRes };
    }
    const isWebm = (headBytes.length >= 4 && headBytes[0] === 0x1A && headBytes[1] === 0x45 && headBytes[2] === 0xDF && headBytes[3] === 0xA3) || String(mimeType).includes('webm');
    if (isWebm) {
      const res = fixWebmDuration(ab, Math.max(100, fallbackDurationSec * 1000));
      if (res.patched) return { blob: new Blob([res.bytes], { type: mimeType || 'video/webm' }), info: res };
    }
    return { blob, info: { patched: false, reason: 'Giữ nguyên header gốc' } };
  } catch (err) {
    return { blob, info: { patched: false, reason: err.message || String(err) } };
  }
}

/* ==========================================================================
   SCENE NORMALIZATION, EDITOR & PLAYBACK
   ========================================================================== */
function normalizeScene(raw, idx, total) {
  const o = raw && typeof raw === 'object' ? raw : {};
  let layout = o.layout;
  if (layout === 'plot_highlight') layout = 'plot_extrude';
  if (layout === 'map_routes' || layout === 'map_hook') layout = 'route_trace';
  if (layout === 'feature_cards') layout = 'radius_zone';
  if (!LAYOUT_ORDER.includes(layout)) {
    layout = idx === 0 ? 'wireframe_hook' : (idx === total - 1 ? 'price_cta' : 'plot_extrude');
  }
  let cam = o.camera;
  if (cam === 'zoom_in') cam = 'speed_zoom_in';
  if (cam === 'zoom_out') cam = 'speed_zoom_out';
  if (cam === 'rotate_zoom') cam = 'orbit_arc';
  if (!CAMERA_MODES[cam]) cam = 'auto';

  const title = String(o.title || `Cảnh ${idx + 1}`).trim();
  const voice = String(o.voice || title).trim();
  return {
    layout,
    camera: cam,
    title,
    statMain: String(o.statMain || o.priceMain || '6XX TRIỆU').trim(),
    statSub: String(o.statSub || '159 m² • FULL THỔ CƯ').trim(),
    areaText: String(o.areaText || '159 m²').trim(),
    areaSub: String(o.areaSub || 'FULL THỔ CƯ').trim(),
    roadText: String(o.roadText || 'ĐƯỜNG BÊ TÔNG Ô TÔ').trim(),
    polygon: Array.isArray(o.polygon) ? o.polygon.map(p => ({ x: Number(p.x) || 0.5, y: Number(p.y) || 0.5 })) : [
      { x: 0.32, y: 0.44 }, { x: 0.62, y: 0.42 }, { x: 0.66, y: 0.57 }, { x: 0.30, y: 0.59 }
    ],
    roadLine: Array.isArray(o.roadLine) ? o.roadLine.map(p => ({ x: Number(p.x) || 0.5, y: Number(p.y) || 0.65 })) : [
      { x: 0.22, y: 0.67 }, { x: 0.72, y: 0.66 }
    ],
    pinLabel: String(o.pinLabel || 'LÔ ĐẤT').trim(),
    routeEndLabel: String(o.routeEndLabel || 'BIỂN / TRUNG TÂM').trim(),
    routePoints: Array.isArray(o.routePoints) && o.routePoints.length >= 2 ? o.routePoints.map(p => ({ x: Number(p.x) || 0.5, y: Number(p.y) || 0.5 })) : [
      { x: 0.36, y: 0.66 }, { x: 0.48, y: 0.50 }, { x: 0.68, y: 0.30 }
    ],
    origin: o.origin && typeof o.origin === 'object' ? { x: Number(o.origin.x) || 0.5, y: Number(o.origin.y) || 0.56 } : { x: 0.5, y: 0.56 },
    radiusLabel: String(o.radiusLabel || 'BÁN KÍNH 1,2 KM').trim(),
    radiusRatio: Number(o.radiusRatio) || 0.29,
    timeCards: Array.isArray(o.timeCards) && o.timeCards.length ? o.timeCards.slice(0, 3).map(c => ({
      time: String(c.time || '5 PHÚT').trim(), label: String(c.label || '').trim()
    })) : [{ time: '3 PHÚT', label: 'Biển & Chợ' }, { time: '1 PHÚT', label: 'Đường lớn' }],
    hookBadges: Array.isArray(o.hookBadges) && o.hookBadges.length ? o.hookBadges.map(s => String(s).trim()).slice(0, 3) : ['159m²', 'Ngang 6,5m', 'Đường ô tô'],
    ribbonText: String(o.ribbonText || 'SỔ ĐỎ RIÊNG • PHỦ HỒNG').trim(),
    captionText: String(o.captionText || '').trim(),
    priceMain: String(o.priceMain || '6XX TRIỆU').trim(),
    priceSub: String(o.priceSub || '').trim(),
    stamp: String(o.stamp || 'SỔ ĐỎ SẴN').trim().slice(0, 18),
    voice,
    duration: o.duration && Number(o.duration) > 0 ? Number(o.duration) : estimateSpeechDuration(voice),
    mediaType: o.mediaType || null,
    imageObj: o.imageObj || null,
    darkImageCache: o.darkImageCache || null,
    videoEl: o.videoEl || null,
    fgImageObj: o.fgImageObj || null
  };
}

function applyHookStyleToScene1(hookLayout) {
  if (!state.scenes.length) return;
  state.scenes[0].layout = hookLayout;
  updateHookButtonsUi();
  selectSceneForEdit(0, true);
  playSfx('sub_hit');
  showToast(`Đã đổi Hook Cảnh #1: ${HOOK_NAMES[hookLayout] || hookLayout}`);
}

function updateHookButtonsUi() {
  const s0 = state.scenes[0];
  const cur = s0 ? s0.layout : 'wireframe_hook';
  document.querySelectorAll('.hook-style-btn').forEach(b => b.classList.toggle('active', b.dataset.hook === cur));
  const badge = document.getElementById('activeHookBadge');
  if (badge) badge.textContent = `Hook: ${HOOK_NAMES[cur] || cur}`;
}

function updateReadinessChecklist() {
  const box = document.getElementById('readinessBox');
  if (!box) return;
  const total = state.scenes.length;
  const realBgCount = state.scenes.filter(s => Boolean(s.imageObj || s.videoEl)).length;
  const hasAudio = Boolean(state.audioBuffer);
  box.innerHTML = `
    <div class="r-ok">✅ Kịch bản: <b>${total} cảnh (${state.totalDuration.toFixed(1)}s)</b></div>
    <div class="${realBgCount > 0 ? 'r-ok' : 'r-warn'}">${realBgCount > 0 ? '✅' : '⚠️'} Ảnh vệ tinh / ảnh đất thật: <b>${realBgCount}/${total} cảnh</b> ${realBgCount === 0 ? '(đang dùng bản đồ mẫu)' : ''}</div>
    <div class="${hasAudio ? 'r-ok' : 'r-warn'}">${hasAudio ? '✅' : '⚠️'} Giọng đọc: <b>${hasAudio ? escapeAttr(state.audioFileName) : 'Chưa nạp (vẫn xuất được với SFX)'}</b></div>
    <div class="r-ok">✅ Chuẩn xuất: <b>1080×1920 • ${getExportFps()} FPS • MP4 Fast-Start</b></div>
  `;
}

function recalcTimeline() {
  let acc = 0;
  state.scenes.forEach(sc => {
    sc.startTime = acc;
    acc += Math.max(1.2, Number(sc.duration) || 5.0);
    sc.endTime = acc;
  });
  state.totalDuration = Math.max(0.1, acc);
  const cB = document.getElementById('sceneCountBadge');
  if (cB) cB.textContent = `${state.scenes.length} cảnh`;
  const dB = document.getElementById('durationWarnBadge');
  if (dB) dB.textContent = `${state.scenes.length} cảnh • ${state.totalDuration.toFixed(1)}s`;
  updateReadinessChecklist();
}

function loadImageFile(file, cb) {
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => cb(img);
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function renderSceneEditorList() {
  const host = document.getElementById('sceneList');
  if (!host) return;
  host.innerHTML = '';

  state.scenes.forEach((sc, idx) => {
    const hasBg = Boolean(sc.mediaType && (sc.videoEl || sc.imageObj));
    const opts = LAYOUT_ORDER.map(k => `<option value="${k}" ${sc.layout === k ? 'selected' : ''}>${LAYOUT_LABELS[k]}</option>`).join('');
    const camOpts = Object.keys(CAMERA_MODES).map(k => `<option value="${k}" ${sc.camera === k ? 'selected' : ''}>${CAMERA_MODES[k]}</option>`).join('');

    let extraHtml = '';
    if (sc.layout === 'wireframe_hook') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="statMain" data-idx="${idx}" placeholder="Số lớn (vd: 6XX TRIỆU)" value="${escapeAttr(sc.statMain)}" />
        <input type="text" data-field="stamp" data-idx="${idx}" placeholder="Dấu đỏ (vd: FULL THỔ CƯ)" value="${escapeAttr(sc.stamp)}" />
      </div>
      <input type="text" data-field="statSub" data-idx="${idx}" placeholder="Từ khóa phụ" value="${escapeAttr(sc.statSub)}" />`;
    } else if (sc.layout === 'plot_extrude') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="areaText" data-idx="${idx}" placeholder="Diện tích (vd: 159 m²)" value="${escapeAttr(sc.areaText)}" />
        <input type="text" data-field="areaSub" data-idx="${idx}" placeholder="Từ khóa (vd: FULL THỔ CƯ)" value="${escapeAttr(sc.areaSub)}" />
      </div>
      <input type="text" data-field="roadText" data-idx="${idx}" placeholder="Mặt đường (vd: ĐƯỜNG Ô TÔ TỚI ĐẤT)" value="${escapeAttr(sc.roadText)}" />`;
    } else if (sc.layout === 'route_trace') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="pinLabel" data-idx="${idx}" placeholder="Nhãn điểm đi (vd: LÔ ĐẤT)" value="${escapeAttr(sc.pinLabel)}" />
        <input type="text" data-field="routeEndLabel" data-idx="${idx}" placeholder="Nhãn điểm đến (vd: BIỂN HÒN YẾN)" value="${escapeAttr(sc.routeEndLabel)}" />
      </div>
      <textarea rows="2" data-field="timeCardsText" data-idx="${idx}" placeholder="Thẻ góc (Số | Từ khóa)">${escapeAttr((sc.timeCards || []).map(c => `${c.time} | ${c.label}`).join('\n'))}</textarea>`;
    } else if (sc.layout === 'radius_zone') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="radiusLabel" data-idx="${idx}" placeholder="Nhãn bán kính (vd: BÁN KÍNH 1,2 KM)" value="${escapeAttr(sc.radiusLabel)}" />
        <input type="number" step="0.02" min="0.14" max="0.44" data-field="radiusRatio" data-idx="${idx}" title="Độ rộng vòng tròn" value="${Number(sc.radiusRatio || 0.29).toFixed(2)}" />
      </div>
      <textarea rows="2" data-field="timeCardsText" data-idx="${idx}" placeholder="Thẻ góc (Số | Từ khóa)">${escapeAttr((sc.timeCards || []).map(c => `${c.time} | ${c.label}`).join('\n'))}</textarea>`;
    } else if (sc.layout === 'price_hook') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="priceMain" data-idx="${idx}" placeholder="Giá lớn" value="${escapeAttr(sc.priceMain)}" />
        <input type="text" data-field="stamp" data-idx="${idx}" placeholder="Dấu đỏ" value="${escapeAttr(sc.stamp)}" />
      </div>
      <input type="text" data-field="hookBadgesText" data-idx="${idx}" placeholder="3 thông số cách nhau dấu ;" value="${escapeAttr((sc.hookBadges || []).join('; '))}" />`;
    } else if (sc.layout === 'land_doc_reveal') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="ribbonText" data-idx="${idx}" placeholder="Nhãn đỏ trên ảnh" value="${escapeAttr(sc.ribbonText)}" />
        <label class="btn btn-xs btn-primary" style="cursor:pointer;">
          📜 ${sc.fgImageObj ? 'Đổi ảnh sổ/thực địa' : 'Nạp ảnh nổi'}
          <input type="file" accept="image/*" data-fg-idx="${idx}" style="display:none;" />
        </label>
      </div>
      <input type="text" data-field="captionText" data-idx="${idx}" placeholder="Ghi chú ngắn dưới ảnh" value="${escapeAttr(sc.captionText)}" />`;
    } else {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="priceMain" data-idx="${idx}" placeholder="Giá lớn" value="${escapeAttr(sc.priceMain)}" />
        <input type="text" data-field="stamp" data-idx="${idx}" placeholder="Dấu đỏ" value="${escapeAttr(sc.stamp)}" />
      </div>
      <input type="text" data-field="priceSub" data-idx="${idx}" placeholder="Khu vực / ghi chú ngắn" value="${escapeAttr(sc.priceSub)}" />`;
    }

    const div = document.createElement('div');
    div.className = `scene-item ${idx === state.activeSceneIdx ? 'active-scene' : ''}`;
    div.innerHTML = `
      <div class="scene-item-head">
        <span class="mini-badge">Cảnh #${idx + 1} (${Number(sc.duration).toFixed(1)}s)${idx === 0 ? ' • HOOK' : ''}</span>
        <div class="scene-item-actions">
          <label class="btn btn-xs btn-accent" style="cursor:pointer;">
            📷 ${hasBg ? 'Đổi ảnh nền' : 'Ảnh nền'}
            <input type="file" accept="image/*,video/*" data-bg-idx="${idx}" style="display:none;" />
          </label>
          ${hasBg ? `<button class="btn btn-xs btn-ghost" type="button" data-rm-bg="${idx}">✕</button>` : ''}
          <button class="btn btn-xs btn-primary" type="button" data-select="${idx}">👁 Chọn sửa</button>
          ${state.scenes.length > 2 ? `<button class="btn btn-xs btn-danger-ghost" type="button" data-del="${idx}">🗑</button>` : ''}
        </div>
      </div>
      <div class="scene-item-grid-3">
        <select data-field="layout" data-idx="${idx}">${opts}</select>
        <select data-field="camera" data-idx="${idx}">${camOpts}</select>
        <input type="number" step="0.1" min="1.2" max="45" data-field="duration" data-idx="${idx}" value="${Number(sc.duration).toFixed(1)}" />
      </div>
      <input type="text" data-field="title" data-idx="${idx}" placeholder="Từ khóa tiêu đề ngắn (3-5 từ)" value="${escapeAttr(sc.title)}" />
      ${extraHtml}
      <details class="scene-details">
        <summary>Lời thoại cảnh #${idx + 1}</summary>
        <input type="text" data-field="voice" data-idx="${idx}" placeholder="Lời đọc cảnh này" value="${escapeAttr(sc.voice)}" />
      </details>
    `;
    host.appendChild(div);
  });

  host.querySelectorAll('select[data-field], input[data-field], textarea[data-field]').forEach(el => {
    el.addEventListener('change', e => {
      const t = e.currentTarget, i = Number(t.dataset.idx), f = t.dataset.field;
      if (!state.scenes[i]) return;
      if (f === 'duration') { state.scenes[i].duration = Math.max(1.2, parseFloat(t.value) || 5.0); recalcTimeline(); }
      else if (f === 'radiusRatio') { state.scenes[i].radiusRatio = Math.max(0.14, Math.min(0.44, parseFloat(t.value) || 0.29)); }
      else if (f === 'hookBadgesText') { state.scenes[i].hookBadges = t.value.split(/[;|]/).map(s => s.trim()).filter(Boolean).slice(0, 3); }
      else if (f === 'timeCardsText') {
        state.scenes[i].timeCards = t.value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 3).map(l => {
          const p = l.split('|');
          return p.length >= 2 ? { time: p[0].trim(), label: p.slice(1).join('|').trim() } : { time: '5 PHÚT', label: l };
        });
      } else state.scenes[i][f] = t.value;
      if (i === 0 && f === 'layout') updateHookButtonsUi();
      selectSceneForEdit(i, f === 'layout' || f === 'duration');
    });
  });

  host.querySelectorAll('input[data-bg-idx]').forEach(inp => inp.addEventListener('change', e => {
    const i = Number(e.currentTarget.dataset.bgIdx);
    const f = e.currentTarget.files && e.currentTarget.files[0];
    if (!f || !state.scenes[i]) return;
    if (f.type.startsWith('video/')) {
      const vid = document.createElement('video');
      vid.src = URL.createObjectURL(f); vid.muted = true; vid.loop = true; vid.playsInline = true;
      vid.onloadeddata = () => {
        state.scenes[i].mediaType = 'video'; state.scenes[i].videoEl = vid;
        state.scenes[i].imageObj = null; state.scenes[i].darkImageCache = null;
        updateReadinessChecklist(); selectSceneForEdit(i, true); showToast(`Đã nạp clip nền Cảnh #${i + 1}!`);
      };
      vid.load();
    } else {
      loadImageFile(f, img => {
        state.scenes[i].mediaType = 'image'; state.scenes[i].imageObj = img;
        state.scenes[i].darkImageCache = buildDarkGradedCache(img); state.scenes[i].videoEl = null;
        updateReadinessChecklist(); selectSceneForEdit(i, true); showToast(`Đã nạp ảnh vệ tinh Cảnh #${i + 1}!`);
      });
    }
  }));

  host.querySelectorAll('input[data-fg-idx]').forEach(inp => inp.addEventListener('change', e => {
    const i = Number(e.currentTarget.dataset.fgIdx);
    const f = e.currentTarget.files && e.currentTarget.files[0];
    if (!f || !state.scenes[i]) return;
    loadImageFile(f, img => {
      state.scenes[i].fgImageObj = img;
      selectSceneForEdit(i, true); showToast(`Đã nạp ảnh nổi Cảnh #${i + 1}!`);
    });
  }));

  host.querySelectorAll('button[data-rm-bg]').forEach(b => b.addEventListener('click', e => {
    const sc = state.scenes[Number(e.currentTarget.dataset.rmBg)];
    if (!sc) return;
    if (sc.videoEl) { try { sc.videoEl.pause(); URL.revokeObjectURL(sc.videoEl.src); } catch (err) {} }
    sc.mediaType = null; sc.videoEl = null; sc.imageObj = null; sc.darkImageCache = null;
    updateReadinessChecklist(); renderSceneEditorList();
  }));
  host.querySelectorAll('button[data-select]').forEach(b => b.addEventListener('click', e => {
    selectSceneForEdit(Number(e.currentTarget.dataset.select), true);
    playSfx('pop');
  }));
  host.querySelectorAll('button[data-del]').forEach(b => b.addEventListener('click', e => {
    if (state.scenes.length <= 2) return;
    state.scenes.splice(Number(e.currentTarget.dataset.del), 1);
    state.activeSceneIdx = Math.min(state.activeSceneIdx, state.scenes.length - 1);
    recalcTimeline(); updateHookButtonsUi(); selectSceneForEdit(state.activeSceneIdx, true);
  }));
}

function selectSceneForEdit(idx, rerenderList = false) {
  stopPlayback();
  state.activeSceneIdx = Math.max(0, Math.min(state.scenes.length - 1, idx));
  const sc = state.scenes[state.activeSceneIdx];
  state.sceneProgress = 0.72;
  state.currentTime = sc ? (sc.startTime + sc.duration * 0.72) : 0;
  state.touchMode = 'none';
  updateInteractiveToolbar();
  if (rerenderList) renderSceneEditorList();
}

function loadPreset(key) {
  const p = PRESETS[key] || PRESETS.hon_yen_159m2;
  state.seriesTag = p.series; state.ctaLabel = p.ctaLabel; state.nextTopic = p.nextTopic;
  state.theme = p.theme || 'emerald_gold';
  const sInp = document.getElementById('seriesTagInput');
  const cInp = document.getElementById('ctaLabelInput');
  const nInp = document.getElementById('nextTopicInput');
  const scInp = document.getElementById('scriptInput');
  if (sInp) sInp.value = p.series;
  if (cInp) cInp.value = p.ctaLabel;
  if (nInp) nInp.value = p.nextTopic;
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.toggle('active', b.dataset.theme === state.theme));
  if (scInp) scInp.value = JSON.stringify(p.scenes, null, 2);

  state.scenes = p.scenes.map((raw, i) => normalizeScene(raw, i, p.scenes.length));
  if (state.audioBuffer) {
    if (!autoSyncScenesBySilence(state.audioBuffer, getSelectedSpeed())) syncScenesToAudioDuration(state.audioBuffer.duration, getSelectedSpeed());
  } else recalcTimeline();
  updateHookButtonsUi();
  selectSceneForEdit(0, true);
  showToast(`Đã nạp mẫu: ${p.series}`);
}

function applyScriptFromBox() {
  const raw = (document.getElementById('scriptInput')?.value || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  if (!raw) return showToast('Ô JSON đang trống!');
  try {
    const parsed = JSON.parse(raw);
    const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.scenes) ? parsed.scenes : [parsed]);
    state.scenes = arr.map((it, i) => normalizeScene(it, i, arr.length));
    if (state.audioBuffer) {
      if (!autoSyncScenesBySilence(state.audioBuffer, getSelectedSpeed())) syncScenesToAudioDuration(state.audioBuffer.duration, getSelectedSpeed());
    } else recalcTimeline();
    updateHookButtonsUi();
    selectSceneForEdit(0, true);
    showToast(`Đã nạp ${state.scenes.length} cảnh (${state.totalDuration.toFixed(1)}s)!`);
  } catch (err) {
    showToast('JSON chưa hợp lệ — kiểm tra lại dấu ngoặc!');
  }
}

function seekToTime(t) {
  if (!state.scenes.length) return;
  const c = Math.max(0, Math.min(state.totalDuration - 0.001, t));
  state.currentTime = c;
  let idx = state.scenes.findIndex(s => c >= s.startTime && c < s.endTime);
  if (idx === -1) idx = state.scenes.length - 1;
  state.activeSceneIdx = idx;
  state.sceneProgress = clamp01((c - state.scenes[idx].startTime) / Math.max(0.1, state.scenes[idx].duration));
}

function startPlayback(customAudioDest, fromStart = false, singleSceneIdx = -1) {
  if (!state.scenes.length) return;
  state.touchMode = 'none';
  updateInteractiveToolbar();
  const ac = ensureAudioCtx();
  state.playbackRate = getSelectedSpeed();
  state.exportAudioDest = customAudioDest || null;
  state.isPlaying = true;
  state.playSingleSceneOnly = singleSceneIdx >= 0;

  let startAt = 0;
  if (singleSceneIdx >= 0 && state.scenes[singleSceneIdx]) {
    startAt = state.scenes[singleSceneIdx].startTime;
    state.currentTime = startAt; state.activeSceneIdx = singleSceneIdx; state.sceneProgress = 0;
    state.lastTriggeredScene = -1; state.lastPopStep = -1; state.lastDrawTickIdx = -1; state.lastRouteWpIdx = -1; state.shimmerPlayed = false; state.secondRadarPlayed = false; state.stampPlayed = false;
  } else {
    const restart = Boolean(fromStart || customAudioDest || state.currentTime <= 0.05 || state.currentTime >= state.totalDuration - 0.15);
    startAt = restart ? 0 : state.currentTime;
    if (restart) {
      state.currentTime = 0; state.activeSceneIdx = 0; state.sceneProgress = 0;
      state.lastTriggeredScene = -1; state.lastPopStep = -1; state.lastDrawTickIdx = -1; state.lastRouteWpIdx = -1; state.shimmerPlayed = false; state.secondRadarPlayed = false; state.stampPlayed = false;
    } else {
      seekToTime(startAt);
      state.lastTriggeredScene = state.activeSceneIdx; state.lastPopStep = 99; state.lastDrawTickIdx = 99;
    }
  }

  state.playStartWallMs = performance.now() - startAt * 1000;
  state.audioCtxStartedRunning = Boolean(ac && ac.state === 'running');
  state.audioStartCtxTime = ac ? (ac.currentTime - startAt) : 0;
  if (customAudioDest && ac) startSilentKeepAlive(ac, customAudioDest);
  const bp = document.getElementById('btnPlayPause');
  if (bp) bp.textContent = '⏸ Tạm dừng';

  if (state.audioBuffer && ac) {
    try {
      if (state.voiceSource) { try { state.voiceSource.stop(); } catch (e) {} state.voiceSource = null; }
      const off = startAt * state.playbackRate;
      if (off < state.audioBuffer.duration - 0.05) {
        const src = ac.createBufferSource();
        src.buffer = state.audioBuffer; src.playbackRate.value = state.playbackRate;
        if (customAudioDest) src.connect(customAudioDest);
        src.connect(ac.destination); src.start(0, Math.max(0, off));
        state.voiceSource = src;
        state.audioStartCtxTime = ac.currentTime - startAt;
        state.audioCtxStartedRunning = ac.state === 'running';
      }
    } catch (e) {}
  }
}

function stopPlayback() {
  state.isPlaying = false; state.playSingleSceneOnly = false;
  state.exportAudioDest = null; stopSilentKeepAlive();
  state.scenes.forEach(s => { if (s.videoEl && !s.videoEl.paused) s.videoEl.pause(); });
  const bp = document.getElementById('btnPlayPause');
  if (bp) bp.textContent = (state.currentTime > 0.1 && state.currentTime < state.totalDuration - 0.15) ? '▶ Tiếp tục' : '▶ Phát hết';
  if (state.voiceSource) { try { state.voiceSource.stop(); } catch (e) {} state.voiceSource = null; }
}

function resetPlaybackView() {
  stopPlayback();
  state.currentTime = 0; state.activeSceneIdx = 0; state.sceneProgress = 0.72;
  state.lastTriggeredScene = -1; state.lastPopStep = -1; state.lastDrawTickIdx = -1;
  const bp = document.getElementById('btnPlayPause');
  if (bp) bp.textContent = '▶ Phát hết';
  updateInteractiveToolbar();
}

function animationLoop(ts) {
  if (!state.lastFrameTs) state.lastFrameTs = ts;
  const dt = Math.max(0, Math.min(0.1, (ts - state.lastFrameTs) / 1000));
  state.lastFrameTs = ts;
  if (state.isPlaying && state.scenes.length) {
    let elapsed = (performance.now() - state.playStartWallMs) / 1000;
    if (state.voiceSource && state.audioCtx && state.audioCtx.state === 'running' && state.audioCtxStartedRunning) {
      elapsed = Math.max(0, state.audioCtx.currentTime - state.audioStartCtxTime);
    }
    state.currentTime = elapsed;

    if (state.playSingleSceneOnly) {
      const curSc = state.scenes[state.activeSceneIdx];
      if (curSc && state.currentTime >= curSc.endTime - 0.02) {
        stopPlayback();
        state.sceneProgress = 0.85;
        state.currentTime = curSc.startTime + curSc.duration * 0.85;
      } else if (curSc) {
        state.sceneProgress = clamp01((state.currentTime - curSc.startTime) / Math.max(0.1, curSc.duration));
      }
    } else if (state.currentTime >= state.totalDuration) {
      if (state.isExporting) stopPlayback();
      else { startPlayback(null, true); return requestAnimationFrame(animationLoop); }
    } else if (state.isPlaying) {
      seekToTime(state.currentTime);
    }
  }
  renderCompositeFrame(ts, dt);
  state.rafId = requestAnimationFrame(animationLoop);
}

async function exportVideo1080p() {
  if (state.isExporting) return;
  if (!compositeCanvas || typeof MediaRecorder === 'undefined' || typeof compositeCanvas.captureStream !== 'function') {
    return showToast('Trình duyệt không hỗ trợ ghi hình Canvas.');
  }
  const wrap = document.getElementById('exportProgressWrap');
  const fill = document.getElementById('exportProgressFill');
  const txt = document.getElementById('exportProgressText');
  const btn = document.getElementById('btnExportVideo');
  let recorder, timer;
  try {
    const ac = ensureAudioCtx();
    if (ac && ac.state === 'suspended') { try { await ac.resume(); } catch (e) {} }
    const dest = ac && typeof ac.createMediaStreamDestination === 'function' ? ac.createMediaStreamDestination() : null;
    const fps = getExportFps();
    const stream = compositeCanvas.captureStream(fps);
    const tracks = [...stream.getVideoTracks()];
    if (dest) tracks.push(...dest.stream.getAudioTracks());
    const mixed = new MediaStream(tracks);

    const mimes = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
    let mimeType = '';
    for (const m of mimes) { try { if (MediaRecorder.isTypeSupported(m)) { mimeType = m; break; } } catch (e) {} }
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
    const chunks = [];
    const opts = { videoBitsPerSecond: fps === 24 ? 5500000 : 7000000, audioBitsPerSecond: 128000 };
    if (mimeType) opts.mimeType = mimeType;
    recorder = new MediaRecorder(mixed, opts);
    recorder.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };

    if (wrap) wrap.classList.remove('hidden');
    if (fill) fill.style.width = '0%';
    if (btn) btn.disabled = true;
    if (txt) txt.textContent = `Đang ghi ${fps} FPS 1080×1920 (.${ext})...`;
    setExportStatus(`⏳ Đang ghi ${state.totalDuration.toFixed(1)}s @ ${fps} FPS...`);

    recorder.onstop = async () => {
      stopSilentKeepAlive(); state.isExporting = false; state.exportAudioDest = null;
      if (txt) txt.textContent = 'Đang đóng gói MP4 chuẩn Fast-Start...';
      const rawBlob = new Blob(chunks, { type: mimeType || (ext === 'mp4' ? 'video/mp4' : 'video/webm') });
      const { blob: fixedBlob, info } = await patchExportedVideoBlob(rawBlob, rawBlob.type, state.totalDuration);
      const filename = `${slugify(state.seriesTag)}_map_v1.4.${ext}`;
      const url = URL.createObjectURL(fixedBlob);
      const a = document.createElement('a'); a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      if (wrap) wrap.classList.add('hidden');
      if (btn) btn.disabled = false;
      const mb = (fixedBlob.size / (1024 * 1024)).toFixed(1);
      setExportStatus(`✅ Đã xuất ${filename} (${mb} MB${info && info.isStandardMp4 ? ' • MP4 Fast-Start' : ''}).`);
      showToast(`Đã tải xong ${filename}!`);
      resetPlaybackView();
    };

    state.isExporting = true;
    recorder.start();
    startPlayback(dest, true, -1);
    timer = setInterval(() => {
      if (!state.isPlaying || !state.isExporting) {
        clearInterval(timer);
        if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (e) {} }
        return;
      }
      const pct = Math.min(100, Math.round((state.currentTime / state.totalDuration) * 100));
      if (fill) fill.style.width = `${pct}%`;
      if (txt) txt.textContent = `Đang kết xuất... ${pct}%`;
    }, 150);
  } catch (err) {
    if (timer) clearInterval(timer);
    stopSilentKeepAlive(); state.isExporting = false;
    if (btn) btn.disabled = false;
    if (wrap) wrap.classList.add('hidden');
    setExportStatus(`⚠️ Lỗi xuất video: ${err.message || err}`);
  }
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  }
  return Promise.resolve(false);
}

/* ==========================================================================
   BULLETPROOF BOOT
   ========================================================================== */
function safeOn(id, ev, fn) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(ev, fn);
}

function switchTab(tabId) {
  const pane = document.getElementById(tabId);
  if (!pane) return;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === tabId));
}

function bootApp() {
  initDomRefs();

  const tabNav = document.getElementById('tabNav');
  if (tabNav) {
    tabNav.addEventListener('click', e => {
      const btn = e.target.closest('.tab-btn');
      if (btn && btn.dataset.tab) switchTab(btn.dataset.tab);
    });
  }

  try {
    if (compositeCanvas) compositeCanvas.addEventListener('pointerdown', handleCanvasPointerDown);

    document.querySelectorAll('.theme-btn').forEach(btn => btn.addEventListener('click', e => {
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      state.theme = e.currentTarget.dataset.theme;
    }));

    document.querySelectorAll('.preset-btn').forEach(btn => btn.addEventListener('click', e => loadPreset(e.currentTarget.dataset.preset)));
    document.querySelectorAll('.hook-style-btn').forEach(btn => btn.addEventListener('click', e => applyHookStyleToScene1(e.currentTarget.dataset.hook)));

    safeOn('seriesTagInput', 'input', e => { state.seriesTag = e.target.value; });
    safeOn('ctaLabelInput', 'input', e => { state.ctaLabel = e.target.value; });
    safeOn('nextTopicInput', 'input', e => { state.nextTopic = e.target.value; });

    safeOn('btnParseScript', 'click', applyScriptFromBox);
    safeOn('btnPlayPause', 'click', () => state.isPlaying ? stopPlayback() : startPlayback(null, false, -1));
    safeOn('btnReplayScene', 'click', () => startPlayback(null, false, state.activeSceneIdx));
    safeOn('btnStop', 'click', resetPlaybackView);
    safeOn('btnTestSfx2', 'click', playAllDemoSfx);

    safeOn('chkDarkMap', 'change', e => { state.darkMap = e.target.checked; });
    safeOn('chkFlycamHud', 'change', e => { state.flycamHud = e.target.checked; });
    safeOn('chkSfxEnabled', 'change', e => { state.sfxEnabled = e.target.checked; updateReadinessChecklist(); });
    safeOn('sfxVolumeRange', 'input', e => {
      const pct = parseInt(e.target.value, 10) || 0;
      state.sfxVolume = pct / 100;
      const lbl = document.getElementById('sfxVolLabel');
      if (lbl) lbl.textContent = `${pct}%`;
    });

    safeOn('btnReuseBg1', 'click', () => {
      const s0 = state.scenes[0];
      if (!s0 || (!s0.imageObj && !s0.videoEl)) return showToast('Hãy nạp ảnh vệ tinh cho Cảnh #1 trước!');
      state.scenes.forEach((sc, idx) => {
        if (idx === 0) return;
        sc.mediaType = s0.mediaType; sc.imageObj = s0.imageObj;
        sc.darkImageCache = s0.darkImageCache; sc.videoEl = s0.videoEl;
      });
      updateReadinessChecklist(); renderSceneEditorList();
      showToast('Đã áp dụng ảnh nền Cảnh #1 cho toàn bộ các cảnh!');
    });

    safeOn('btnAddScene', 'click', () => {
      const at = Math.max(1, state.scenes.length - 1);
      state.scenes.splice(at, 0, normalizeScene({ layout: 'radius_zone', title: 'TIỆN ÍCH QUANH ĐẤT', duration: 5.0 }, at, state.scenes.length + 1));
      recalcTimeline(); selectSceneForEdit(at, true);
    });
    safeOn('btnAutoSpeechTime', 'click', () => {
      state.scenes.forEach(s => { s.duration = estimateSpeechDuration(s.voice || s.title); });
      recalcTimeline(); renderSceneEditorList(); showToast('Đã tính thời lượng theo lời thoại!');
    });

    safeOn('btnCopyVoiceover', 'click', async () => {
      const txt = state.scenes.map(s => (s.voice || s.title || '').trim()).filter(Boolean).join('\n\n');
      const ok = await copyText(txt);
      showToast(ok ? 'Đã copy lời thoại dán vào ElevenLabs!' : 'Không tự copy được.');
    });

    safeOn('btnCopyPrompt', 'click', async () => {
      const p = `Viết kịch bản Reels chuyên BÁN ĐẤT (25–35 giây, 5 cảnh) theo mảng JSON. CHỮ TRÊN HÌNH CỰC ÍT (chỉ số liệu + 1–3 từ khóa ngắn, lời đọc chi tiết để trong "voice"). Dùng các layout: wireframe_hook, plot_extrude (camera: orbit_arc hoặc orbit_180), route_trace (camera: auto), radius_zone (camera: speed_zoom_out), land_doc_reveal, price_cta. Thông tin lô đất: [ĐIỀN THÔNG TIN]`;
      const ok = await copyText(p);
      showToast(ok ? 'Đã copy Prompt kịch bản BÁN ĐẤT v1.4!' : 'Không tự copy được.');
    });

    const scrub = document.getElementById('timelineScrub');
    if (scrub) {
      scrub.addEventListener('pointerdown', () => { state.isScrubbing = true; });
      scrub.addEventListener('pointerup', () => { state.isScrubbing = false; });
      scrub.addEventListener('input', e => {
        if (state.isPlaying) stopPlayback();
        seekToTime((Number(e.target.value) / 1000) * state.totalDuration);
        updateInteractiveToolbar();
      });
    }

    safeOn('btnRecordMic', 'click', toggleMicRecording);
    safeOn('audioFileInput', 'change', async e => {
      const f = e.currentTarget.files && e.currentTarget.files[0];
      if (f) {
        try { await decodeAndAttachAudio(await f.arrayBuffer(), f.name); }
        catch (err) { setAudioStatus(`⚠️ Lỗi đọc file: ${err.message || err}`, false); }
      }
      e.currentTarget.value = '';
    });
    safeOn('btnClearAudio', 'click', () => {
      stopPlayback(); state.audioBuffer = null; state.audioFileName = '';
      state.scenes.forEach(s => { s.duration = estimateSpeechDuration(s.voice || s.title); });
      recalcTimeline(); renderSceneEditorList();
      setAudioStatus('Đã gỡ giọng đọc — dùng nhịp tự tính.', false);
    });
    safeOn('btnResyncSilence', 'click', () => {
      if (!state.audioBuffer) return showToast('Hãy nạp file giọng đọc trước!');
      const ok = autoSyncScenesBySilence(state.audioBuffer, getSelectedSpeed());
      renderSceneEditorList();
      showToast(ok ? 'Đã khớp theo khoảng lặng!' : 'Đã chia tỷ lệ theo câu.');
    });

    const chkClean = document.getElementById('chkCleanNoWatermark');
    const wmRow = document.getElementById('optionalWatermarkRow');
    if (chkClean && wmRow) chkClean.addEventListener('change', () => wmRow.classList.toggle('hidden', chkClean.checked));

    safeOn('exportFps', 'change', updateReadinessChecklist);
    safeOn('btnExportVideo', 'click', exportVideo1080p);

    loadPreset('hon_yen_159m2');
    const eng = document.getElementById('engineStatus');
    if (eng) { eng.className = 'pill pill-ok'; eng.textContent = 'v1.4 Orbit • Sẵn sàng'; }
    state.rafId = requestAnimationFrame(animationLoop);
  } catch (err) {
    const eng = document.getElementById('engineStatus');
    if (eng) { eng.className = 'pill pill-warn'; eng.textContent = `Lỗi khởi tạo: ${err.message || err}`; }
  }
}

if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootApp);
else bootApp();
