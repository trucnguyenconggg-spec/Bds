/* ==========================================================================
   BĐS MAP STUDIO v1.1 — CHUYÊN BÁN ĐẤT (Satellite Plot, Camera Motion & 8 SFX)
   - 100% specialized for Land Sales (Đất nền, Đất thổ cư, Đất vườn, Đất đầu tư)
   - Bulletproof Tab Switching (Tab 1: Kịch bản & 4 Hook -> Tab 2: Cảnh & Khoanh Đất -> Tab 3: Giọng, SFX & Xuất)
   - Unified Geo-Camera Transform: Wide -> Zoom straight into plot centroid (zero drift!)
     and Map Zoomed -> Pull-back aerial reveal as dashed routes shoot out
   - 8 Rich Procedural Real-Estate SFX baked into MP4:
     sub_hit, whoosh, riser, draw_tick, pin_drop, stamp_slam, pop, cash_chime
   - Lightweight 2D Canvas (zero heavy shadowBlur lag) + Fast-Start MP4 remuxer
   ========================================================================== */

const THEMES = {
  gold_purple: {
    name: 'Vàng • Tím (Chuẩn)',
    stroke: '#facc15',
    fill: 'rgba(139, 92, 246, 0.42)',
    accent: '#facc15',
    badgeBg: '#dc2626',
    pillBg: 'rgba(15, 23, 42, 0.88)',
    route: '#facc15',
    ctaBg: '#facc15',
    ctaText: '#090d14'
  },
  gold_emerald: {
    name: 'Vàng • Xanh Ngọc',
    stroke: '#facc15',
    fill: 'rgba(16, 185, 129, 0.38)',
    accent: '#34d399',
    badgeBg: '#059669',
    pillBg: 'rgba(6, 28, 22, 0.90)',
    route: '#fde047',
    ctaBg: '#10b981',
    ctaText: '#03120c'
  },
  cyan_blue: {
    name: 'Xanh Biển • Trắng',
    stroke: '#38bdf8',
    fill: 'rgba(56, 189, 248, 0.34)',
    accent: '#38bdf8',
    badgeBg: '#0284c7',
    pillBg: 'rgba(8, 20, 42, 0.90)',
    route: '#7dd3fc',
    ctaBg: '#38bdf8',
    ctaText: '#030712'
  },
  red_gold: {
    name: 'Đỏ • Vàng Kim',
    stroke: '#f59e0b',
    fill: 'rgba(239, 68, 68, 0.36)',
    accent: '#fbbf24',
    badgeBg: '#b91c1c',
    pillBg: 'rgba(24, 12, 12, 0.90)',
    route: '#fbbf24',
    ctaBg: '#f59e0b',
    ctaText: '#090d14'
  }
};

const LAYOUT_ORDER = [
  'plot_highlight',
  'price_hook',
  'question_hook',
  'map_hook',
  'map_routes',
  'feature_cards',
  'land_doc_reveal',
  'price_cta'
];

const LAYOUT_LABELS = {
  plot_highlight: '1. Khoanh Lô Đất & Đo Mặt Đường',
  price_hook: '2. Hook Sốc Giá & Dấu Đỏ',
  question_hook: '3. Hook Câu Hỏi So Sánh Nhanh',
  map_hook: '4. Hook Thả Ghim Vị Trí Nổi Bật',
  map_routes: '5. Bản Đồ Tiện Ích & Đường Nối',
  feature_cards: '6. Thẻ Điểm Mạnh Lô Đất',
  land_doc_reveal: '7. Sổ Đỏ / Trích Lục / Quy Hoạch Nổi',
  price_cta: '8. Chốt Giá Lớn & CTA Xem Đất'
};

const CAMERA_MODES = {
  auto: 'Cam: Tự động theo cảnh',
  zoom_in: 'Cam: Zoom vào đất',
  zoom_out: 'Cam: Lùi toàn cảnh',
  pan_lr: 'Cam: Lia ngang',
  static: 'Cam: Đứng yên'
};

const HOOK_NAMES = {
  plot_highlight: 'Khoanh đất Zoom',
  price_hook: 'Sốc giá & Dấu đỏ',
  question_hook: 'Câu hỏi so sánh',
  map_hook: 'Thả ghim vị trí'
};

const SAFE = {
  left: 72,
  right: 954,
  top: 320,
  bottom: 1545,
  get width() { return this.right - this.left; },
  get cx() { return (this.left + this.right) / 2; }
};

const PRESETS = {
  dat_nen_mattien: {
    series: 'ĐẤT MẶT TIỀN • SỔ SẴN',
    ctaLabel: 'LIÊN HỆ XEM ĐẤT:',
    nextTopic: 'Nhắn tin nhận sổ đỏ & định vị thực tế',
    theme: 'gold_purple',
    scenes: [
      {
        layout: 'plot_highlight',
        camera: 'auto',
        title: 'Lô đất 348m² mặt tiền đường nhựa lớn',
        areaText: 'DIỆN TÍCH 348 m²',
        roadText: 'ĐƯỜNG NHỰA 7 m',
        polygon: [
          { x: 0.30, y: 0.42 },
          { x: 0.66, y: 0.40 },
          { x: 0.72, y: 0.56 },
          { x: 0.28, y: 0.58 }
        ],
        roadLine: [
          { x: 0.24, y: 0.66 },
          { x: 0.74, y: 0.65 }
        ],
        duration: 6.5,
        voice: 'Giới thiệu lô đất diện tích ba trăm bốn mươi tám mét vuông, vuông vức cực đẹp, mặt tiền đường nhựa rộng bảy mét xe hơi tránh nhau thoải mái.'
      },
      {
        layout: 'map_routes',
        camera: 'auto',
        title: 'Kết nối tiện ích xung quanh lô đất',
        pinLabel: 'VỊ TRÍ LÔ ĐẤT',
        origin: { x: 0.48, y: 0.54 },
        destinations: [
          { x: 0.24, y: 0.32, time: '15 phút', name: 'Trung tâm thành phố', thumbObj: null },
          { x: 0.74, y: 0.35, time: '10 phút', name: 'Khu đô thị lớn', thumbObj: null },
          { x: 0.70, y: 0.72, time: '5 phút', name: 'Chợ & Trường học', thumbObj: null }
        ],
        duration: 7.5,
        voice: 'Từ vị trí lô đất đi cực tiện: năm phút ra chợ và trường học, mười phút tới khu đô thị lớn và mười lăm phút vào thẳng trung tâm.'
      },
      {
        layout: 'feature_cards',
        camera: 'pan_lr',
        title: '3 điểm mạnh đáng xuống tiền',
        cards: [
          { icon: '🏘️', text: 'KHU DÂN CƯ HIỆN HỮU ĐÔNG ĐÚC' },
          { icon: '📐', text: 'ĐẤT VUÔNG VỨC • FULL THỔ CƯ' },
          { icon: '📜', text: 'SỔ ĐỎ RIÊNG • CÔNG CHỨNG NGAY' }
        ],
        duration: 5.5,
        voice: 'Xung quanh dân cư ở kín, đất vuông vức full thổ cư và sổ đỏ riêng sẵn sàng công chứng trong ngày.'
      },
      {
        layout: 'land_doc_reveal',
        camera: 'zoom_in',
        title: 'Pháp lý & trích lục ranh giới rõ ràng',
        ribbonText: 'SỔ ĐỎ RIÊNG • PHỦ HỒNG',
        captionText: 'Không dính quy hoạch • Ranh mốc cắm rõ tại thực địa',
        duration: 6.0,
        voice: 'Pháp lý chuẩn chỉnh, đất phủ hồng quy hoạch ở, không tranh chấp và đã cắm mốc ranh giới rõ ràng.'
      },
      {
        layout: 'price_cta',
        camera: 'zoom_in',
        title: 'Mức giá tốt nhất khu vực hiện tại',
        priceMain: '10 TRIỆU/m²',
        priceSub: 'Thương lượng trực tiếp chủ đất',
        stamp: 'SỔ ĐỎ SẴN',
        duration: 5.5,
        voice: 'Giá chỉ mười triệu mỗi mét vuông, thương lượng trực tiếp chính chủ. Nhắn tin ngay để nhận sổ đỏ và định vị lô đất nhé.'
      }
    ]
  },

  dat_ngop_dautu: {
    series: 'HÀNG NGỘP ĐẦU TƯ',
    ctaLabel: 'NHẮN TIN NGAY:',
    nextTopic: 'Lấy sổ đỏ & định vị đi xem đất trực tiếp',
    theme: 'red_gold',
    scenes: [
      {
        layout: 'price_hook',
        camera: 'zoom_in',
        title: 'Chủ kẹt tiền giảm mạnh 400 triệu lô đất góc',
        priceMain: '8,5 TRIỆU/m²',
        stamp: 'CẮT LỖ SÂU',
        hookBadges: ['2 Mặt tiền', '150m² Thổ cư', 'Sổ đỏ sẵn'],
        duration: 4.8,
        voice: 'Chủ cần tiền gấp giảm thẳng bốn trăm triệu cho lô đất hai mặt tiền, giá chỉ còn tám triệu rưỡi mỗi mét vuông.'
      },
      {
        layout: 'plot_highlight',
        camera: 'auto',
        title: 'Vị trí lô góc cực thoáng trên ảnh vệ tinh',
        areaText: 'LÔ GÓC 150 m² (7,5×20)',
        roadText: 'ĐƯỜNG THÔNG 8 m',
        polygon: [
          { x: 0.32, y: 0.42 },
          { x: 0.65, y: 0.41 },
          { x: 0.68, y: 0.58 },
          { x: 0.30, y: 0.59 }
        ],
        roadLine: [
          { x: 0.22, y: 0.67 },
          { x: 0.76, y: 0.66 }
        ],
        duration: 6.5,
        voice: 'Nhìn từ vệ tinh có thể thấy lô góc cực đẹp, ngang bảy mét rưỡi dài hai mươi, đường nhựa thông rộng tám mét.'
      },
      {
        layout: 'map_routes',
        camera: 'auto',
        title: 'Bán kính vàng thu hút dòng tiền',
        pinLabel: 'VỊ TRÍ LÔ GÓC',
        origin: { x: 0.50, y: 0.55 },
        destinations: [
          { x: 0.25, y: 0.33, time: '4 phút', name: 'Khu Công Nghiệp', thumbObj: null },
          { x: 0.74, y: 0.36, time: '7 phút', name: 'Quốc lộ & Trục chính', thumbObj: null },
          { x: 0.70, y: 0.73, time: '3 phút', name: 'Chợ & UBND', thumbObj: null }
        ],
        duration: 7.0,
        voice: 'Chỉ bốn phút tới khu công nghiệp, ba phút ra chợ và bảy phút kết nối thẳng quốc lộ lớn.'
      },
      {
        layout: 'land_doc_reveal',
        camera: 'zoom_in',
        title: 'Sổ đỏ cất két • Bao test quy hoạch',
        ribbonText: 'GIÁ THẤP HƠN THỊ TRƯỜNG 15%',
        captionText: 'Khu vực xung quanh đang giao dịch 10–11 triệu/m²',
        duration: 5.8,
        voice: 'Xung quanh đang bán mười đến mười một triệu một mét, lô này sổ sẵn bao kiểm tra quy hoạch và công chứng ngay.'
      },
      {
        layout: 'price_cta',
        camera: 'zoom_in',
        title: 'Cơ hội cho nhà đầu tư vốn dưới 1,3 tỷ',
        priceMain: '1,27 TỶ',
        priceSub: 'Hỗ trợ vay ngân hàng 65% • Bao sang tên',
        stamp: 'CHỐT NHANH',
        duration: 5.5,
        voice: 'Tổng giá chỉ một tỷ hai bảy mươi triệu, bao sang tên. Nhắn tin ngay để lấy sổ và định vị thực tế nhé.'
      }
    ]
  },

  dat_vuon_thocu: {
    series: 'ĐẤT VƯỜN • THỔ CƯ',
    ctaLabel: 'BÌNH LUẬN “VỊ TRÍ”:',
    nextTopic: 'Mình gửi sổ & bản đồ quy hoạch chi tiết',
    theme: 'gold_emerald',
    scenes: [
      {
        layout: 'question_hook',
        camera: 'zoom_in',
        title: 'Cùng 900 triệu: Mua đất hẻm nhỏ hay đất vườn rộng?',
        compareLeft: 'HẺM NHỎ 60m²\nChật chội, khó đậu xe',
        compareRight: 'ĐẤT VƯỜN 250m²\nXe hơi tới đất, có sẵn thổ cư',
        duration: 5.0,
        voice: 'Cùng tầm chín trăm triệu, bạn chọn đất hẻm nhỏ sáu mươi mét hay lô đất vườn hai trăm năm mươi mét có sẵn thổ cư?'
      },
      {
        layout: 'plot_highlight',
        camera: 'auto',
        title: 'Khuôn đất 250m² ngang 10m cực hiếm',
        areaText: '250 m² (100m² THỔ CƯ)',
        roadText: 'ĐƯỜNG BÊ TÔNG 6 m',
        polygon: [
          { x: 0.28, y: 0.42 },
          { x: 0.70, y: 0.41 },
          { x: 0.72, y: 0.57 },
          { x: 0.26, y: 0.58 }
        ],
        roadLine: [
          { x: 0.24, y: 0.66 },
          { x: 0.74, y: 0.66 }
        ],
        duration: 6.5,
        voice: 'Khuôn đất ngang mười dài hai mươi lăm, sẵn một trăm mét thổ cư, đường bê tông sáu mét xe hơi quay đầu thoải mái.'
      },
      {
        layout: 'map_routes',
        camera: 'auto',
        title: 'Gần tiện ích nhưng vẫn yên tĩnh',
        pinLabel: 'VỊ TRÍ ĐẤT VƯỜN',
        origin: { x: 0.49, y: 0.54 },
        destinations: [
          { x: 0.26, y: 0.34, time: '5 phút', name: 'Chợ & Trạm y tế', thumbObj: null },
          { x: 0.73, y: 0.36, time: '12 phút', name: 'Trung tâm thị xã', thumbObj: null },
          { x: 0.68, y: 0.72, time: '8 phút', name: 'Bãi biển / Khu du lịch', thumbObj: null }
        ],
        duration: 7.0,
        voice: 'Năm phút ra chợ, tám phút tới khu du lịch và mười hai phút về trung tâm, cực hợp làm nhà vườn nghỉ dưỡng hoặc giữ tài sản.'
      },
      {
        layout: 'feature_cards',
        camera: 'pan_lr',
        title: 'Lợi thế giữ tiền dài hạn',
        cards: [
          { icon: '🌳', text: 'NGANG 10M DỄ CHIA LÔ / LÀM VƯỜN' },
          { icon: '⚡', text: 'ĐIỆN NƯỚC TỚI ĐẤT • DÂN Ở XUNG QUANH' },
          { icon: '📜', text: 'SỔ ĐỎ RIÊNG • SANG TÊN TRONG NGÀY' }
        ],
        duration: 5.5,
        voice: 'Ngang mười mét rất dễ thiết kế nhà vườn, điện nước có sẵn và sổ đỏ riêng sang tên ngay.'
      },
      {
        layout: 'price_cta',
        camera: 'zoom_in',
        title: 'Giá mềm cho khách thiện chí',
        priceMain: '890 TRIỆU',
        priceSub: 'Trọn sổ 250m² • Có bớt lộc cho khách mua nhanh',
        stamp: 'HIẾM CÓ',
        duration: 5.0,
        voice: 'Trọn sổ chỉ tám trăm chín mươi triệu. Bình luận Vị Trí mình gửi sổ đỏ và bản đồ quy hoạch chi tiết nhé.'
      }
    ]
  }
};

/* ==========================================================================
   STATE
   ========================================================================== */
const state = {
  theme: 'gold_purple',
  seriesTag: 'ĐẤT MẶT TIỀN • SỔ SẴN',
  ctaLabel: 'LIÊN HỆ XEM ĐẤT:',
  nextTopic: 'Nhắn tin nhận sổ đỏ & định vị thực tế',
  scenes: [],
  activeSceneIdx: 0,
  sceneProgress: 0.65,
  touchMode: 'none',
  sfxEnabled: true,
  sfxVolume: 1.0,
  isPlaying: false,
  isExporting: false,
  totalDuration: 30,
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
   HELPERS
   ========================================================================== */
function escapeAttr(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }
function easeInOutQuad(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function easeOutBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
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
  el._t = setTimeout(() => el.classList.remove('show'), 2500);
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
    pill.textContent = attached ? `Giọng: ${state.audioFileName || 'Đã nạp'}` : 'Chưa nạp giọng đọc';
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
   PROCEDURAL SATELLITE MAP FALLBACK + UNIFIED GEO-CAMERA SYSTEM
   ========================================================================== */
function ensureMockSatelliteCanvas() {
  if (mockMapCanvas) return mockMapCanvas;
  const c = document.createElement('canvas');
  c.width = 540; c.height = 960;
  const g = c.getContext('2d');
  g.fillStyle = '#1f2d24'; g.fillRect(0, 0, 540, 960);

  const patches = [
    [0, 0, 260, 320, '#243529'], [260, 0, 280, 340, '#2a3c2e'],
    [0, 320, 220, 280, '#2d3b2c'], [220, 340, 320, 260, '#233127'],
    [0, 600, 300, 360, '#26342a'], [300, 600, 240, 360, '#1e2c23']
  ];
  patches.forEach(([x, y, w, h, col]) => { g.fillStyle = col; g.fillRect(x, y, w, h); });

  g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1.5;
  for (let x = 0; x < 540; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 960); g.stroke(); }
  for (let y = 0; y < 960; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(540, y); g.stroke(); }

  g.strokeStyle = '#3f4752'; g.lineWidth = 28;
  g.beginPath(); g.moveTo(0, 635); g.lineTo(540, 615); g.stroke();
  g.strokeStyle = '#4b5563'; g.lineWidth = 18;
  g.beginPath(); g.moveTo(135, 0); g.lineTo(118, 960); g.stroke();
  g.beginPath(); g.moveTo(415, 0); g.lineTo(435, 960); g.stroke();

  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.setLineDash([12, 12]);
  g.beginPath(); g.moveTo(0, 635); g.lineTo(540, 615); g.stroke();
  g.setLineDash([]);

  const roofs = [
    [40, 420, 46, 36, '#7c3f2c'], [440, 410, 52, 40, '#64748b'],
    [45, 700, 54, 42, '#8b4513'], [210, 710, 60, 44, '#475569'],
    [350, 695, 48, 38, '#92400e'], [170, 210, 56, 40, '#52525b']
  ];
  roofs.forEach(([x, y, w, h, col]) => {
    g.fillStyle = col; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
  });

  mockMapCanvas = c;
  return c;
}

// Unified camera transform: when paused/editing, always 1.0x so tapping points is 100% exact!
// During playback/export, smoothly zooms into the plot centroid or pulls back to wide aerial!
function computeCameraTransform(sc, p) {
  if (!state.isPlaying) return { scale: 1.0, fx: 540, fy: 960, panX: 0 };
  const W = 1080, H = 1920;
  const mode = sc.camera || 'auto';
  const ep = easeInOutQuad(clamp01(p));

  if (mode === 'static') return { scale: 1.0, fx: W * 0.5, fy: H * 0.5, panX: 0 };

  if (mode === 'auto') {
    if (sc.layout === 'plot_highlight') {
      const poly = Array.isArray(sc.polygon) && sc.polygon.length >= 3 ? sc.polygon : null;
      const fx = poly ? (poly.reduce((s, pt) => s + pt.x, 0) / poly.length) * W : W * 0.5;
      const fy = poly ? (poly.reduce((s, pt) => s + pt.y, 0) / poly.length) * H : H * 0.5;
      // Wide (1.0x) -> smooth cinematic zoom (1.32x) right onto the land plot!
      return { scale: 1.0 + ep * 0.32, fx, fy, panX: 0 };
    }
    if (sc.layout === 'map_routes' || sc.layout === 'map_hook') {
      const orig = sc.origin || { x: 0.5, y: 0.54 };
      // Start closer to plot pin (1.24x) -> pull back to full wide map (1.0x) as routes shoot out!
      return { scale: 1.24 - ep * 0.24, fx: orig.x * W, fy: orig.y * H, panX: 0 };
    }
    return { scale: 1.0 + ep * 0.08, fx: W * 0.5, fy: H * 0.5, panX: 0 };
  }

  if (mode === 'zoom_in') {
    const poly = sc.layout === 'plot_highlight' && Array.isArray(sc.polygon) && sc.polygon.length >= 3 ? sc.polygon : null;
    const fx = poly ? (poly.reduce((s, pt) => s + pt.x, 0) / poly.length) * W : W * 0.5;
    const fy = poly ? (poly.reduce((s, pt) => s + pt.y, 0) / poly.length) * H : H * 0.5;
    return { scale: 1.0 + ep * 0.28, fx, fy, panX: 0 };
  }
  if (mode === 'zoom_out') {
    return { scale: 1.24 - ep * 0.24, fx: W * 0.5, fy: H * 0.5, panX: 0 };
  }
  if (mode === 'pan_lr') {
    return { scale: 1.12, fx: W * 0.5, fy: H * 0.5, panX: (ep - 0.5) * -90 };
  }
  return { scale: 1.0, fx: W * 0.5, fy: H * 0.5, panX: 0 };
}

function applyCameraTransform(g, cam) {
  if (cam.scale === 1.0 && cam.panX === 0) return;
  const W = 1080, H = 1920;
  // Keep canvas edges covered (prevent black borders when zooming toward off-center plot)
  const maxShiftX = (W * (cam.scale - 1)) / 2;
  const maxShiftY = (H * (cam.scale - 1)) / 2;
  let tx = (W / 2 - cam.fx) * (cam.scale - 1) + cam.panX;
  let ty = (H / 2 - cam.fy) * (cam.scale - 1);
  tx = Math.max(-maxShiftX, Math.min(maxShiftX, tx));
  ty = Math.max(-maxShiftY, Math.min(maxShiftY, ty));
  g.translate(W / 2 + tx, H / 2 + ty);
  g.scale(cam.scale, cam.scale);
  g.translate(-W / 2, -H / 2);
}

function drawCoverBackground(g, sc, p, darkAlpha = 0.16) {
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
    src = sc.imageObj; iw = src.naturalWidth || src.width || 1080; ih = src.naturalHeight || src.height || 1920;
  } else {
    src = ensureMockSatelliteCanvas();
  }

  const ir = iw / ih, br = W / H;
  let dw = W, dh = H;
  if (ir > br) dw = dh * ir; else dh = dw / ir;
  g.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);

  if (darkAlpha > 0) {
    g.fillStyle = `rgba(6, 10, 18, ${darkAlpha})`;
    g.fillRect(0, 0, W, H);
  }
}

function drawScreenScrims(g, sc) {
  const W = 1080, H = 1920;
  const topScrim = g.createLinearGradient(0, 0, 0, 520);
  topScrim.addColorStop(0, 'rgba(5, 8, 15, 0.76)');
  topScrim.addColorStop(1, 'rgba(5, 8, 15, 0)');
  g.fillStyle = topScrim; g.fillRect(0, 0, W, 520);

  const botScrim = g.createLinearGradient(0, 1380, 0, 1920);
  botScrim.addColorStop(0, 'rgba(5, 8, 15, 0)');
  botScrim.addColorStop(1, 'rgba(5, 8, 15, 0.80)');
  g.fillStyle = botScrim; g.fillRect(0, 1380, W, 540);

  if (!sc.imageObj && !sc.videoEl && !state.isExporting) {
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.62)';
    drawRoundRect(g, SAFE.cx - 270, SAFE.bottom - 50, 540, 42, 21); g.fill();
    g.font = '700 20px "Be Vietnam Pro", sans-serif';
    g.fillStyle = '#fde047'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Ảnh vệ tinh mẫu — Vào Tab 2 để nạp ảnh thật', SAFE.cx, SAFE.bottom - 28);
    g.restore();
  }
}

function drawTopBanner(g, sc, th, p) {
  const enter = easeOutQuart(clamp01(p * 6.5));
  let curY = SAFE.top + 8 + (1 - enter) * 14;

  const chkClean = document.getElementById('chkCleanNoWatermark');
  const chName = (document.getElementById('channelName')?.value || '').trim();
  if (chkClean && !chkClean.checked && chName) {
    g.font = '700 24px "Be Vietnam Pro", sans-serif';
    g.fillStyle = 'rgba(255,255,255,0.82)'; g.textAlign = 'center';
    g.fillText(chName, SAFE.cx, curY);
    curY += 28;
  }

  const series = (state.seriesTag || '').trim().toUpperCase();
  if (series) {
    g.font = '800 24px "Be Vietnam Pro", sans-serif';
    const sw = g.measureText(series).width + 44;
    g.fillStyle = th.pillBg; drawRoundRect(g, SAFE.cx - sw / 2, curY, sw, 44, 22); g.fill();
    g.strokeStyle = th.accent; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = th.accent; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(series, SAFE.cx, curY + 23);
    curY += 62;
  }

  if (sc.title) {
    const tFit = fitLinesToBox(g, sc.title, SAFE.width - 24, 2, 46, 32, 900);
    g.font = `900 ${tFit.size}px "Be Vietnam Pro", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,0.84)';
    tFit.lines.forEach((ln, idx) => {
      const ly = curY + 42 + idx * (tFit.size + 12);
      g.strokeText(ln, SAFE.cx, ly);
      g.fillStyle = '#ffffff';
      g.fillText(ln, SAFE.cx, ly);
    });
    curY += 42 + tFit.lines.length * (tFit.size + 12) + 12;
  }
  return curY;
}

/* ==========================================================================
   8 LAND-SALES LAYOUT DRAWERS (GEO-LOCKED & SCREEN-LOCKED)
   ========================================================================== */

// 1. PLOT HIGHLIGHT (Geo-locked with camera!)
function drawPlotHighlightGeo(g, sc, th, p, isGhost) {
  const poly = Array.isArray(sc.polygon) ? sc.polygon : [];
  const W = 1080, H = 1920;

  if (poly.length >= 2) {
    const drawFrac = isGhost ? 1 : easeOutCubic(clamp01(p * 3.0));
    const segs = poly.length >= 3 ? poly.length : poly.length - 1;
    const curSegIdx = Math.floor(segs * drawFrac);
    if (!isGhost && state.isPlaying && curSegIdx > state.lastDrawTickIdx && curSegIdx <= segs) {
      state.lastDrawTickIdx = curSegIdx;
      playSfx('draw_tick');
    }

    g.save();
    if (poly.length >= 3) {
      g.globalAlpha = (isGhost || !state.isPlaying) ? 1 : clamp01((p - 0.14) * 3.5);
      g.fillStyle = th.fill;
      g.beginPath();
      g.moveTo(poly[0].x * W, poly[0].y * H);
      for (let i = 1; i < poly.length; i++) g.lineTo(poly[i].x * W, poly[i].y * H);
      g.closePath();
      g.fill();
    }

    g.globalAlpha = 1;
    g.lineJoin = 'round'; g.lineCap = 'round';
    const tracePath = () => {
      g.beginPath();
      const totalDraw = segs * drawFrac;
      g.moveTo(poly[0].x * W, poly[0].y * H);
      for (let i = 0; i < segs; i++) {
        if (totalDraw <= i) break;
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const f = Math.min(1, totalDraw - i);
        g.lineTo((a.x + (b.x - a.x) * f) * W, (a.y + (b.y - a.y) * f) * H);
      }
    };
    g.strokeStyle = th.stroke + '55'; g.lineWidth = 18; tracePath(); g.stroke();
    g.strokeStyle = th.stroke; g.lineWidth = 8; tracePath(); g.stroke();

    if (!state.isPlaying && !state.isExporting && state.touchMode === 'poly') {
      poly.forEach((pt, idx) => {
        g.fillStyle = '#ffffff'; g.strokeStyle = '#ef4444'; g.lineWidth = 4;
        g.beginPath(); g.arc(pt.x * W, pt.y * H, 16, 0, Math.PI * 2); g.fill(); g.stroke();
        g.font = '800 19px "JetBrains Mono", monospace'; g.fillStyle = '#090d14';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(idx + 1), pt.x * W, pt.y * H + 1);
      });
    }
    g.restore();

    const areaProg = getSubProg(p, 0.24, 0.18, isGhost);
    if (sc.areaText && poly.length >= 3 && areaProg > 0.01) {
      if (!isGhost && areaProg > 0.25 && state.isPlaying && state.lastPopStep < 1) { state.lastPopStep = 1; playSfx('pop'); }
      const cx = (poly.reduce((s, pt) => s + pt.x, 0) / poly.length) * W;
      const cy = (poly.reduce((s, pt) => s + pt.y, 0) / poly.length) * H;
      const ae = easeOutBack(areaProg);
      g.save();
      g.translate(cx, cy);
      g.scale(0.84 + ae * 0.16, 0.84 + ae * 0.16);
      const aFit = fitLinesToBox(g, sc.areaText.toUpperCase(), 420, 2, 32, 22, 900);
      g.font = `900 ${aFit.size}px "Be Vietnam Pro", sans-serif`;
      const tw = Math.max(...aFit.lines.map(l => g.measureText(l).width)) + 48;
      const thH = aFit.lines.length * (aFit.size + 8) + 26;
      g.fillStyle = th.pillBg; drawRoundRect(g, -tw / 2, -thH / 2, tw, thH, 16); g.fill();
      g.strokeStyle = th.stroke; g.lineWidth = 3.5; g.stroke();
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const step = aFit.size + 8;
      aFit.lines.forEach((ln, li) => g.fillText(ln, 0, (li - (aFit.lines.length - 1) / 2) * step));
      g.restore();
    }
  }

  const road = Array.isArray(sc.roadLine) ? sc.roadLine : [];
  const roadProg = getSubProg(p, 0.50, 0.20, isGhost);
  if (road.length === 2 && roadProg > 0.01) {
    if (!isGhost && roadProg > 0.25 && state.isPlaying && state.lastPopStep < 2) { state.lastPopStep = 2; playSfx('cash_chime'); }
    const x1 = road[0].x * W, y1 = road[0].y * H;
    const x2 = road[1].x * W, y2 = road[1].y * H;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const re = easeOutCubic(roadProg);
    const ax1 = mx + (x1 - mx) * re, ay1 = my + (y1 - my) * re;
    const ax2 = mx + (x2 - mx) * re, ay2 = my + (y2 - my) * re;
    const ang = Math.atan2(y2 - y1, x2 - x1);

    g.save();
    g.strokeStyle = th.stroke; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ax1, ay1); g.lineTo(ax2, ay2); g.stroke();

    const drawHead = (x, y, a) => {
      g.fillStyle = th.stroke;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 22 * Math.cos(a - 0.42), y - 22 * Math.sin(a - 0.42));
      g.lineTo(x - 22 * Math.cos(a + 0.42), y - 22 * Math.sin(a + 0.42));
      g.closePath(); g.fill();
    };
    drawHead(ax2, ay2, ang);
    drawHead(ax1, ay1, ang + Math.PI);

    if (sc.roadText) {
      g.font = '900 30px "Be Vietnam Pro", sans-serif';
      const rw = g.measureText(sc.roadText.toUpperCase()).width + 42;
      g.fillStyle = th.pillBg; drawRoundRect(g, mx - rw / 2, my - 26, rw, 52, 15); g.fill();
      g.strokeStyle = th.stroke; g.lineWidth = 3; g.stroke();
      g.fillStyle = th.accent; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(sc.roadText.toUpperCase(), mx, my + 2);
    }
    g.restore();
  }
}

// 2. MAP ROUTES & MAP HOOK (Geo-locked with camera!)
function drawMapRoutesGeo(g, sc, th, p, isGhost, maxDests = 3) {
  const W = 1080, H = 1920;
  const orig = sc.origin || { x: 0.5, y: 0.54 };
  const ox = orig.x * W, oy = orig.y * H;
  const dests = (Array.isArray(sc.destinations) ? sc.destinations : []).slice(0, maxDests);

  dests.forEach((d, idx) => {
    const rProg = getSubProg(p, 0.16 + idx * (0.58 / Math.max(1, dests.length)), 0.22, isGhost);
    if (rProg <= 0.01) return;
    if (!isGhost && rProg > 0.25 && state.isPlaying && state.lastPopStep < idx) {
      state.lastPopStep = idx; playSfx('pin_drop');
    }
    const dx = d.x * W, dy = d.y * H;
    const cpx = (ox + dx) / 2 + (dx < ox ? -70 : 70);
    const cpy = (oy + dy) / 2 - 90;

    const steps = 28;
    const maxStep = Math.max(2, Math.floor(steps * easeOutCubic(rProg)));
    g.save();
    g.strokeStyle = th.route; g.lineWidth = 7; g.lineCap = 'round';
    g.setLineDash([18, 14]);
    g.beginPath();
    for (let s = 0; s <= maxStep; s++) {
      const t = s / steps, it = 1 - t;
      const px = it * it * ox + 2 * it * t * cpx + t * t * dx;
      const py = it * it * oy + 2 * it * t * cpy + t * t * dy;
      if (s === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    g.setLineDash([]);

    if (rProg > 0.55) {
      const cardEase = easeOutBack(clamp01((rProg - 0.55) / 0.45));
      g.fillStyle = th.route; g.beginPath(); g.arc(dx, dy, 12, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();

      const hasThumb = Boolean(d.thumbObj);
      const cardW = hasThumb ? 380 : 320;
      const cardH = hasThumb ? 112 : 96;
      const cx = Math.max(SAFE.left + cardW / 2, Math.min(SAFE.right - cardW / 2, dx));
      const cy = Math.max(SAFE.top + 130, Math.min(SAFE.bottom - cardH / 2 - 16, dy - 68));

      g.save();
      g.translate(cx, cy);
      g.scale(0.84 + cardEase * 0.16, 0.84 + cardEase * 0.16);
      g.fillStyle = th.pillBg; drawRoundRect(g, -cardW / 2, -cardH / 2, cardW, cardH, 20); g.fill();
      g.strokeStyle = th.accent; g.lineWidth = 3; g.stroke();

      let textX = -cardW / 2 + 20, textW = cardW - 40;
      if (hasThumb) {
        const ts = 84;
        g.save();
        drawRoundRect(g, -cardW / 2 + 14, -ts / 2, ts, ts, 14); g.clip();
        g.drawImage(d.thumbObj, -cardW / 2 + 14, -ts / 2, ts, ts);
        g.restore();
        textX = -cardW / 2 + 112; textW = cardW - 128;
      }

      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.font = '900 24px "JetBrains Mono", monospace';
      g.fillStyle = th.accent;
      g.fillText((d.time || '5 phút').toUpperCase(), textX, -20);

      const nFit = fitLinesToBox(g, d.name || `Tiện ích ${idx + 1}`, textW, 2, 24, 18, 800);
      g.font = `800 ${nFit.size}px "Be Vietnam Pro", sans-serif`;
      g.fillStyle = '#ffffff';
      if (nFit.lines.length === 1) g.fillText(nFit.lines[0], textX, 18);
      else { g.fillText(nFit.lines[0], textX, 10); g.fillText(nFit.lines[1], textX, 10 + nFit.size + 4); }
      g.restore();
    }
    g.restore();
  });

  // Red Origin Pin
  const pinIn = isGhost ? 1 : easeOutBack(clamp01(p * 6.0));
  g.save();
  g.translate(ox, oy);
  g.scale(0.75 + pinIn * 0.25, 0.75 + pinIn * 0.25);

  g.strokeStyle = 'rgba(239, 68, 68, 0.6)'; g.lineWidth = 6;
  g.beginPath(); g.arc(0, 0, 34 + Math.sin(performance.now() * 0.006) * 8, 0, Math.PI * 2); g.stroke();

  g.fillStyle = '#ef4444';
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-34, -36, -36, -78, 0, -78);
  g.bezierCurveTo(36, -78, 34, -36, 0, 0);
  g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, -50, 11, 0, Math.PI * 2); g.fill();

  const lbl = (sc.pinLabel || 'VỊ TRÍ LÔ ĐẤT').toUpperCase();
  g.font = '900 24px "Be Vietnam Pro", sans-serif';
  const pw = g.measureText(lbl).width + 38;
  g.fillStyle = '#dc2626'; drawRoundRect(g, -pw / 2, 16, pw, 46, 14); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(lbl, 0, 40);
  g.restore();
}

// 3. HOOK SỐC GIÁ & DẤU ĐỎ
function drawPriceHook(g, sc, th, p, contentTop, isGhost) {
  const cx = SAFE.cx;
  const slam = isGhost ? 1 : easeOutBack(clamp01(p * 4.5));
  const priceY = contentTop + 260;

  g.save();
  g.translate(cx, priceY);
  g.scale(0.78 + slam * 0.22, 0.78 + slam * 0.22);
  const pTxt = (sc.priceMain || '8,5 TRIỆU/m²').toUpperCase();
  let fSize = 114;
  g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`;
  while (g.measureText(pTxt).width > SAFE.width - 32 && fSize > 52) {
    fSize -= 6; g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`;
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = 'rgba(0,0,0,0.9)';
  g.strokeText(pTxt, 0, 0);
  g.fillStyle = th.accent;
  g.fillText(pTxt, 0, 0);
  g.restore();

  // Heavy Red Stamp Slam
  const stTxt = (sc.stamp || 'CẮT LỖ SÂU').trim().toUpperCase();
  const stProg = getSubProg(p, 0.18, 0.14, isGhost);
  if (stTxt && stProg > 0.01) {
    if (!isGhost && state.isPlaying && !state.stampPlayed) { state.stampPlayed = true; playSfx('stamp_slam'); }
    const sScale = 1 + (1 - easeOutCubic(stProg)) * 0.85;
    g.save();
    g.translate(cx + 125, priceY - 115);
    g.rotate(-0.14);
    g.scale(sScale, sScale);
    g.font = '900 44px "Be Vietnam Pro", sans-serif';
    const sw = g.measureText(stTxt).width + 56;
    g.fillStyle = 'rgba(185, 28, 28, 0.94)'; drawRoundRect(g, -sw / 2, -38, sw, 76, 14); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(stTxt, 0, 2);
    g.restore();
  }

  // 3 Land Spec Badges
  const badges = (Array.isArray(sc.hookBadges) && sc.hookBadges.length ? sc.hookBadges : ['Đất thổ cư', 'Đường xe hơi', 'Sổ đỏ sẵn']).slice(0, 3);
  const gap = 14;
  const totalW = SAFE.width - 20;
  const bw = Math.floor((totalW - gap * (badges.length - 1)) / badges.length);
  const by = priceY + 135;

  badges.forEach((txt, i) => {
    const bp = getSubProg(p, 0.34 + i * 0.12, 0.16, isGhost);
    if (bp <= 0.01) return;
    if (!isGhost && bp > 0.25 && state.isPlaying && state.lastPopStep < i) { state.lastPopStep = i; playSfx('pop'); }
    const be = easeOutBack(bp);
    const x = cx - totalW / 2 + i * (bw + gap);
    g.save();
    g.translate(x + bw / 2, by + 46);
    g.scale(0.84 + be * 0.16, 0.84 + be * 0.16);
    g.fillStyle = th.pillBg; drawRoundRect(g, -bw / 2, -46, bw, 92, 18); g.fill();
    g.strokeStyle = th.accent; g.lineWidth = 3; g.stroke();
    const f = fitLinesToBox(g, txt, bw - 20, 2, 26, 18, 800);
    g.font = `800 ${f.size}px "Be Vietnam Pro", sans-serif`;
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const step = f.size + 4;
    f.lines.forEach((ln, li) => g.fillText(ln, 0, (li - (f.lines.length - 1) / 2) * step));
    g.restore();
  });
}

// 4. HOOK CÂU HỎI SO SÁNH NHANH
function drawQuestionHook(g, sc, th, p, contentTop, isGhost) {
  const cx = SAFE.cx;
  const cardW = SAFE.width - 24;
  const cardH = 225;
  const topY = contentTop + 56;
  const botY = topY + cardH + 64;

  const p1 = getSubProg(p, 0.08, 0.20, isGhost);
  if (p1 > 0.01) {
    if (!isGhost && p1 > 0.25 && state.isPlaying && state.lastPopStep < 0) { state.lastPopStep = 0; playSfx('pop'); }
    const e1 = easeOutBack(p1);
    g.save();
    g.translate(cx, topY + cardH / 2);
    g.scale(0.88 + e1 * 0.12, 0.88 + e1 * 0.12);
    g.fillStyle = 'rgba(15, 23, 42, 0.90)'; drawRoundRect(g, -cardW / 2, -cardH / 2, cardW, cardH, 24); g.fill();
    g.strokeStyle = 'rgba(239, 68, 68, 0.8)'; g.lineWidth = 4; g.stroke();
    const f1 = fitLinesToBox(g, sc.compareLeft || 'Lựa chọn A', cardW - 60, 3, 36, 24, 800);
    g.font = `800 ${f1.size}px "Be Vietnam Pro", sans-serif`;
    g.fillStyle = '#e2e8f0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const step = f1.size + 12;
    f1.lines.forEach((ln, i) => g.fillText(ln, 0, (i - (f1.lines.length - 1) / 2) * step));
    g.restore();
  }

  // VS badge
  const p2 = getSubProg(p, 0.42, 0.20, isGhost);
  if (p2 > 0.01) {
    if (!isGhost && p2 > 0.25 && state.isPlaying && state.lastPopStep < 1) { state.lastPopStep = 1; playSfx('cash_chime'); }
    const e2 = easeOutBack(p2);
    g.save();
    g.translate(cx, topY + cardH + 32);
    g.fillStyle = th.accent; g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fill();
    g.font = '900 28px "JetBrains Mono", monospace'; g.fillStyle = '#090d14';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VS', 0, 2);
    g.restore();

    g.save();
    g.translate(cx, botY + cardH / 2);
    g.scale(0.86 + e2 * 0.14, 0.86 + e2 * 0.14);
    g.fillStyle = th.pillBg; drawRoundRect(g, -cardW / 2, -cardH / 2, cardW, cardH, 24); g.fill();
    g.strokeStyle = th.accent; g.lineWidth = 5; g.stroke();
    const f2 = fitLinesToBox(g, sc.compareRight || 'Lựa chọn B', cardW - 60, 3, 36, 24, 900);
    g.font = `900 ${f2.size}px "Be Vietnam Pro", sans-serif`;
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const step = f2.size + 12;
    f2.lines.forEach((ln, i) => g.fillText(ln, 0, (i - (f2.lines.length - 1) / 2) * step));
    g.restore();
  }
}

// 5. FEATURE CARDS
function drawFeatureCards(g, sc, th, p, contentTop, isGhost) {
  const cards = (Array.isArray(sc.cards) && sc.cards.length ? sc.cards : [
    { icon: '🏘️', text: 'KHU DÂN CƯ ĐÔNG ĐÚC' },
    { icon: '📜', text: 'SỔ ĐỎ RIÊNG • SANG TÊN NGAY' }
  ]).slice(0, 4);

  const cardW = SAFE.width - 28;
  const cardH = 128;
  const gap = 26;
  const totalH = cards.length * cardH + (cards.length - 1) * gap;
  const startY = contentTop + (SAFE.bottom - contentTop - totalH) / 2;

  cards.forEach((cd, idx) => {
    const prog = getSubProg(p, 0.10 + idx * (0.58 / cards.length), 0.18, isGhost);
    if (prog <= 0.01) return;
    if (!isGhost && prog > 0.25 && state.isPlaying && state.lastPopStep < idx) {
      state.lastPopStep = idx; playSfx(idx === cards.length - 1 ? 'cash_chime' : 'pop');
    }
    const ce = easeOutBack(prog);
    const cy = startY + idx * (cardH + gap) + cardH / 2;

    g.save();
    g.translate(SAFE.cx, cy);
    g.scale(0.86 + ce * 0.14, 0.86 + ce * 0.14);
    g.fillStyle = th.pillBg; drawRoundRect(g, -cardW / 2, -cardH / 2, cardW, cardH, 24); g.fill();
    g.strokeStyle = th.accent; g.lineWidth = 3.5; g.stroke();

    g.fillStyle = th.accent + '28';
    drawRoundRect(g, -cardW / 2 + 22, -36, 72, 72, 18); g.fill();
    g.font = '40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(cd.icon || '✅', -cardW / 2 + 58, 2);

    const tFit = fitLinesToBox(g, (cd.text || '').toUpperCase(), cardW - 146, 2, 32, 22, 900);
    g.font = `900 ${tFit.size}px "Be Vietnam Pro", sans-serif`;
    g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle';
    const step = tFit.size + 6;
    tFit.lines.forEach((ln, li) => g.fillText(ln, -cardW / 2 + 114, (li - (tFit.lines.length - 1) / 2) * step));
    g.restore();
  });
}

// 6. LAND DOC REVEAL (Sổ đỏ / Trích lục / Bản đồ quy hoạch nổi trên nền mờ)
function drawLandDocReveal(g, sc, th, p, contentTop, isGhost) {
  const enter = isGhost ? 1 : easeOutBack(clamp01(p * 3.8));
  const boxW = SAFE.width - 24;
  const boxH = Math.min(720, SAFE.bottom - contentTop - 130);
  const bx = SAFE.cx;
  const by = contentTop + (SAFE.bottom - contentTop - boxH) / 2 + 10;

  if (!isGhost && p > 0.15 && state.isPlaying && state.lastPopStep < 0) {
    state.lastPopStep = 0; playSfx('stamp_slam');
  }

  g.save();
  g.translate(bx, by);
  g.scale(0.84 + enter * 0.16, 0.84 + enter * 0.16);

  g.fillStyle = '#ffffff'; drawRoundRect(g, -boxW / 2, -boxH / 2, boxW, boxH, 26); g.fill();
  g.strokeStyle = th.accent; g.lineWidth = 6; g.stroke();

  const pad = 16, vw = boxW - pad * 2, vh = boxH - pad * 2;
  g.save();
  drawRoundRect(g, -vw / 2, -vh / 2, vw, vh, 16); g.clip();
  if (sc.fgImageObj) {
    const img = sc.fgImageObj;
    const iw = img.naturalWidth || img.width || 16, ih = img.naturalHeight || img.height || 9;
    const ir = iw / ih, br = vw / vh;
    let dw = vw, dh = vh;
    if (ir > br) dw = dh * ir; else dh = dw / ir;
    g.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  } else {
    g.fillStyle = '#0f172a'; g.fillRect(-vw / 2, -vh / 2, vw, vh);
    g.strokeStyle = '#facc15'; g.lineWidth = 3;
    g.strokeRect(-vw * 0.34, -vh * 0.28, vw * 0.68, vh * 0.52);
    g.font = '900 30px "Be Vietnam Pro", sans-serif';
    g.fillStyle = '#facc15'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('ẢNH SỔ ĐỎ / TRÍCH LỤC / QUY HOẠCH', 0, -24);
    g.font = '600 22px "Be Vietnam Pro", sans-serif';
    g.fillStyle = '#cbd5e1';
    g.fillText('Vào Tab 2 → 📜 Nạp ảnh nổi để thay ảnh thật', 0, 24);
  }
  g.restore();

  if (sc.ribbonText) {
    const rTxt = sc.ribbonText.toUpperCase();
    g.font = '900 26px "Be Vietnam Pro", sans-serif';
    const rw = Math.min(boxW - 36, g.measureText(rTxt).width + 60);
    g.fillStyle = th.badgeBg; drawRoundRect(g, -rw / 2, -boxH / 2 - 28, rw, 56, 16); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(rTxt, 0, -boxH / 2 + 1);
  }
  g.restore();

  if (sc.captionText) {
    const cy = Math.min(SAFE.bottom - 56, by + boxH / 2 + 44);
    const cFit = fitLinesToBox(g, sc.captionText, SAFE.width - 60, 2, 26, 20, 800);
    g.fillStyle = th.pillBg;
    drawRoundRect(g, SAFE.left + 12, cy - 36, SAFE.width - 24, 72, 18); g.fill();
    g.font = `800 ${cFit.size}px "Be Vietnam Pro", sans-serif`;
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(cFit.lines[0] || sc.captionText, SAFE.cx, cy + 1);
  }
}

// 7. PRICE CTA
function drawPriceCta(g, sc, th, p, contentTop, isGhost) {
  const cx = SAFE.cx;
  const slam = isGhost ? 1 : easeOutBack(clamp01(p * 4.5));
  const priceY = contentTop + 230;

  g.save();
  g.translate(cx, priceY);
  g.scale(0.8 + slam * 0.2, 0.8 + slam * 0.2);
  const pTxt = (sc.priceMain || '10 TRIỆU/m²').toUpperCase();
  let fSize = 112;
  g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`;
  while (g.measureText(pTxt).width > SAFE.width - 40 && fSize > 52) {
    fSize -= 6; g.font = `900 ${fSize}px "Be Vietnam Pro", sans-serif`;
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,0.88)';
  g.strokeText(pTxt, 0, 0);
  g.fillStyle = th.accent;
  g.fillText(pTxt, 0, 0);
  g.restore();

  if (sc.priceSub) {
    const sFit = fitLinesToBox(g, sc.priceSub, SAFE.width - 60, 2, 34, 24, 800);
    g.font = `800 ${sFit.size}px "Be Vietnam Pro", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.85)';
    sFit.lines.forEach((ln, i) => {
      const ly = priceY + 105 + i * (sFit.size + 10);
      g.strokeText(ln, cx, ly);
      g.fillStyle = '#ffffff';
      g.fillText(ln, cx, ly);
    });
  }

  const stTxt = (sc.stamp || '').trim().toUpperCase();
  const stProg = getSubProg(p, 0.24, 0.14, isGhost);
  if (stTxt && stProg > 0.01) {
    if (!isGhost && state.isPlaying && !state.stampPlayed) { state.stampPlayed = true; playSfx('stamp_slam'); }
    const sScale = 1 + (1 - easeOutCubic(stProg)) * 0.8;
    g.save();
    g.translate(cx + 150, priceY - 115);
    g.rotate(-0.14);
    g.scale(sScale, sScale);
    g.font = '900 40px "Be Vietnam Pro", sans-serif';
    const sw = g.measureText(stTxt).width + 52;
    g.fillStyle = 'rgba(185, 28, 28, 0.92)'; drawRoundRect(g, -sw / 2, -36, sw, 72, 14); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(stTxt, 0, 2);
    g.restore();
  }

  const ctaProg = getSubProg(p, 0.44, 0.2, isGhost);
  const ctaHdr = (state.ctaLabel || '').trim().toUpperCase();
  const ctaBody = (state.nextTopic || '').trim();
  if (ctaProg > 0.01 && (ctaHdr || ctaBody)) {
    if (!isGhost && state.isPlaying && state.lastPopStep < 2) { state.lastPopStep = 2; playSfx('cash_chime'); }
    const ce = easeOutBack(ctaProg);
    const boxW = SAFE.width - 36;
    const tFit = fitLinesToBox(g, ctaBody || ctaHdr, boxW - 56, 2, 34, 24, 900);
    const boxH = (ctaHdr && ctaBody) ? (tFit.lines.length > 1 ? 178 : 146) : 118;

    g.save();
    g.translate(cx, Math.min(SAFE.bottom - boxH / 2 - 24, priceY + 320));
    g.scale(0.86 + ce * 0.14, 0.86 + ce * 0.14);
    g.fillStyle = th.ctaBg; drawRoundRect(g, -boxW / 2, -boxH / 2, boxW, boxH, 26); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ctaHdr && ctaBody) {
      g.font = '800 24px "Be Vietnam Pro", sans-serif';
      g.fillStyle = th.ctaText; g.globalAlpha = 0.85;
      g.fillText(ctaHdr, 0, -boxH / 2 + 38);
      g.globalAlpha = 1;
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
   MASTER RENDER LOOP
   ========================================================================== */
function renderCompositeFrame(nowTs, dt) {
  if (!ctx) return;
  const th = THEMES[state.theme] || THEMES.gold_purple;
  const sc = state.scenes[state.activeSceneIdx] || state.scenes[0];
  if (!sc) return;

  if (state.isPlaying && state.lastTriggeredScene !== state.activeSceneIdx) {
    state.lastTriggeredScene = state.activeSceneIdx;
    state.lastPopStep = -1;
    state.lastDrawTickIdx = -1;
    state.stampPlayed = false;
    if (state.activeSceneIdx === 0) { playSfx('sub_hit'); playSfx('riser'); }
    else if (sc.layout === 'price_cta') { playSfx('riser'); playSfx('sub_hit'); }
    else if (sc.layout === 'map_routes') { playSfx('whoosh'); playSfx('pin_drop'); }
    else playSfx('whoosh');
  }

  const renderSingle = (targetSc, prog, alpha, isGhost) => {
    if (!targetSc || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    const dark = (targetSc.layout === 'land_doc_reveal' || targetSc.layout === 'price_cta' || targetSc.layout === 'price_hook')
      ? 0.54 : (targetSc.layout === 'question_hook' ? 0.44 : 0.14);

    // 1. Geo-locked World Layer (Satellite image + plot polygon + map pins move TOGETHER with camera!)
    const cam = computeCameraTransform(targetSc, prog);
    ctx.save();
    applyCameraTransform(ctx, cam);
    drawCoverBackground(ctx, targetSc, prog, dark);
    if (targetSc.layout === 'plot_highlight') drawPlotHighlightGeo(ctx, targetSc, th, prog, isGhost);
    else if (targetSc.layout === 'map_routes') drawMapRoutesGeo(ctx, targetSc, th, prog, isGhost, 3);
    else if (targetSc.layout === 'map_hook') drawMapRoutesGeo(ctx, targetSc, th, prog, isGhost, 1);
    ctx.restore();

    // 2. Screen-locked UI Layer (always crisp inside 4-side SAFE zone!)
    drawScreenScrims(ctx, targetSc);
    const cTop = drawTopBanner(ctx, targetSc, th, prog);

    if (targetSc.layout === 'price_hook') drawPriceHook(ctx, targetSc, th, prog, cTop, isGhost);
    else if (targetSc.layout === 'question_hook') drawQuestionHook(ctx, targetSc, th, prog, cTop, isGhost);
    else if (targetSc.layout === 'feature_cards') drawFeatureCards(ctx, targetSc, th, prog, cTop, isGhost);
    else if (targetSc.layout === 'land_doc_reveal') drawLandDocReveal(ctx, targetSc, th, prog, cTop, isGhost);
    else if (targetSc.layout === 'price_cta') drawPriceCta(ctx, targetSc, th, prog, cTop, isGhost);
    ctx.restore();
  };

  const scElapsed = Math.max(0, state.currentTime - (sc.startTime || 0));
  const TRANS_SEC = 0.34;
  if (state.isPlaying && state.activeSceneIdx > 0 && scElapsed < TRANS_SEC) {
    const prevSc = state.scenes[state.activeSceneIdx - 1];
    const tf = easeOutCubic(clamp01(scElapsed / TRANS_SEC));
    renderSingle(prevSc, 1.0, 1.0, true);
    renderSingle(sc, state.sceneProgress, tf, false);
  } else {
    renderSingle(sc, state.sceneProgress, 1.0, false);
  }

  // Thin progress bar at top of safe zone during playback
  if (state.isPlaying && state.totalDuration > 0) {
    const frac = clamp01(state.currentTime / state.totalDuration);
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    drawRoundRect(ctx, SAFE.left, SAFE.top - 10, SAFE.width, 5, 3); ctx.fill();
    ctx.fillStyle = th.accent;
    drawRoundRect(ctx, SAFE.left, SAFE.top - 10, Math.max(8, SAFE.width * frac), 5, 3); ctx.fill();
    ctx.restore();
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
   INTERACTIVE TOUCH TOOLS ON CANVAS
   ========================================================================== */
function updateInteractiveToolbar() {
  const host = document.getElementById('touchToolsHost');
  const banner = document.getElementById('touchModeBanner');
  if (!host || !banner) return;
  const sc = state.scenes[state.activeSceneIdx];
  host.innerHTML = '';
  if (!sc) { banner.classList.add('hidden'); return; }

  const makeBtn = (label, mode, action) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `tool-chip ${mode && state.touchMode === mode ? 'active' : ''}`;
    b.textContent = label;
    b.addEventListener('click', () => {
      stopPlayback();
      if (action) action();
      else state.touchMode = (state.touchMode === mode ? 'none' : mode);
      updateInteractiveToolbar();
    });
    host.appendChild(b);
  };

  if (sc.layout === 'plot_highlight') {
    makeBtn('✏️ Chấm góc đất', 'poly');
    makeBtn('↔️ Chấm 2 đầu đường', 'road');
    makeBtn('↩ Bỏ 1 góc', null, () => {
      if (sc.polygon && sc.polygon.length) { sc.polygon.pop(); showToast('Đã bỏ 1 góc!'); }
    });
    makeBtn('🗑 Xóa khoanh', null, () => {
      sc.polygon = []; showToast('Đã xóa khoanh — chạm lên ảnh để chấm lại!');
    });
  } else if (sc.layout === 'map_routes' || sc.layout === 'map_hook') {
    makeBtn('📍 Đặt ghim lô đất', 'origin');
    const maxD = sc.layout === 'map_hook' ? 1 : 3;
    (sc.destinations || []).slice(0, maxD).forEach((d, i) => makeBtn(`📌 Ghim điểm ${i + 1}`, `dest${i}`));
  } else {
    state.touchMode = 'none';
  }

  const tips = {
    poly: 'Chạm từng góc lô đất trên ảnh (tối thiểu 3 điểm)',
    road: 'Chạm điểm 1 rồi điểm 2 để vẽ mũi tên đo đường',
    origin: 'Chạm vào đúng vị trí Lô Đất trên bản đồ',
    dest0: 'Chạm vào vị trí Tiện ích #1 trên bản đồ',
    dest1: 'Chạm vào vị trí Tiện ích #2 trên bản đồ',
    dest2: 'Chạm vào vị trí Tiện ích #3 trên bản đồ'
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

  if (state.touchMode === 'poly' && sc.layout === 'plot_highlight') {
    if (!Array.isArray(sc.polygon)) sc.polygon = [];
    sc.polygon.push({ x: +nx.toFixed(3), y: +ny.toFixed(3) });
    playSfx('draw_tick');
  } else if (state.touchMode === 'road' && sc.layout === 'plot_highlight') {
    if (!Array.isArray(sc.roadLine) || sc.roadLine.length >= 2) sc.roadLine = [];
    sc.roadLine.push({ x: +nx.toFixed(3), y: +ny.toFixed(3) });
    playSfx('draw_tick');
    if (sc.roadLine.length === 2) { state.touchMode = 'none'; updateInteractiveToolbar(); showToast('Đã đặt xong mũi tên đo đường!'); }
  } else if (state.touchMode === 'origin' && (sc.layout === 'map_routes' || sc.layout === 'map_hook')) {
    sc.origin = { x: +nx.toFixed(3), y: +ny.toFixed(3) };
    playSfx('pin_drop');
    showToast('Đã đặt ghim Vị Trí Lô Đất!');
  } else if (state.touchMode.startsWith('dest') && (sc.layout === 'map_routes' || sc.layout === 'map_hook')) {
    const idx = parseInt(state.touchMode.slice(4), 10);
    if (sc.destinations && sc.destinations[idx]) {
      sc.destinations[idx].x = +nx.toFixed(3);
      sc.destinations[idx].y = +ny.toFixed(3);
      playSfx('pin_drop');
      showToast(`Đã đặt ghim Tiện ích #${idx + 1}!`);
    }
  }
}

/* ==========================================================================
   8 PROCEDURAL REAL-ESTATE SFX ENGINE (ROUTED TO SPEAKERS + MP4 EXPORT)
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
  const v = forcePreview ? Math.max(0.6, vol) : vol;

  try {
    const ac = ensureAudioCtx();
    if (!ac) return;
    const targets = (state.exportAudioDest && state.exportAudioDest !== ac.destination)
      ? [ac.destination, state.exportAudioDest] : [ac.destination];
    const connectAll = n => targets.forEach(t => n.connect(t));
    const now = ac.currentTime;

    if (type === 'sub_hit') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(145, now); o.frequency.exponentialRampToValueAtTime(38, now + 0.36);
      g.gain.setValueAtTime(0.36 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.42);
    } else if (type === 'whoosh') {
      const sz = Math.max(1, Math.floor(ac.sampleRate * 0.22));
      const buf = ac.createBuffer(1, sz, ac.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < sz; i++) d[i] = Math.random() * 2 - 1;
      const n = ac.createBufferSource(); n.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
      f.frequency.setValueAtTime(280, now); f.frequency.exponentialRampToValueAtTime(2100, now + 0.11); f.frequency.exponentialRampToValueAtTime(380, now + 0.22);
      const g = ac.createGain(); g.gain.setValueAtTime(0.01, now); g.gain.linearRampToValueAtTime(0.18 * v, now + 0.07); g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      n.connect(f); f.connect(g); connectAll(g); n.start(now);
    } else if (type === 'riser') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(190, now); o.frequency.exponentialRampToValueAtTime(640, now + 0.32);
      g.gain.setValueAtTime(0.015 * v, now); g.gain.linearRampToValueAtTime(0.14 * v, now + 0.24); g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.36);
    } else if (type === 'draw_tick') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(1180, now); o.frequency.exponentialRampToValueAtTime(620, now + 0.045);
      g.gain.setValueAtTime(0.09 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.055);
    } else if (type === 'pin_drop') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(980, now); o.frequency.exponentialRampToValueAtTime(420, now + 0.06); o.frequency.exponentialRampToValueAtTime(1320, now + 0.16);
      g.gain.setValueAtTime(0.22 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.20);
    } else if (type === 'stamp_slam') {
      // Heavy low punch + crisp paper slap noise
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(160, now); o.frequency.exponentialRampToValueAtTime(46, now + 0.16);
      g.gain.setValueAtTime(0.38 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.20);

      const sz = Math.max(1, Math.floor(ac.sampleRate * 0.07));
      const buf = ac.createBuffer(1, sz, ac.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < sz; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / sz);
      const n = ac.createBufferSource(); n.buffer = buf;
      const ng = ac.createGain(); ng.gain.setValueAtTime(0.22 * v, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      n.connect(ng); connectAll(ng); n.start(now);
    } else if (type === 'pop') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(500, now); o.frequency.exponentialRampToValueAtTime(940, now + 0.07);
      g.gain.setValueAtTime(0.19 * v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      o.connect(g); connectAll(g); o.start(now); o.stop(now + 0.09);
    } else if (type === 'cash_chime') {
      [587.33, 880, 1174.66, 1760].forEach((fr, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(fr, now + i * 0.045);
        g.gain.setValueAtTime(0.11 * v, now + i * 0.045); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.30);
        o.connect(g); connectAll(g); o.start(now + i * 0.045); o.stop(now + i * 0.045 + 0.32);
      });
    }
  } catch (e) {}
}

function playAllDemoSfx() {
  ensureAudioCtx();
  const list = ['sub_hit', 'riser', 'whoosh', 'draw_tick', 'pin_drop', 'stamp_slam', 'pop', 'cash_chime'];
  list.forEach((s, i) => setTimeout(() => playSfx(s, true), i * 240));
  showToast('Đang phát thử 8 hiệu ứng SFX chuyên BĐS!');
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
   SCENE NORMALIZATION, HOOK SWITCHER, READINESS CHECK & EDITOR
   ========================================================================== */
function normalizeScene(raw, idx, total) {
  const o = raw && typeof raw === 'object' ? raw : {};
  let layout = o.layout === 'blueprint_reveal' ? 'land_doc_reveal' : o.layout;
  if (!LAYOUT_ORDER.includes(layout)) {
    layout = idx === 0 ? 'plot_highlight' : (idx === total - 1 ? 'price_cta' : 'feature_cards');
  }
  const title = String(o.title || `Cảnh ${idx + 1}`).trim();
  const voice = String(o.voice || title).trim();
  return {
    layout,
    camera: CAMERA_MODES[o.camera] ? o.camera : 'auto',
    title,
    areaText: String(o.areaText || 'DIỆN TÍCH 150 m²').trim(),
    roadText: String(o.roadText || 'ĐƯỜNG NHỰA 7 m').trim(),
    polygon: Array.isArray(o.polygon) ? o.polygon.map(p => ({ x: Number(p.x) || 0.5, y: Number(p.y) || 0.5 })) : [
      { x: 0.30, y: 0.42 }, { x: 0.66, y: 0.40 }, { x: 0.72, y: 0.56 }, { x: 0.28, y: 0.58 }
    ],
    roadLine: Array.isArray(o.roadLine) ? o.roadLine.map(p => ({ x: Number(p.x) || 0.5, y: Number(p.y) || 0.65 })) : [
      { x: 0.24, y: 0.66 }, { x: 0.74, y: 0.65 }
    ],
    pinLabel: String(o.pinLabel || 'VỊ TRÍ LÔ ĐẤT').trim(),
    origin: o.origin && typeof o.origin === 'object' ? { x: Number(o.origin.x) || 0.5, y: Number(o.origin.y) || 0.54 } : { x: 0.5, y: 0.54 },
    destinations: Array.isArray(o.destinations) && o.destinations.length ? o.destinations.slice(0, 3).map((d, k) => ({
      x: Number(d.x) || (0.25 + k * 0.24), y: Number(d.y) || 0.34,
      time: String(d.time || '5 phút').trim(), name: String(d.name || `Tiện ích ${k + 1}`).trim(),
      thumbObj: d.thumbObj || null
    })) : [
      { x: 0.25, y: 0.34, time: '5 phút', name: 'Chợ & Trường học', thumbObj: null },
      { x: 0.74, y: 0.36, time: '10 phút', name: 'Trung tâm / KCN', thumbObj: null }
    ],
    hookBadges: Array.isArray(o.hookBadges) && o.hookBadges.length ? o.hookBadges.map(s => String(s).trim()).slice(0, 3) : ['Đất thổ cư', 'Đường xe hơi', 'Sổ đỏ sẵn'],
    compareLeft: String(o.compareLeft || 'ĐẤT HẺM NHỎ\nChật, khó thanh khoản').trim(),
    compareRight: String(o.compareRight || 'ĐẤT MẶT TIỀN RỘNG\nSổ sẵn, dễ tăng giá').trim(),
    cards: Array.isArray(o.cards) && o.cards.length ? o.cards.slice(0, 4).map(c => ({
      icon: String(c.icon || '✅').trim(), text: String(c.text || '').trim()
    })) : [{ icon: '🏘️', text: 'KHU DÂN CƯ ĐÔNG ĐÚC' }, { icon: '📜', text: 'SỔ ĐỎ RIÊNG • CÔNG CHỨNG NGAY' }],
    ribbonText: String(o.ribbonText || 'SỔ ĐỎ RIÊNG • PHỦ HỒNG').trim(),
    captionText: String(o.captionText || '').trim(),
    priceMain: String(o.priceMain || '10 TRIỆU/m²').trim(),
    priceSub: String(o.priceSub || '').trim(),
    stamp: String(o.stamp || 'SỔ ĐỎ SẴN').trim().slice(0, 18),
    voice,
    duration: o.duration && Number(o.duration) > 0 ? Number(o.duration) : estimateSpeechDuration(voice),
    mediaType: o.mediaType || null,
    imageObj: o.imageObj || null,
    videoEl: o.videoEl || null,
    fgImageObj: o.fgImageObj || null
  };
}

function applyHookStyleToScene1(hookLayout) {
  if (!state.scenes.length) return;
  const s0 = state.scenes[0];
  s0.layout = hookLayout;
  if (hookLayout === 'price_hook' && !s0.priceMain) s0.priceMain = '10 TRIỆU/m²';
  if (hookLayout === 'map_hook' && (!s0.destinations || !s0.destinations.length)) {
    s0.destinations = [{ x: 0.26, y: 0.32, time: '5 phút', name: 'Trung tâm / Biển', thumbObj: null }];
  }
  updateHookButtonsUi();
  selectSceneForEdit(0, true);
  playSfx('sub_hit');
  showToast(`Đã đổi Hook Cảnh #1: ${HOOK_NAMES[hookLayout] || hookLayout}`);
}

function updateHookButtonsUi() {
  const s0 = state.scenes[0];
  const cur = s0 ? s0.layout : 'plot_highlight';
  document.querySelectorAll('.hook-style-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.hook === cur);
  });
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
    <div class="${realBgCount > 0 ? 'r-ok' : 'r-warn'}">${realBgCount > 0 ? '✅' : '⚠️'} Ảnh vệ tinh / ảnh đất thật: <b>${realBgCount}/${total} cảnh</b> ${realBgCount === 0 ? '(đang dùng ảnh vệ tinh mẫu)' : ''}</div>
    <div class="${hasAudio ? 'r-ok' : 'r-warn'}">${hasAudio ? '✅' : '⚠️'} Giọng đọc: <b>${hasAudio ? escapeAttr(state.audioFileName) : 'Chưa nạp (vẫn xuất được với SFX)'}</b></div>
    <div class="r-ok">✅ SFX chuyên BĐS: <b>${state.sfxEnabled ? Math.round(state.sfxVolume * 100) + '%' : 'Đang tắt'}</b></div>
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
    if (sc.layout === 'plot_highlight') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="areaText" data-idx="${idx}" placeholder="Diện tích (vd: DIỆN TÍCH 348 m²)" value="${escapeAttr(sc.areaText)}" />
        <input type="text" data-field="roadText" data-idx="${idx}" placeholder="Mặt đường (vd: ĐƯỜNG 7 m)" value="${escapeAttr(sc.roadText)}" />
      </div>`;
    } else if (sc.layout === 'price_hook') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="priceMain" data-idx="${idx}" placeholder="Giá lớn (vd: 8,5 TRIỆU/m²)" value="${escapeAttr(sc.priceMain)}" />
        <input type="text" data-field="stamp" data-idx="${idx}" placeholder="Dấu đỏ (vd: CẮT LỖ SÂU)" value="${escapeAttr(sc.stamp)}" />
      </div>
      <input type="text" data-field="hookBadgesText" data-idx="${idx}" placeholder="3 thông số cách nhau dấu ; (vd: 2 Mặt tiền; 150m² Thổ cư; Sổ sẵn)" value="${escapeAttr((sc.hookBadges || []).join('; '))}" />`;
    } else if (sc.layout === 'question_hook') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="compareLeft" data-idx="${idx}" placeholder="Thẻ trên (cách cũ / bất lợi)" value="${escapeAttr(sc.compareLeft)}" />
        <input type="text" data-field="compareRight" data-idx="${idx}" placeholder="Thẻ dưới (lô đất nổi bật)" value="${escapeAttr(sc.compareRight)}" />
      </div>`;
    } else if (sc.layout === 'map_routes' || sc.layout === 'map_hook') {
      const maxD = sc.layout === 'map_hook' ? 1 : 3;
      const destHtml = (sc.destinations || []).slice(0, maxD).map((d, di) => `
        <div class="dest-row">
          <div class="scene-item-grid">
            <input type="text" data-dest-time="${di}" data-idx="${idx}" placeholder="Thời gian (5 phút)" value="${escapeAttr(d.time)}" />
            <input type="text" data-dest-name="${di}" data-idx="${idx}" placeholder="Tên tiện ích" value="${escapeAttr(d.name)}" />
          </div>
          <label class="btn btn-xs btn-ghost" style="cursor:pointer;">
            ${d.thumbObj ? '🖼 Đổi ảnh' : '🖼 Ảnh nhỏ'}
            <input type="file" accept="image/*" data-dest-thumb="${di}" data-idx="${idx}" style="display:none;" />
          </label>
        </div>
      `).join('');
      extraHtml = `<input type="text" data-field="pinLabel" data-idx="${idx}" placeholder="Nhãn ghim đỏ (vd: VỊ TRÍ LÔ ĐẤT)" value="${escapeAttr(sc.pinLabel)}" />${destHtml}`;
    } else if (sc.layout === 'feature_cards') {
      extraHtml = `<textarea rows="3" data-field="cardsText" data-idx="${idx}" placeholder="Mỗi dòng 1 thẻ: Icon | Nội dung">${escapeAttr((sc.cards || []).map(c => `${c.icon} | ${c.text}`).join('\n'))}</textarea>`;
    } else if (sc.layout === 'land_doc_reveal') {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="ribbonText" data-idx="${idx}" placeholder="Nhãn đỏ trên ảnh (vd: SỔ ĐỎ RIÊNG)" value="${escapeAttr(sc.ribbonText)}" />
        <label class="btn btn-xs btn-primary" style="cursor:pointer;">
          📜 ${sc.fgImageObj ? 'Đổi ảnh sổ/quy hoạch' : 'Nạp ảnh sổ/quy hoạch'}
          <input type="file" accept="image/*" data-fg-idx="${idx}" style="display:none;" />
        </label>
      </div>
      <input type="text" data-field="captionText" data-idx="${idx}" placeholder="Dòng mô tả dưới ảnh" value="${escapeAttr(sc.captionText)}" />`;
    } else {
      extraHtml = `<div class="scene-item-grid">
        <input type="text" data-field="priceMain" data-idx="${idx}" placeholder="Giá lớn (vd: 10 TRIỆU/m²)" value="${escapeAttr(sc.priceMain)}" />
        <input type="text" data-field="stamp" data-idx="${idx}" placeholder="Dấu đỏ (vd: SỔ ĐỎ SẴN)" value="${escapeAttr(sc.stamp)}" />
      </div>
      <input type="text" data-field="priceSub" data-idx="${idx}" placeholder="Ghi chú dưới giá" value="${escapeAttr(sc.priceSub)}" />`;
    }

    const div = document.createElement('div');
    div.className = `scene-item ${idx === state.activeSceneIdx ? 'active-scene' : ''}`;
    div.innerHTML = `
      <div class="scene-item-head">
        <span class="mini-badge">Cảnh #${idx + 1} (${Number(sc.duration).toFixed(1)}s)${idx === 0 ? ' • HOOK' : ''}</span>
        <div class="scene-item-actions">
          <label class="btn btn-xs btn-accent" style="cursor:pointer;">
            📷 ${hasBg ? 'Đổi ảnh nền' : 'Nạp ảnh/clip nền'}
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
      <input type="text" data-field="title" data-idx="${idx}" placeholder="Tiêu đề cảnh" value="${escapeAttr(sc.title)}" />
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
      else if (f === 'hookBadgesText') {
        state.scenes[i].hookBadges = t.value.split(/[;|]/).map(s => s.trim()).filter(Boolean).slice(0, 3);
      } else if (f === 'cardsText') {
        state.scenes[i].cards = t.value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 4).map(l => {
          const p = l.split('|');
          return p.length >= 2 ? { icon: p[0].trim(), text: p.slice(1).join('|').trim() } : { icon: '✅', text: l };
        });
      } else state.scenes[i][f] = t.value;
      if (i === 0 && f === 'layout') updateHookButtonsUi();
      selectSceneForEdit(i, f === 'layout' || f === 'duration');
    });
  });

  host.querySelectorAll('input[data-dest-time]').forEach(el => el.addEventListener('change', e => {
    const i = Number(e.currentTarget.dataset.idx), di = Number(e.currentTarget.dataset.destTime);
    if (state.scenes[i]?.destinations?.[di]) state.scenes[i].destinations[di].time = e.currentTarget.value.trim();
  }));
  host.querySelectorAll('input[data-dest-name]').forEach(el => el.addEventListener('change', e => {
    const i = Number(e.currentTarget.dataset.idx), di = Number(e.currentTarget.dataset.destName);
    if (state.scenes[i]?.destinations?.[di]) state.scenes[i].destinations[di].name = e.currentTarget.value.trim();
  }));
  host.querySelectorAll('input[data-dest-thumb]').forEach(inp => inp.addEventListener('change', e => {
    const i = Number(e.currentTarget.dataset.idx), di = Number(e.currentTarget.dataset.destThumb);
    const f = e.currentTarget.files && e.currentTarget.files[0];
    if (!f || !state.scenes[i]?.destinations?.[di]) return;
    loadImageFile(f, img => {
      state.scenes[i].destinations[di].thumbObj = img;
      selectSceneForEdit(i, true); showToast(`Đã gắn ảnh thu nhỏ Tiện ích #${di + 1}!`);
    });
  }));

  host.querySelectorAll('input[data-bg-idx]').forEach(inp => inp.addEventListener('change', e => {
    const i = Number(e.currentTarget.dataset.bgIdx);
    const f = e.currentTarget.files && e.currentTarget.files[0];
    if (!f || !state.scenes[i]) return;
    if (f.type.startsWith('video/')) {
      const vid = document.createElement('video');
      vid.src = URL.createObjectURL(f); vid.muted = true; vid.loop = true; vid.playsInline = true;
      vid.onloadeddata = () => {
        state.scenes[i].mediaType = 'video'; state.scenes[i].videoEl = vid; state.scenes[i].imageObj = null;
        updateReadinessChecklist(); selectSceneForEdit(i, true); showToast(`Đã nạp clip nền Cảnh #${i + 1}!`);
      };
      vid.load();
    } else {
      loadImageFile(f, img => {
        state.scenes[i].mediaType = 'image'; state.scenes[i].imageObj = img; state.scenes[i].videoEl = null;
        updateReadinessChecklist(); selectSceneForEdit(i, true); showToast(`Đã nạp ảnh vệ tinh/đất Cảnh #${i + 1}!`);
      });
    }
  }));

  host.querySelectorAll('input[data-fg-idx]').forEach(inp => inp.addEventListener('change', e => {
    const i = Number(e.currentTarget.dataset.fgIdx);
    const f = e.currentTarget.files && e.currentTarget.files[0];
    if (!f || !state.scenes[i]) return;
    loadImageFile(f, img => {
      state.scenes[i].fgImageObj = img;
      selectSceneForEdit(i, true); showToast(`Đã nạp ảnh sổ đỏ/quy hoạch Cảnh #${i + 1}!`);
    });
  }));

  host.querySelectorAll('button[data-rm-bg]').forEach(b => b.addEventListener('click', e => {
    const sc = state.scenes[Number(e.currentTarget.dataset.rmBg)];
    if (!sc) return;
    if (sc.videoEl) { try { sc.videoEl.pause(); URL.revokeObjectURL(sc.videoEl.src); } catch (err) {} }
    sc.mediaType = null; sc.videoEl = null; sc.imageObj = null;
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
  const p = PRESETS[key] || PRESETS.dat_nen_mattien;
  state.seriesTag = p.series; state.ctaLabel = p.ctaLabel; state.nextTopic = p.nextTopic;
  state.theme = p.theme || 'gold_purple';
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

function startPlayback(customAudioDest, fromStart = false) {
  if (!state.scenes.length) return;
  state.touchMode = 'none';
  updateInteractiveToolbar();
  const ac = ensureAudioCtx();
  state.playbackRate = getSelectedSpeed();
  state.exportAudioDest = customAudioDest || null;
  state.isPlaying = true;
  const restart = Boolean(fromStart || customAudioDest || state.currentTime <= 0.05 || state.currentTime >= state.totalDuration - 0.15);
  const startAt = restart ? 0 : state.currentTime;
  if (restart) {
    state.currentTime = 0; state.activeSceneIdx = 0; state.sceneProgress = 0;
    state.lastTriggeredScene = -1; state.lastPopStep = -1; state.lastDrawTickIdx = -1; state.stampPlayed = false;
  } else {
    seekToTime(startAt);
    state.lastTriggeredScene = state.activeSceneIdx; state.lastPopStep = 99; state.lastDrawTickIdx = 99;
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
  state.isPlaying = false; state.exportAudioDest = null; stopSilentKeepAlive();
  state.scenes.forEach(s => { if (s.videoEl && !s.videoEl.paused) s.videoEl.pause(); });
  const bp = document.getElementById('btnPlayPause');
  if (bp) bp.textContent = (state.currentTime > 0.1 && state.currentTime < state.totalDuration - 0.15) ? '▶ Tiếp tục' : '▶ Phát thử';
  if (state.voiceSource) { try { state.voiceSource.stop(); } catch (e) {} state.voiceSource = null; }
}

function resetPlaybackView() {
  stopPlayback();
  state.currentTime = 0; state.activeSceneIdx = 0; state.sceneProgress = 0.65;
  state.lastTriggeredScene = -1; state.lastPopStep = -1; state.lastDrawTickIdx = -1;
  const bp = document.getElementById('btnPlayPause');
  if (bp) bp.textContent = '▶ Phát thử';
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
    if (state.currentTime >= state.totalDuration) {
      if (state.isExporting) stopPlayback();
      else { startPlayback(null, true); return requestAnimationFrame(animationLoop); }
    }
    if (state.isPlaying) seekToTime(state.currentTime);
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
    setExportStatus(`⏳ Đang ghi ${state.totalDuration.toFixed(1)}s...`);

    recorder.onstop = async () => {
      stopSilentKeepAlive(); state.isExporting = false; state.exportAudioDest = null;
      if (txt) txt.textContent = 'Đang đóng gói MP4 chuẩn Fast-Start...';
      const rawBlob = new Blob(chunks, { type: mimeType || (ext === 'mp4' ? 'video/mp4' : 'video/webm') });
      const { blob: fixedBlob, info } = await patchExportedVideoBlob(rawBlob, rawBlob.type, state.totalDuration);
      const filename = `${slugify(state.seriesTag)}_bandat_v1.1.${ext}`;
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
    startPlayback(dest, true);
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
   BULLETPROOF BOOT (TAB SWITCHING FIRST + SAFE NULL GUARDS)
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

  // 1. Bulletproof Tab Navigation (delegated + direct)
  const tabNav = document.getElementById('tabNav');
  if (tabNav) {
    tabNav.addEventListener('click', e => {
      const btn = e.target.closest('.tab-btn');
      if (btn && btn.dataset.tab) switchTab(btn.dataset.tab);
    });
  }

  if (compositeCanvas) compositeCanvas.addEventListener('pointerdown', handleCanvasPointerDown);

  document.querySelectorAll('.theme-btn').forEach(btn => btn.addEventListener('click', e => {
    document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
    e.currentTarget.classList.add('active');
    state.theme = e.currentTarget.dataset.theme;
  }));

  document.querySelectorAll('.preset-btn').forEach(btn => btn.addEventListener('click', e => {
    loadPreset(e.currentTarget.dataset.preset);
  }));

  document.querySelectorAll('.hook-style-btn').forEach(btn => btn.addEventListener('click', e => {
    applyHookStyleToScene1(e.currentTarget.dataset.hook);
  }));

  safeOn('seriesTagInput', 'input', e => { state.seriesTag = e.target.value; });
  safeOn('ctaLabelInput', 'input', e => { state.ctaLabel = e.target.value; });
  safeOn('nextTopicInput', 'input', e => { state.nextTopic = e.target.value; });

  safeOn('btnParseScript', 'click', applyScriptFromBox);
  safeOn('btnPlayPause', 'click', () => state.isPlaying ? stopPlayback() : startPlayback());
  safeOn('btnStop', 'click', resetPlaybackView);
  safeOn('btnTestSfx', 'click', playAllDemoSfx);
  safeOn('btnTestSfx2', 'click', playAllDemoSfx);

  safeOn('chkSfxEnabled', 'change', e => {
    state.sfxEnabled = e.target.checked;
    updateReadinessChecklist();
  });
  safeOn('sfxVolumeRange', 'input', e => {
    const pct = parseInt(e.target.value, 10) || 0;
    state.sfxVolume = pct / 100;
    const lbl = document.getElementById('sfxVolLabel');
    if (lbl) lbl.textContent = `${pct}%`;
    updateReadinessChecklist();
  });

  safeOn('btnReuseBg1', 'click', () => {
    const s0 = state.scenes[0];
    if (!s0 || (!s0.imageObj && !s0.videoEl)) return showToast('Hãy nạp ảnh vệ tinh cho Cảnh #1 trước!');
    state.scenes.forEach((sc, idx) => {
      if (idx === 0) return;
      sc.mediaType = s0.mediaType;
      sc.imageObj = s0.imageObj;
      sc.videoEl = s0.videoEl;
    });
    updateReadinessChecklist();
    renderSceneEditorList();
    showToast('Đã áp dụng ảnh nền Cảnh #1 cho toàn bộ các cảnh!');
  });

  safeOn('btnAddScene', 'click', () => {
    const at = Math.max(1, state.scenes.length - 1);
    state.scenes.splice(at, 0, normalizeScene({ layout: 'feature_cards', title: 'Điểm nổi bật lô đất', duration: 5.0 }, at, state.scenes.length + 1));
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
    const p = `Viết kịch bản Reels chuyên BÁN ĐẤT (25–35 giây, 5 cảnh) theo mảng JSON. Chọn 1 trong 4 kiểu Hook cho cảnh 1: plot_highlight (khoanh đất zoom), price_hook (sốc giá + dấu đỏ), question_hook (câu hỏi so sánh), map_hook (thả ghim vị trí). Các cảnh sau dùng: plot_highlight, map_routes, feature_cards, land_doc_reveal, price_cta. Mỗi cảnh có "voice" ngắn gọn tự nhiên. Thông tin lô đất: [ĐIỀN DIỆN TÍCH, ĐƯỜNG, VỊ TRÍ, GIÁ]`;
    const ok = await copyText(p);
    showToast(ok ? 'Đã copy Prompt tạo kịch bản BÁN ĐẤT!' : 'Không tự copy được.');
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

  safeOn('btnExportVideo', 'click', exportVideo1080p);

  // Boot default preset & mark engine Ready
  loadPreset('dat_nen_mattien');
  const eng = document.getElementById('engineStatus');
  if (eng) { eng.className = 'pill pill-ok'; eng.textContent = 'v1.1 Bán Đất • Sẵn sàng'; }
  state.rafId = requestAnimationFrame(animationLoop);
}

if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootApp);
else bootApp();
