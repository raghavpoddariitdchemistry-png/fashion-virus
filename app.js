// Fashion Virus — Interactive Application Controller
(function () {
  const THEME_KEY = 'fv_theme_pref_v1';
  let state = loadStoreState();

  // Active UI Filters
  let activeTab = 'discover';
  let activeVibe = 'all';
  let catalogCat = 'All';
  let catalogSize = 'ALL';
  let catalogSearch = '';
  let catalogSort = 'featured';
  let storyFilter = 'All';
  let selectedRating = 5;
  let adminTimeframe = '30d';
  let adminOrderFilter = 'All';

  // Track chosen size per product card
  const chosenSizes = {};
  state.products.forEach(p => {
    chosenSizes[p.id] = p.sizes[1] || p.sizes[0] || 'M';
  });

  // ==================== THEME MANAGER (LIGHT GRAY / DARK / ACCORDING TO COMPUTER) ====================
  const colorMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function applyTheme(choice, announce = false) {
    try {
      localStorage.setItem(THEME_KEY, choice);
    } catch (e) {}

    const resolved = choice === 'system'
      ? (colorMedia && colorMedia.matches ? 'dark' : 'light')
      : choice;

    document.documentElement.setAttribute('data-theme', choice);
    document.documentElement.setAttribute('data-resolved-theme', resolved);

    document.querySelectorAll('[data-theme-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeChoice === choice);
    });

    if (announce) {
      const label = choice === 'system'
        ? `AUTO THEME (COMPUTER: ${resolved.toUpperCase()})`
        : choice === 'light'
          ? 'LIGHT GRAY THEME ACTIVE'
          : 'DARK THEME ACTIVE';
      showToast(label);
    }
  }

  let savedTheme = 'system';
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || 'system';
  } catch (e) {}
  applyTheme(savedTheme, false);

  if (colorMedia && colorMedia.addEventListener) {
    colorMedia.addEventListener('change', () => {
      let current = 'system';
      try { current = localStorage.getItem(THEME_KEY) || 'system'; } catch (e) {}
      if (current === 'system') applyTheme('system', false);
    });
  }

  document.querySelectorAll('[data-theme-choice]').forEach(btn => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeChoice, true));
  });

  // ==================== SMOOTH SCROLL REVEAL & SCROLL PROGRESS ====================
  let revealObserver = null;
  function initScrollReveal() {
    const blocks = document.querySelectorAll('.reveal-block');
    if (typeof IntersectionObserver === 'undefined') {
      blocks.forEach(b => b.classList.add('is-visible'));
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -20px 0px' });
    blocks.forEach(b => {
      if (!b.classList.contains('is-visible')) {
        revealObserver.observe(b);
      }
    });
  }

  // rAF-throttled scroll progress bar
  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    const raf = window.requestAnimationFrame || (fn => setTimeout(fn, 16));
    raf(() => {
      const bar = document.getElementById('scrollProgressBar');
      if (bar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        bar.style.width = pct + '%';
      }
      scrollTicking = false;
    });
  }, { passive: true });

  // Subtle hero sticker mouse parallax
  const heroPortraitCol = document.querySelector('.hero-right-portrait-col');
  const floatingSticker = document.querySelector('.floating-sticker');
  if (heroPortraitCol && floatingSticker) {
    heroPortraitCol.addEventListener('mousemove', e => {
      const rect = heroPortraitCol.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
      floatingSticker.style.transform = `translate(${dx}px, ${dy}px) rotate(-1deg)`;
    });
    heroPortraitCol.addEventListener('mouseleave', () => {
      floatingSticker.style.transform = '';
    });
  }

  // ==================== HELPERS ====================
  function showToast(message) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3000);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function persistAndRefresh() {
    saveStoreState(state);
    updateGlobalBadges();
  }

  function pulseBadge(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('badge-pop');
    void el.offsetWidth;
    el.classList.add('badge-pop');
  }

  function updateGlobalBadges() {
    const cartCount = state.cart.reduce((s, i) => s + i.qty, 0);
    document.getElementById('cartBadge').textContent = cartCount;
    document.getElementById('wishlistBadge').textContent = state.wishlist.length;
    document.getElementById('navCollectionCount').textContent = state.products.length;
    document.getElementById('navStoriesCount').textContent = state.stories.length;
  }

  // ==================== TAB NAVIGATION ====================
  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.tab-view').forEach(view => {
      view.classList.toggle('active', view.id === `tab-${tabName}`);
    });
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.getElementById('mobileNav').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    initScrollReveal();

    if (tabName === 'admin' && state.adminUnlocked) {
      renderAdminView();
    }
  }

  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-tab-link]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      switchTab(link.dataset.tabLink);
    });
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('mobileNav').classList.toggle('open');
  });

  document.getElementById('scrollToSuggestionsBtn').addEventListener('click', () => {
    document.getElementById('buyerSuggestionsSection').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('heroNewArrivalsBtn').addEventListener('click', () => {
    document.getElementById('buyerSuggestionsSection').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('copyAddressBtn').addEventListener('click', () => {
    const addr = 'Fashion Virus Flagship, Shop G-14, Main Market, Sector 18, Noida, GB Nagar, UP 201301';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(addr).catch(() => {});
    }
    showToast('COPIED SECTOR 18 NOIDA STORE ADDRESS!');
  });

  document.getElementById('toggleMapModalBtn').addEventListener('click', () => {
    document.getElementById('mapModal').hidden = false;
  });
  document.getElementById('closeMapModal').addEventListener('click', () => {
    document.getElementById('mapModal').hidden = true;
  });
  document.getElementById('mapModal').addEventListener('click', e => {
    if (e.target.id === 'mapModal') e.target.hidden = true;
  });

  document.getElementById('newsletterForm').addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('newsletterEmail').value.trim();
    if (!email) return;
    e.target.reset();
    showToast(`VIP DROP ALERTS ACTIVE FOR ${email.toUpperCase()}`);
  });

  // ==================== BUYER SUGGESTIONS (ASYMMETRIC BENTO) ====================
  function renderBentoCard(p, isFeatured = false, idx = 0) {
    const selSize = chosenSizes[p.id] || 'M';
    return `
      <article class="bento-card stagger-card ${isFeatured ? 'bento-left-feature' : ''}" style="--stagger:${idx};">
        <div class="bento-media">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" data-quickview="${p.id}" loading="lazy" decoding="async" />
          <span class="bento-tag">${escapeHTML(p.tag)}</span>
        </div>
        <div class="bento-body">
          <div class="bento-title-row">
            <h3 data-quickview="${p.id}">${escapeHTML(p.name)}</h3>
            <span class="bento-price">${formatINR(p.price)}</span>
          </div>
          <p class="bento-pitch">${escapeHTML(p.pitch)}</p>
          <div class="bento-actions">
            <div class="card-size-row" style="width:130px;">
              ${p.sizes.map(sz => `
                <button class="mini-size-btn ${sz === selSize ? 'active' : ''}" data-pick-size="${p.id}:${sz}">${sz}</button>
              `).join('')}
            </div>
            <button class="btn-acid-sm" data-quick-add="${p.id}">+ ADD TO BAG</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderSuggestions() {
    const grid = document.getElementById('suggestionsGrid');
    const pool = state.products.filter(p => p.suggested || activeVibe !== 'all');
    const filtered = activeVibe === 'all'
      ? state.products.filter(p => p.suggested).slice(0, 4)
      : pool.filter(p => p.vibes.includes(activeVibe)).slice(0, 4);

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="padding:36px;color:var(--ink-muted);">No matching picks for this vibe yet.</div>`;
      return;
    }

    const first = filtered[0];
    const rest = filtered.slice(1, 4);

    grid.innerHTML = `
      ${renderBentoCard(first, true, 0)}
      <div class="bento-right-stack">
        ${rest.map((item, i) => renderBentoCard(item, false, i + 1)).join('')}
      </div>
    `;
  }

  document.querySelectorAll('.vibe-chip[data-vibe]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.vibe-chip[data-vibe]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeVibe = chip.dataset.vibe;
      renderSuggestions();
    });
  });

  // ==================== READY TO WEAR 4-COL STRIP ====================
  function renderReadyToWear() {
    const grid = document.getElementById('readyWearGrid');
    if (!grid) return;
    const items = state.products.slice(0, 4);
    grid.innerHTML = items.map((p, idx) => renderProductCardHTML(p, idx)).join('');
  }

  // ==================== SHARED PRODUCT CARD HTML ====================
  function renderProductCardHTML(p, idx = 0) {
    const isWish = state.wishlist.includes(p.id);
    const selectedSize = chosenSizes[p.id] || 'M';
    return `
      <article class="product-card stagger-card" style="--stagger:${idx};">
        <div class="product-thumb">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" data-quickview="${p.id}" loading="lazy" decoding="async" />
          <span class="product-tag">${escapeHTML(p.tag)}</span>
          <button class="wishlist-toggle ${isWish ? 'active' : ''}" data-wish="${p.id}" title="Save to Wishlist">
            ${isWish ? '♥' : '♡'}
          </button>
        </div>
        <div class="product-info">
          <div class="product-cat-row">
            <span>${escapeHTML(p.category)}</span>
            <span>${p.stock > 0 ? `${p.stock} IN STOCK` : 'RESTOCKING'}</span>
          </div>
          <h3 class="product-title" data-quickview="${p.id}">${escapeHTML(p.name)}</h3>
          <div class="product-price-row">
            <span class="price-now">${formatINR(p.price)}</span>
            ${p.oldPrice ? `<span class="price-old">${formatINR(p.oldPrice)}</span>` : ''}
          </div>
          <div class="card-size-row">
            ${p.sizes.map(sz => `
              <button class="mini-size-btn ${sz === selectedSize ? 'active' : ''}" data-pick-size="${p.id}:${sz}">
                ${sz}
              </button>
            `).join('')}
          </div>
          <div class="product-card-actions">
            <button class="btn-black-sm" style="flex:1;" data-quick-add="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
              ${p.stock > 0 ? 'ADD TO BAG' : 'OUT OF STOCK'}
            </button>
            <button class="btn-outline-sm" data-quickview="${p.id}">VIEW</button>
          </div>
        </div>
      </article>
    `;
  }

  // ==================== FULL CATALOG ====================
  function renderCatalog() {
    const grid = document.getElementById('catalogGrid');
    let items = state.products.filter(p => {
      const matchCat = catalogCat === 'All' || p.category === catalogCat;
      const matchSize = catalogSize === 'ALL' || p.sizes.includes(catalogSize);
      const q = catalogSearch.trim().toLowerCase();
      const matchQ = !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.pitch.toLowerCase().includes(q);
      return matchCat && matchSize && matchQ;
    });

    if (catalogSort === 'bestselling') {
      items.sort((a, b) => b.unitsSold - a.unitsSold);
    } else if (catalogSort === 'price-asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (catalogSort === 'price-desc') {
      items.sort((a, b) => b.price - a.price);
    }

    document.getElementById('catalogShowingCount').textContent = `${items.length} ITEMS`;

    if (items.length === 0) {
      grid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:60px 20px;">
          <h3>No clothes match those filters</h3>
          <p style="color:var(--ink-muted);">Try clearing your search or selecting "All Listed Clothes".</p>
        </div>`;
      return;
    }

    grid.innerHTML = items.map((p, idx) => renderProductCardHTML(p, idx)).join('');
  }

  document.getElementById('categoryPills').addEventListener('click', e => {
    const btn = e.target.closest('.cat-pill');
    if (!btn) return;
    document.querySelectorAll('.cat-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    catalogCat = btn.dataset.cat;
    renderCatalog();
  });

  document.querySelector('.size-filter').addEventListener('click', e => {
    const btn = e.target.closest('.size-chip');
    if (!btn) return;
    document.querySelectorAll('.size-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    catalogSize = btn.dataset.size;
    renderCatalog();
  });

  let searchDebounce = null;
  document.getElementById('catalogSearch').addEventListener('input', e => {
    const val = e.target.value;
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      catalogSearch = val;
      renderCatalog();
    }, 120);
  });

  document.getElementById('catalogSort').addEventListener('change', e => {
    catalogSort = e.target.value;
    renderCatalog();
  });

  // Delegated product interactions
  document.addEventListener('click', e => {
    const sizeBtn = e.target.closest('[data-pick-size]');
    if (sizeBtn) {
      const [pid, sz] = sizeBtn.dataset.pickSize.split(':');
      chosenSizes[pid] = sz;
      renderCatalog();
      renderSuggestions();
      renderReadyToWear();
      return;
    }

    const addBtn = e.target.closest('[data-quick-add]');
    if (addBtn) {
      const pid = addBtn.dataset.quickAdd;
      const sz = chosenSizes[pid] || 'M';
      addToCart(pid, sz, 1);
      return;
    }

    const wishBtn = e.target.closest('[data-wish]');
    if (wishBtn) {
      toggleWishlist(wishBtn.dataset.wish);
      return;
    }

    const qvBtn = e.target.closest('[data-quickview]');
    if (qvBtn) {
      openProductModal(qvBtn.dataset.quickview);
      return;
    }
  });

  // ==================== QUICK VIEW MODAL ====================
  function openProductModal(productId) {
    const p = state.products.find(x => x.id === productId);
    if (!p) return;
    const modal = document.getElementById('productModal');
    const body = document.getElementById('productModalBody');
    let currentModalSize = chosenSizes[p.id] || 'M';
    let modalQty = 1;

    body.innerHTML = `
      <div class="product-modal-media">
        <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" />
      </div>
      <div class="product-modal-detail">
        <span class="kicker-pill">${escapeHTML(p.category)} • SKU ${escapeHTML(p.sku)}</span>
        <h2 style="font-family:var(--font-display);margin:0;">${escapeHTML(p.name)}</h2>
        <div class="product-price-row">
          <span class="price-now" style="font-size:1.35rem;">${formatINR(p.price)}</span>
          ${p.oldPrice ? `<span class="price-old">${formatINR(p.oldPrice)}</span>` : ''}
        </div>

        <div style="display:flex;gap:10px;align-items:center;">
          <div class="qty-controls" style="margin-top:0;border:1px solid var(--line-strong);border-radius:8px;padding:4px 8px;">
            <button type="button" class="qty-btn" id="modalQtyMinus">-</button>
            <span id="modalQtyVal" style="font-family:var(--font-mono);font-weight:700;padding:0 6px;">1</span>
            <button type="button" class="qty-btn" id="modalQtyPlus">+</button>
          </div>
          <div class="card-size-row" style="flex:1;">
            ${p.sizes.map(sz => `
              <button class="mini-size-btn ${sz === currentModalSize ? 'active' : ''}" data-modal-size="${sz}">${sz}</button>
            `).join('')}
          </div>
        </div>

        <button class="btn-acid-rect btn-block" id="modalAddBtn">ADD TO CART — ${formatINR(p.price)}</button>

        <div class="accordion-item">
          <button type="button" class="accordion-trigger" data-acc="mat">
            <span>Materials &amp; Details</span><span>⌃</span>
          </button>
          <div class="accordion-content" id="acc-mat">
            <strong>Fabric:</strong> ${escapeHTML(p.fabric || 'Heavyweight Fashion Virus Studio Standard')}<br/>
            <strong>Stock:</strong> ${p.stock} units available at Sector 18, Noida &amp; Online.
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-trigger" data-acc="desc">
            <span>Description &amp; Fit</span><span>⌄</span>
          </button>
          <div class="accordion-content" id="acc-desc" hidden>
            ${escapeHTML(p.pitch)} Relaxed contemporary silhouette designed for effortless everyday layering.
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-trigger" data-acc="pickup">
            <span>Sector 18 Noida Store Pickup</span><span>⌄</span>
          </button>
          <div class="accordion-content" id="acc-pickup" hidden>
            Available for try-on and 2-hour pickup at Shop G-14, Main Market, Sector 18, Noida, GB Nagar.
          </div>
        </div>
      </div>
    `;

    body.querySelector('#modalQtyMinus').addEventListener('click', () => {
      modalQty = Math.max(1, modalQty - 1);
      body.querySelector('#modalQtyVal').textContent = modalQty;
      body.querySelector('#modalAddBtn').textContent = `ADD TO CART — ${formatINR(p.price * modalQty)}`;
    });

    body.querySelector('#modalQtyPlus').addEventListener('click', () => {
      modalQty = Math.min(10, modalQty + 1);
      body.querySelector('#modalQtyVal').textContent = modalQty;
      body.querySelector('#modalAddBtn').textContent = `ADD TO CART — ${formatINR(p.price * modalQty)}`;
    });

    body.querySelectorAll('[data-modal-size]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentModalSize = btn.dataset.modalSize;
        chosenSizes[p.id] = currentModalSize;
        body.querySelectorAll('[data-modal-size]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderCatalog();
        renderSuggestions();
        renderReadyToWear();
      });
    });

    body.querySelectorAll('.accordion-trigger').forEach(trig => {
      trig.addEventListener('click', () => {
        const panel = body.querySelector('#acc-' + trig.dataset.acc);
        const isHidden = panel.hidden;
        panel.hidden = !isHidden;
        trig.querySelector('span:last-child').textContent = isHidden ? '⌃' : '⌄';
      });
    });

    body.querySelector('#modalAddBtn').addEventListener('click', () => {
      addToCart(p.id, currentModalSize, modalQty);
      modal.hidden = true;
    });

    modal.hidden = false;
  }

  document.getElementById('closeProductModal').addEventListener('click', () => {
    document.getElementById('productModal').hidden = true;
  });
  document.getElementById('productModal').addEventListener('click', e => {
    if (e.target.id === 'productModal') e.target.hidden = true;
  });

  // ==================== WISHLIST ====================
  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    if (idx === -1) {
      state.wishlist.push(productId);
      showToast('SAVED TO WISHLIST ♥');
    } else {
      state.wishlist.splice(idx, 1);
      showToast('REMOVED FROM WISHLIST');
    }
    persistAndRefresh();
    pulseBadge('wishlistBadge');
    renderCatalog();
    renderReadyToWear();
    renderWishlistModal();
  }

  function renderWishlistModal() {
    const body = document.getElementById('wishlistBody');
    const saved = state.products.filter(p => state.wishlist.includes(p.id));
    if (saved.length === 0) {
      body.innerHTML = `<p style="color:var(--ink-muted);text-align:center;padding:24px 0;">No saved items yet. Tap ♡ on any garment!</p>`;
      return;
    }
    body.innerHTML = saved.map(p => `
      <div class="cart-item">
        <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" />
        <div>
          <strong>${escapeHTML(p.name)}</strong>
          <div style="font-family:var(--font-mono);font-size:0.86rem;">${formatINR(p.price)}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button class="btn-acid-sm" data-quick-add="${p.id}">ADD</button>
          <button class="btn-outline-sm" data-wish="${p.id}">✕</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('openWishlistBtn').addEventListener('click', () => {
    renderWishlistModal();
    document.getElementById('wishlistModal').hidden = false;
  });
  document.getElementById('closeWishlistModal').addEventListener('click', () => {
    document.getElementById('wishlistModal').hidden = true;
  });

  // ==================== CART & CHECKOUT ====================
  function openCartDrawer() {
    document.getElementById('cartDrawer').classList.add('open');
    document.getElementById('cartBackdrop').hidden = false;
    renderCart();
  }

  function closeCartDrawer() {
    document.getElementById('cartDrawer').classList.remove('open');
    document.getElementById('cartBackdrop').hidden = true;
  }

  document.getElementById('openCartBtn').addEventListener('click', openCartDrawer);
  document.getElementById('closeCartBtn').addEventListener('click', closeCartDrawer);
  document.getElementById('cartBackdrop').addEventListener('click', closeCartDrawer);

  function addToCart(productId, size, qty = 1) {
    const prod = state.products.find(p => p.id === productId);
    if (!prod || prod.stock <= 0) {
      showToast('SORRY, CURRENTLY OUT OF STOCK.');
      return;
    }
    const totalInCartForProd = state.cart
      .filter(i => i.productId === productId)
      .reduce((s, i) => s + i.qty, 0);
    if (totalInCartForProd + qty > prod.stock) {
      showToast(`ONLY ${prod.stock} UNITS LEFT IN STOCK.`);
      return;
    }
    const existing = state.cart.find(item => item.productId === productId && item.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({ productId, size, qty });
    }
    persistAndRefresh();
    pulseBadge('cartBadge');
    renderCart();
    openCartDrawer();
    showToast(`ADDED ${prod.name.toUpperCase()} (${size})`);
  }

  function renderCart() {
    const list = document.getElementById('cartItemsList');
    const footer = document.getElementById('cartFooter');

    if (state.cart.length === 0) {
      list.innerHTML = `
        <div style="text-align:center;padding:44px 16px;color:var(--ink-muted);">
          <p style="font-size:2rem;margin:0 0 8px;">🛍️</p>
          <strong>Your Fashion Virus bag is empty</strong>
          <p style="font-size:0.84rem;">Explore buyer suggestions or the full collection to add pieces.</p>
        </div>
      `;
      footer.hidden = true;
      return;
    }

    footer.hidden = false;
    let subtotal = 0;

    list.innerHTML = state.cart.map((item, idx) => {
      const prod = state.products.find(p => p.id === item.productId);
      if (!prod) return '';
      subtotal += prod.price * item.qty;
      return `
        <div class="cart-item">
          <img src="${escapeHTML(prod.image)}" alt="${escapeHTML(prod.name)}" />
          <div>
            <strong style="font-size:0.88rem;">${escapeHTML(prod.name)}</strong>
            <div style="font-size:0.76rem;color:var(--ink-muted);">Size: ${escapeHTML(item.size)} · ${formatINR(prod.price)}</div>
            <div class="qty-controls">
              <button class="qty-btn" data-qty-delta="${idx}:-1">-</button>
              <span style="font-family:var(--font-mono);font-size:0.84rem;">${item.qty}</span>
              <button class="qty-btn" data-qty-delta="${idx}:1">+</button>
            </div>
          </div>
          <div style="text-align:right;">
            <strong style="font-family:var(--font-mono);">${formatINR(prod.price * item.qty)}</strong>
            <br />
            <button class="btn-link" style="font-size:0.72rem;color:var(--coral);margin-top:6px;" data-remove-cart="${idx}">Remove</button>
          </div>
        </div>
      `;
    }).join('');

    const shipping = subtotal >= 1999 ? 0 : 99;
    document.getElementById('cartSubtotal').textContent = formatINR(subtotal);
    document.getElementById('cartShipping').textContent = shipping === 0 ? 'FREE' : formatINR(shipping);
    document.getElementById('cartTotal').textContent = formatINR(subtotal + shipping);
  }

  document.getElementById('cartItemsList').addEventListener('click', e => {
    const qtyBtn = e.target.closest('[data-qty-delta]');
    if (qtyBtn) {
      const [idxStr, deltaStr] = qtyBtn.dataset.qtyDelta.split(':');
      const idx = Number(idxStr);
      const delta = Number(deltaStr);
      const item = state.cart[idx];
      if (item) {
        if (delta > 0) {
          const prod = state.products.find(p => p.id === item.productId);
          const totalForProd = state.cart
            .filter(i => i.productId === item.productId)
            .reduce((s, i) => s + i.qty, 0);
          if (prod && totalForProd + delta > prod.stock) {
            showToast(`MAX STOCK REACHED (${prod.stock} LEFT)`);
            return;
          }
        }
        item.qty += delta;
        if (item.qty <= 0) state.cart.splice(idx, 1);
        persistAndRefresh();
        renderCart();
      }
      return;
    }
    const remBtn = e.target.closest('[data-remove-cart]');
    if (remBtn) {
      state.cart.splice(Number(remBtn.dataset.removeCart), 1);
      persistAndRefresh();
      renderCart();
    }
  });

  document.getElementById('checkoutForm').addEventListener('submit', e => {
    e.preventDefault();
    if (state.cart.length === 0) return;

    const customer = document.getElementById('checkoutName').value.trim();
    const city = document.getElementById('checkoutCity').value.trim();
    const channel = document.getElementById('checkoutChannel').value;

    let subtotal = 0;
    const orderItems = [];
    state.cart.forEach(item => {
      const prod = state.products.find(p => p.id === item.productId);
      if (prod) {
        subtotal += prod.price * item.qty;
        prod.unitsSold += item.qty;
        prod.stock = Math.max(0, prod.stock - item.qty);
        orderItems.push({
          productId: prod.id,
          name: prod.name,
          size: item.size,
          qty: item.qty,
          price: prod.price
        });
      }
    });

    const shipping = subtotal >= 1999 ? 0 : 99;
    const total = subtotal + shipping;
    const nextNum = 2615 + Math.max(0, state.orders.length - DEFAULT_ORDERS.length);
    const newOrder = {
      id: `FV-${nextNum}`,
      customer,
      city,
      channel,
      items: orderItems,
      total,
      status: 'Processing',
      daysAgo: 0
    };

    state.orders.unshift(newOrder);
    state.cart = [];
    persistAndRefresh();

    e.target.reset();
    closeCartDrawer();
    renderCatalog();
    renderSuggestions();
    renderReadyToWear();
    if (state.adminUnlocked) renderAdminView();

    showToast(`ORDER ${newOrder.id} CONFIRMED (${formatINR(total)})!`);
  });

  // ==================== STYLE STORIES (EDITORIAL LOOKBOOK CARDS MATCHING VIDEO) ====================
  function populateStoryProductDropdown() {
    const sel = document.getElementById('storyProduct');
    sel.innerHTML = state.products.map(p => `<option value="${escapeHTML(p.name)}">${escapeHTML(p.name)}</option>`).join('');
  }

  function findProductByStoryName(name) {
    return state.products.find(p => p.name === name) || state.products[0];
  }

  function renderStories() {
    const grid = document.getElementById('storiesGrid');
    const filtered = state.stories.filter(s => {
      if (storyFilter === 'All') return true;
      if (storyFilter === '5') return s.rating === 5;
      return s.vibe === storyFilter;
    });

    const avg = state.stories.length
      ? (state.stories.reduce((sum, s) => sum + s.rating, 0) / state.stories.length).toFixed(1)
      : '5.0';
    document.getElementById('avgRatingDisplay').textContent = `${avg} ★`;
    document.getElementById('totalReviewsDisplay').textContent = `${state.stories.length}`;

    if (filtered.length === 0) {
      grid.innerHTML = `<p style="color:var(--ink-muted);">No stories in this filter yet. Be the first to share yours above!</p>`;
      return;
    }

    grid.innerHTML = filtered.map((s, idx) => {
      const prod = findProductByStoryName(s.productName);
      const stars = '★'.repeat(s.rating) + '☆'.repeat(5 - s.rating);
      return `
        <article class="editorial-story-card stagger-card" style="--stagger:${idx};">
          <div class="esc-topbar">
            <span>${escapeHTML(s.vibe.toUpperCase())}</span>
            <span>${stars} · ${escapeHTML(s.date.toUpperCase())}</span>
          </div>

          <div class="esc-header">
            <h3 class="esc-title">${escapeHTML(s.productName)}</h3>
            <div class="esc-meta">${escapeHTML(s.name)} • ${escapeHTML(s.city)}</div>
            <div class="esc-actions-row">
              <button class="esc-icon-btn ${s.likedByMe ? 'liked' : ''}" data-like-story="${s.id}">
                ${s.likedByMe ? '♥' : '♡'} LIKE (${s.likes})
              </button>
              <button class="esc-icon-btn" data-quickview="${prod.id}">
                ↗ SHOP GARMENT
              </button>
            </div>
          </div>

          <div class="esc-photo">
            <img src="${escapeHTML(prod.image)}" alt="${escapeHTML(s.productName)}" data-quickview="${prod.id}" style="cursor:pointer;" />
          </div>

          <div class="esc-body">
            <p class="esc-quote">“${escapeHTML(s.text)}”</p>
            <button class="esc-details-toggle" data-toggle-story-detail="${s.id}">
              <span>STORY &amp; GARMENT DETAILS</span>
              <span>→</span>
            </button>
            <div class="esc-details-panel" id="story-detail-${s.id}" hidden>
              <span>✦ Verified Buyer: <strong>${escapeHTML(s.name)}</strong> (${escapeHTML(s.city)})</span>
              <span>✦ Price: <strong>${formatINR(prod.price)}</strong> • ${escapeHTML(prod.category)}</span>
              <span>✦ Fabric: ${escapeHTML(prod.fabric || 'Heavyweight Fashion Virus Studio Standard')}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  const ratingLabels = {
    1: '1 / 5 — Needs Work',
    2: '2 / 5 — Okay',
    3: '3 / 5 — Good Fit',
    4: '4 / 5 — Clean Drip',
    5: '5 / 5 — Fire Fit!'
  };

  document.getElementById('starPicker').addEventListener('click', e => {
    const btn = e.target.closest('.star-btn');
    if (!btn) return;
    selectedRating = Number(btn.dataset.rate);
    document.querySelectorAll('.star-btn').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.rate) <= selectedRating);
    });
    document.getElementById('starLabel').textContent = ratingLabels[selectedRating];
  });

  document.getElementById('storyForm').addEventListener('submit', e => {
    e.preventDefault();
    const newStory = {
      id: 'st-' + Date.now(),
      name: document.getElementById('storyName').value.trim(),
      city: document.getElementById('storyCity').value.trim(),
      vibe: document.getElementById('storyVibe').value,
      productName: document.getElementById('storyProduct').value,
      rating: selectedRating,
      text: document.getElementById('storyText').value.trim(),
      date: 'Just now',
      likes: 1,
      likedByMe: true
    };
    state.stories.unshift(newStory);
    persistAndRefresh();
    e.target.reset();
    renderStories();
    showToast('YOUR STYLE STORY IS LIVE!');
  });

  document.querySelector('.story-filter-links').addEventListener('click', e => {
    const btn = e.target.closest('[data-story-filter]');
    if (!btn) return;
    document.querySelectorAll('[data-story-filter]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    storyFilter = btn.dataset.storyFilter;
    renderStories();
  });

  document.getElementById('storiesGrid').addEventListener('click', e => {
    const likeBtn = e.target.closest('[data-like-story]');
    if (likeBtn) {
      const st = state.stories.find(x => x.id === likeBtn.dataset.likeStory);
      if (!st) return;
      st.likedByMe = !st.likedByMe;
      st.likes += st.likedByMe ? 1 : -1;
      persistAndRefresh();
      renderStories();
      return;
    }

    const detailBtn = e.target.closest('[data-toggle-story-detail]');
    if (detailBtn) {
      const panel = document.getElementById('story-detail-' + detailBtn.dataset.toggleStoryDetail);
      if (panel) panel.hidden = !panel.hidden;
    }
  });

  // ==================== ADMIN PORTAL ====================
  function syncAdminAuthUI() {
    const gate = document.getElementById('adminLoginGate');
    const dash = document.getElementById('adminDashboard');
    if (state.adminUnlocked) {
      gate.hidden = true;
      dash.hidden = false;
      renderAdminView();
    } else {
      gate.hidden = false;
      dash.hidden = true;
    }
  }

  document.getElementById('adminLoginForm').addEventListener('submit', e => {
    e.preventDefault();
    const user = document.getElementById('adminUsername').value.trim();
    const pass = document.getElementById('adminPasscode').value.trim();
    const err = document.getElementById('adminLoginError');

    if (user === 'admin' && pass === 'virus2026') {
      err.hidden = true;
      state.adminUnlocked = true;
      persistAndRefresh();
      syncAdminAuthUI();
      showToast('ADMIN PORTAL UNLOCKED');
    } else {
      err.hidden = false;
    }
  });

  document.getElementById('fillDemoAdminBtn').addEventListener('click', () => {
    document.getElementById('adminUsername').value = 'admin';
    document.getElementById('adminPasscode').value = 'virus2026';
    document.getElementById('adminLoginError').hidden = true;
    state.adminUnlocked = true;
    persistAndRefresh();
    syncAdminAuthUI();
    showToast('SIGNED IN AS FASHION VIRUS ADMIN');
  });

  document.getElementById('adminLogoutBtn').addEventListener('click', () => {
    state.adminUnlocked = false;
    persistAndRefresh();
    syncAdminAuthUI();
    showToast('ADMIN PORTAL LOCKED');
  });

  document.getElementById('resetDemoDataBtn').addEventListener('click', () => {
    const keepAdmin = state.adminUnlocked;
    state = createDefaultState();
    state.adminUnlocked = keepAdmin;
    persistAndRefresh();
    renderAll();
    showToast('STORE DATA RESET TO DEFAULTS');
  });

  document.getElementById('chartTimeframeSwitch').addEventListener('click', e => {
    const btn = e.target.closest('.tf-btn');
    if (!btn) return;
    document.querySelectorAll('.tf-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    adminTimeframe = btn.dataset.tf;
    renderAdminCharts(state, adminTimeframe);
  });

  document.getElementById('adminOrderFilter').addEventListener('change', e => {
    adminOrderFilter = e.target.value;
    renderAdminOrdersTable();
  });

  function renderAdminView() {
    const totalProductRevenue = state.products.reduce((s, p) => s + p.price * p.unitsSold, 0);
    const totalOrdersCount = state.orders.length;
    const recentOrderRevenue = state.orders.reduce((s, o) => s + o.total, 0);
    const avgOrder = totalOrdersCount ? Math.round(recentOrderRevenue / totalOrdersCount) : 0;

    const sortedProducts = [...state.products].sort(
      (a, b) => (b.unitsSold * b.price) - (a.unitsSold * a.price)
    );
    const leader = sortedProducts[0];

    document.getElementById('kpiTotalSales').textContent = formatINR(totalProductRevenue);
    document.getElementById('kpiTotalOrders').textContent = `${totalOrdersCount} live (${state.products.reduce((s, p) => s + p.unitsSold, 0)} units)`;
    document.getElementById('kpiAvgOrder').textContent = formatINR(avgOrder);

    if (leader) {
      document.getElementById('kpiLeaderName').textContent = leader.name;
      document.getElementById('kpiLeaderStats').textContent =
        `${leader.unitsSold} units · ${formatINR(leader.unitsSold * leader.price)}`;

      document.getElementById('leaderSpotlight').innerHTML = `
        <div class="leader-left">
          <img src="${escapeHTML(leader.image)}" alt="${escapeHTML(leader.name)}" />
          <div>
            <span class="leader-badge">🏆 #1 LEADING PRODUCT</span>
            <h3>${escapeHTML(leader.name)}</h3>
            <p>${escapeHTML(leader.category)} • Driving highest sales across Sector 18 Noida &amp; Online drops</p>
          </div>
        </div>
        <div class="leader-metrics">
          <div>
            <small>UNITS SOLD</small>
            <strong>${leader.unitsSold}</strong>
          </div>
          <div>
            <small>PRODUCT REVENUE</small>
            <strong>${formatINR(leader.unitsSold * leader.price)}</strong>
          </div>
          <div>
            <small>STOCK LEFT</small>
            <strong>${leader.stock} pcs</strong>
          </div>
        </div>
      `;
    }

    renderAdminCharts(state, adminTimeframe);
    renderAdminOrdersTable();
  }

  function renderAdminOrdersTable() {
    const tbody = document.getElementById('adminOrdersBody');
    const filtered = state.orders.filter(o => adminOrderFilter === 'All' || o.status === adminOrderFilter);

    tbody.innerHTML = filtered.map(o => {
      const itemsText = o.items.map(i => `${i.qty}× ${i.name} (${i.size})`).join(', ');
      return `
        <tr>
          <td class="order-id-cell">#${escapeHTML(o.id)}</td>
          <td>
            <strong>${escapeHTML(o.customer)}</strong><br/>
            <small style="color:var(--ink-muted);">${escapeHTML(o.city)} · ${escapeHTML(o.channel)}</small>
          </td>
          <td style="max-width:240px;color:var(--ink-muted);font-size:0.8rem;">${escapeHTML(itemsText)}</td>
          <td style="font-family:var(--font-mono);font-weight:700;">${formatINR(o.total)}</td>
          <td>
            <select class="status-select" data-order-status="${o.id}">
              ${['Processing', 'Packed', 'Shipped', 'Delivered'].map(st => `
                <option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>
              `).join('')}
            </select>
          </td>
        </tr>
      `;
    }).join('');
  }

  document.getElementById('adminOrdersBody').addEventListener('change', e => {
    const sel = e.target.closest('[data-order-status]');
    if (!sel) return;
    const order = state.orders.find(o => o.id === sel.dataset.orderStatus);
    if (order) {
      order.status = sel.value;
      persistAndRefresh();
      showToast(`ORDER #${order.id} MARKED ${order.status.toUpperCase()}`);
    }
  });

  document.getElementById('adminAddProductForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = 'fv-' + (state.products.length + 1 + Date.now().toString().slice(-3));
    const name = document.getElementById('newProdName').value.trim();
    const category = document.getElementById('newProdCat').value;
    const price = Number(document.getElementById('newProdPrice').value);
    const stock = Number(document.getElementById('newProdStock').value);
    const vibe = document.getElementById('newProdVibe').value;
    const image = document.getElementById('newProdImage').value;

    const newProduct = {
      id,
      sku: 'FV-NEW-' + Math.floor(100 + Math.random() * 899),
      name,
      category,
      price,
      oldPrice: Math.round(price * 1.2),
      sizes: ['S', 'M', 'L', 'XL'],
      stock,
      unitsSold: 1,
      rating: 5.0,
      vibes: [vibe],
      tag: 'FRESH DROP',
      suggested: true,
      image,
      pitch: 'Newly launched directly from our Sector 18, Noida studio.',
      fabric: 'Fashion Virus Signature Studio Grade'
    };

    state.products.unshift(newProduct);
    chosenSizes[id] = 'M';
    persistAndRefresh();
    e.target.reset();
    renderAll();
    showToast(`LISTED "${name.toUpperCase()}" IN COLLECTION!`);
  });

  // Close modals/drawer cleanly on Escape key
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    document.getElementById('productModal').hidden = true;
    document.getElementById('wishlistModal').hidden = true;
    document.getElementById('mapModal').hidden = true;
    closeCartDrawer();
  });

  // ==================== INITIAL RENDER ====================
  function renderAll() {
    updateGlobalBadges();
    renderSuggestions();
    renderReadyToWear();
    renderCatalog();
    populateStoryProductDropdown();
    renderStories();
    syncAdminAuthUI();
    initScrollReveal();
  }

  renderAll();
})();
