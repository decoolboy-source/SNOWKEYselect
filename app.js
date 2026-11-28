// ============================================================================
// App logic — Tra cứu thiết bị bay hơi (Evaporation Equipment Lookup)
// Navigation: Home (brands) -> Brand (product lines) -> Product line detail
//             + Report/RFQ cart (nút Báo cáo trên thanh trên / thanh dưới)
// Giao diện dùng bộ chung nasa-ui.css + icons.js (giống ECselect / MCselect).
// ============================================================================

const BUILD_VERSION = '2026-11-28.1';

const root = document.getElementById('app');

let state = { view: 'home', brandId: null, lineId: null };
const history_ = [];

function push(view, params) {
  history_.push(state);
  state = Object.assign({ view }, params);
  render();
  window.scrollTo(0, 0);
}
function back() {
  if (history_.length) {
    state = history_.pop();
    render();
    window.scrollTo(0, 0);
  } else {
    state = { view: 'home' };
    render();
  }
}

function findBrand(id) { return DATABASE.brands.find(b => b.id === id); }
function findLine(brand, id) { return brand.productLines.find(l => l.id === id); }

function esc(s) {
  if (s === null || s === undefined || s === '') return '—';
  return String(s);
}
function escRaw(s) {
  if (s === null || s === undefined) return '';
  return String(s);
}
function slugify(s) {
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// ---------------------------------------------------------------------------
// Persistent storage: RFQ cart, project info, commercial terms
// ---------------------------------------------------------------------------

/* [SNOWKEYselect] localStorage dùng chung origin với các PWA khác: mọi khóa của app này có tiền tố "SNOWKEYselect:". */
const CART_KEY = 'SNOWKEYselect:cart';
const PROJECT_KEY = 'SNOWKEYselect:project';
const TERMS_KEY = 'SNOWKEYselect:terms';

function loadJSON(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch (e) { return fallback; }
}
function saveJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* storage unavailable */ }
}

function loadCart() { return loadJSON(CART_KEY, []); }
function saveCart(c) { saveJSON(CART_KEY, c); }
function loadProjectInfo() { return loadJSON(PROJECT_KEY, {}); }
function saveProjectInfo(o) { saveJSON(PROJECT_KEY, o); }
function loadTerms() { return loadJSON(TERMS_KEY, {}); }
function saveTerms(o) { saveJSON(TERMS_KEY, o); }

function addToCart(item) {
  const cart = loadCart();
  item.id = 'item-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  cart.push(item);
  saveCart(cart);
  refreshCartBadge();
}
function removeFromCart(id) { saveCart(loadCart().filter(i => i.id !== id)); }
function updateCartField(id, field, value) {
  const cart = loadCart();
  const it = cart.find(i => i.id === id);
  if (it) { it[field] = value; saveCart(cart); }
}
function clearCart() { saveCart([]); refreshCartBadge(); }

function refreshCartBadge() {
  const n = String(loadCart().length);
  ['cartBadge', 'quoteCountMobile'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = n;
  });
}

// ---------------------------------------------------------------------------
// Boundary / design-condition field templates per equipment category
// (per the brief: ice machines, falling-film chillers, and PHEs each need
// different design inputs — not the condensing-temp/wet-bulb pair used by
// the sister condenser/tower app)
// ---------------------------------------------------------------------------

const REQ_TEMPLATES = {
  ice: [
    { key: 'capacityReq', label: 'Công suất đá yêu cầu', prefillFrom: 'capacity' },
    { key: 'feedWaterTemp', label: 'Nhiệt độ nước cấp vào (°C)' },
    { key: 'refrigerant', label: 'Môi chất lạnh', prefillFrom: 'refrigerant' },
    { key: 'targetEvapTemp', label: 'Nhiệt độ bay hơi mong muốn (°C)', prefillFrom: 'evapTemp' },
  ],
  chiller: [
    { key: 'capacityReq', label: 'Công suất lạnh yêu cầu (kW)', prefillFrom: 'capacity' },
    { key: 'refrigerant', label: 'Môi chất lạnh', prefillFrom: 'refrigerant' },
    { key: 'evapTemp', label: 'Nhiệt độ bay hơi (°C)' },
    { key: 'waterInTemp', label: 'Nhiệt độ nước vào (°C)' },
    { key: 'waterOutTemp', label: 'Nhiệt độ nước ra (°C)' },
  ],
  condenser: [
    { key: 'loadReq', label: 'Tổng nhiệt thải yêu cầu (kW)', prefillFrom: 'load' },
    { key: 'refrigerant', label: 'Môi chất lạnh', prefillFrom: 'refrigerant' },
    { key: 'condTemp', label: 'Nhiệt độ ngưng tụ (°C)', prefillFrom: 'condTemp' },
    { key: 'wetBulb', label: 'Nhiệt độ bầu ướt (°C)', prefillFrom: 'wetBulb' },
    { key: 'corrLoad', label: 'Nhiệt thải hiệu chỉnh (kW)', prefillFrom: 'corrLoad' },
  ],
  phe: [
    { key: 'areaReq', label: 'Diện tích trao đổi nhiệt yêu cầu (m²)', prefillFrom: 'capacity' },
    { key: 'flowSide1', label: 'Lưu lượng phía 1 (m³/h)' },
    { key: 'flowSide2', label: 'Lưu lượng phía 2 (m³/h)' },
    { key: 'tempInOut1', label: 'Nhiệt độ vào/ra phía 1 (°C)' },
    { key: 'tempInOut2', label: 'Nhiệt độ vào/ra phía 2 (°C)' },
    { key: 'fluidType', label: 'Loại môi chất / lưu chất' },
  ],
};

// ---------------------------------------------------------------------------
// Khối dựng giao diện dùng chung (theo nasa-ui.css + icons.js)
// ---------------------------------------------------------------------------

const CHEVRON = uiIcon('chevron-right', 'ui-card-chevron');

function attr(s) {
  return escRaw(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}
function pageHead(o) {
  return `
    ${o.back ? `<button type="button" class="ui-btn-link ui-back" id="backBtn">${uiIcon('arrow-left', 'ui-icon-sm')}${esc(o.back)}</button>` : ''}
    <div class="ui-page-head">
      ${o.badge || ''}
      <div class="ui-page-head-text">
        <h1 class="ui-title">${o.title}</h1>
        ${o.sub ? `<p class="ui-subtitle">${o.sub}</p>` : ''}
      </div>
    </div>`;
}
function sectionTitle(icon, text, count) {
  return `<h2 class="ui-section-title">${uiIcon(icon)}<span>${text}</span>${count != null ? `<span class="ui-count-text">${count}</span>` : ''}</h2>`;
}
function alertBox(kind, html) {
  const icon = kind === 'ok' ? 'circle-check' : kind === 'warn' ? 'triangle-alert' : 'info';
  return `<div class="ui-alert ui-alert-${kind}">${uiIcon(icon)}<div class="ui-alert-body">${html}</div></div>`;
}
function metaItem(icon, text) { return `<span class="ui-meta-item">${uiIcon(icon)}${text}</span>`; }
function field(label, inputHtml) {
  return `<label class="ui-field"><span class="ui-label">${label}</span>${inputHtml}</label>`;
}
function specTile(label, value, icon, wide) {
  return `<div class="ui-spec-row${wide ? ' ui-spec-wide' : ''}">
    <span class="ui-spec-icon">${uiIcon(icon || 'info')}</span>
    <div class="ui-spec-text"><div class="ui-spec-label">${label}</div><div class="ui-spec-value">${value}</div></div>
  </div>`;
}
function brandBadge(brand, size) {
  return `<div class="brand-badge${size === 'lg' ? ' lg' : ''}" style="background:${brand.color}">${esc(brand.name.slice(0, 2).toUpperCase())}</div>`;
}
const KIND_INFO = {
  ice:     { icon: 'snowflake', label: 'Đá vảy' },
  chiller: { icon: 'droplets',  label: 'Chiller màng rơi' },
  phe:     { icon: 'layers',    label: 'Trao đổi nhiệt tấm' },
  condenser: { icon: 'fan',     label: 'Dàn ngưng bay hơi' },
};
function kindChip(line) {
  const k = KIND_INFO[line.reqTemplate];
  return k ? `<span class="ui-chip">${uiIcon(k.icon)}${k.label}</span>` : '';
}
function lineCount(l) { return l.models ? l.models.length : l.families.length; }

// ---------------------------------------------------------------------------
// Khối "Thêm vào báo cáo" (dùng ở mọi dòng sản phẩm)
// ---------------------------------------------------------------------------

function renderAddToCartBlock(brand, line, modelName, specPairs, prefill) {
  prefill = prefill || {};
  const fields = line.reqTemplate ? REQ_TEMPLATES[line.reqTemplate] : [];
  const id = 'atc-' + Math.random().toString(36).slice(2, 8);
  const fieldsHtml = fields.map(f => {
    const val = f.prefillFrom && prefill[f.prefillFrom] !== undefined ? prefill[f.prefillFrom] : '';
    return field(esc(f.label), `<input class="ui-input" type="text" data-reqkey="${f.key}" data-reqlabel="${attr(f.label)}" value="${attr(val)}" />`);
  }).join('');

  setTimeout(() => {
    const box = document.getElementById(id);
    if (!box) return;
    document.getElementById(id + '-add').addEventListener('click', () => {
      const reqInfo = [];
      box.querySelectorAll('[data-reqkey]').forEach(inp => {
        if (inp.value.trim() !== '') reqInfo.push([inp.dataset.reqlabel, inp.value.trim()]);
      });
      const qty = parseInt(document.getElementById(id + '-qty').value, 10) || 1;
      const notes = document.getElementById(id + '-notes').value.trim();
      addToCart({
        brandId: brand.id, brandName: brand.name,
        lineId: line.id, lineName: line.name,
        model: modelName, qty, specPairs, reqInfo, notes,
      });
      document.getElementById(id + '-msg').innerHTML = alertBox('ok',
        `Đã thêm <strong>${esc(modelName)}</strong> vào báo cáo.
         <div><button type="button" class="ui-btn-link" id="${id}-go">Mở báo cáo${uiIcon('arrow-right', 'ui-icon-sm')}</button></div>`);
      document.getElementById(id + '-go').addEventListener('click', () => push('report', {}));
    });
  }, 0);

  return `
    <div class="atc" id="${id}">
      <hr class="ui-divider">
      ${sectionTitle('clipboard-check', 'Thêm vào báo cáo để hỏi giá')}
      ${fields.length ? `<p class="ui-label" style="margin:0 0 10px;color:var(--ui-text)">Điều kiện / yêu cầu thiết kế <span class="ui-muted" style="font-weight:400">(tuỳ chọn)</span></p>${fieldsHtml}` : ''}
      ${field('Yêu cầu riêng / phụ kiện (tuỳ chọn)', `<textarea id="${id}-notes" class="ui-textarea" rows="2" placeholder="VD: vật liệu SUS316, kèm van tiết lưu tay, sơn phủ đặc biệt..."></textarea>`)}
      <div class="atc-row">
        ${field('Số lượng', `<input type="number" inputmode="numeric" id="${id}-qty" value="1" min="1" class="ui-input" />`)}
        <button type="button" id="${id}-add" class="ui-btn ui-btn-primary">${uiIcon('plus')}Thêm vào báo cáo</button>
      </div>
      <div id="${id}-msg"></div>
    </div>`;
}

// ---------------------------------------------------------------------------
// Field labels (for tables + spec exports)
// ---------------------------------------------------------------------------

const FIELD_LABELS = {
  capacity: 'Công suất', capacityTons: 'Sức chứa (tấn)', evapTemp: 'Nhiệt độ bay hơi (°C)',
  reducerPower: 'Công suất giảm tốc (kW)', pumpPower: 'Công suất bơm (kW)', waterPipe: 'Ống nước',
  overflowPipe: 'Ống tràn', drainPipe: 'Ống xả', netWeight: 'Trọng lượng (kg)', diameter: 'Đường kính (mm)',
  height: 'Chiều cao (mm)', refCapacity: 'Công suất lạnh cần (kCal/h)', compressor: 'Máy nén', dims: 'Kích thước LxWxH (mm)',
  refrigerant: 'Môi chất', type: 'Loại', length: 'Chiều dài (mm)', width: 'Chiều rộng (mm)', netWeightTons: 'Trọng lượng (tấn)',
  footprint: 'Mặt bằng (mm)', screwDiameter: 'Đường kính vít (mm)', speedRange: 'Tốc độ', lengthOptions: 'Chiều dài lựa chọn',
  powerRange: 'Dải công suất motor', farthestDistance: 'Khoảng cách xa nhất (m)', maxVertHeight: 'Độ cao đứng tối đa (m)',
  pipeDiameter: 'Đường kính ống (mm)', a: 'A (mm)', b: 'B (mm)', c: 'C (mm)', d: 'D (mm)', e: 'E (mm)', motorPower: 'Công suất motor (kW)',
  frameType: 'Loại khung', H: 'H (mm)', B: 'B (mm)', L: 'L (mm)', DN: 'Cỡ nối (DN)', areaMax: 'Diện tích tối đa (m²)',
  weightRange: 'Trọng lượng (kg)', volRange: 'Thể tích chứa (dm³)',
  capR717: 'Công suất R717 (kW)', capR134a: 'Công suất R134a (kW)', shipWeight: 'Trọng lượng đóng gói (kg)', opWeight: 'Trọng lượng vận hành (kg)',
};

function modelPairs(line, model) {
  return Object.keys(model)
    .filter(k => k !== 'model')
    .map(k => [FIELD_LABELS[k] || k, model[k]]);
}

// ---------------------------------------------------------------------------
// Khung app (thanh trên + thanh dưới nằm sẵn trong index.html)
// ---------------------------------------------------------------------------

function goHome() { history_.length = 0; state = { view: 'home' }; render(); window.scrollTo(0, 0); }
function goReport() { if (state.view !== 'report') push('report', {}); }

function wireShell() {
  document.getElementById('homeBrand').addEventListener('click', goHome);
  document.getElementById('navHome').addEventListener('click', goHome);
  document.getElementById('cartBtn').addEventListener('click', goReport);
  document.getElementById('navQuote').addEventListener('click', goReport);
}
function wireBack() {
  const b = document.getElementById('backBtn');
  if (b) b.addEventListener('click', back);
}
function refreshNavState() {
  const onReport = state.view === 'report';
  const h = document.getElementById('navHome'), q = document.getElementById('navQuote');
  if (onReport) { h.removeAttribute('aria-current'); q.setAttribute('aria-current', 'page'); }
  else { q.removeAttribute('aria-current'); h.setAttribute('aria-current', 'page'); }
}

// ---------------------------------------------------------------------------
// Renderers
// ---------------------------------------------------------------------------

function render() {
  refreshNavState();
  refreshCartBadge();
  if (state.view === 'home') renderHome();
  else if (state.view === 'brand') renderBrand();
  else if (state.view === 'line') renderLine();
  else if (state.view === 'report') renderReportView();
}

function renderHome() {
  if (DATABASE.brands.length === 1) return renderSingleBrandHome(DATABASE.brands[0]);
  let totalLines = 0, totalItems = 0;
  const cards = DATABASE.brands.map(b => {
    const lines = b.productLines.length;
    const items = b.productLines.reduce((s, l) => s + lineCount(l), 0);
    totalLines += lines; totalItems += items;
    return `
      <button type="button" class="ui-card" data-brand="${b.id}">
        ${brandBadge(b, 'lg')}
        <div class="ui-card-body">
          <div class="ui-card-title">${esc(b.name)}</div>
          <div class="ui-card-meta">${metaItem('layers', `${lines} dòng sản phẩm`)}${metaItem('boxes', `${items} mục tra cứu`)}</div>
          <div class="ui-card-desc">${esc(b.fullName)}</div>
        </div>
        ${CHEVRON}
      </button>`;
  }).join('');
  const stat = (icon, value, label) => `<div class="ui-stat"><span class="ui-stat-value">${value}</span><span class="ui-stat-label">${uiIcon(icon)}${label}</span></div>`;

  root.innerHTML = `
    <section class="ui-hero">
      <div>
        <h1 class="ui-title">Tra cứu thiết bị bay hơi</h1>
        <p class="ui-hero-lead">Chọn hãng và dòng sản phẩm, nhập công suất cần để tìm model phù hợp, rồi thêm vào phiếu yêu cầu báo giá.</p>
      </div>
      <div class="ui-stats">
        ${stat('factory', DATABASE.brands.length, 'Hãng')}
        ${stat('layers', totalLines, 'Dòng sản phẩm')}
        ${stat('boxes', totalItems, 'Mục tra cứu')}
      </div>
    </section>
    <p class="ui-section-label">Chọn hãng sản xuất</p>
    <div class="ui-card-grid">${cards}</div>
    <p class="ui-muted ui-small" style="margin:16px 0 0">Số liệu trích từ catalogue nhà sản xuất. Kiểm tra lại với tài liệu gốc / nhà cung cấp trước khi chọn mua.</p>`;

  root.querySelectorAll('[data-brand]').forEach(el => {
    el.addEventListener('click', () => push('brand', { brandId: el.dataset.brand }));
  });
}

// App một hãng: trang chủ = hero + các dòng sản phẩm của hãng (không có trang hãng riêng).
function renderSingleBrandHome(brand) {
  const items = brand.productLines.reduce((s, l) => s + lineCount(l), 0);
  const stat = (icon, value, label) => `<div class="ui-stat"><span class="ui-stat-value">${value}</span><span class="ui-stat-label">${uiIcon(icon)}${label}</span></div>`;
  root.innerHTML = `
    <section class="ui-hero">
      <div>
        <h1 class="ui-title">Thiết bị Snowkey</h1>
        <p class="ui-hero-lead">${esc(brand.fullName)} — chọn dòng sản phẩm, nhập công suất cần để tìm model phù hợp, rồi thêm vào phiếu yêu cầu báo giá.</p>
      </div>
      <div class="ui-stats">
        ${stat('layers', brand.productLines.length, 'Dòng sản phẩm')}
        ${stat('boxes', items, 'Mục tra cứu')}
      </div>
    </section>
    <p class="ui-section-label">Chọn dòng sản phẩm</p>
    <div class="ui-card-grid">${lineCardsHtml(brand)}</div>
    <p class="ui-muted ui-small" style="margin:16px 0 0">Số liệu trích từ catalogue nhà sản xuất. Kiểm tra lại với tài liệu gốc / nhà cung cấp trước khi chọn mua.</p>`;
  root.querySelectorAll('[data-line]').forEach(el => {
    el.addEventListener('click', () => push('line', { brandId: brand.id, lineId: el.dataset.line }));
  });
}
function lineCardsHtml(brand) {
  return brand.productLines.map(l => {
    const unit = l.models ? 'model' : 'dòng máy';
    return `
      <button type="button" class="ui-card" data-line="${l.id}">
        <div class="ui-card-body">
          <div class="ui-card-title">${esc(l.name)}</div>
          <div class="ui-card-meta">${kindChip(l)}${metaItem('boxes', `${lineCount(l)} ${unit}`)}</div>
        </div>
        ${CHEVRON}
      </button>`;
  }).join('');
}

function renderBrand() {
  if (DATABASE.brands.length === 1) { state = { view: 'home' }; return renderHome(); }
  const brand = findBrand(state.brandId);
  const cards = brand.productLines.map(l => {
    const unit = l.models ? 'model' : 'dòng máy';
    return `
      <button type="button" class="ui-card" data-line="${l.id}">
        <div class="ui-card-body">
          <div class="ui-card-title">${esc(l.name)}</div>
          <div class="ui-card-meta">${kindChip(l)}${metaItem('boxes', `${lineCount(l)} ${unit}`)}</div>
        </div>
        ${CHEVRON}
      </button>`;
  }).join('');

  root.innerHTML = `
    ${pageHead({ back: 'Trang chủ', badge: brandBadge(brand, 'lg'), title: esc(brand.name), sub: esc(brand.fullName) })}
    <p class="ui-section-label" style="margin-top:0">Chọn dòng sản phẩm</p>
    <div class="ui-card-grid">${cards}</div>`;

  wireBack();
  root.querySelectorAll('[data-line]').forEach(el => {
    el.addEventListener('click', () => push('line', { brandId: brand.id, lineId: el.dataset.line }));
  });
}

function renderLine() {
  const brand = findBrand(state.brandId);
  const line = findLine(brand, state.lineId);
  if (line.kind === 'capacity') renderCapacityLine(brand, line);
  else if (line.kind === 'generator') renderGeneratorLine(brand, line);
  else if (line.kind === 'condenser') renderCondenserLine(brand, line);
}

// --- capacity-based product line (direct table lookup) ---------------------
// PC: cột trái tìm model + kết quả + thêm vào báo cáo; cột phải bảng thông số.

function renderCapacityLine(brand, line) {
  const hasRef = Array.isArray(line.refrigerantOptions) && line.refrigerantOptions.length > 0;
  const refSelectHtml = hasRef ? field('Môi chất lạnh', `
        <select id="refFieldSelect" class="ui-select">
          ${line.refrigerantOptions.map((r, i) => `<option value="${i}">${esc(r.code)}</option>`).join('')}
        </select>`) : '';

  root.innerHTML = `
    ${pageHead({ back: DATABASE.brands.length === 1 ? 'Trang chủ' : brand.name, badge: brandBadge(brand, 'lg'), title: esc(line.name), sub: `${esc(brand.fullName)} ${kindChip(line)}` })}
    <div class="ui-split">
      <aside class="ui-aside ui-stack">
        <div class="ui-panel ui-panel-accent">
          ${sectionTitle('search', 'Tìm model theo yêu cầu')}
          ${refSelectHtml}
          ${field(esc(line.capacityLabel), `<input class="ui-input" type="number" inputmode="decimal" id="capInput" step="any" placeholder="1000" />`)}
          <button type="button" id="findBtn" class="ui-btn ui-btn-primary ui-btn-block">${uiIcon('calculator')}Tìm model</button>
          <div id="resultBox"></div>
        </div>
      </aside>
      <section class="ui-stack">
        ${line.note ? alertBox('info', esc(line.note)) : ''}
        <div class="ui-panel">
          ${sectionTitle('list', 'Toàn bộ bảng thông số', line.models.length)}
          <p class="ui-muted ui-small" style="margin:-6px 0 12px">Bấm vào một dòng để chọn model đó.</p>
          <div class="ui-table-wrap" id="tableWrap"></div>
        </div>
      </section>
    </div>`;

  wireBack();
  document.getElementById('findBtn').addEventListener('click', () => doCapacityFind(brand, line));
  document.getElementById('capInput').addEventListener('keydown', e => { if (e.key === 'Enter') doCapacityFind(brand, line); });
  if (hasRef) document.getElementById('refFieldSelect').addEventListener('change', () => doCapacityFind(brand, line));

  renderModelTable(brand, line, null);
}

function activeCapacityField(line) {
  if (Array.isArray(line.refrigerantOptions) && line.refrigerantOptions.length > 0) {
    const sel = document.getElementById('refFieldSelect');
    const idx = sel ? parseInt(sel.value, 10) : 0;
    return line.refrigerantOptions[idx].field;
  }
  return line.capacityField;
}

function capacityPrefill(line, capText) {
  const prefill = capText ? { capacity: capText } : {};
  if (Array.isArray(line.refrigerantOptions) && line.refrigerantOptions.length) {
    const sel = document.getElementById('refFieldSelect');
    prefill.refrigerant = line.refrigerantOptions[parseInt(sel.value, 10)].code;
  }
  return prefill;
}

function showCapacityResult(brand, line, match, prefill, label) {
  const field_ = activeCapacityField(line);
  document.getElementById('resultBox').innerHTML = `
    ${alertBox('ok', `
      <div class="ui-result-label">${label}</div>
      <div class="ui-result-model">${esc(match.model)}</div>
      <div>${esc(match[field_])} ${esc(line.capacityUnit)}</div>`)}
    ${renderAddToCartBlock(brand, line, match.model, modelPairs(line, match), prefill)}`;
  renderModelTable(brand, line, match.model);
}

function doCapacityFind(brand, line) {
  const field_ = activeCapacityField(line);
  const val = parseFloat(document.getElementById('capInput').value);
  const resultBox = document.getElementById('resultBox');
  if (isNaN(val)) {
    resultBox.innerHTML = '';
    renderModelTable(brand, line, null);
    return;
  }
  const sorted = [...line.models].sort((a, b) => (a[field_] || 0) - (b[field_] || 0));
  const match = sorted.find(m => (m[field_] || 0) >= val);
  if (!match) {
    const largest = sorted[sorted.length - 1];
    resultBox.innerHTML = alertBox('warn', `Không có model nào đủ lớn. Model lớn nhất: <strong>${esc(largest.model)}</strong> (${esc(largest[field_])} ${esc(line.capacityUnit)}).`);
    renderModelTable(brand, line, null);
    return;
  }
  showCapacityResult(brand, line, match, capacityPrefill(line, `${val} ${line.capacityUnit}`), 'Model phù hợp');
}

function renderModelTable(brand, line, highlightModel) {
  const wrap = document.getElementById('tableWrap');
  const keys = [];
  line.models.forEach(m => Object.keys(m).forEach(k => { if (k !== 'model' && !keys.includes(k)) keys.push(k); }));
  const numKey = {};
  keys.forEach(k => { numKey[k] = line.models.every(m => m[k] == null || typeof m[k] === 'number'); });
  let html = '<table class="ui-table ui-table-data ui-table-sticky-first"><thead><tr><th>Model</th>';
  keys.forEach(k => html += `<th${numKey[k] ? ' class="ui-num"' : ''}>${esc(FIELD_LABELS[k] || k)}</th>`);
  html += '</tr></thead><tbody>';
  line.models.forEach((m, i) => {
    const cls = 'ui-row-link' + (m.model === highlightModel ? ' ui-row-hit' : '');
    html += `<tr class="${cls}" data-idx="${i}"><td>${esc(m.model)}</td>`;
    keys.forEach(k => html += `<td${numKey[k] ? ' class="ui-num"' : ''}>${esc(m[k])}</td>`);
    html += '</tr>';
  });
  html += '</tbody></table>';
  wrap.innerHTML = html;
  wrap.querySelectorAll('tr[data-idx]').forEach(tr => {
    tr.addEventListener('click', () => {
      showCapacityResult(brand, line, line.models[parseInt(tr.dataset.idx, 10)], capacityPrefill(line, ''), 'Model đã chọn');
      if (window.innerWidth < 1024) document.getElementById('resultBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

// --- Dàn ngưng bay hơi (kind "condenser") -----------------------------------
// Chọn model theo nhiệt thải; dòng có correctionTables thì nhân hệ số hiệu chỉnh
// (nội suy 2 chiều theo nhiệt độ ngưng tụ / bầu ướt) như các app dàn ngưng khác.
// PC: cột trái nhập điều kiện + kết quả + thêm vào báo cáo; cột phải bảng model + ghi chú.

// table = { wetBulb: [...], rows: [{ condTemp, values: [...] }] } — trả null nếu ngoài bảng hoặc rơi vào ô "–".
function interpolate2D(table, condTemp, wetBulb) {
  const cts = table.rows.map(r => r.condTemp), wbs = table.wetBulb;
  if (condTemp < cts[0] || condTemp > cts[cts.length - 1]) return null;
  if (wetBulb < wbs[0] || wetBulb > wbs[wbs.length - 1]) return null;
  const bracket = (arr, v) => {
    const i = arr.indexOf(v);
    if (i !== -1) return [i, i];
    for (let k = 0; k < arr.length - 1; k++) if (arr[k] <= v && v <= arr[k + 1]) return [k, k + 1];
    return null;
  };
  const [r0, r1] = bracket(cts, condTemp), [w0, w1] = bracket(wbs, wetBulb);
  const v00 = table.rows[r0].values[w0], v01 = table.rows[r0].values[w1];
  const v10 = table.rows[r1].values[w0], v11 = table.rows[r1].values[w1];
  if ([v00, v01, v10, v11].some(v => v == null)) return null;
  const tc = cts[r1] === cts[r0] ? 0 : (condTemp - cts[r0]) / (cts[r1] - cts[r0]);
  const tw = wbs[w1] === wbs[w0] ? 0 : (wetBulb - wbs[w0]) / (wbs[w1] - wbs[w0]);
  const top = v00 + (v01 - v00) * tw, bot = v10 + (v11 - v10) * tw;
  return { value: top + (bot - top) * tc, corners: { ct0: cts[r0], ct1: cts[r1], wb0: wbs[w0], wb1: wbs[w1], v00, v01, v10, v11 } };
}

// Số thập phân dấu phẩy; chuỗi in từ catalogue (vd. "4.5/6.0", "4.0 + 3.0") cũng đổi dấu chấm.
function fmtCondNum(v) { return v == null || v === '' ? '—' : String(v).replace(/\./g, ','); }

function condenserFanText(m) {
  // Quạt khác cỡ (SEC): lưu lượng/công suất từng quạt ghi dạng chuỗi "a + b + c".
  if (typeof m.fanAirFlow === 'string') return `${m.fanQty} quạt: ${fmtCondNum(m.fanAirFlow)} m³/h; ${fmtCondNum(m.fanPower)} kW`;
  return `${m.fanQty} quạt × ${fmtCondNum(m.fanAirFlow)} m³/h, ${fmtCondNum(m.fanPower)} kW`;
}
function condenserPumpText(m) {
  return `${m.pumpQty} bơm × ${fmtCondNum(m.pumpFlow)} m³/h, ${fmtCondNum(m.pumpPower)} kW`;
}

// Cặp [nhãn, giá trị] đưa vào giỏ báo cáo và phiếu xuất.
function condenserPairs(line, m) {
  const pairs = [
    ['Nhiệt thải định mức (kW)', m.heatRejection],
    ['Quạt', condenserFanText(m)],
    ['Bơm tuần hoàn', condenserPumpText(m)],
  ];
  if (m.pipeDN) pairs.push(['Ống môi chất vào/ra', m.pipeDN]);
  if (m.ammonia != null) pairs.push(['Lượng nạp NH3 (kg)', m.ammonia]);
  if (m.waterUsage != null) pairs.push(['Lượng nước tiêu hao (L/h)', fmtCondNum(m.waterUsage)]);
  pairs.push(['Trọng lượng tịnh / vận hành (kg)', `${m.shipWeight} / ${m.operWeight}`]);
  pairs.push(['Kích thước L×W×H (mm)', `${m.A}×${m.B}×${m.H}`]);
  return pairs;
}

function renderCondenserLine(brand, line) {
  const hasCorr = !!line.correctionTables;
  const num = (id, ph, step) => `<input class="ui-input" type="number" inputmode="decimal" id="${id}" step="${step || 'any'}" placeholder="${ph}" />`;
  const refOpts = hasCorr ? Object.keys(line.correctionTables) : ['R717', 'R22', 'R134a', 'R507A'];
  const finder = `
    ${field('Môi chất lạnh', `<select id="condRef" class="ui-select">${refOpts.map(k => `<option value="${attr(k)}">${esc(k)}</option>`).join('')}</select>`)}
    ${field('Tổng nhiệt thải yêu cầu (kW)', num('condLoad', '900', '1'))}
    ${hasCorr ? `
      <div class="atc-row">
        ${field('Nhiệt độ ngưng tụ (°C)', num('condTemp', '35', '0.1'))}
        ${field('Nhiệt độ bầu ướt (°C)', num('condWb', '27', '0.1'))}
      </div>` : `<p class="ui-muted ui-small" style="margin:0 0 12px">Dòng này không có bảng hệ số hiệu chỉnh trong catalogue — nhập nhiệt thải đã hiệu chỉnh theo điều kiện thiết kế.</p>`}
    <button type="button" id="condFindBtn" class="ui-btn ui-btn-primary ui-btn-block">${uiIcon('calculator')}Tìm model</button>
    <div id="resultBox"></div>`;

  const corrHtml = hasCorr ? Object.entries(line.correctionTables).map(([ref, t]) => `
      <p class="ui-label" style="margin:12px 0 6px;color:var(--ui-text)">${esc(ref)} — hàng: nhiệt độ ngưng tụ (°C), cột: bầu ướt (°C)</p>
      <div class="ui-table-wrap"><table class="ui-table ui-table-data ui-table-sticky-first">
        <thead><tr><th>t<sub>k</sub> \\ t<sub>ư</sub></th>${t.wetBulb.map(w => `<th class="ui-num">${w}</th>`).join('')}</tr></thead>
        <tbody>${t.rows.map(r => `<tr><td>${r.condTemp}</td>${r.values.map(v => `<td class="ui-num">${v == null ? '–' : v.toFixed(2).replace('.', ',')}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`).join('') : '';

  root.innerHTML = `
    ${pageHead({ back: DATABASE.brands.length === 1 ? 'Trang chủ' : brand.name, badge: brandBadge(brand, 'lg'), title: esc(line.name), sub: `${esc(brand.fullName)} ${kindChip(line)}` })}
    <div class="ui-split">
      <aside class="ui-aside ui-stack">
        <div class="ui-panel ui-panel-accent">
          ${sectionTitle('search', 'Chọn dàn ngưng theo nhiệt thải')}
          ${finder}
        </div>
        <div class="ui-panel">
          ${sectionTitle('list-checks', 'Trình tự chọn')}
          <ol class="ui-list">${line.selectionProcedure.map(l => `<li>${esc(l)}</li>`).join('')}</ol>
          ${line.ratingCondition ? `<p class="ui-small ui-muted" style="margin:8px 0 0">Điều kiện định mức: ${esc(line.ratingCondition)}</p>` : ''}
        </div>
      </aside>
      <section class="ui-stack">
        ${line.note ? alertBox('info', esc(line.note)) : ''}
        <div class="ui-panel">
          ${sectionTitle('list', 'Toàn bộ bảng thông số', line.models.length)}
          <p class="ui-muted ui-small" style="margin:-6px 0 12px">Bấm vào một dòng để chọn model đó. ${esc(line.fanNote || '')}</p>
          <div class="ui-table-wrap" id="tableWrap"></div>
        </div>
        ${hasCorr ? `<div class="ui-panel">${sectionTitle('thermometer', 'Bảng hệ số hiệu chỉnh nhiệt thải')}${corrHtml}</div>` : ''}
        <div class="ui-panel">
          ${sectionTitle('book-open', 'Ghi chú catalogue')}
          <ul class="ui-list">${line.notes.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
        </div>
      </section>
    </div>`;

  wireBack();
  document.getElementById('condFindBtn').addEventListener('click', () => doCondenserFind(brand, line));
  root.querySelectorAll('#condLoad, #condTemp, #condWb').forEach(el =>
    el.addEventListener('keydown', e => { if (e.key === 'Enter') doCondenserFind(brand, line); }));
  renderCondenserTable(brand, line, null);
}

function renderCondenserTable(brand, line, highlightModel) {
  const wrap = document.getElementById('tableWrap');
  const hasWater = line.models.some(m => m.waterUsage != null);
  wrap.innerHTML = `
    <table class="ui-table ui-table-data ui-table-sticky-first">
      <thead><tr><th>Model</th><th class="ui-num">Nhiệt thải (kW)</th><th>Quạt</th><th>Bơm</th>
        <th class="ui-num">NH3 (kg)</th>${hasWater ? '<th class="ui-num">Nước (L/h)</th>' : ''}
        <th>L×W×H (mm)</th><th class="ui-num">KL tịnh (kg)</th><th class="ui-num">KL vận hành (kg)</th></tr></thead>
      <tbody>${line.models.map((m, i) => `
        <tr class="ui-row-link${m.model === highlightModel ? ' ui-row-hit' : ''}" data-idx="${i}">
          <td>${esc(m.model)}</td><td class="ui-num">${m.heatRejection}</td>
          <td>${condenserFanText(m)}</td><td>${condenserPumpText(m)}</td>
          <td class="ui-num">${esc(m.ammonia)}</td>${hasWater ? `<td class="ui-num">${fmtCondNum(m.waterUsage)}</td>` : ''}
          <td>${m.A}×${m.B}×${m.H}</td><td class="ui-num">${m.shipWeight}</td><td class="ui-num">${m.operWeight}</td>
        </tr>`).join('')}</tbody>
    </table>`;
  wrap.querySelectorAll('tr[data-idx]').forEach(tr => {
    tr.addEventListener('click', () => {
      showCondenserResult(brand, line, line.models[parseInt(tr.dataset.idx, 10)], { refrigerant: document.getElementById('condRef').value }, 'Model đã chọn', '');
      if (window.innerWidth < 1024) document.getElementById('resultBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function showCondenserResult(brand, line, m, prefill, label, calcHtml) {
  const pairs = condenserPairs(line, m);
  document.getElementById('resultBox').innerHTML = `
    ${calcHtml || ''}
    ${alertBox('ok', `
      <div class="ui-result-label">${label}</div>
      <div class="ui-result-model">${esc(m.model)}</div>
      ${pairs.map(([k, v]) => `<div>${esc(k)}: <strong>${esc(v)}</strong></div>`).join('')}`)}
    ${renderAddToCartBlock(brand, line, m.model, pairs, prefill)}`;
  renderCondenserTable(brand, line, m.model);
}

function doCondenserFind(brand, line) {
  const resultBox = document.getElementById('resultBox');
  const ref = document.getElementById('condRef').value;
  const load = parseFloat(document.getElementById('condLoad').value);
  if (!(load > 0)) { resultBox.innerHTML = ''; renderCondenserTable(brand, line, null); return; }

  let corrected = load, calcHtml = '';
  const prefill = { load: `${load} kW`, refrigerant: ref };
  if (line.correctionTables) {
    const ct = parseFloat(document.getElementById('condTemp').value);
    const wb = parseFloat(document.getElementById('condWb').value);
    if (isNaN(ct) || isNaN(wb)) {
      resultBox.innerHTML = alertBox('warn', 'Nhập nhiệt độ ngưng tụ và nhiệt độ bầu ướt để tra hệ số hiệu chỉnh.');
      renderCondenserTable(brand, line, null);
      return;
    }
    const t = line.correctionTables[ref];
    const ip = interpolate2D(t, ct, wb);
    if (!ip) {
      resultBox.innerHTML = alertBox('warn', `Điều kiện nằm ngoài bảng hiệu chỉnh ${esc(ref)} (ngưng tụ ${t.rows[0].condTemp}–${t.rows[t.rows.length - 1].condTemp} °C, bầu ướt ${t.wetBulb[0]}–${t.wetBulb[t.wetBulb.length - 1]} °C, ô “–” là ngoài phạm vi làm việc).`);
      renderCondenserTable(brand, line, null);
      return;
    }
    corrected = load * ip.value;
    const c = ip.corners;
    calcHtml = alertBox('info', `
      <div>Hệ số hiệu chỉnh: <strong>${ip.value.toFixed(3)}</strong></div>
      <div>Nhiệt thải hiệu chỉnh: <strong>${corrected.toFixed(1)} kW</strong> (${load} × ${ip.value.toFixed(3)})</div>
      <div class="ui-tiny ui-mono" style="margin-top:4px;opacity:.8">Ô tra: (${c.ct0};${c.wb0})=${c.v00} · (${c.ct0};${c.wb1})=${c.v01} · (${c.ct1};${c.wb0})=${c.v10} · (${c.ct1};${c.wb1})=${c.v11}</div>`);
    Object.assign(prefill, { condTemp: ct, wetBulb: wb, corrLoad: `${fmtCondNum(corrected.toFixed(1))} kW (hệ số ${fmtCondNum(ip.value.toFixed(3))})` });
  }

  const sorted = [...line.models].sort((a, b) => a.heatRejection - b.heatRejection);
  const fit = sorted.find(m => m.heatRejection >= corrected);
  if (!fit) {
    const big = sorted[sorted.length - 1];
    resultBox.innerHTML = calcHtml + alertBox('warn', `Không có model nào đủ lớn. Model lớn nhất: <strong>${esc(big.model)}</strong> (${big.heatRejection} kW) — xem xét ghép nhiều dàn.`);
    renderCondenserTable(brand, line, null);
    return;
  }
  showCondenserResult(brand, line, fit, prefill, 'Model phù hợp', calcHtml);
}

// --- GENEGLACE generator product line ---------------------------------------
// PC: cột trái tra thông số vận hành; cột phải kích thước & bảng vận hành.

function renderGeneratorLine(brand, line) {
  root.innerHTML = `
    ${pageHead({ back: DATABASE.brands.length === 1 ? 'Trang chủ' : brand.name, badge: brandBadge(brand, 'lg'), title: esc(line.name), sub: `${esc(brand.fullName)} ${kindChip(line)}` })}
    <div class="ui-split">
      <aside class="ui-aside ui-stack">
        <div class="ui-panel ui-panel-accent">
          ${sectionTitle('search', 'Tra thông số vận hành')}
          ${field('Dòng máy', '<select id="famSelect" class="ui-select"></select>')}
          ${field('Môi chất lạnh', `<select id="refSelect" class="ui-select"><option value="R22">R22</option><option value="R404a">R404a</option></select>`)}
          ${field('Tần số', `<select id="freqSelect" class="ui-select"><option value="f50">50 Hz</option><option value="f60">60 Hz</option></select>`)}
          ${field('Công suất mong muốn (T/24h)', '<input class="ui-input" type="number" inputmode="decimal" id="prodInput" step="any" placeholder="20" />')}
          <button type="button" id="findOpBtn" class="ui-btn ui-btn-primary ui-btn-block">${uiIcon('calculator')}Tra thông số</button>
          <div id="opResultBox"></div>
        </div>
      </aside>
      <section class="ui-stack">
        ${line.note ? alertBox('info', esc(line.note)) : ''}
        <div class="ui-panel">
          ${sectionTitle('ruler', 'Kích thước và kết nối')}
          ${field('Phiên bản', '<select id="varSelect" class="ui-select"></select>')}
          <div id="dimsBox"></div>
        </div>
        <div class="ui-panel">
          ${sectionTitle('list', 'Bảng thông số vận hành')}
          <div class="ui-table-wrap" id="opTableWrap"></div>
        </div>
      </section>
    </div>`;

  wireBack();

  const famSelect = document.getElementById('famSelect');
  line.families.forEach(f => {
    const o = document.createElement('option'); o.value = f.family; o.textContent = f.family;
    famSelect.appendChild(o);
  });

  function refreshVariants() {
    const fam = line.families.find(f => f.family === famSelect.value);
    const varSelect = document.getElementById('varSelect');
    varSelect.innerHTML = '';
    fam.variants.forEach((v, i) => {
      const o = document.createElement('option'); o.value = i; o.textContent = `${fam.family} ${v.code}`;
      varSelect.appendChild(o);
    });
    renderDims(fam);
  }
  function renderDims(fam) {
    const varSelect = document.getElementById('varSelect');
    const v = fam.variants[parseInt(varSelect.value || 0, 10)];
    const dimsPairs = [
      ['Trọng lượng tịnh (kg)', v.netWeight],
      ['Kích thước L×W×H (mm)', `${esc(v.length)}×${esc(v.width)}×${esc(v.height)}`],
      ['Thể tích bình PED (lít)', v.volume],
      ['MWP (bar)', v.mwp],
      ['Nạp môi chất R22/R404a (kg)', v.chargeR22R404a],
      ['Nạp môi chất NH3 (kg)', v.chargeNH3],
    ];
    document.getElementById('dimsBox').innerHTML = `
      <div class="ui-spec-grid">
        ${specTile('Trọng lượng tịnh', `${esc(v.netWeight)} kg`, 'weight')}
        ${specTile('Kích thước L×W×H', `${esc(v.length)}×${esc(v.width)}×${esc(v.height)} mm`, 'ruler')}
        ${specTile('Thể tích bình (PED)', `${esc(v.volume)} lít`, 'box')}
        ${specTile('MWP', `${esc(v.mwp)} bar`, 'gauge')}
        ${specTile('Nạp môi chất R22/R404a', `${esc(v.chargeR22R404a)} kg`, 'droplets')}
        ${specTile('Nạp môi chất NH3', `${esc(v.chargeNH3)} kg`, 'snowflake')}
      </div>
      ${renderAddToCartBlock(brand, line, `${fam.family} ${v.code}`, dimsPairs, {})}`;
  }
  famSelect.addEventListener('change', () => { refreshVariants(); doOpFind(); });
  document.getElementById('varSelect').addEventListener('change', () => {
    renderDims(line.families.find(f => f.family === famSelect.value));
  });
  refreshVariants();

  function doOpFind() {
    const fam = line.families.find(f => f.family === famSelect.value);
    const ref = document.getElementById('refSelect').value;
    const freq = document.getElementById('freqSelect').value;
    const hz = freq === 'f50' ? '50Hz' : '60Hz';
    const table = fam.opParams[ref] && fam.opParams[ref][freq];
    const opResultBox = document.getElementById('opResultBox');
    const opTableWrap = document.getElementById('opTableWrap');
    if (!table) {
      opResultBox.innerHTML = alertBox('warn', 'Không có dữ liệu cho tổ hợp này.');
      opTableWrap.innerHTML = '';
      return;
    }
    const val = parseFloat(document.getElementById('prodInput').value);
    const sorted = [...table].sort((a, b) => a.prod - b.prod);
    let match = null;
    if (!isNaN(val)) match = sorted.find(r => r.prod >= val);

    if (!isNaN(val)) {
      if (match) {
        const opPairs = [
          ['Sản lượng (T/24h)', match.prod],
          ['Công suất lạnh cần (kW)', match.power],
          ['Nhiệt độ ngưng tụ max (°C)', match.condMax],
          ['Nhiệt độ ngưng tụ min (°C)', match.condMin],
          ['Tốc độ quay reamer (r.p.h)', match.speed],
          ['Độ dày đá vảy (mm)', match.thickness],
          ['Nhiệt độ bay hơi tại máy (°C)', match.evapT],
        ];
        const prefill = { capacity: `${match.prod} T/24h`, refrigerant: `${ref} (${hz})`, evapTemp: match.evapT };
        opResultBox.innerHTML = `
          ${alertBox('ok', `
            <div class="ui-result-label">Gần nhất · ${esc(fam.family)} · ${esc(ref)} · ${hz}</div>
            <div class="ui-result-model">${esc(match.prod)} T/24h</div>
            <div>Công suất lạnh cần: <strong>${esc(match.power)} kW</strong></div>
            <div>Ngưng tụ max/min: ${esc(match.condMax)} / ${esc(match.condMin)} °C</div>
            <div>Reamer: ${esc(match.speed)} r.p.h · Dày đá: ${esc(match.thickness)} mm</div>
            <div>Bay hơi tại máy: ${esc(match.evapT)} °C</div>`)}
          ${renderAddToCartBlock(brand, line, `${fam.family} — ${match.prod} T/24h (${ref}, ${hz})`, opPairs, prefill)}`;
      } else {
        opResultBox.innerHTML = alertBox('warn', `Vượt quá công suất tối đa của dòng ${esc(fam.family)} ở tổ hợp này (${esc(ref)}, ${hz}). Tối đa: <strong>${esc(sorted[sorted.length - 1].prod)} T/24h</strong>.`);
      }
    } else {
      opResultBox.innerHTML = '';
    }

    let html = '<table class="ui-table ui-table-data ui-table-sticky-first"><thead><tr><th>T/24h</th><th class="ui-num">kW</th><th class="ui-num">Cond max</th><th class="ui-num">Cond min</th><th class="ui-num">Speed (rph)</th><th class="ui-num">Dày (mm)</th><th class="ui-num">Evap T</th></tr></thead><tbody>';
    sorted.forEach(r => {
      const hl = match && r.prod === match.prod ? ' class="ui-row-hit"' : '';
      html += `<tr${hl}><td><strong>${esc(r.prod)}</strong></td><td class="ui-num">${esc(r.power)}</td><td class="ui-num">${esc(r.condMax)}</td><td class="ui-num">${esc(r.condMin)}</td><td class="ui-num">${esc(r.speed)}</td><td class="ui-num">${esc(r.thickness)}</td><td class="ui-num">${esc(r.evapT)}</td></tr>`;
    });
    html += '</tbody></table>';
    opTableWrap.innerHTML = html;
  }

  document.getElementById('findOpBtn').addEventListener('click', doOpFind);
  document.getElementById('prodInput').addEventListener('keydown', e => { if (e.key === 'Enter') doOpFind(); });
  document.getElementById('refSelect').addEventListener('change', doOpFind);
  document.getElementById('freqSelect').addEventListener('change', doOpFind);
  doOpFind();
}

// ---------------------------------------------------------------------------
// Report / RFQ cart view
// PC: danh sách thiết bị + thông tin dự án bên trái, cột xuất file bên phải.
// ---------------------------------------------------------------------------

function cartItemRowHtml(it, idx) {
  return `
    <div class="cart-item">
      <div class="cart-item-head">
        <span class="cart-item-no">${idx + 1}</span>
        <div class="cart-item-title">
          <div class="cart-item-brand">${esc(it.brandName)} · ${esc(it.lineName)}</div>
          <div class="cart-item-model">${esc(it.model)}</div>
        </div>
        <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm ui-btn-icon" id="del-${it.id}" aria-label="Xoá" title="Xoá">${uiIcon('trash-2')}</button>
      </div>
      ${it.reqInfo && it.reqInfo.length ? `<div class="cart-item-req">${it.reqInfo.map(([k, v]) => `<span class="ui-chip">${esc(k)}: <b>${esc(v)}</b></span>`).join('')}</div>` : ''}
      <div class="cart-item-fields">
        ${field('Số lượng', `<input type="number" inputmode="numeric" min="1" id="qty-${it.id}" value="${attr(it.qty)}" class="ui-input" />`)}
        ${field('Yêu cầu riêng / phụ kiện', `<input type="text" id="notes-${it.id}" value="${attr(it.notes || '')}" class="ui-input" />`)}
      </div>
    </div>`;
}

function renderReportView() {
  const cart = loadCart();
  const project = loadProjectInfo();
  const terms = loadTerms();
  const txt = (id, val, type, ph) => `<input class="ui-input" type="${type || 'text'}" id="${id}"${ph ? ` placeholder="${attr(ph)}"` : ''} value="${attr(val || '')}"/>`;

  const itemsHtml = cart.length
    ? `<div class="cart-list">${cart.map(cartItemRowHtml).join('')}</div>`
    : `<div class="ui-empty"><div class="ui-empty-icon">${uiIcon('clipboard-list')}</div>Chưa có thiết bị nào trong báo cáo. Vào một dòng sản phẩm, chọn model rồi bấm “Thêm vào báo cáo”.</div>`;

  const installOpts = ['Có, kèm lắp đặt & vận hành thử', 'Không, chỉ cung cấp thiết bị'];

  root.innerHTML = `
    ${pageHead({ back: 'Quay lại', title: 'Báo cáo thiết bị đã chọn', sub: `${cart.length} thiết bị trong danh sách` })}
    <div class="ui-split ui-split-end">
      <section class="ui-stack">
        <div class="ui-panel">
          ${sectionTitle('clipboard-list', 'Danh mục thiết bị', cart.length)}
          ${itemsHtml}
        </div>
        <div class="ui-panel">
          ${sectionTitle('factory', 'Thông tin dự án')}
          <div class="ui-form-grid">
            ${field('Đơn vị hỏi giá (công ty)', txt('pi-company', project.company))}
            ${field('Tên dự án / công trình', txt('pi-project', project.projectName))}
            ${field('Người lập báo cáo', txt('pi-preparedBy', project.preparedBy))}
            ${field('Số điện thoại', txt('pi-phone', project.phone, 'tel'))}
            ${field('Email', txt('pi-email', project.email, 'email'))}
            ${field('Địa điểm lắp đặt', txt('pi-location', project.location))}
            ${field('Hạn chót nhận báo giá', txt('pi-deadline', project.deadline, 'date'))}
          </div>
          <hr class="ui-divider">
          ${sectionTitle('file-text', 'Điều kiện thương mại')}
          <div class="ui-form-grid">
            ${field('Điều kiện giao hàng', txt('ct-delivery', terms.delivery, 'text', 'DAP công trình'))}
            ${field('Kèm lắp đặt?', `<select id="ct-install" class="ui-select">
              <option value="">— chọn —</option>
              ${installOpts.map(o => `<option value="${attr(o)}" ${terms.install === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
            </select>`)}
            ${field('Yêu cầu bảo hành', txt('ct-warranty', terms.warranty, 'text', '12 tháng kể từ ngày nghiệm thu'))}
          </div>
        </div>
      </section>
      <aside class="ui-aside ui-stack">
        ${cart.length ? `
        <div class="ui-panel ui-panel-accent">
          ${sectionTitle('file-down', 'Phiếu yêu cầu báo giá')}
          <div class="ui-stack" style="gap:10px">
            <button type="button" id="exportPrintBtn" class="ui-btn ui-btn-primary ui-btn-block">${uiIcon('printer')}In / Lưu PDF</button>
            <button type="button" id="exportWordBtn" class="ui-btn ui-btn-block">${uiIcon('file-text')}Xuất file Word (.doc)</button>
            <button type="button" id="exportCsvBtn" class="ui-btn ui-btn-block">${uiIcon('file-spreadsheet')}Xuất file CSV (Excel)</button>
          </div>
        </div>` : ''}
        <div class="ui-panel">
          <div class="ui-btn-row">
            <button type="button" id="dataExportBtn" class="ui-btn" style="flex:1">${uiIcon('download')}Xuất dữ liệu</button>
            <button type="button" id="dataImportBtn" class="ui-btn" style="flex:1">${uiIcon('upload')}Nhập dữ liệu</button>
          </div>
          ${cart.length ? `<button type="button" id="clearCartBtn" class="ui-btn ui-btn-danger ui-btn-block" style="margin-top:10px">${uiIcon('trash-2')}Xoá tất cả</button>` : ''}
        </div>
      </aside>
    </div>`;

  wireBack();

  const bindSave = (id, obj, key, storeFn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', e => { obj[key] = e.target.value; storeFn(obj); });
  };
  bindSave('pi-company', project, 'company', saveProjectInfo);
  bindSave('pi-project', project, 'projectName', saveProjectInfo);
  bindSave('pi-preparedBy', project, 'preparedBy', saveProjectInfo);
  bindSave('pi-phone', project, 'phone', saveProjectInfo);
  bindSave('pi-email', project, 'email', saveProjectInfo);
  bindSave('pi-location', project, 'location', saveProjectInfo);
  bindSave('pi-deadline', project, 'deadline', saveProjectInfo);
  bindSave('ct-delivery', terms, 'delivery', saveTerms);
  bindSave('ct-install', terms, 'install', saveTerms);
  bindSave('ct-warranty', terms, 'warranty', saveTerms);

  cart.forEach(it => {
    const qtyEl = document.getElementById('qty-' + it.id);
    if (qtyEl) qtyEl.addEventListener('change', () => updateCartField(it.id, 'qty', parseInt(qtyEl.value, 10) || 1));
    const notesEl = document.getElementById('notes-' + it.id);
    if (notesEl) notesEl.addEventListener('change', () => updateCartField(it.id, 'notes', notesEl.value));
    const delBtn = document.getElementById('del-' + it.id);
    if (delBtn) delBtn.addEventListener('click', () => { removeFromCart(it.id); refreshCartBadge(); renderReportView(); });
  });

  document.getElementById('dataExportBtn').addEventListener('click', dataExport);
  document.getElementById('dataImportBtn').addEventListener('click', dataImport);

  if (cart.length) {
    document.getElementById('clearCartBtn').addEventListener('click', () => {
      if (confirm('Xoá toàn bộ danh sách thiết bị trong báo cáo?')) { clearCart(); renderReportView(); }
    });
    document.getElementById('exportCsvBtn').addEventListener('click', () => exportCsv(cart, project, terms));
    document.getElementById('exportPrintBtn').addEventListener('click', () => exportPrintPreview(cart, project, terms));
    document.getElementById('exportWordBtn').addEventListener('click', () => exportWord(cart, project, terms));
  }
}

// ---------------------------------------------------------------------------
// Chuẩn trình bày phiếu yêu cầu báo giá (dùng chung cho In/PDF, Word, CSV)
// Giống hệt quy cách ở ECselect / MCselect — theo chuẩn văn bản nhóm A của công ty
// (chữ đen, không dùng màu nhấn của app):
// - Font Times New Roman (app này chỉ có tiếng Việt).
// - Cỡ chữ: tên văn bản 14 - mục cấp 1 12 - thân bài 11 - chữ trong bảng 10 -
//   ghi chú dưới bảng 10 nghiêng - chú thích bảng 10 - footer 9.
// - Giãn dòng 1,15; cách sau đoạn 6pt.
// - A4, lề trên 25 / dưới 20 / trái 30 / phải 15 mm; header 8 mm, footer 9 mm.
// - Bảng: viền 0,5pt, tiêu đề đậm nền D9D9D9, lặp tiêu đề khi sang trang,
//   STT căn giữa, số căn phải, dòng không ngắt qua trang.
// - Footer: trái = tên văn bản, phải = "Trang x/y".
// - Ngày dd/mm/yyyy; số 1.250,5.
// - Tên file: [TenNgan]_[YYYYMMDD], không dấu, không hậu tố Rev.
// ---------------------------------------------------------------------------

const DOC_TITLE = 'Phiếu yêu cầu báo giá thiết bị Snowkey';
const DOC_FILE_BASE = 'YeuCauBaoGia_SNOWKEYselect';
const DOC_PAGE = { top: '25mm', bottom: '20mm', left: '30mm', right: '15mm', header: '8mm', footer: '9mm' };
const DOC_FONT = "'Times New Roman', Times, serif";

function pad2(n) { return String(n).padStart(2, '0'); }
function fmtDate(d) { return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`; }
function fmtIsoDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : (s || '');
}
function fileStamp(d) { return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`; }
function reportFileName(ext) { return `${DOC_FILE_BASE}_${fileStamp(new Date())}.${ext}`; }
function fmtNum(v) {
  if (v == null || v === '') return v;
  const n = typeof v === 'number' ? v : (/^-?\d+(\.\d+)?$/.test(String(v).trim()) ? parseFloat(v) : NaN);
  if (isNaN(n)) return v;
  return n.toLocaleString('vi-VN', { maximumFractionDigits: 3 });
}
function htmlEsc(s) { return escRaw(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

const DOC_CSS = `
  body, .doc-page { font-family: ${DOC_FONT}; font-size: 11pt; color: #000; line-height: 1.15; }
  .doc-page p { margin: 0 0 6pt; }
  table.doc-header-row { width: 100%; border-collapse: collapse; margin-bottom: 6pt; }
  table.doc-header-row td { border: none; padding: 0; vertical-align: top; }
  .letterhead-company { font-size: 12pt; font-weight: bold; text-transform: uppercase; }
  .doc-date { font-size: 11pt; font-style: italic; white-space: nowrap; text-align: right; }
  h1.doc-title { font-size: 14pt; font-weight: bold; text-align: center; text-transform: uppercase; margin: 12pt 0 12pt; }
  h2.doc-h1 { font-size: 12pt; font-weight: bold; text-transform: uppercase; margin: 12pt 0 6pt; }
  table.info-columns { width: 100%; border-collapse: collapse; margin-bottom: 6pt; }
  table.info-columns td { border: none; padding: 0; vertical-align: top; }
  table.info-columns table { border-collapse: collapse; }
  table.info-columns table td { padding: 1pt 8pt 1pt 0; font-size: 11pt; }
  .doc-caption { font-size: 10pt; margin: 6pt 0 3pt; }
  table.equip-table { border-collapse: collapse; width: 100%; table-layout: fixed; }
  table.equip-table thead { display: table-header-group; }
  table.equip-table tr { page-break-inside: avoid; break-inside: avoid; }
  table.equip-table th, table.equip-table td { border: 0.5pt solid #000; padding: 3pt 4pt; font-size: 10pt; line-height: 1.15; text-align: left; vertical-align: top; word-wrap: break-word; }
  table.equip-table th { background: #D9D9D9; font-weight: bold; text-align: center; vertical-align: middle; }
  table.equip-table td.c { text-align: center; }
  table.equip-table td.r { text-align: right; }
  .doc-sub { font-style: italic; }
  .doc-note-under { font-size: 10pt; font-style: italic; margin-top: 3pt; }
  table.signature-block { width: 100%; margin-top: 18pt; border-collapse: collapse; page-break-inside: avoid; }
  table.signature-block td { border: none; text-align: center; font-size: 11pt; vertical-align: top; }
  .signature-role { font-weight: bold; text-transform: uppercase; }
  .signature-hint { font-style: italic; font-size: 10pt; }
  .signature-space { height: 54pt; }
`;

function buildDocumentHtml(cart, project, terms) {
  const rows = cart.map((it, idx) => {
    const req = (it.reqInfo || []).map(([k, v]) => `${htmlEsc(k)}: ${htmlEsc(fmtNum(v))}`);
    const spec = (it.specPairs || []).map(([k, v]) => `${htmlEsc(k)}: ${htmlEsc(fmtNum(v == null || v === '' ? '—' : v))}`);
    const specCell = (req.length ? `<i>Điều kiện / yêu cầu thiết kế:</i><br>${req.join('<br>')}<br>` : '') + spec.join('<br>');
    return `
      <tr>
        <td class="c">${idx + 1}</td>
        <td>${htmlEsc(it.brandName)}<br><span class="doc-sub">${htmlEsc(it.lineName)}</span></td>
        <td>${htmlEsc(it.model)}</td>
        <td>${specCell}</td>
        <td class="r">${htmlEsc(fmtNum(it.qty))}</td>
        <td>${htmlEsc(it.notes || '')}</td>
      </tr>`;
  }).join('');

  const pairRows = (pairs) => pairs.filter(p => p[1]).map(p =>
    `<tr><td><strong>${htmlEsc(p[0])}:</strong></td><td>${htmlEsc(p[1])}</td></tr>`).join('');
  const leftRows = pairRows([
    ['Đơn vị hỏi giá (công ty)', project.company],
    ['Tên dự án / công trình', project.projectName],
    ['Địa điểm lắp đặt', project.location],
    ['Hạn chót nhận báo giá', fmtIsoDate(project.deadline)],
  ]);
  const rightRows = pairRows([
    ['Người lập / liên hệ', project.preparedBy],
    ['SĐT liên hệ', project.phone],
    ['Email liên hệ', project.email],
    ['Điều kiện giao hàng', terms.delivery],
    ['Kèm lắp đặt', terms.install],
    ['Yêu cầu bảo hành', terms.warranty],
  ]);
  const d = new Date();
  let sec = 0;
  const h1 = (text) => `<h2 class="doc-h1">${++sec}. ${text}</h2>`;

  return `
    <div class="doc-page">
      <table class="doc-header-row"><tr>
        <td class="letterhead-company">${htmlEsc(project.company) || '&nbsp;'}</td>
        <td class="doc-date">Ngày ${pad2(d.getDate())} tháng ${pad2(d.getMonth() + 1)} năm ${d.getFullYear()}</td>
      </tr></table>
      <h1 class="doc-title">${DOC_TITLE}</h1>
      ${(leftRows || rightRows) ? `
      ${h1('Thông tin dự án')}
      <table class="info-columns"><tr>
        <td style="width:50%"><table>${leftRows}</table></td>
        <td style="width:50%"><table>${rightRows}</table></td>
      </tr></table>` : ''}
      ${h1('Danh mục thiết bị')}
      <p class="doc-caption">Bảng 1. Danh mục thiết bị yêu cầu báo giá</p>
      <table class="equip-table">
        <colgroup>
          <col style="width:7%"><col style="width:15%"><col style="width:13%">
          <col style="width:34%"><col style="width:8%"><col style="width:23%">
        </colgroup>
        <thead><tr><th>STT</th><th>Hãng / Dòng SP</th><th>Model</th><th>Thông số kỹ thuật</th><th>SL</th><th>Yêu cầu riêng / phụ kiện</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="doc-note-under"><strong>Lưu ý:</strong> Số liệu được trích từ catalogue nhà sản xuất và các công cụ tính chọn sơ bộ của người lập. Đề nghị nhà cung cấp xác nhận lại thông số kỹ thuật, giá và điều kiện thương mại theo điều kiện thực tế của công trình trước khi báo giá chính thức.</p>
      <table class="signature-block"><tr>
        <td style="width:50%"></td>
        <td style="width:50%">
          <div class="signature-role">Người lập báo cáo</div>
          <div class="signature-hint">(Ký, ghi rõ họ tên)</div>
          <div class="signature-space"></div>
          <div><strong>${htmlEsc(project.preparedBy)}</strong></div>
        </td>
      </tr></table>
    </div>`;
}

// ---------------------------------------------------------------------------
// Export: CSV
// ---------------------------------------------------------------------------

function csvEscape(s) {
  s = String(s === undefined || s === null ? '' : s);
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function downloadBlob(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function exportCsv(cart, project, terms) {
  const lines = [];
  lines.push(csvEscape(DOC_TITLE.toUpperCase()));
  lines.push(csvEscape('Ngày lập báo cáo: ' + fmtDate(new Date())));
  lines.push(['Đơn vị hỏi giá', project.company || ''].map(csvEscape).join(','));
  lines.push(['Dự án / công trình', project.projectName || ''].map(csvEscape).join(','));
  lines.push(['Người lập', project.preparedBy || '', 'SĐT', project.phone || '', 'Email', project.email || ''].map(csvEscape).join(','));
  lines.push(['Địa điểm lắp đặt', project.location || '', 'Hạn chót báo giá', fmtIsoDate(project.deadline)].map(csvEscape).join(','));
  lines.push(['Giao hàng', terms.delivery || '', 'Lắp đặt', terms.install || '', 'Bảo hành', terms.warranty || ''].map(csvEscape).join(','));
  lines.push('');
  lines.push(['STT', 'Hãng', 'Dòng sản phẩm', 'Model', 'Điều kiện thiết kế', 'Thông số kỹ thuật đầy đủ', 'Số lượng', 'Yêu cầu riêng / phụ kiện'].map(csvEscape).join(','));
  cart.forEach((it, idx) => {
    const req = (it.reqInfo || []).map(([k, v]) => `${k}: ${fmtNum(v)}`).join('; ');
    const spec = (it.specPairs || []).map(([k, v]) => `${k}: ${fmtNum(v)}`).join('; ');
    lines.push([idx + 1, it.brandName, it.lineName, it.model, req, spec, it.qty, it.notes || ''].map(csvEscape).join(','));
  });
  const csv = '﻿' + lines.join('\r\n');
  downloadBlob(reportFileName('csv'), csv, 'text/csv;charset=utf-8');
}

// ---------------------------------------------------------------------------
// Export: print preview — lớp phủ ngay trong app (chạy ổn cả khi cài PWA trên
// điện thoại, nơi cửa sổ bật lên dễ bị chặn). Thanh công cụ không in ra.
// ---------------------------------------------------------------------------

function exportPrintPreview(cart, project, terms) {
  const overlay = document.getElementById('reportOverlay');
  const p = DOC_PAGE;
  overlay.innerHTML = `
    <style>
      @page {
        size: A4;
        margin: ${p.top} ${p.right} ${p.bottom} ${p.left};
        @bottom-left { content: "${DOC_TITLE}"; font-family: ${DOC_FONT}; font-size: 9pt; }
        @bottom-right { content: "Trang " counter(page) "/" counter(pages); font-family: ${DOC_FONT}; font-size: 9pt; }
      }
      ${DOC_CSS.replace(/body, /, '')}
    </style>
    <div class="report-toolbar no-print">
      <button type="button" class="ui-btn ui-btn-sm ui-btn-primary" id="rp-print">${uiIcon('printer')}In lại</button>
      <button type="button" class="ui-btn ui-btn-sm" id="rp-close">${uiIcon('x')}Đóng</button>
    </div>
    <div class="report-page-wrap">${buildDocumentHtml(cart, project, terms)}</div>`;
  document.body.classList.add('printing-report');
  overlay.scrollTop = 0;
  document.getElementById('rp-print').addEventListener('click', () => window.print());
  document.getElementById('rp-close').addEventListener('click', () => {
    document.body.classList.remove('printing-report');
    overlay.innerHTML = '';
  });
  window.print();
}

// ---------------------------------------------------------------------------
// Export: Word (.doc) — HTML kèm namespace mso, không cần thư viện ngoài nên
// app vẫn chạy offline. Footer dùng trường PAGE / NUMPAGES của Word.
// ---------------------------------------------------------------------------

function exportWord(cart, project, terms) {
  const p = DOC_PAGE;
  const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${DOC_TITLE}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
<style>
  @page WordSection1 {
    size: 21cm 29.7cm;
    margin: ${p.top} ${p.right} ${p.bottom} ${p.left};
    mso-header-margin: ${p.header}; mso-footer-margin: ${p.footer};
    mso-footer: f1;
    mso-page-orientation: portrait;
  }
  div.WordSection1 { page: WordSection1; }
  p.MsoFooter { font-family: ${DOC_FONT}; font-size: 9pt; margin: 0; tab-stops: right 165mm; }
  table#hdrftr { margin: 0 0 0 9in; }
  ${DOC_CSS}
</style>
</head>
<body><div class="WordSection1">${buildDocumentHtml(cart, project, terms)}</div>
<table id="hdrftr" border="0" cellspacing="0" cellpadding="0"><tr><td>
  <div style="mso-element:footer" id="f1">
    <p class="MsoFooter">${DOC_TITLE}<span style="mso-tab-count:1"></span>Trang <span style="mso-field-code:' PAGE '">1</span>/<span style="mso-field-code:' NUMPAGES '">1</span></p>
  </div>
</td></tr></table>
</body></html>`;
  downloadBlob(reportFileName('doc'), '﻿' + doc, 'application/msword');
}

// ---------------------------------------------------------------------------
uiIconsMount();
wireShell();
document.getElementById('buildVersion').textContent = 'build ' + BUILD_VERSION;
render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}

// ---------------------------------------------------------------------
// Xuất/Nhập dữ liệu (data-io.js): một phiếu dự án = danh sách thiết bị + thông tin dự án.
// Xử lý hoàn toàn trên trình duyệt, không gửi dữ liệu đi đâu.
// ---------------------------------------------------------------------
const DATA_IO = Object.assign({ app: "SNOWKEYselect", schemaVersion: 1 }, DataIO.singleProjectAdapter({
  listKey: CART_KEY,
  objKeys: { projectInfo: PROJECT_KEY, terms: TERMS_KEY },
  itemId: it => String(it.id)
}));
function dataExport() { DataIO.exportData(DATA_IO); }
function dataImport() { DataIO.importData(DATA_IO); }
