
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

async function pageProduktet() {
  const grid = $('#productGrid');
  grid.innerHTML = '<div class="skeleton"></div>'.repeat(8);
  let products = [], categories = [], activeCat = null;

  try {
    const [data, offers] = await Promise.all([api('krahasimi.php?veprimi=produktet'), api('krahasimi.php?veprimi=ofertat')]);
    products = data.produktet;
    categories = data.kategorite;
    renderBestsellers(data.meTeShiturat || []);
    $('#heroStats').innerHTML = `
      <div class="stat"><strong>${products.length}</strong><span>produkte</span></div>
      <div class="stat"><strong>${offers.marketet.length}</strong><span>markete</span></div>
      <div class="stat"><strong>${offers.ofertat.length}</strong><span>oferta aktive</span></div>`;
  } catch (err) {
    grid.innerHTML = emptyState('🔌', 'Të dhënat nuk u ngarkuan', esc(err.message));
    return;
  }

  const chips = $('#categoryChips');
  chips.innerHTML = `<button class="chip active" data-cat="">Të gjitha</button>` +
    categories.map(c => `<button class="chip" data-cat="${c.id}">${esc(c.emri)}</button>`).join('');
  chips.onclick = e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    $$('.chip', chips).forEach(c => c.classList.toggle('active', c === chip));
    activeCat = chip.dataset.cat ? Number(chip.dataset.cat) : null;
    render();
  };

  const input = $('#searchInput');
  input.value = params.get('q') || '';
  input.oninput = render;
  $('#searchForm').onsubmit = e => { e.preventDefault(); render(); grid.scrollIntoView({ behavior: 'smooth' }); };
  $('#sortSelect').onchange = render;

  function render() {
    const q = input.value.trim().toLowerCase();
    const sort = $('#sortSelect').value;
    let list = products.filter(p => (!activeCat || p.kategoriaId === activeCat) && p.emri.toLowerCase().includes(q));
    list.sort((a, b) => sort === 'cmimi' ? (a.cmimi ?? 1e9) - (b.cmimi ?? 1e9)
      : sort === 'kursimi' ? b.kursimi - a.kursimi
      : sort === 'shitjet' ? (b.meIShitur ? 1 : 0) - (a.meIShitur ? 1 : 0) || a.emri.localeCompare(b.emri, 'sq')
      : a.emri.localeCompare(b.emri, 'sq'));

    $('#resultCount').textContent = `${list.length} ${list.length === 1 ? 'produkt' : 'produkte'}`;
    grid.innerHTML = list.length ? list.map(productCard).join('')
      : emptyState('🔍', 'Asnjë produkt', `Nuk gjetëm asgjë për “${esc(input.value)}”. Provo një fjalë tjetër.`);
  }

  grid.onclick = e => {
    const btn = e.target.closest('[data-add]');
    if (btn) Cart.add(products.find(p => p.id === Number(btn.dataset.add)));
  };
  render();
}

function renderBestsellers(list) {
  if (!list.length) return;
  $('#bestGrid').innerHTML = list.map(p => `
    <a class="best-item" href="krahasimi.html?id=${p.id}">
      <span class="best-rank">#${p.vendi}</span>
      <span class="thumb c${p.kategoriaId}">${emoji(p.emri)}</span>
      <span class="best-info">
        <strong>${esc(p.emri)}</strong>
        <span class="pill pill-offer" style="align-self:flex-start">${esc(p.etiketa)}</span>
        ${p.cmimi !== null ? `<span class="small">nga <b>${euro(p.cmimi)}</b> te ${esc(p.marketi)}</span>` : ''}
      </span>
    </a>`).join('');
  $('#bestsellers').hidden = false;
}

function productCard(p) {
  const link = `krahasimi.html?id=${p.id}`;
  return `
    <article class="card product">
      <div class="badges">${p.neOferte ? '<span class="pill pill-offer">🔥 Ofertë</span>' : ''}</div>
      <a class="thumb c${p.kategoriaId}" href="${link}">${emoji(p.emri)}</a>
      <div>
        <div class="cat">${esc(p.kategoria)}</div>
        <h3><a href="${link}">${esc(p.emri)}</a></h3>
      </div>
      ${p.cmimi !== null ? `
        <div class="where">Më lirë te <b>${esc(p.marketi)}</b> · ${p.nrMarketeve} markete</div>
        ${p.meIShitur ? `<div class="where">🏆 <b>${esc(p.meIShitur)}</b></div>` : ''}
        ${p.kursimi > 0 ? `<span class="pill pill-save" style="align-self:flex-start">Kurse deri ${euro(p.kursimi)}</span>` : ''}
        <div class="price-row">
          <div class="price">${euro(p.cmimi)} <small>/ ${esc(p.njesia)}</small></div>
          <button class="icon-btn" data-add="${p.id}" title="Shto në shportë" aria-label="Shto në shportë">+</button>
        </div>`
      : '<div class="where">Nuk ka çmim ende</div>'}
    </article>`;
}

async function pageKrahasimi() {
  const view = $('#productView');
  const id = Number(params.get('id'));
  let data;
  try {
    data = await api(`krahasimi.php?veprimi=produkti&id=${id}`);
  } catch (err) {
    view.innerHTML = emptyState('🤷', 'Produkti nuk u gjet', esc(err.message),
      '<a class="btn" href="index.html">Shiko produktet</a>');
    return;
  }
  const { produkti: p, cmimet, marketet } = data;
  document.title = `${p.emri} – PriceAlert`;
  const best = cmimet[0];
  const max = Math.max(...cmimet.map(c => c.cmimi));
  let qty = 1;

  view.innerHTML = `
    <section class="product-hero">
      <div class="thumb">${emoji(p.emri)}</div>
      <div>
        <span class="pill pill-muted">${esc(p.kategoria)}</span>
        <h1 style="margin-top:.5rem">${esc(p.emri)}</h1>
        <p class="muted">${esc(p.pershkrimi || '')} · Njësia: ${esc(p.njesia)}</p>
      </div>
      ${best ? `<div class="best-box"><small>Çmimi më i mirë sot</small><strong>${euro(best.cmimi)}</strong>
        <span>${esc(best.marketi)}, ${esc(best.qyteti)}</span></div>` : ''}
    </section>

    <div class="layout">
      <section class="card">
        <h2>Krahasimi në ${cmimet.length} markete</h2>
        ${cmimet.length ? `<ul class="compare">${cmimet.map((c, i) => `
          <li class="${i === 0 ? 'best' : ''}">
            <span class="rank">${i + 1}</span>
            <div>
              <div class="m-name">${esc(c.marketi)} <span class="muted small">· ${esc(c.qyteti)}</span>
                ${c.neOferte ? '<span class="pill pill-offer">🔥 Ofertë</span>' : ''}</div>
              <div class="bar"><span style="width:${(c.cmimi / max) * 100}%"></span></div>
            </div>
            <div class="m-price">
              <strong>${euro(c.cmimi)}</strong>
              ${c.neOferte ? `<s>${euro(c.cmimiRregullt)}</s>` : ''}
              ${i === 0 ? '<span class="pill pill-save">Më i liri</span>' : `<span class="diff">+${euro(c.cmimi - best.cmimi)}</span>`}
            </div>
          </li>`).join('')}</ul>
          <p class="muted small" style="margin-bottom:0">Përditësuar së fundi: ${dateSq(cmimet.reduce((a, c) => c.perditesuar > a ? c.perditesuar : a, ''))}</p>`
        : '<p class="muted">Ky produkt nuk ka ende çmime.</p>'}
      </section>

      <aside class="side">
        <div class="card">
          <h2>🛒 Shto në shportë</h2>
          <div class="inline">
            <div class="qty"><button data-q="-1">−</button><span id="qty">1</span><button data-q="1">+</button></div>
            <button class="btn" style="flex:1" id="addCart">Shto</button>
          </div>
        </div>
        <div class="card" id="alertCard"></div>
        <div class="card">
          <details class="staff">
            <summary>Përditëso çmimin</summary>
            <form class="form" id="priceForm">
              <label>Marketi<select name="marketi">${marketet.map(m => `<option value="${m.id}">${esc(m.emri)} (${esc(m.qyteti)})</option>`).join('')}</select></label>
              <label>Çmimi i ri<span class="input-euro"><input type="number" name="cmimi" step="0.01" min="0.01" required></span></label>
              <button class="btn btn-light">Ruaj çmimin</button>
              <p class="muted small" style="margin:0">Për stafin e marketit. Kur çmimi bie, klientët marrin njoftim.</p>
            </form>
          </details>
        </div>
      </aside>
    </div>`;

  
  $$('[data-q]', view).forEach(b => b.onclick = () => {
    qty = Math.max(1, Math.min(99, qty + Number(b.dataset.q)));
    $('#qty').textContent = qty;
  });
  $('#addCart').onclick = () => Cart.add(p, qty);

  const renderAlert = () => {
    const card = $('#alertCard');
    if (!user) {
      card.innerHTML = `<h2>🔔 Më njofto kur lirohet</h2>
        <p class="muted small">Kyçu dhe vendos çmimin që dëshiron. Të njoftojmë sapo ndonjë market e ul çmimin.</p>
        <button class="btn btn-block" id="alertLogin">Kyçu për njoftime</button>`;
      $('#alertLogin').onclick = () => openAuth('kycu', renderAlert);
      return;
    }
    const suggested = best ? (best.cmimi * 0.9).toFixed(2) : '';
    card.innerHTML = `<h2>🔔 Më njofto kur lirohet</h2>
      <form class="form" id="alertForm">
        <label>Njoftomë kur çmimi bie në
          <span class="input-euro"><input type="number" name="cmimi" step="0.01" min="0.01" value="${suggested}" required></span>
        </label>
        <button class="btn btn-block">Krijo njoftim</button>
      </form>
      ${best ? `<p class="muted small" style="margin-bottom:0">Tani më i liri: ${euro(best.cmimi)}. Sugjerim: 10% më pak.</p>` : ''}`;
    $('#alertForm').onsubmit = async e => {
      e.preventDefault();
      try {
        await api('njoftimet.php', { veprimi: 'krijo', produkti: p.id, cmimi: Number(e.target.cmimi.value) });
        card.innerHTML = `<h2>🔔 Njoftimi u krijua</h2>
          <p class="muted">Do të njoftohesh kur ${esc(p.emri)} të kushtojë ${euro(e.target.cmimi.value)} ose më pak.</p>
          <a class="btn btn-light btn-block" href="njoftimet.html">Shiko njoftimet e mia</a>`;
        toast('Njoftimi u krijua');
      } catch (err) { toast(err.message, 'error'); }
    };
  };
  renderAlert();

 
  $('#priceForm').onsubmit = async e => {
    e.preventDefault();
    if (!user) return openAuth('kycu');
    try {
      await api('krahasimi.php?veprimi=perditeso',
        { produkti: p.id, marketi: Number(e.target.marketi.value), cmimi: Number(e.target.cmimi.value) });
      toast('Çmimi u përditësua');
      pageKrahasimi();
    } catch (err) { toast(err.message, 'error'); }
  };
}
async function pageOfertat() {
  const grid = $('#offerGrid');
  const chips = $('#marketChips');
  let market = '';

  async function load() {
    grid.innerHTML = '<div class="skeleton"></div>'.repeat(4);
    try {
      const data = await api(`krahasimi.php?veprimi=ofertat&marketi=${market}`);
      if (!chips.innerHTML) {
        chips.innerHTML = `<button class="chip active" data-m="">Të gjitha marketet</button>` +
          data.marketet.map(m => `<button class="chip" data-m="${m.id}">${esc(m.emri)}</button>`).join('');
      }
      grid.innerHTML = data.ofertat.length ? data.ofertat.map(o => `
        <article class="card product offer">
          <span class="ribbon">−${o.zbritja}%</span>
          <a class="thumb c4" href="krahasimi.html?id=${o.produktiId}">${emoji(o.produkti)}</a>
          <div>
            <div class="cat">${esc(o.marketi)}</div>
            <h3><a href="krahasimi.html?id=${o.produktiId}">${esc(o.produkti)}</a></h3>
          </div>
          <span class="ends">📅 Që nga ${dateSq(o.nga).split(',')[0]}</span>
          <div class="price-row">
            <div class="price">${euro(o.cmimi)}<span class="price-old">${euro(o.cmimiPara)}</span></div>
            <button class="icon-btn" data-add="${o.produktiId}" data-name="${esc(o.produkti)}" title="Shto në shportë" aria-label="Shto në shportë">+</button>
          </div>
        </article>`).join('')
        : emptyState('🏷️', 'Nuk ka oferta', 'Ky market nuk ka oferta aktive tani. Kthehu së shpejti!');
    } catch (err) {
      grid.innerHTML = emptyState('🔌', 'Ofertat nuk u ngarkuan', esc(err.message));
    }
  }

  chips.onclick = e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    $$('.chip', chips).forEach(c => c.classList.toggle('active', c === chip));
    market = chip.dataset.m;
    load();
  };
  grid.onclick = e => {
    const btn = e.target.closest('[data-add]');
    if (btn) Cart.add({ id: Number(btn.dataset.add), emri: btn.dataset.name });
  };
  load();
}

async function pageShporta() {
  const view = $('#cartView');
  const items = Cart.items();
  if (!items.length) {
    view.innerHTML = emptyState('🧺', 'Shporta është bosh',
      'Shto produktet që blen zakonisht dhe të tregojmë në cilin market të kushtojnë më pak.',
      '<a class="btn" href="index.html">Shfleto produktet</a>');
    return;
  }

  let data;
  try {
    data = await api('shporta.php', { artikujt: items.map(i => ({ id: i.id, sasia: i.sasia })) });
  } catch (err) {
    view.innerHTML = emptyState('🔌', 'Shporta nuk u llogarit', esc(err.message));
    return;
  }

  const complete = data.marketet.filter(m => m.mungojne.length === 0);
  const best = complete[0] || data.marketet[0];
  const worst = complete.length > 1 ? complete[complete.length - 1] : null;

  view.innerHTML = `
    <div class="cart-layout">
      <section class="card">
        <div class="page-title" style="margin-bottom:.4rem">
          <h2 style="margin:0">${Cart.count()} artikuj</h2>
          <button class="btn btn-danger btn-sm" id="clearCart">Zbraz shportën</button>
        </div>
        ${data.produktet.map(p => `
          <div class="cart-item">
            <a class="thumb" href="krahasimi.html?id=${p.id}">${emoji(p.emri)}</a>
            <div>
              <a href="krahasimi.html?id=${p.id}" class="m-name" style="text-decoration:none">${esc(p.emri)}</a>
              <div class="muted small">Më i liri: ${p.cmimi !== null ? euro(p.cmimi) : "–"}</div>
            </div>
            <div class="qty"><button data-id="${p.id}" data-q="-1">−</button><span>${p.sasia}</span><button data-id="${p.id}" data-q="1">+</button></div>
            <button class="x" data-remove="${p.id}" title="Hiqe" aria-label="Hiqe">✕</button>
          </div>`).join('')}
      </section>

      <aside>
        <div class="winner">
          <small>${complete.length ? 'Marketi më i lirë për gjithë shportën' : 'Asnjë market nuk i ka të gjitha produktet'}</small>
          <div class="big">${euro(best.totali)}</div>
          <div><b>${esc(best.marketi)}</b>, ${esc(best.qyteti)}</div>
          ${worst && worst.totali > best.totali ? `<span class="save">Kursen ${euro(worst.totali - best.totali)} krahasuar me ${esc(worst.marketi)}</span>` : ''}
        </div>
        <div class="card" style="margin-bottom:1rem">
          <h2>Totali në çdo market</h2>
          ${data.marketet.map((m, i) => `
            <div class="market-row">
              <div>
                <div class="m-name">${i === 0 && complete.length ? '🏆 ' : ''}${esc(m.marketi)}</div>
                ${m.mungojne.length ? `<div class="missing">Mungon: ${m.mungojne.map(esc).join(', ')}</div>` : '<div class="muted small">I ka të gjitha produktet</div>'}
              </div>
              <strong>${euro(m.totali)}</strong>
            </div>`).join('')}
        </div>
        <div class="card">
          <h2>💡 Blej në disa markete</h2>
          <p class="muted small" style="margin:-.5rem 0 0">Nëse çdo produkt e blen aty ku është më i lirë:</p>
          <div class="price" style="margin-top:.5rem">${euro(data.kombinimi.totali)}</div>
          <ul class="combo">${data.kombinimi.artikujt.map(a => `
            <li><span>${a.sasia}× ${esc(a.produkti)}</span><span class="muted">${esc(a.marketi)} · ${euro(a.cmimi * a.sasia)}</span></li>`).join('')}
          </ul>
        </div>
      </aside>
    </div>`;

  view.onclick = e => {
    const q = e.target.closest('[data-q]');
    const rm = e.target.closest('[data-remove]');
    if (q) {
      const item = Cart.items().find(i => i.id === Number(q.dataset.id));
      if (item.sasia + Number(q.dataset.q) < 1) return;
      Cart.setQty(item.id, item.sasia + Number(q.dataset.q));
      pageShporta();
    } else if (rm) {
      Cart.remove(Number(rm.dataset.remove));
      toast('Produkti u hoq nga shporta');
      pageShporta();
    } else if (e.target.id === 'clearCart' && confirm('Ta zbraz gjithë shportën?')) {
      Cart.clear();
      pageShporta();
    }
  };
}


const STATUS = { ACTIVE: 'Aktiv', TRIGGERED: '🎉 Çmimi ra', CANCELLED: 'Anuluar' };

async function pageNjoftimet(tab = 'alertet') {
  const view = $('#alertsView');
  if (!user) {
    view.innerHTML = '<div class="card auth-box"></div>';
    bindAuth($('.auth-box', view), 'kycu', () => pageNjoftimet());
    return;
  }

  let data;
  try {
    data = await api('njoftimet.php');
  } catch (err) {
    view.innerHTML = emptyState('🔌', 'Njoftimet nuk u ngarkuan', esc(err.message));
    return;
  }
  const active = data.alertet.filter(a => a.statusi === 'ACTIVE').length;

  view.innerHTML = `
    <div class="tabs">
      <button class="tab ${tab === 'alertet' ? 'active' : ''}" data-tab="alertet">Njoftimet e mia <span class="cart-count ${active ? '' : 'zero'}">${active}</span></button>
      <button class="tab ${tab === 'marrat' ? 'active' : ''}" data-tab="marrat">Të marrat <span class="cart-count ${data.njoftimet.length ? '' : 'zero'}">${data.njoftimet.length}</span></button>
    </div>
    <div id="tabBody"></div>`;

  const body = $('#tabBody');
  if (tab === 'alertet') {
    body.innerHTML = data.alertet.length ? `<div class="card">${data.alertet.map(a => {
      const progress = a.cmimiAktual ? Math.min(100, (a.cmimiDeshiruar / a.cmimiAktual) * 100) : 0;
      return `
        <div class="alert-row">
          <div>
            <a class="m-name" href="krahasimi.html?id=${a.produktiId}" style="text-decoration:none">${emoji(a.produkti)} ${esc(a.produkti)}</a>
            <div class="muted small">Dëshiron: <b>${euro(a.cmimiDeshiruar)}</b>
              ${a.cmimiAktual !== null ? ` · Tani: <b>${euro(a.cmimiAktual)}</b> te ${esc(a.marketi)}` : ''}</div>
            ${a.statusi === 'ACTIVE' ? `<div class="progress" title="Sa afër je çmimit të dëshiruar"><span style="width:${progress}%"></span></div>` : ''}
          </div>
          <span class="status status-${a.statusi}">${STATUS[a.statusi] || esc(a.statusi)}</span>
          <div>${a.statusi === 'ACTIVE' ? `<button class="btn btn-danger btn-sm" data-cancel="${a.id}">Anulo</button>` : ''}</div>
        </div>`;
    }).join('')}</div>`
      : emptyState('🔔', 'Nuk ke njoftime çmimi', 'Hap një produkt dhe kliko “Krijo njoftim” për ta ndjekur çmimin.',
        '<a class="btn" href="index.html">Zgjidh një produkt</a>');
  } else {
    body.innerHTML = data.njoftimet.length ? `<div class="card">${data.njoftimet.map(n => `
      <div class="note">
        <span class="note-icon">${emoji(n.produkti)}</span>
        <div><strong>${esc(n.produkti)}</strong><p>${esc(n.mesazhi)}</p><span class="muted small">${dateSq(n.data)}</span></div>
      </div>`).join('')}</div>`
      : emptyState('📭', 'Ende asnjë njoftim', 'Kur një produkt që ndjek bie në çmimin tënd, mesazhi del këtu.');
  }

  view.onclick = async e => {
    const t = e.target.closest('[data-tab]');
    const c = e.target.closest('[data-cancel]');
    if (t) pageNjoftimet(t.dataset.tab);
    if (c && confirm('Ta anuloj këtë njoftim?')) {
      try {
        await api('njoftimet.php', { veprimi: 'anulo', id: Number(c.dataset.cancel) });
        toast('Njoftimi u anulua');
        pageNjoftimet('alertet');
      } catch (err) { toast(err.message, 'error'); }
    }
  };
}


document.addEventListener('DOMContentLoaded', async () => {
  const page = document.body.dataset.page;
  const navKey = page === 'krahasimi' ? 'produktet' : page;
  $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === navKey));
  Cart.updateBadge();
  await loadUser();

  const pages = {
    produktet: pageProduktet,
    krahasimi: pageKrahasimi,
    ofertat: pageOfertat,
    shporta: pageShporta,
    njoftimet: pageNjoftimet,
  };
  pages[page]?.();
});

