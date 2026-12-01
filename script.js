/* Floor Tile Calculator & Visualizer — Logic */

const EPS = 1e-6;

const $ = (id) => document.getElementById(id);

// ---------- Unit conversion helpers (to meters) ----------
function toMeters(value, unit) {
  const v = parseFloat(value);
  if (!Number.isFinite(v) || v <= 0) return 0;
  switch (unit) {
    case 'feet': return v * 0.3048;
    case 'meters': return v;
    case 'inches': return v * 0.0254;
    case 'mm': return v / 1000;
    default: return v;
  }
}

function fmtAreaSqM(m2) {
  return m2.toFixed(2) + ' m²';
}
function fmtAreaSqFt(m2) {
  return (m2 * 10.7639104167).toFixed(2) + ' ft²';
}

// ---------- Calculation ----------
function calculate() {
  const roomLenRaw = $('room-length').value;
  const roomUnit = $('room-unit').value;
  const roomWidRaw = $('room-width').value;
  const roomWidUnit = $('room-width-unit').value;

  const tileLenRaw = $('tile-length').value;
  const tileUnit = $('tile-unit').value;
  const tileWidRaw = $('tile-width').value;
  const tileWidUnit = $('tile-width-unit').value;

  const price = parseFloat($('price').value) || 0;
  const wastagePct = parseFloat($('wastage').value) || 10;

  const rL = toMeters(roomLenRaw, roomUnit);
  const rW = toMeters(roomWidRaw, roomWidUnit);
  const tL = toMeters(tileLenRaw, tileUnit);
  const tW = toMeters(tileWidRaw, tileWidUnit);

  updateUnitLabel('room-length', roomUnit);
  updateUnitLabel('room-width', roomWidUnit);
  updateUnitLabel('tile-length', tileUnit);
  updateUnitLabel('tile-width', tileWidUnit);

  if (rL <= 0 || rW <= 0 || tL <= 0 || tW <= 0) {
    showError('Please enter valid positive dimensions.');
    return;
  }
  hideError();

  const areaM2 = rL * rW;

  const tilesAcross = Math.ceil(rL / tL);
  const tilesDown = Math.ceil(rW / tW);

  const exactTiles = tilesAcross * tilesDown;
  const wastageTiles = Math.ceil(exactTiles * (wastagePct / 100));
  const totalTiles = exactTiles + wastageTiles;
  const totalCost = totalTiles * price;

  $('res-area').textContent = fmtAreaSqM(areaM2);
  $('res-area-ft').textContent = fmtAreaSqFt(areaM2);
  $('res-exact').textContent = exactTiles.toLocaleString();
  $('res-wastage').textContent = wastageTiles.toLocaleString();
  $('res-total').textContent = totalTiles.toLocaleString();
  $('res-cost').textContent = 'LKR ' + totalTiles.toLocaleString() + ' × ' + price.toLocaleString() + ' = LKR ' + totalCost.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  drawVisualizer(rL, rW, tL, tW, tilesAcross, tilesDown);
}

function updateUnitLabel(inputId, unit) {
  const label = document.querySelector(`label[for="${inputId}"]`);
  if (label) {
    const map = { feet: '(ft)', meters: '(m)', inches: '(in)', mm: '(mm)' };
    label.textContent = label.textContent.replace(/\([^)]*\)/, map[unit] || '');
  }
}

function showError(msg) {
  let el = $('calc-error');
  if (!el) {
    el = document.createElement('p');
    el.id = 'calc-error';
    el.style.color = '#dc2626';
    el.style.fontSize = '0.9rem';
    el.style.textAlign = 'center';
    el.style.marginTop = '8px';
    $('calc-btn').insertAdjacentElement('afterend', el);
  }
  el.textContent = msg;
}

function hideError() {
  const el = $('calc-error');
  if (el) el.remove();
}

// ---------- Canvas visualizer ----------
const canvas = $('tileCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const wrapper = canvas.parentElement;
  const dpr = window.devicePixelRatio || 1;
  const rect = wrapper.getBoundingClientRect();
  const size = Math.min(rect.width, rect.height) - 2;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rL = toMeters($('room-length').value, $('room-unit').value);
  const rW = toMeters($('room-width').value, $('room-width-unit').value);
  const tL = toMeters($('tile-length').value, $('tile-unit').value);
  const tW = toMeters($('tile-width').value, $('tile-width-unit').value);
  const ta = Math.ceil(rL / tL);
  const td = Math.ceil(rW / tW);
  drawVisualizer(rL, rW, tL, tW, ta, td);
}

function drawPattern(ctx, x, y, w, h, pattern, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.025 / Math.max(w, h);
  if (pattern === 'stripes') {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1, 1);
    ctx.moveTo(1, 0);
    ctx.lineTo(0, 1);
    ctx.stroke();
  } else if (pattern === 'dots') {
    ctx.beginPath();
    ctx.arc(0.5, 0.5, 0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0.5, 0.5, 0.05, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVisualizer(rL, rW, tL, tW, tilesAcross, tilesDown) {
  if (!tilesAcross || !tilesDown) {
    const rL2 = toMeters($('room-length').value, $('room-unit').value);
    const rW2 = toMeters($('room-width').value, $('room-width-unit').value);
    const tL2 = toMeters($('tile-length').value, $('tile-unit').value);
    const tW2 = toMeters($('tile-width').value, $('tile-width-unit').value);
    tilesAcross = Math.ceil(rL2 / tL2);
    tilesDown = Math.ceil(rW2 / tW2);
    rL = rL2; rW = rW2; tL = tL2; tW = tW2;
  }

  const dpr = window.devicePixelRatio || 1;
  const size = Math.min(canvas.width, canvas.height) / dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const tileColor = $('tile-color').value;
  const groutColor = $('grout-color').value;
  const pattern = $('tile-pattern').value;

  const grout = 0.006;
  const pad = 0.10;

  const roomDrawW = rL + 2 * pad * rL;
  const roomDrawH = rW + 2 * pad * rW;
  const scale = Math.min(size / roomDrawW, size / roomDrawH);

  const ox = size / 2 - (rL * scale) / 2 - pad * rL * scale;
  const oy = size / 2 - (rW * scale) / 2 - pad * rW * scale;

  const groutPx = grout * scale;
  const tileW = tL * scale;
  const tileH = tW * scale;

  const remX = rL - (tilesAcross - 1) * tL;
  const remY = rW - (tilesDown - 1) * tW;

  ctx.fillStyle = groutColor;
  ctx.fillRect(ox, oy, rL * scale, rW * scale);

  for (let j = 0; j < tilesDown; j++) {
    for (let i = 0; i < tilesAcross; i++) {
      const x = ox + i * (tileW + groutPx);
      const y = oy + j * (tileH + groutPx);

      let cutX = false;
      let cutY = false;
      let tw = tileW;
      let th = tileH;

      if (i === tilesAcross - 1 && remX < tL - EPS) {
        cutX = true;
        tw = remX * scale;
      }
      if (j === tilesDown - 1 && remY < tW - EPS) {
        cutY = true;
        th = remY * scale;
      }
      const isCut = cutX || cutY;

      ctx.fillStyle = tileColor;
      ctx.beginPath();
      ctx.roundRect(x, y, tw, th, Math.max(2, Math.min(6, tw * 0.12)));
      ctx.fill();

      drawPattern(ctx, x, y, tw, th, pattern, groutColor);

      if (isCut) {
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = Math.max(1.5, groutPx * 0.9);
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(x, y, tw, th);
        ctx.setLineDash([]);
        ctx.fillStyle = '#dc2626';
        ctx.font = Math.max(10, tw * 0.25) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CUT', x + tw / 2, y + th / 2);
      } else {
        ctx.strokeStyle = groutColor;
        ctx.lineWidth = Math.max(1, groutPx * 0.6);
        ctx.strokeRect(x, y, tw, th);
      }
    }
  }

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(2, groutPx * 1.4);
  ctx.strokeRect(ox, oy, rL * scale, rW * scale);
}

// ---------- Event wiring ----------
function init() {
  const inputs = [
    'room-length', 'room-unit', 'room-width', 'room-width-unit',
    'tile-length', 'tile-unit', 'tile-width', 'tile-width-unit',
    'price', 'wastage', 'tile-color', 'tile-pattern', 'grout-color'
  ];

  inputs.forEach((id) => {
    const el = $(id);
    el.addEventListener('input', calculate);
  });

  $('calc-btn').addEventListener('click', calculate);
  window.addEventListener('resize', resizeCanvas);

  resizeCanvas();
  calculate();
}

// Service Worker registration (offline + installable PWA)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('sw.js')
    .then((reg) => console.log('SW registered:', reg.scope))
    .catch((err) => console.log('SW registration failed:', err));
}

init();