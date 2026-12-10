
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const params = new URLSearchParams(location.search);

function esc(text) {
  return String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function euro(value) {
  return Number(value).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

function dateSq(text) {
 
  const [date, time = ''] = String(text).split(' ');
  const [y, m, d] = date.split('-');
  return `${d}.${m}.${y}` + (time ? ', ' + time.slice(0, 5) : '');
}


const EMOJI = [
  ['qumësht', '🥛'], ['kos', '🥣'], ['djathë', '🧀'], ['bukë', '🍞'], ['miell', '🌾'], ['oriz', '🍚'],
  ['ujë', '💧'], ['lëng', '🧃'], ['kafe', '☕'], ['mollë', '🍎'], ['banane', '🍌'], ['domate', '🍅'],
  ['pule', '🍗'], ['vezë', '🥚'], ['vaj', '🌻'], ['sheqer', '🍬'],
];
function emoji(name) {
  const n = String(name).toLowerCase();
  return (EMOJI.find(([key]) => n.includes(key)) || [null, '🛒'])[1];
}

async function api(url, data) {

  if (location.protocol === 'file:') {
    throw new Error('Faqja është hapur si skedar. Hape përmes XAMPP: http://localhost/PriceAlert');
  }
  if (location.port === '5500' || location.port === '5501') {
    throw new Error('Live Server i VS Code nuk ekzekuton PHP. Hape përmes XAMPP: http://localhost/PriceAlert');
  }
  const options = data
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
    : {};
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    throw new Error('Serveri nuk u arrit. A është ndezur Apache në XAMPP?');
  }
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    if (text.trim().startsWith('<?php')) {
      throw new Error('PHP nuk po ekzekutohet: serveri e ktheu kodin si tekst. Hape përmes http://localhost/PriceAlert (Apache i XAMPP).');
    }
    const clean = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220);
    throw new Error(`${url.split('?')[0]} ktheu (${res.status}): ${clean || 'përgjigje të zbrazët'}`);
  }
  if (!res.ok) {
    const err = new Error(json.gabim || 'Ndodhi një gabim.');
    err.status = res.status;
    throw err;
  }
  return json;
}

function toast(message, type = 'ok') {
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' error' : '');
  el.textContent = (type === 'error' ? '⚠️ ' : '✓ ') + message;
  $('#toasts').append(el);
  setTimeout(() => { el.classList.add('hide'); setTimeout(() => el.remove(), 300); }, 3200);
}

function emptyState(icon, title, text, action = '') {
  return `<div class="card empty"><span class="emoji">${icon}</span><h3>${title}</h3><p>${text}</p>${action}</div>`;
}


const Cart = {
  key: 'pricealert_shporta',
  items() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; }
  },
  save(items) {
    try { localStorage.setItem(this.key, JSON.stringify(items)); } catch { /* shfletuesi nuk lejon ruajtje */ }
    this.updateBadge(true);
  },
  add(product, qty = 1) {
    const items = this.items();
    const found = items.find(i => i.id === product.id);
    if (found) found.sasia = Math.min(99, found.sasia + qty);
    else items.push({ id: product.id, emri: product.emri, sasia: qty });
    this.save(items);
    toast(`${product.emri} u shtua në shportë`);
  },
  setQty(id, qty) {
    const items = this.items();
    const item = items.find(i => i.id === id);
    if (item) item.sasia = Math.max(1, Math.min(99, qty));
    this.save(items);
  },
  remove(id) { this.save(this.items().filter(i => i.id !== id)); },
  clear() { this.save([]); },
  count() { return this.items().reduce((sum, i) => sum + i.sasia, 0); },
  updateBadge(bump = false) {
    const badge = $('#cartCount');
    if (!badge) return;
    const n = this.count();
    badge.textContent = n;
    badge.classList.toggle('zero', n === 0);
    if (bump) { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
  },
};


let user = null;

async function loadUser() {
  try { user = (await api('auth.php')).perdoruesi; } catch { user = null; }
  renderUserArea();
}

function renderUserArea() {
  const area = $('#userArea');
  if (user) {
    area.innerHTML = `<span class="user-chip"><span class="avatar">${esc(user.emri[0])}</span>${esc(user.emri)}</span>
      <button class="btn btn-ghost btn-sm" id="logoutBtn">Dil</button>`;
    $('#logoutBtn').onclick = async () => {
      await api('auth.php', { veprimi: 'dil' });
      user = null;
      toast('Dole nga llogaria');
      setTimeout(() => location.reload(), 400);
    };
  } else {
    area.innerHTML = `<button class="btn btn-sm" id="loginBtn">Kyçu</button>`;
    $('#loginBtn').onclick = () => openAuth('kycu');
  }
}

function authForm(mode) {
  const register = mode === 'regjistrohu';
  return `
    <h2>${register ? 'Krijo llogari' : 'Mirë se erdhe përsëri'}</h2>
    <p class="muted small" style="margin-top:-.6rem">${register ? 'Merr njoftime kur produktet e tua lirohen.' : 'Kyçu për të menaxhuar njoftimet e çmimit.'}</p>
    <form class="form" id="authForm">
      <div class="form-error" id="authError"></div>
      ${register ? `<div class="row"><label>Emri<input name="emri" required></label><label>Mbiemri<input name="mbiemri" required></label></div>` : ''}
      <label>Email<input type="email" name="email" required ${register ? '' : 'value="klienti@pricealert.com"'}></label>
      <label>Numri i telefonit<input type="tel" name="tel" placeholder="044 123 456" required></label>
      <button class="btn btn-block" type="submit">${register ? 'Regjistrohu' : 'Kyçu'}</button>
    </form>
    <p class="switch">${register ? 'Ke llogari? <a data-switch="kycu">Kyçu</a>' : 'Nuk ke llogari? <a data-switch="regjistrohu">Regjistrohu falas</a>'}</p>
    ${register ? '' : '<p class="switch small">Llogaria per prove: klienti@pricealert.com · 044 123 456</p>'}`;
}


function bindAuth(container, mode, onSuccess) {
  container.innerHTML = authForm(mode);
  $('[data-switch]', container).onclick = e => bindAuth(container, e.target.dataset.switch, onSuccess);
  $('#authForm', container).onsubmit = async e => {
    e.preventDefault();
    const btn = $('button[type=submit]', e.target);
    btn.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(e.target));
      user = (await api('auth.php', { veprimi: mode, ...data })).perdoruesi;
      renderUserArea();
      toast(mode === 'kycu' ? `Mirë se erdhe, ${user.emri}!` : 'Llogaria u krijua');
      onSuccess?.();
    } catch (err) {
      const box = $('#authError', container);
      box.textContent = err.message;
      box.style.display = 'block';
      btn.disabled = false;
    }
  };
  $('input:not([value])', container)?.focus();
}

function openAuth(mode, onSuccess) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `<div class="card modal"><button class="close" aria-label="Mbyll">✕</button><div class="modal-body"></div></div>`;
  document.body.append(bg);
  const close = () => bg.remove();
  bg.onclick = e => { if (e.target === bg) close(); };
  $('.close', bg).onclick = close;
  document.addEventListener('keydown', function onKey(e) {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); }
  });
  bindAuth($('.modal-body', bg), mode, () => { close(); onSuccess?.(); });
}
