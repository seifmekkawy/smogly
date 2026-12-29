(() => {
  // ---------- DATA (edit here) ----------
  // every product has one or more colours; each colour has a front and a back photo in img/ (4:5 portrait works best).
  // price is in EGP. cats = collections it shows up in ('new-arrivals' feeds the New arrivals sections).
  const SIZES = ['S', 'M', 'L', 'XL'];
  // products come from js/products.js (written by admin.html). Hidden products are not shown on the site.
  const ALL = window.SMOGLY_PRODUCTS || [];
  const PRODUCTS = ALL.filter((p) => !p.hidden);
  // store settings: fill these in before you launch
  const STORE = {
    fee: 70,                         // flat delivery fee in EGP
    whatsapp: '',                    // your WhatsApp number, e.g. '201012345678' (country code, no +). Customers send their payment screenshot here
    instapay: 'yourname@instapay',   // InstaPay address / link people send money to
    vodafone: '01XXXXXXXXX',         // Vodafone Cash number people send money to
  };
  const GOVS = ['Cairo', 'Giza', 'Alexandria', 'Qalyubia', 'Sharqia', 'Dakahlia', 'Gharbia', 'Monufia', 'Beheira', 'Kafr El Sheikh', 'Damietta', 'Port Said', 'Ismailia', 'Suez', 'North Sinai', 'South Sinai', 'Fayoum', 'Beni Suef', 'Minya', 'Assiut', 'Sohag', 'Qena', 'Luxor', 'Aswan', 'Red Sea', 'New Valley', 'Matrouh'];
  const BEST = 'ribcage'; // the "Our signature product" section on the home page
  const CATS = [['new-arrivals', 'New arrivals'], ['black', 'Black'], ['white', 'White'], ['heart', 'Heart prints'], ['colour', 'Colour']];
  const SLIDES = [
    { label: 'New season', title: ['New winter', 'collection 2026'], sub: ['Engineered for the streets.', 'Built for the future.'], img: 'img/heart-black-front.jpg',    href: 'collections.html?c=new-arrivals' },
    { label: 'Colour drop', title: ['Loud colours,', 'quiet confidence'], sub: ['Burgundy flames and navy panels.'],                img: 'img/flame-burgundy-front.jpg', href: 'collections.html?c=colour' },
    { label: 'Heart prints', title: ['Wear your', 'heart out'], sub: ['Ribcage and zebra hearts, front and back.'],             img: 'img/heart-white-front.jpg',    href: 'collections.html?c=heart' },
  ];

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => 'EGP ' + n.toLocaleString('en-US') + '.00';
  const byId = (id) => ALL.find((p) => p.id === id);
  const live = (id) => PRODUCTS.find((p) => p.id === id);
  const colourOf = (p, n) => p.colours.find((c) => c.n === n) || p.colours[0];
  const inCat = (p, c) => c === 'all' || p.cats.includes(c);
  const page = document.body.dataset.page;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'smogly-cart-v2';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
  const cur = (name) => (page === name || (name === 'collections' && page === 'product') ? ' aria-current="page"' : '');
  const link = (p, c) => 'product.html?p=' + p.id + (c ? '&c=' + encodeURIComponent(c) : '');
  const esc = (t) => String(t).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const card = (p) => {
    const c = p.colours[0];
    const dots = `<div class="cdots" role="radiogroup" aria-label="Colour">${p.colours.map((x, i) => `<button role="radio" aria-checked="${i === 0}" aria-label="${x.n}" data-pid="${p.id}" data-ci="${i}" style="--sw:${x.hex}"></button>`).join('')}</div>`;
    return `<article class="card"><a class="shot" href="${link(p)}" aria-label="${p.name}"><img class="f" src="${c.front}" alt="${p.name}, front" width="1000" height="1250" loading="lazy"><img class="b" src="${c.back}" alt="" width="1000" height="1250" loading="lazy"></a><h3><a href="${link(p)}">${p.name}</a></h3><p class="pr">${money(p.price)}</p>${dots}<a class="add" href="${link(p)}">Choose options</a></article>`;
  };
  // clicking a colour circle on a card swaps its photos and the colour the product page opens with
  document.addEventListener('click', (e) => {
    const d = e.target.closest('.cdots button');
    if (!d) return;
    const p = byId(d.dataset.pid), c = p.colours[+d.dataset.ci], cd = d.closest('.card');
    $$('button', d.parentNode).forEach((x) => x.setAttribute('aria-checked', x === d));
    const f = $('.f', cd), bk = $('.b', cd);
    f.src = c.front; f.alt = `${p.name} (${c.n}), front`; bk.src = c.back;
    $$('a[href^="product.html"]', cd).forEach((x) => { x.href = link(p, c.n); });
  });

  // ---------- header, footer, drawers ----------
  const logo = '<img class="logo-img" src="img/logo.png" alt="Smogly" width="1000" height="281">';
  $('#header').innerHTML = `
    <div class="ann"><a href="collections.html?c=new-arrivals">F/W 27 live · shop the new drop</a></div>
    <header class="nav" id="nav">
      <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" style="width:42px;height:42px;place-items:center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
      <a class="logo" href="index.html" aria-label="Smogly home">${logo}</a>
      <nav class="menu" id="menu" aria-label="Main">
        <a href="index.html"${cur('home')}>Home</a>
        <div class="dd"><a href="collections.html"${cur('collections')}>Collections</a>
          <div class="dd-menu">${CATS.map(([k, n]) => `<a href="collections.html?c=${k}">${n}</a>`).join('')}</div></div>
        <a href="contact.html"${cur('contact')}>Contact us</a>
        <a href="policy.html"${cur('policy')}>Exchange &amp; return policy</a>
      </nav>
      <div class="tools">
        <button id="openSearch" aria-label="Search"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="9" r="6"/><path d="m13.5 13.5 4 4"/></svg></button>
        <button id="openCart" aria-label="Cart"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 7h12l-1 10H5z"/><path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" stroke-linecap="round"/></svg><b id="cartCount">0</b></button>
      </div>
    </header>`;

  $('#footer').innerHTML = `
    <footer class="foot">
      <div class="foot-in">
        <div><a class="logo" href="index.html" style="padding:0">${logo}</a><p class="tag">Streetwear born from the clouds. Hoodies built for every day.</p></div>
        <div><h4>Main menu</h4><a href="index.html">Home</a><a href="collections.html">Collections</a><a href="contact.html">Contact us</a><a href="policy.html">Exchange &amp; return policy</a></div>
        <div><h4>Terms and policies</h4><a href="policy.html#privacy">Privacy policy</a><a href="policy.html#exchange">Exchanges</a></div>
        <div><h4>Email sign up</h4><form class="sign" id="sign"><input type="email" placeholder="Your email" aria-label="Email" required><button aria-label="Sign up">→</button></form><p class="tag" id="signNote" role="status" hidden>You're in. See you on the next drop.</p></div>
      </div>
      <div class="copy"><span>© 2026 Smogly</span><span>All rights reserved</span></div>
    </footer>
    <div class="veil" id="veil"></div>
    <aside class="drawer" id="cart" aria-label="Cart">
      <div class="d-head"><h2>Your cart</h2><button id="closeCart" aria-label="Close cart">✕</button></div>
      <div class="d-body" id="cartBody"></div>
      <div class="d-foot" id="cartFoot"><div class="sub"><span>Subtotal</span><span id="cartTotal"></span></div><a class="btn" id="checkout" href="checkout.html">Checkout <i>→</i></a></div>
    </aside>
    <aside class="drawer" id="search" aria-label="Search">
      <div class="d-head"><h2>Search</h2><button id="closeSearch" aria-label="Close search">✕</button></div>
      <div class="d-body"><form id="searchForm"><input class="s-in" id="q" type="search" placeholder="Search products" aria-label="Search products"></form></div>
    </aside>`;

  // cloud sky behind every page
  document.body.insertAdjacentHTML('afterbegin', '<div class="sky" aria-hidden="true"><i></i><i></i></div>');

  // ---------- drawers ----------
  const veil = $('#veil'), cartEl = $('#cart'), searchEl = $('#search');
  const closeAll = () => { [cartEl, searchEl, veil].forEach((e) => e.classList.remove('open')); document.body.classList.remove('lock'); };
  const open = (el) => { closeAll(); el.classList.add('open'); veil.classList.add('open'); document.body.classList.add('lock'); };
  $('#openCart').addEventListener('click', () => open(cartEl));
  $('#closeCart').addEventListener('click', closeAll);
  $('#openSearch').addEventListener('click', () => { open(searchEl); setTimeout(() => $('#q').focus(), 350); });
  $('#closeSearch').addEventListener('click', closeAll);
  veil.addEventListener('click', closeAll);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
  $('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); location.href = 'collections.html?q=' + encodeURIComponent($('#q').value.trim()); });
  $('#burger').addEventListener('click', () => {
    const on = $('#nav').classList.toggle('menu-open');
    $('#burger').setAttribute('aria-expanded', on);
    document.body.classList.toggle('lock', on);
  });

  // ---------- cart (one line per product + colour + size) ----------
  const key = (i) => [i.id, i.c, i.s].join('|');
  const renderCart = () => {
    $('#cartCount').textContent = cart.reduce((s, i) => s + i.qty, 0);
    const body = $('#cartBody');
    if (!cart.length) {
      body.innerHTML = '<p class="empty">Your cart is empty</p><a class="btn" href="collections.html">Continue shopping <i>→</i></a>';
      $('#cartFoot').hidden = true;
      return;
    }
    $('#cartFoot').hidden = false;
    body.innerHTML = cart.map((i) => {
      const p = byId(i.id), c = colourOf(p, i.c);
      return `<div class="line"><img src="${c.front}" alt=""><div><b>${p.name}</b><small>${c.n} / ${i.s}</small><span>${money(p.price)}</span><div class="qty"><button data-q="-1" data-k="${key(i)}" aria-label="Remove one">−</button><em>${i.qty}</em><button data-q="1" data-k="${key(i)}" aria-label="Add one">+</button></div></div></div>`;
    }).join('');
    $('#cartTotal').textContent = money(cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0));
  };
  const add = (item, d = 1) => {
    const it = cart.find((x) => key(x) === key(item));
    if (it) it.qty += d; else if (d > 0) cart.push({ id: item.id, c: item.c, s: item.s, qty: d });
    cart = cart.filter((x) => x.qty > 0);
    save(); renderCart();
  };
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]');
    if (!q) return;
    const [id, c, s] = q.dataset.k.split('|');
    add({ id, c, s }, +q.dataset.q);
  });
  cart = cart.filter((i) => byId(i.id) && i.c && i.s);
  renderCart();

  // ---------- footer sign up + contact form ----------
  $('#sign').addEventListener('submit', (e) => { e.preventDefault(); $('#signNote').hidden = false; e.target.reset(); });
  const cf = $('#contactForm');
  if (cf) cf.addEventListener('submit', (e) => { e.preventDefault(); $('#formNote').hidden = false; cf.reset(); });

  // ---------- product grids on the home page ----------
  $$('[data-cat]').forEach((g) => {
    g.innerHTML = PRODUCTS.filter((p) => inCat(p, g.dataset.cat)).slice(0, +g.dataset.limit || 99).map(card).join('');
  });

  // ---------- signature product (home) ----------
  const spot = $('#spotImg');
  if (spot && PRODUCTS.length) { const b = live(BEST) || PRODUCTS[0], c = b.colours[0]; spot.innerHTML = `<img src="${c.front}" alt="${b.name}, front" width="1000" height="1250" loading="lazy"><img src="${c.back}" alt="${b.name}, back" width="1000" height="1250" loading="lazy">`; $('#spotBtn').href = link(b); }

  // ---------- collections page ----------
  const grid = $('#grid');
  if (grid) {
    const params = new URLSearchParams(location.search);
    let c = params.get('c') || 'all', q = (params.get('q') || '').toLowerCase();
    const chips = $('#chips');
    chips.innerHTML = [['all', 'All']].concat(CATS).map(([k, n]) => `<button data-c="${k}">${n}</button>`).join('');
    const show = () => {
      const list = PRODUCTS.filter((p) => inCat(p, c) && (!q || p.name.toLowerCase().includes(q)));
      const label = q ? 'Results for “' + params.get('q') + '”' : (CATS.find((x) => x[0] === c) || [0, 'All products'])[1];
      $('#colTitle').textContent = label;
      $('#colCount').textContent = list.length + (list.length === 1 ? ' product' : ' products');
      grid.innerHTML = list.map(card).join('');
      $('#none').hidden = list.length > 0;
      $$('button', chips).forEach((b) => b.setAttribute('aria-pressed', !q && b.dataset.c === c));
    };
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      c = b.dataset.c; q = ''; params.delete('q');
      history.replaceState(null, '', c === 'all' ? 'collections.html' : 'collections.html?c=' + c);
      show();
    });
    show();
  }

  // ---------- product page ----------
  const pdp = $('#pdp');
  if (pdp && PRODUCTS.length) {
    const params = new URLSearchParams(location.search);
    const p = live(params.get('p')) || PRODUCTS[0];
    const sizes = p.sizes && p.sizes.length ? p.sizes : SIZES;
    let ci = Math.max(0, p.colours.findIndex((x) => x.n === params.get('c'))), size = sizes.includes('M') ? 'M' : sizes[0], qty = 1, view = 0;
    document.title = p.name + ' · Smogly';
    const chev = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    const draw = () => {
      const f = document.activeElement;
      const sel = f && pdp.contains(f) ? ['data-c', 'data-s', 'data-v', 'data-n', 'data-d'].filter((a) => f.hasAttribute(a)).map((a) => `[${a}="${f.getAttribute(a)}"]`)[0] : '';
      const c = p.colours[ci], imgs = [c.front, c.back], names = ['front', 'back'];
      pdp.innerHTML = `
        <div class="gal">
          <div class="thumbs">${imgs.map((s, i) => `<button data-v="${i}" aria-pressed="${i === view}" aria-label="Show ${names[i]}"><img src="${s}" alt=""></button>`).join('')}</div>
          <div class="main-img"><img src="${imgs[view]}" alt="${p.name} (${c.n}), ${names[view]}" width="1000" height="1250">
            <button class="arrow l" data-d="-1" aria-label="Previous photo">${chev('M14.5 5l-7 7 7 7')}</button>
            <button class="arrow r" data-d="1" aria-label="Next photo">${chev('M9.5 5l7 7-7 7')}</button></div>
        </div>
        <div class="info">
          <h1>${p.name}</h1>
          <p class="pr big">${money(p.price)}</p>
          <div class="opt"><span class="lab">Colour · <b>${c.n}</b></span>
            <div class="swatch-row" role="radiogroup" aria-label="Colour">${p.colours.map((x, i) => `<button role="radio" aria-checked="${i === ci}" aria-label="${x.n}" data-c="${i}" style="--sw:${x.hex}"></button>`).join('')}</div></div>
          <div class="opt"><span class="lab">Size · <b>${size}</b></span>
            <div class="size-row">${sizes.map((s) => `<button data-s="${s}" aria-pressed="${s === size}">${s}</button>`).join('')}</div></div>
          <div class="buyrow">
            <div class="qty big"><button data-n="-1" aria-label="Less">−</button><em>${qty}</em><button data-n="1" aria-label="More">+</button></div>
            <button class="btn" id="addBtn">Add to cart</button></div>
          <button class="btn alt" id="buyNow">Buy it now</button>
          <p class="desc">${p.desc}</p>
        </div>`;
      if (sel) { const t = pdp.querySelector(sel); if (t) t.focus(); }
    };
    const toCart = (now) => { add({ id: p.id, c: p.colours[ci].n, s: size }, qty); if (now) location.href = 'checkout.html'; else open(cartEl); };
    pdp.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.c !== undefined) {
        ci = +b.dataset.c; view = 0;
        history.replaceState(null, '', `product.html?p=${p.id}&c=${encodeURIComponent(p.colours[ci].n)}`);
      } else if (b.dataset.s) size = b.dataset.s;
      else if (b.dataset.v !== undefined) view = +b.dataset.v;
      else if (b.dataset.d) view = (view + 1) % 2;
      else if (b.dataset.n) qty = Math.max(1, qty + +b.dataset.n);
      else if (b.id === 'addBtn' || b.id === 'buyNow') return toCart(b.id === 'buyNow');
      else return;
      draw();
    });
    draw();
    const rel = $('#related');
    if (rel) rel.innerHTML = PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4).map(card).join('');
  }

  // ---------- checkout page ----------
  const co = $('#co');
  if (co) {
    const orderLines = () => cart.map((i) => ({ p: byId(i.id), c: colourOf(byId(i.id), i.c), s: i.s, qty: i.qty }));
    const subtotal = () => orderLines().reduce((t, l) => t + l.p.price * l.qty, 0);
    const waShown = () => (STORE.whatsapp ? '+' + STORE.whatsapp : '01XXXXXXXXX');
    const summary = (lines, sub, fee) => `<div class="sum-lines">${lines.map((l) => `<div class="sum-line"><img src="${l.c.front}" alt=""><div><b>${l.p.name}</b><small>${l.c.n} / ${l.s} · Qty ${l.qty}</small></div><span>${money(l.p.price * l.qty)}</span></div>`).join('')}</div>
      <div class="sum-row"><span>Subtotal</span><span>${money(sub)}</span></div>
      <div class="sum-row"><span>Delivery</span><span>${money(fee)}</span></div>
      <div class="sum-row total"><span>Total</span><span>${money(sub + fee)}</span></div>`;
    const payInfo = {
      cod: { name: 'Cash on delivery', short: 'Pay in cash when your order arrives.', online: false },
      instapay: { name: 'InstaPay', short: 'Transfer the total, then send us a screenshot.', online: true, to: () => STORE.instapay },
      vodafone: { name: 'Vodafone Cash', short: 'Send the total, then send us a screenshot.', online: true, to: () => STORE.vodafone },
    };
    const renderCo = () => {
      if (!cart.length) { co.innerHTML = '<div class="co-empty"><p class="empty">Your cart is empty</p><a class="btn" href="collections.html">Continue shopping <i>→</i></a></div>'; return; }
      const sub = subtotal(), total0 = sub + STORE.fee;
      co.innerHTML = `
        <form class="co-form" id="coForm" autocomplete="on">
          <fieldset><legend>Contact details</legend>
            <label>Full name<input name="name" type="text" autocomplete="name" placeholder="Your full name" required></label>
            <div class="two"><label>Mobile number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="01012345678" pattern="01[0125][0-9]{8}" title="Egyptian mobile number, for example 01012345678" required></label>
            <label><span>Email <em>(optional)</em></span><input name="email" type="email" autocomplete="email" placeholder="name@example.com"></label></div></fieldset>
          <fieldset><legend>Delivery address</legend>
            <div class="two"><label>Governorate<select name="gov" required><option value="">Select governorate</option>${GOVS.map((g) => `<option>${g}</option>`).join('')}</select></label>
            <label>City / area<input name="city" type="text" autocomplete="address-level2" placeholder="For example Nasr City" required></label></div>
            <label>Street address<input name="addr" type="text" autocomplete="address-line1" placeholder="Street name and building number" required></label>
            <label><span>Apartment, floor or landmark <em>(optional)</em></span><input name="extra" type="text" autocomplete="address-line2" placeholder="Apartment 5, floor 2, next to the pharmacy"></label></fieldset>
          <fieldset><legend>Payment method</legend>
            <div class="pays" role="radiogroup" aria-label="Payment method">
              ${Object.entries(payInfo).map(([k, v], i) => `<label class="pay"><input type="radio" name="pay" value="${k}"${i ? '' : ' checked'}><span><b>${v.name}</b><small>${v.short}</small></span></label>`).join('')}
            </div>
            <div class="payhelp" id="payHelp" hidden>
              <ol class="steps">
                <li>Send <b>${money(total0)}</b> to <b id="payTo"></b> on <span id="payName"></span>.</li>
                <li>Send a screenshot of the transfer to <b>${waShown()}</b> on WhatsApp.</li>
                <li>We confirm your order as soon as we see it.</li>
              </ol>
              <p class="small">You will get a button for this after you place the order.</p>
            </div></fieldset>
          <button class="btn place" type="submit">Place order · ${money(total0)}</button>
        </form>
        <aside class="co-sum" aria-label="Order summary"><h2>Order summary</h2>${summary(orderLines(), sub, STORE.fee)}</aside>`;
      const form = $('#coForm'), help = $('#payHelp');
      const syncPay = () => {
        const v = payInfo[form.pay.value];
        help.hidden = !v.online;
        if (v.online) { $('#payTo').textContent = v.to(); $('#payName').textContent = v.name; }
      };
      form.addEventListener('change', syncPay); syncPay();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(form));
        const lines = orderLines(), sub2 = subtotal(), total = sub2 + STORE.fee, v = payInfo[f.pay];
        const no = 'SM' + String(Date.now()).slice(-6);
        const where = [f.addr, f.extra, f.city, f.gov].filter(Boolean).join(', ');
        const order = { no, at: new Date().toISOString(), customer: f, items: cart, subtotal: sub2, fee: STORE.fee, total };
        try { const all = JSON.parse(localStorage.getItem('smogly-orders') || '[]'); all.push(order); localStorage.setItem('smogly-orders', JSON.stringify(all)); } catch (err) {}
        const details = [`Order ${no}`, `Name: ${f.name}`, `Phone: ${f.phone}`, `Address: ${where}`,
          ...lines.map((l) => `- ${l.p.name} (${l.c.n}, ${l.s}) x${l.qty} = ${money(l.p.price * l.qty)}`),
          `Delivery: ${money(STORE.fee)}`, `Total: ${money(total)}`, `Payment: ${v.name}`].join('\n');
        const msg = (v.online ? `Hi Smogly, I paid for order ${no} with ${v.name}. My payment screenshot is attached.\n\n` : 'Hi Smogly, I just placed an order.\n\n') + details;
        cart = []; save(); renderCart();
        const wa = STORE.whatsapp ? `<a class="btn" href="https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${v.online ? 'Send payment screenshot' : 'Send order details'} on WhatsApp <i>→</i></a>` : '';
        co.innerHTML = `<div class="done"><span class="chip">Order placed</span><h2>Thank you, ${esc(f.name.split(' ')[0])}!</h2>
          <p>Your order number is <b>${no}</b>. We will deliver to ${esc(where)} and contact you on ${esc(f.phone)}.</p>
          ${v.online
            ? `<div class="next"><b>One more step to confirm your order</b><ol class="steps"><li>Send <b>${money(total)}</b> to <b>${esc(v.to())}</b> on ${v.name}.</li><li>Send a screenshot of the transfer to <b>${waShown()}</b> on WhatsApp, with your order number <b>${no}</b>.</li><li>We confirm your order and ship it.</li></ol></div>`
            : `<p class="next">Please keep <b>${money(total)}</b> in cash ready for the courier.</p>`}
          <div class="co-sum solo">${summary(lines, sub2, STORE.fee)}</div>
          <div class="done-btns">${wa}<a class="btn alt" href="index.html">Back to shop</a></div></div>`;
        scrollTo(0, 0);
      });
    };
    renderCo();
  }

  // ---------- hero slider (home) ----------
  const hero = $('#hero');
  if (hero) {
    const arrow = (cls, label, d) => `<button class="arrow ${cls}" aria-label="${label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></button>`;
    hero.innerHTML = SLIDES.map((s, i) => `
      <div class="slide${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${SLIDES.length}">
        <div><span class="kicker">${s.label}</span>
          <h1>${s.title.map((t) => `<span>${t}</span>`).join('')}</h1>
          <p>${s.sub.join('<br>')}</p>
          <a class="btn" href="${s.href}">Shop now <i>→</i></a></div>
        <img src="${s.img}" alt="" width="1080" height="1350"${i ? ' loading="lazy"' : ''}>
      </div>`).join('')
      + arrow('l', 'Previous slide', 'M14.5 5l-7 7 7 7') + arrow('r', 'Next slide', 'M9.5 5l7 7-7 7')
      + `<div class="dots">${SLIDES.map((_, i) => `<button aria-label="Slide ${i + 1}"></button>`).join('')}</div>`;
    const slides = $$('.slide', hero), dots = $$('.dots button', hero);
    let k = 0, timer = 0;
    const set = (n) => {
      k = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('on', i === k));
      dots.forEach((d, i) => d.setAttribute('aria-current', i === k));
    };
    const run = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => set(k + 1), 6000); };
    $('.arrow.l', hero).addEventListener('click', () => { set(k - 1); run(); });
    $('.arrow.r', hero).addEventListener('click', () => { set(k + 1); run(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { set(i); run(); }));
    hero.addEventListener('pointerenter', () => clearInterval(timer));
    hero.addEventListener('pointerleave', run);
    addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { set(k + 1); run(); }
      if (e.key === 'ArrowLeft') { set(k - 1); run(); }
    });
    set(0); run();
  }
})();
