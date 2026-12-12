/* WSB Supermarket — prototype behaviour.
   No backend: the cart, saved details and orders live in localStorage. */
(function () {
  'use strict';

  const { products, aisles, zones, slots } = WSB;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const byId = Object.fromEntries(products.map(p => [p.id, p]));
  const aisleName = Object.fromEntries(aisles.map(a => [a.id, a.name]));
  const fmt = n => '₦' + Math.round(n).toLocaleString('en-NG');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
  };

  /* ------------------------------------------------------------
     Cart state
     ------------------------------------------------------------ */
  let cart = store.get('wsb-cart', {});
  for (const id of Object.keys(cart)) if (!byId[id]) delete cart[id];
  let zoneId = store.get('wsb-zone', 'bodija');
  if (!zones.some(z => z.id === zoneId)) zoneId = zones[0].id; // a saved area from an older version
  const profile = () => store.get('wsb-profile', null);

  const qty = id => cart[id] || 0;
  const cartItems = () => Object.entries(cart).filter(([, q]) => q > 0).map(([id, q]) => ({ p: byId[id], q }));
  function totals() {
    const items = cartItems();
    const count = items.reduce((s, i) => s + i.q, 0);
    const subtotal = items.reduce((s, i) => s + i.p.price * i.q, 0);
    const saving = items.reduce((s, i) => s + (i.p.was ? (i.p.was - i.p.price) * i.q : 0), 0);
    const zone = zones.find(z => z.id === zoneId) || zones[0];
    const delivery = count === 0 ? 0 : (subtotal >= WSB.freeDeliveryOver ? 0 : zone.fee);
    return { items, count, subtotal, saving, delivery, total: subtotal + delivery, zone };
  }
  function setQty(id, q, opts = {}) {
    const before = qty(id);
    q = Math.max(0, Math.min(99, q));
    if (q === 0) delete cart[id]; else cart[id] = q;
    store.set('wsb-cart', cart);
    renderCart();
    syncBuyControls(id);
    if (q > before && !opts.silent) {
      toast(`${byId[id].name} added`, 'View cart', openCart);
      const b = $('#cart-btn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    }
  }

  /* ------------------------------------------------------------
     Product UI pieces
     ------------------------------------------------------------ */
  const pct = p => p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
  function buyControl(p) {
    const q = qty(p.id);
    if (!q) return `<button class="add" type="button" data-add="${p.id}" aria-label="Add ${esc(p.name)} to cart">Add <span aria-hidden="true">+</span></button>`;
    return `<div class="stepper" role="group" aria-label="${esc(p.name)} quantity">
      <button type="button" data-dec="${p.id}" aria-label="Remove one ${esc(p.name)}">−</button>
      <output aria-live="polite">${q}</output>
      <button type="button" data-inc="${p.id}" aria-label="Add one more ${esc(p.name)}">+</button></div>`;
  }
  function priceHTML(p) {
    return `<p class="price${p.was ? ' sale' : ''}">${fmt(p.price)}${p.was ? `<s><span class="sr">was </span>${fmt(p.was)}</s>` : ''}</p>`;
  }
  function cardHTML(p, i = 0) {
    return `<li class="card pre" style="--d:${(i % 4) * 70}ms">
      <button class="ph" type="button" data-open="${p.id}" aria-label="View ${esc(p.name)}">
        <img src="${p.img}" alt="${esc(p.name)}" loading="lazy" width="600" height="600">
        ${p.was ? `<span class="tag">−${pct(p)}%</span>` : ''}
      </button>
      <h3><button type="button" data-open="${p.id}">${esc(p.name)}</button></h3>
      <p class="unit">${esc(p.unit)}</p>
      <div class="buy">${priceHTML(p)}<span data-buy="${p.id}">${buyControl(p)}</span></div>
    </li>`;
  }
  function syncBuyControls(id) {
    $$(`[data-buy="${id}"]`).forEach(el => {
      const hadFocus = el.contains(document.activeElement);
      const wasInc = document.activeElement && document.activeElement.hasAttribute('data-inc');
      el.innerHTML = buyControl(byId[id]);
      if (hadFocus) {
        const target = $(wasInc ? '[data-inc]' : '[data-dec], [data-add]', el) || $('button', el);
        target && target.focus();
      }
    });
    if (currentProduct === id) renderModalQty();
  }

  /* ------------------------------------------------------------
     Delivery slots
     ------------------------------------------------------------ */
  function availableSlots() {
    const now = new Date();
    const h = now.getHours() + now.getMinutes() / 60;
    const out = [];
    if (h < WSB.sameDayCutoff) slots.forEach(s => out.push({ day: 'Today', ...s, ok: s.start >= h + 2 }));
    const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);
    const tLabel = h < WSB.sameDayCutoff ? 'Tomorrow' : 'Tomorrow';
    slots.forEach(s => out.push({ day: tLabel, ...s, ok: true }));
    return out;
  }
  const firstSlot = () => availableSlots().find(s => s.ok);

  function zoneOptions(sel, withPrompt) {
    sel.innerHTML = (withPrompt ? '<option value="">Choose your area</option>' : '') +
      zones.map(z => `<option value="${z.id}">${z.name}, ${fmt(z.fee)} delivery</option>`).join('');
  }

  /* ------------------------------------------------------------
     Home
     ------------------------------------------------------------ */
  function renderHome() {
    // Hero: delivery check
    const hz = $('#hero-zone');
    zoneOptions(hz);
    hz.value = zoneId;
    const showSlot = () => {
      const z = zones.find(x => x.id === hz.value);
      const s = firstSlot();
      $('#hero-slot').innerHTML = `Earliest delivery: <strong>${s.day}, ${s.label}</strong>. ${fmt(z.fee)} delivery, free over ${fmt(WSB.freeDeliveryOver)}.`;
    };
    hz.addEventListener('change', () => { zoneId = hz.value; store.set('wsb-zone', zoneId); showSlot(); renderCart(); });
    showSlot();

    // Hero: this week's receipt lines
    const deals = products.filter(p => p.was && !p.hidden).slice(0, 7);
    $('#hero-lines').innerHTML = deals.map(p =>
      `<li><span class="nm">${esc(p.name)}, ${esc(p.unit.toLowerCase())}</span><span class="pr"><s>${fmt(p.was)}</s>${fmt(p.price)}</span></li>`).join('') +
      `<li><span class="nm"><strong>You save this week</strong></span><span class="pr">${fmt(deals.reduce((s, p) => s + p.was - p.price, 0))}</span></li>`;

    // Aisles
    $('#aisle-list').innerHTML = aisles.map((a, i) => {
      const n = products.filter(p => p.aisle === a.id && !p.hidden).length;
      return `<li class="aisle pre" style="--d:${i * 50}ms"><a href="#/shop?aisle=${a.id}" data-aisle="${a.id}">
        <img src="${a.img}" alt="" loading="lazy" width="96" height="96"><span class="an">${a.name}</span><span class="ac">${n} items</span></a></li>`;
    }).join('');
    // The big picture follows the aisle under the pointer or keyboard focus.
    const fig = $('#aisle-img'), cap = $('#aisle-cap');
    aisles.forEach(a => { const im = new Image(); im.src = a.img; });
    const showAisle = id => {
      const a = aisles.find(x => x.id === id); if (!a || fig.dataset.id === id) return;
      fig.dataset.id = id;
      fig.classList.add('swap');
      setTimeout(() => { fig.src = a.img; cap.textContent = a.blurb; fig.classList.remove('swap'); }, 160);
      $$('#aisle-list a').forEach(l => l.classList.toggle('on', l.dataset.aisle === id));
    };
    $('#aisle-list').addEventListener('pointerover', e => { const l = e.target.closest('[data-aisle]'); l && showAisle(l.dataset.aisle); });
    $('#aisle-list').addEventListener('focusin', e => { const l = e.target.closest('[data-aisle]'); l && showAisle(l.dataset.aisle); });
    showAisle('fresh');

    // Popular, with aisle tabs
    const tabs = [['all', 'All'], ['fresh', 'Fresh'], ['dairy', 'Dairy and eggs'], ['pantry', 'Pantry'], ['drinks', 'Drinks and snacks']];
    const tabEl = $('#popular-tabs');
    tabEl.innerHTML = tabs.map(([id, label], i) => `<button class="chip" type="button" role="tab" aria-selected="${i === 0}" aria-controls="popular-grid" data-tab="${id}">${label}</button>`).join('');
    const showPopular = id => {
      let list = products.filter(p => !p.hidden);
      if (id === 'all') list = list.filter(p => p.popular);
      else if (id === 'drinks') list = list.filter(p => p.aisle === 'drinks' || p.aisle === 'snacks');
      else list = list.filter(p => p.aisle === id);
      list = list.sort((a, b) => (b.popular || 0) - (a.popular || 0)).slice(0, 8);
      $('#popular-grid').innerHTML = list.map(cardHTML).join('');
      observe($$('#popular-grid .card'));
    };
    tabEl.addEventListener('click', e => {
      const b = e.target.closest('[data-tab]'); if (!b) return;
      $$('[data-tab]', tabEl).forEach(t => t.setAttribute('aria-selected', String(t === b)));
      showPopular(b.dataset.tab);
    });
    tabEl.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      const all = $$('[data-tab]', tabEl); const i = all.indexOf(document.activeElement);
      const next = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
      next.focus(); next.click();
    });
    showPopular('all');

    // Best sellers price list
    const groups = [['Pantry and drinks', ['pantry', 'drinks']], ['Fresh, meat and dairy', ['fresh', 'meat', 'dairy', 'bakery']], ['Around the house', ['toiletries', 'household', 'snacks']]];
    $('#best-list').innerHTML = groups.map(([name, ids]) => {
      const list = products.filter(p => p.best && ids.includes(p.aisle));
      if (!list.length) return '';
      return `<div class="best-group" data-reveal><h3>${name}</h3>${list.map(p => `
        <div class="best-item">
          <p class="leader"><button class="text-btn nm" type="button" data-open="${p.id}" style="text-decoration:none">${esc(p.name)}</button><span class="dots"></span><span class="pr">${fmt(p.price)}</span></p>
          <span data-buy="${p.id}">${buyControl(p)}</span>
          <p class="dsc">${esc(p.unit)}</p>
        </div>`).join('')}</div>`;
    }).join('');

    // Offer slips
    const heights = [40, 34, 46, 37, 44, 32];
    const tilts = [-1.5, 0, 1.2, 0, -1, 1.8];
    const offers = products.filter(p => p.was && !p.hidden).sort((a, b) => pct(b) - pct(a)).slice(0, 6);
    $('#slips').innerHTML = offers.map((p, i) => `
      <li class="slip pre" style="min-height:${heights[i]}svh; transform: rotate(${tilts[i]}deg); --d:${i * 80}ms">
        <img src="${p.img}" alt="${esc(p.name)}" loading="lazy" width="400" height="220">
        <strong>${esc(p.name)}, ${esc(p.unit.toLowerCase())}</strong>
        <p class="typed" aria-hidden="true">- - - - - - - - - - - - - - - - - - - -</p>
        <p>Was ${fmt(p.was)} · <strong>now ${fmt(p.price)}</strong></p>
        <p class="save">You save ${fmt(p.was - p.price)}</p>
        <span data-buy="${p.id}">${buyControl(p)}</span>
      </li>`).join('');

    // Zones table
    $('#zone-rows').innerHTML = zones.map(z => `<li><span class="nm">${z.name}</span><span class="pr">${fmt(z.fee)}</span></li>`).join('');

    // Newsletter
    $('#news-form').addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('#news-email'), msg = $('#news-msg');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim())) {
        inp.setAttribute('aria-invalid', 'true'); msg.className = 'form-msg bad';
        msg.textContent = 'Please enter an email address like name@example.com.'; inp.focus(); return;
      }
      inp.removeAttribute('aria-invalid'); msg.className = 'form-msg ok';
      msg.textContent = `Thank you. Your ₦2,000 code is on its way to ${inp.value.trim()}.`;
      e.target.reset();
    });
  }

  /* ------------------------------------------------------------
     Shop / catalogue
     ------------------------------------------------------------ */
  const priceBands = [
    { id: 'u2', label: 'Under ₦2,500', test: p => p.price < 2500 },
    { id: '2-5', label: '₦2,500 to ₦5,000', test: p => p.price >= 2500 && p.price <= 5000 },
    { id: '5-10', label: '₦5,000 to ₦10,000', test: p => p.price > 5000 && p.price <= 10000 },
    { id: 'o10', label: 'Over ₦10,000', test: p => p.price > 10000 }
  ];
  const shop = { aisle: '', band: '', offers: false, q: '', sort: 'featured' };
  const visible = products.filter(p => !p.hidden);

  function matches(p, q) {
    if (!q) return true;
    const hay = `${p.name} ${p.unit} ${aisleName[p.aisle]} ${p.desc}`.toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w));
  }
  function shopList(ignore) {
    return visible.filter(p =>
      (ignore === 'aisle' || !shop.aisle || p.aisle === shop.aisle) &&
      (ignore === 'band' || !shop.band || priceBands.find(b => b.id === shop.band).test(p)) &&
      (!shop.offers || p.was) && matches(p, shop.q));
  }
  function renderShop() {
    // Aisle filter with live counts
    const base = shopList('aisle');
    $('#filter-aisles').innerHTML = [{ id: '', name: 'All aisles' }, ...aisles].map(a =>
      `<button type="button" class="f-opt" data-faisle="${a.id}" aria-pressed="${shop.aisle === a.id}"><span>${a.name}</span><span>${base.filter(p => !a.id || p.aisle === a.id).length}</span></button>`).join('');
    const baseB = shopList('band');
    $('#filter-price').innerHTML = [{ id: '', label: 'Any price', test: () => true }, ...priceBands].map(b =>
      `<button type="button" class="f-opt" data-fband="${b.id}" aria-pressed="${shop.band === b.id}"><span>${b.label}</span><span>${baseB.filter(b.test).length}</span></button>`).join('');
    $('#filter-offers').checked = shop.offers;
    $('#shop-q').value = shop.q;
    $('#shop-sort').value = shop.sort;

    let list = shopList();
    const s = shop.sort;
    if (s === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (s === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (s === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (s === 'saving') list.sort((a, b) => ((b.was || b.price) - b.price) - ((a.was || a.price) - a.price));
    else list.sort((a, b) => (b.popular || 0) + (b.best || 0) - (a.popular || 0) - (a.best || 0));

    const title = shop.q ? `Results for “${shop.q}”` : shop.offers && !shop.aisle ? 'Special offers' : shop.aisle ? aisleName[shop.aisle] : 'All groceries';
    $('#shop-title').textContent = title;
    $('#shop-count').textContent = `${list.length} ${list.length === 1 ? 'product' : 'products'}`;
    $('#shop-grid').innerHTML = list.map(cardHTML).join('');
    $('#shop-empty').hidden = list.length > 0;
    observe($$('#shop-grid .card'));
  }
  function shopToHash() {
    const p = new URLSearchParams();
    if (shop.aisle) p.set('aisle', shop.aisle);
    if (shop.band) p.set('price', shop.band);
    if (shop.offers) p.set('offers', '1');
    if (shop.q) p.set('q', shop.q);
    if (shop.sort !== 'featured') p.set('sort', shop.sort);
    const h = '#/shop' + (p.toString() ? '?' + p : '');
    if (location.hash !== h) history.replaceState(null, '', h);
  }
  function bindShop() {
    $('#filters').addEventListener('click', e => {
      const a = e.target.closest('[data-faisle]'), b = e.target.closest('[data-fband]');
      if (a) shop.aisle = a.dataset.faisle;
      if (b) shop.band = b.dataset.fband;
      if (a || b) {
        shopToHash(); renderShop();
        // Keep keyboard focus on the option just chosen after re-render.
        (a ? $(`[data-faisle="${shop.aisle}"]`) : $(`[data-fband="${shop.band}"]`)).focus();
      }
    });
    $('#filter-offers').addEventListener('change', e => { shop.offers = e.target.checked; shopToHash(); renderShop(); });
    let t; $('#shop-q').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { shop.q = e.target.value.trim(); shopToHash(); renderShop(); }, 160); });
    $('#shop-sort').addEventListener('change', e => { shop.sort = e.target.value; shopToHash(); renderShop(); });
    const clear = () => { Object.assign(shop, { aisle: '', band: '', offers: false, q: '' }); shopToHash(); renderShop(); };
    $('#filter-clear').addEventListener('click', clear);
    $('#empty-clear').addEventListener('click', clear);
    $('#filter-toggle').addEventListener('click', e => {
      const open = $('#filters').classList.toggle('open');
      e.currentTarget.setAttribute('aria-expanded', String(open));
    });
  }

  /* ------------------------------------------------------------
     Nav search with suggestions
     ------------------------------------------------------------ */
  function bindSearch() {
    const form = $('#nav-search'), inp = $('#nav-q'), box = $('#nav-suggest');
    let active = -1;
    const close = () => { box.hidden = true; active = -1; inp.setAttribute('aria-expanded', 'false'); };
    inp.setAttribute('aria-controls', 'nav-suggest'); inp.setAttribute('aria-autocomplete', 'list'); inp.setAttribute('aria-expanded', 'false');
    inp.addEventListener('input', () => {
      const q = inp.value.trim();
      if (q.length < 2) return close();
      const hits = visible.filter(p => matches(p, q)).slice(0, 5);
      box.innerHTML = hits.map(p => `<li role="option"><a href="#" data-open="${p.id}"><img src="${p.img}" alt="" width="48" height="48"><span>${esc(p.name)}<br><small>${esc(p.unit)}</small></span><span class="s-pr">${fmt(p.price)}</span></a></li>`).join('') +
        `<li role="option"><a class="s-all" href="#/shop?q=${encodeURIComponent(q)}">${hits.length ? 'See all results' : 'No direct matches. Search the catalogue'} for “${esc(q)}”</a></li>`;
      box.hidden = false; inp.setAttribute('aria-expanded', 'true'); active = -1;
    });
    inp.addEventListener('keydown', e => {
      const links = $$('a', box);
      if (box.hidden || !links.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach((l, i) => l.classList.toggle('active', i === active));
      } else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); links[active].click(); }
      else if (e.key === 'Escape') close();
    });
    box.addEventListener('click', e => { if (e.target.closest('a')) { setTimeout(close, 0); if (e.target.closest('[data-open]')) inp.value = ''; } });
    document.addEventListener('click', e => { if (!form.contains(e.target)) close(); });
    form.addEventListener('submit', e => {
      e.preventDefault(); close();
      const q = inp.value.trim();
      location.hash = '#/shop' + (q ? '?q=' + encodeURIComponent(q) : '');
      inp.blur();
    });
  }

  /* ------------------------------------------------------------
     Cart drawer
     ------------------------------------------------------------ */
  let lastFocus = null;
  function renderCart() {
    const t = totals();
    $('#cart-count').textContent = t.count;
    $('#cart-total-btn').textContent = fmt(t.subtotal);
    $('#cart-btn').setAttribute('aria-label', `Open cart, ${t.count} ${t.count === 1 ? 'item' : 'items'}, ${fmt(t.subtotal)}`);
    $('#cart-date').textContent = new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' });
    $('#cart-empty').hidden = t.count > 0;
    $('#cart-foot').hidden = t.count === 0;
    $('#drawer-foot').hidden = t.count === 0;
    const left = WSB.freeDeliveryOver - t.subtotal;
    $('#free-bar').innerHTML = t.count === 0 ? '' : (left > 0
      ? `Add <strong>${fmt(left)}</strong> more for free delivery`
      : `<strong>Free delivery</strong> is yours on this order`) +
      `<div class="track" aria-hidden="true"><div class="fill" style="width:${Math.min(100, t.subtotal / WSB.freeDeliveryOver * 100)}%"></div></div>`;
    $('#cart-lines').innerHTML = t.items.map(({ p, q }) => `
      <li class="cart-line">
        <img src="${p.img}" alt="" width="64" height="64">
        <p class="nm">${esc(p.name)}<span class="u">${esc(p.unit)} · ${fmt(p.price)} each</span></p>
        <p class="pr">${fmt(p.price * q)}</p>
        <div class="ctrl">
          <div class="stepper" role="group" aria-label="${esc(p.name)} quantity">
            <button type="button" data-dec="${p.id}" aria-label="Remove one ${esc(p.name)}">−</button>
            <output>${q}</output>
            <button type="button" data-inc="${p.id}" aria-label="Add one more ${esc(p.name)}">+</button>
          </div>
          <button class="remove" type="button" data-remove="${p.id}">Remove<span class="sr"> ${esc(p.name)}</span></button>
        </div>
      </li>`).join('');
    $('#cart-totals').innerHTML = totalsHTML(t);
    if (currentView === 'checkout') renderSummary();
  }
  function totalsHTML(t) {
    return `<dt>Subtotal (${t.count} ${t.count === 1 ? 'item' : 'items'})</dt><dd>${fmt(t.subtotal)}</dd>` +
      (t.saving ? `<dt class="saving">Offer savings</dt><dd class="saving">−${fmt(t.saving)}</dd>` : '') +
      `<dt>Delivery to ${t.zone.name}</dt><dd>${t.delivery ? fmt(t.delivery) : 'Free'}</dd>` +
      `<dt class="grand">Total</dt><dd class="grand">${fmt(t.total)}</dd>`;
  }
  function openCart() {
    lastFocus = document.activeElement;
    const d = $('#cart'), s = $('#scrim');
    d.hidden = false; s.hidden = false;
    requestAnimationFrame(() => { d.classList.add('on'); s.classList.add('on'); });
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('[data-close]', d).focus(), 50);
  }
  function closeCart() {
    const d = $('#cart'), s = $('#scrim');
    if (d.hidden) return;
    d.classList.remove('on'); s.classList.remove('on');
    document.body.style.overflow = '';
    setTimeout(() => { d.hidden = true; s.hidden = true; }, 320);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  /* ------------------------------------------------------------
     Product quick view
     ------------------------------------------------------------ */
  let currentProduct = null, modalQty = 1;
  function openProduct(id) {
    const p = byId[id]; if (!p) return;
    currentProduct = id; modalQty = Math.max(1, qty(id) || 1);
    $('#pm-img').src = p.img; $('#pm-img').alt = p.name;
    $('#pm-aisle').textContent = aisleName[p.aisle];
    $('#pm-name').textContent = p.name;
    $('#pm-unit').textContent = p.unit;
    const pr = $('#pm-price');
    pr.className = 'pm-price' + (p.was ? ' sale' : '');
    pr.innerHTML = fmt(p.price) + (p.was ? `<s><span class="sr">was </span>${fmt(p.was)}</s>` : '');
    $('#pm-desc').textContent = p.desc;
    renderModalQty();
    const m = $('#product-modal');
    if (!m.open) m.showModal();
  }
  function renderModalQty() {
    $('#pm-qty').textContent = modalQty;
    const inCart = qty(currentProduct);
    $('#pm-add').textContent = inCart ? (inCart === modalQty ? `In cart: ${inCart}` : `Update cart to ${modalQty}`) : `Add ${modalQty} to cart · ${fmt(byId[currentProduct].price * modalQty)}`;
  }
  function bindProductModal() {
    const m = $('#product-modal');
    $('#pm-stepper').addEventListener('click', e => {
      const b = e.target.closest('[data-step]'); if (!b) return;
      modalQty = Math.max(1, Math.min(99, modalQty + Number(b.dataset.step))); renderModalQty();
    });
    $('#pm-add').addEventListener('click', () => {
      const id = currentProduct;
      const was = qty(id);
      setQty(id, modalQty, { silent: true });
      m.close();
      toast(was ? `${byId[id].name}: cart updated to ${modalQty}` : `${byId[id].name} added`, 'View cart', openCart);
    });
    m.addEventListener('close', () => { currentProduct = null; });
  }

  /* ------------------------------------------------------------
     Checkout
     ------------------------------------------------------------ */
  function renderSummary() {
    const t = totals();
    $('#sum-lines').innerHTML = t.items.map(({ p, q }) =>
      `<li><img src="${p.img}" alt="" width="56" height="56"><span>${esc(p.name)}<br><span class="q">${q} × ${fmt(p.price)}</span></span><span class="pr">${fmt(p.price * q)}</span></li>`).join('');
    $('#sum-totals').innerHTML = totalsHTML(t);
    $('#co-submit').textContent = `Place order · ${fmt(t.total)}`;
  }
  function renderCheckout() {
    if (totals().count === 0) { location.hash = '#/shop'; toast('Your cart is empty. Add a few things first.'); return false; }
    const z = $('#co-zone');
    if (!z.options.length) zoneOptions(z, true);
    const pf = profile();
    if (pf) {
      if (!$('#co-name').value) $('#co-name').value = pf.name || '';
      if (!$('#co-phone').value) $('#co-phone').value = pf.phone || '';
    }
    z.value = zoneId;
    const list = availableSlots();
    const chosen = $('input[name=slot]:checked');
    const keep = chosen ? chosen.value : '';
    $('#slot-day').textContent = new Date().getHours() < WSB.sameDayCutoff
      ? 'Order before 2pm for a slot today.' : 'Same-day slots have closed for today. Tomorrow is open.';
    $('#co-slots').innerHTML = list.map((s, i) => {
      const v = `${s.day}|${s.id}`;
      return `<label class="slot"><input type="radio" name="slot" value="${v}" ${s.ok ? '' : 'disabled'} ${keep === v ? 'checked' : ''}><span>${s.day}<small>${s.label}</small></span></label>`;
    }).join('');
    if (!$('input[name=slot]:checked')) { const f = $('input[name=slot]:not(:disabled)'); if (f) f.checked = true; }
    renderSummary();
    return true;
  }
  const phoneOK = v => /^(\+?234|0)[789][01]\d{8}$/.test(v.replace(/[\s-]/g, ''));
  function bindCheckout() {
    $('#co-zone').addEventListener('change', e => { if (e.target.value) { zoneId = e.target.value; store.set('wsb-zone', zoneId); renderCart(); } });
    const form = $('#co-form');
    const setErr = (id, msg) => {
      const f = $('#' + id), e = $('#' + id + '-err');
      if (msg) { f && f.setAttribute('aria-invalid', 'true'); e.textContent = msg; }
      else { f && f.removeAttribute('aria-invalid'); e.textContent = ''; }
      return !msg;
    };
    form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) setErr(e.target.id, ''); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = id => $('#' + id).value.trim();
      const ok = [
        setErr('co-name', v('co-name').length < 2 ? 'Please enter your full name.' : ''),
        setErr('co-phone', !phoneOK(v('co-phone')) ? 'Enter a Nigerian mobile number, for example 0803 123 4567.' : ''),
        setErr('co-email', v('co-email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('co-email')) ? 'That email address doesn’t look complete.' : ''),
        setErr('co-address', v('co-address').length < 5 ? 'Please enter the house number and street.' : ''),
        setErr('co-zone', !v('co-zone') ? 'Choose the area we are delivering to.' : ''),
        setErr('co-slot', !$('input[name=slot]:checked') ? 'Choose a delivery slot.' : '')
      ];
      if (ok.includes(false)) {
        const first = $('[aria-invalid=true]', form) || $('#co-slots input');
        first && first.focus();
        return;
      }
      const t = totals();
      const [day, slotId] = $('input[name=slot]:checked').value.split('|');
      const order = {
        no: 'WSB-' + String(Date.now()).slice(-6),
        name: v('co-name'), phone: v('co-phone'), address: v('co-address'), landmark: v('co-landmark'),
        zone: t.zone.name, slot: `${day}, ${slots.find(s => s.id === slotId).label}`,
        pay: form.pay.value, items: t.items.map(({ p, q }) => ({ name: p.name, q, price: p.price })),
        subtotal: t.subtotal, saving: t.saving, delivery: t.delivery, total: t.total, count: t.count
      };
      store.set('wsb-last-order', order);
      if (!profile()) store.set('wsb-profile', { name: order.name, phone: order.phone, zone: zoneId });
      cart = {}; store.set('wsb-cart', cart); renderCart();
      form.reset();
      products.forEach(p => syncBuyControls(p.id));
      location.hash = '#/order';
    });
  }
  function renderOrder() {
    const o = store.get('wsb-last-order', null);
    if (!o) { location.hash = '#/'; return false; }
    const payText = {
      delivery: 'Pay the rider by card or transfer when your order arrives.',
      transfer: `Transfer <strong>${fmt(o.total)}</strong> to WSB Supermarket Ltd, account 0123456789 (sample bank details), with <strong>${o.no}</strong> as the reference.`,
      card: 'In the live store you would now continue to a secure payment page to pay by card.'
    }[o.pay];
    $('#order-body').innerHTML = `
      <p class="hint" style="margin-top:10px">We’ll text ${esc(o.phone)} when your rider is on the way.</p>
      <dl class="order-meta">
        <dt>Order</dt><dd>${o.no}</dd>
        <dt>Name</dt><dd>${esc(o.name)}</dd>
        <dt>Deliver to</dt><dd>${esc(o.address)}, ${esc(o.zone)}${o.landmark ? ` (${esc(o.landmark)})` : ''}</dd>
        <dt>Slot</dt><dd>${o.slot}</dd>
      </dl>
      <p class="order-pay">${payText}</p>
      <ul class="r-lines">${o.items.map(i => `<li><span class="nm">${i.q} × ${esc(i.name)}</span><span class="pr">${fmt(i.price * i.q)}</span></li>`).join('')}</ul>
      <div class="r-dots" aria-hidden="true"></div>
      <dl class="totals">
        <dt>Subtotal</dt><dd>${fmt(o.subtotal)}</dd>
        ${o.saving ? `<dt class="saving">You saved</dt><dd class="saving">${fmt(o.saving)}</dd>` : ''}
        <dt>Delivery</dt><dd>${o.delivery ? fmt(o.delivery) : 'Free'}</dd>
        <dt class="grand">Total</dt><dd class="grand">${fmt(o.total)}</dd>
      </dl>`;
    return true;
  }

  /* ------------------------------------------------------------
     Account (saved details)
     ------------------------------------------------------------ */
  function bindAccount() {
    const m = $('#account-modal');
    zoneOptions($('#acc-zone'));
    const label = () => { const p = profile(); $('#account-label').textContent = p && p.name ? p.name.split(' ')[0] : 'Account'; };
    label();
    $('#account-btn').addEventListener('click', () => {
      const p = profile() || {};
      $('#acc-name').value = p.name || ''; $('#acc-phone').value = p.phone || ''; $('#acc-zone').value = p.zone || zoneId;
      m.showModal();
    });
    $('#acc-form').addEventListener('submit', e => {
      e.preventDefault();
      const p = { name: $('#acc-name').value.trim(), phone: $('#acc-phone').value.trim(), zone: $('#acc-zone').value };
      store.set('wsb-profile', p); zoneId = p.zone; store.set('wsb-zone', zoneId);
      $('#hero-zone').value = zoneId; $('#hero-zone').dispatchEvent(new Event('change'));
      label(); m.close(); toast('Your details are saved on this device.');
    });
    $('#acc-forget').addEventListener('click', () => {
      try { localStorage.removeItem('wsb-profile'); } catch { }
      label(); m.close(); toast('Your saved details are cleared.');
    });
  }

  /* ------------------------------------------------------------
     Help and policy pages
     ------------------------------------------------------------ */
  const info = {
    delivery: ['Delivery', `<p>We deliver every day across the Ibadan areas below, from 9am to 7pm in two-hour slots. Order before 2pm for a slot the same day.</p>
      <ul>${zones.map(z => `<li>${z.name}: ${fmt(z.fee)}</li>`).join('')}</ul>
      <p>Delivery is free on orders over ${fmt(WSB.freeDeliveryOver)}. Chilled and frozen items travel in insulated bags.</p>`],
    returns: ['Returns and refunds', `<p>Check your order with the rider. If anything is damaged, past its date or not what you chose, hand it back and we refund it to you, or replace it on your next delivery.</p>
      <p>Spotted something later? Message us within 48 hours with your order number and a photo, and we refund it within three working days.</p>`],
    faq: ['Questions', `<h3>Are online prices the same as in store?</h3><p>Yes. Shelf prices, with no service charge.</p>
      <h3>What if an item is out of stock?</h3><p>Your shopper calls you to agree a swap, or leaves it out and you aren't charged for it.</p>
      <h3>Can I change my order?</h3><p>Yes, until your shopper starts picking it, usually two hours before your slot.</p>
      <h3>Do I need an account?</h3><p>No. You can save your details on this device to make checkout quicker.</p>`],
    contact: ['Contact us', `<p>We answer every day from 7am to 10pm.</p>
      <ul><li>Phone: <a href="tel:+2347009720000">+234 700 972 0000</a></li><li>WhatsApp: <a href="https://wa.me/2347009720000" target="_blank" rel="noopener">message us</a></li>
      <li>Email: <a href="mailto:hello@wsbsupermarket.ng">hello@wsbsupermarket.ng</a></li><li>Store: 12 Awolowo Avenue, Old Bodija, Ibadan</li></ul>`],
    privacy: ['Privacy', `<p>We use your name, phone number and address only to deliver your order and contact you about it. We never sell your details.</p>
      <p>Details you save in this prototype stay in your browser on this device and can be cleared at any time from Account.</p>`],
    terms: ['Terms of sale', `<p>Prices include VAT and may change before you place your order. Weighed items such as meat may vary slightly; you pay for the weight delivered.</p>
      <p>Offers run until the date shown or while stocks last. Alcohol and tobacco are not sold online.</p>`],
    credits: ['Photo credits', '']
  };
  function openInfo(key) {
    const [title, body] = info[key];
    $('#info-title').textContent = title;
    $('#info-body').innerHTML = key === 'credits'
      ? `<p>Product and market photographs in this prototype are openly licensed images from Wikimedia Commons, rawpixel and Flickr. They show the kind of product, not WSB stock, and will be replaced with WSB's own product photography.</p><ul>${(window.WSB_CREDITS || []).map(c =>
        `<li>“${esc(c.title)}” by ${esc(c.creator || 'unknown')}, <a href="${c.licenseUrl}" target="_blank" rel="noopener">${esc(c.license)}</a>, via <a href="${c.page}" target="_blank" rel="noopener">${esc(c.via)}</a></li>`).join('')}</ul>`
      : body;
    $('#info-modal').showModal();
  }

  /* ------------------------------------------------------------
     Toast
     ------------------------------------------------------------ */
  let toastT;
  function toast(msg, action, fn) {
    const t = $('#toast');
    t.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button type="button">${action}</button>` : '');
    if (action) $('button', t).addEventListener('click', () => { t.classList.remove('on'); fn(); });
    t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3800);
  }

  /* ------------------------------------------------------------
     Router
     ------------------------------------------------------------ */
  let currentView = 'home';
  function route() {
    const h = location.hash || '#/';
    let view = 'home', anchor = null;
    if (h.startsWith('#/shop')) view = 'shop';
    else if (h.startsWith('#/checkout')) view = 'checkout';
    else if (h.startsWith('#/order')) view = 'order';
    else if (!h.startsWith('#/')) anchor = h.slice(1);

    if (view === 'shop') {
      const p = new URLSearchParams(h.split('?')[1] || '');
      Object.assign(shop, { aisle: p.get('aisle') || '', band: p.get('price') || '', offers: p.get('offers') === '1', q: p.get('q') || '', sort: p.get('sort') || 'featured' });
      renderShop();
    }
    if (view === 'checkout' && !renderCheckout()) return;
    if (view === 'order' && !renderOrder()) return;

    const changed = view !== currentView;
    currentView = view;
    $$('.view').forEach(v => { v.hidden = v.dataset.view !== view; });
    $$('.nav-links a').forEach(a => a.toggleAttribute('aria-current', view === 'shop' && a.getAttribute('href') === '#/shop'));
    closeCart();
    $$('dialog[open]').forEach(d => d.close());

    if (anchor) {
      const el = document.getElementById(anchor);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: changed ? 'instant' : 'smooth' }));
    } else if (changed || view !== 'shop') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (changed && view !== 'home') {
      const h1 = $(`[data-view="${view}"] h1`); h1 && h1.setAttribute('tabindex', '-1'); h1 && h1.focus({ preventScroll: true });
    }
    document.title = { home: 'WSB Supermarket — Groceries delivered across Ibadan', shop: `${$('#shop-title').textContent} — WSB Supermarket`, checkout: 'Checkout — WSB Supermarket', order: 'Order placed — WSB Supermarket' }[view];
    requestAnimationFrame(tearAll);
  }

  /* ------------------------------------------------------------
     Torn receipt edges (clip-path, recomputed on resize)
     ------------------------------------------------------------ */
  function tear(el) {
    const mode = el.dataset.tear, w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    const t = 18, d = 9, n = Math.max(4, Math.round(w / t)), step = w / n;
    const pts = [];
    if (mode === 'top' || mode === 'both') { for (let i = 0; i <= n; i++) pts.push(`${(i * step).toFixed(1)}px ${i % 2 ? 0 : d}px`); }
    else { pts.push('0 0', `${w}px 0`); }
    if (mode === 'bottom' || mode === 'both') { for (let i = n; i >= 0; i--) pts.push(`${(i * step).toFixed(1)}px ${i % 2 ? h : h - d}px`); }
    else { pts.push(`${w}px ${h}px`, `0 ${h}px`); }
    el.style.clipPath = `polygon(${pts.join(',')})`;
  }
  const ro = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => tear(e.target))) : null;
  function tearAll() { $$('[data-tear]').forEach(el => { tear(el); ro && ro.observe(el); }); }

  /* ------------------------------------------------------------
     Entrances
     ------------------------------------------------------------ */
  const io = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); e.target.classList.remove('pre'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' })
    : null;
  function observe(els) {
    els.forEach(el => { if (io) io.observe(el); else { el.classList.add('in'); el.classList.remove('pre'); } });
  }
  function staggerReveals() {
    // Within each section, heading then text then picture, 70ms apart.
    $$('section, .promo').forEach(sec => $$('[data-reveal]', sec).forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`)));
    observe($$('[data-reveal], .aisle, .slip'));
  }

  /* ------------------------------------------------------------
     Global events
     ------------------------------------------------------------ */
  function bindGlobal() {
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-add],[data-inc],[data-dec],[data-remove],[data-open],[data-info],[data-close]');
      if (!t) return;
      if (t.dataset.add) setQty(t.dataset.add, qty(t.dataset.add) + 1);
      else if (t.dataset.inc) setQty(t.dataset.inc, qty(t.dataset.inc) + 1, { silent: true });
      else if (t.dataset.dec) setQty(t.dataset.dec, qty(t.dataset.dec) - 1);
      else if (t.dataset.remove) {
        const p = byId[t.dataset.remove], q = qty(p.id);
        setQty(p.id, 0);
        toast(`${p.name} removed`, 'Undo', () => setQty(p.id, q, { silent: true }));
        const first = $('#cart [data-dec]') || $('#cart [data-close]'); first && first.focus();
      }
      else if (t.dataset.open) { e.preventDefault(); openProduct(t.dataset.open); }
      else if (t.dataset.info) openInfo(t.dataset.info);
      else if (t.hasAttribute('data-close')) {
        const dlg = t.closest('dialog');
        if (dlg) dlg.close(); else closeCart();
      }
    });
    $('#cart-btn').addEventListener('click', openCart);
    $('#scrim').addEventListener('click', closeCart);
    $('#to-checkout').addEventListener('click', () => closeCart());
    // Close dialogs by clicking the backdrop
    $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
    // Drawer keyboard: Escape closes, Tab stays inside
    $('#cart').addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeCart(); return; }
      if (e.key !== 'Tab') return;
      const f = $$('button, a[href], input, select', $('#cart')).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    // Nav state on scroll
    const nav = $('.nav');
    addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });
    addEventListener('hashchange', route);
  }

  /* ------------------------------------------------------------
     Start
     ------------------------------------------------------------ */
  renderHome();
  bindShop();
  bindSearch();
  bindProductModal();
  bindCheckout();
  bindAccount();
  bindGlobal();
  renderCart();
  route();
  staggerReveals();
  if (document.fonts) document.fonts.ready.then(tearAll);
})();
