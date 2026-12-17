/* ═══════════════════════════════════════════════════════════════
   ECO SHOP - MAIN JAVASCRIPT
   Enhanced with dynamic features, accessibility & responsive design
   ═══════════════════════════════════════════════════════════════ */

/* STATE  */
let selectedRating = 0;
let currentQuickviewProduct = null;
let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');

/* PRODUCT DATA  */
const products = [
  {
    id: 'card-phone',
    name: 'Eco Phone',
    price: 39999,
    image: 'assets/images/phone.jpeg',
    alt: 'Eco Phone - Sustainable smartphone made from recycled materials',
    desc: 'Built with recycled aluminium and bamboo composites. 3-day battery life, zero harmful chemicals.',
    category: 'phones',
    badge: 'Best Seller'
  },
  {
    id: 'card-laptop',
    name: 'Eco Laptop',
    price: 99999,
    image: 'assets/images/laptop.jpg',
    alt: 'Eco Laptop - Energy efficient laptop with recycled parts',
    desc: 'Energy-star rated, made with 70% recycled parts. Powerful performance with a minimal footprint.',
    category: 'laptops',
    badge: 'Premium'
  },
  {
    id: 'card-speaker',
    name: 'Eco Speaker',
    price: 9999,
    image: 'assets/images/speaker.jpeg',
    alt: 'Eco Speaker - Solar charging Bluetooth speaker',
    desc: 'Solar-charging Bluetooth speaker with biodegradable cork body and 360° rich sound.',
    category: 'audio',
    badge: 'Eco Choice'
  },
  {
    id: 'card-headphones',
    name: 'Eco Headphones',
    price: 4999,
    image: 'assets/images/headphon.jpg',
    alt: 'Eco Headphones - Noise cancelling headphones from ocean plastics',
    desc: 'Premium noise-cancelling headphones made from ocean-recycled plastics. 40-hour battery.',
    category: 'audio',
    badge: 'Popular'
  }
];

const productInfo = {};
products.forEach(p => { productInfo[p.id] = { name: p.name, price: p.price }; });

/* UTILITY FUNCTIONS  */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function formatINR(amount) {
  return '₹' + amount.toLocaleString('en-IN');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle(fn, limit) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}


function pageUrl(name) {
  const inPages = location.pathname.replace(/\\/g,'/').includes('/pages/');
  if (name === 'index.html') return inPages ? '../index.html' : 'index.html';
  return inPages ? name : ('pages/' + name);
}
function assetUrl(path) {
  const inPages = location.pathname.replace(/\\/g,'/').includes('/pages/');
  const clean = path.replace(/^\.\//, '');
  return inPages ? ('../' + clean) : clean;
}
/* TOAST SYSTEM */
function showToast(message, type = 'success') {
  const container = $('#toast-container');
  if (!container) return;

  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    warning: '⚠️'
  };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML = `<span class="toast-icon" aria-hidden="true">${icons[type]}</span><span>${escapeHtml(message)}</span>`;

  container.appendChild(toast);

  // Force reflow for animation
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  // Auto remove
  const duration = type === 'error' ? 4000 : 3000;
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);

  // Click to dismiss
  toast.addEventListener('click', () => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  });
}

/* CART */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
  updateCartQuickview();
  updateLoginCartPill();
}

function updateCartBadge() {
  const badge = $('#cart-badge');
  if (!badge) return;
  const cart = getCart();
  let count = 0;
  for (let i = 0; i < cart.length; i++) count += cart[i].qty;
  badge.textContent = count;
  badge.className = 'cart-badge' + (count === 0 ? ' zero' : '');

  // Animate badge
  badge.classList.remove('bump');
  void badge.offsetWidth;
  if (count > 0) badge.classList.add('bump');
}

function addToCart(name, price, qty, btn) {
  const cart = getCart();
  let found = false;
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].name === name) {
      cart[i].qty += qty;
      found = true;
      break;
    }
  }
  if (!found) cart.push({ name, price, qty });
  saveCart(cart);

  if (btn) {
    const originalText = btn.innerHTML;
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg> Added!';
    btn.classList.add('added');
    btn.disabled = true;
    showToast('🛒 ' + name + ' added to cart!');
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.classList.remove('added');
      btn.disabled = false;
    }, 1500);
  }
}

function removeFromCart(index) {
  const cart = getCart();
  if (cart[index]) {
    const name = cart[index].name;
    cart.splice(index, 1);
    saveCart(cart);
    showToast('🗑️ ' + name + ' removed from cart');
  }
}

function updateCartQty(index, newQty) {
  const cart = getCart();
  if (cart[index] && newQty > 0) {
    cart[index].qty = newQty;
    saveCart(cart);
  } else if (cart[index] && newQty <= 0) {
    removeFromCart(index);
  }
}

/* WISHLIST */
function toggleWishlist(productId) {
  const index = wishlist.indexOf(productId);
  if (index === -1) {
    wishlist.push(productId);
    showToast('❤️ Added to wishlist!');
  } else {
    wishlist.splice(index, 1);
    showToast('💔 Removed from wishlist');
  }
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  updateWishlistUI();
}

function isInWishlist(productId) {
  return wishlist.includes(productId);
}

function updateWishlistUI() {
  $$('.quickview-wishlist, .product-wishlist').forEach(btn => {
    const productId = btn.dataset.productId;
    if (productId) {
      btn.classList.toggle('active', isInWishlist(productId));
      btn.setAttribute('aria-pressed', isInWishlist(productId));
    }
  });
}

/* CART */
function updateCartQuickview() {
  const body = $('#cqv-body');
  if (!body) return;

  const cart = getCart();
  if (cart.length === 0) {
    body.innerHTML = '<div class="cqv-empty"><span>🛒</span><p>Your cart is empty.</p><a href="' + pageUrl('products.html') + '" class="btn btn-primary" style="display:inline-flex;">Browse products</a></div>';
    return;
  }

  let html = '';
  let total = 0;
  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    const line = item.price * item.qty;
    total += line;
    html += `<div class="cqv-item">
      <div class="cqv-item-info">
        <strong>${escapeHtml(item.name)}</strong>
        <div style="font-size:var(--fs-xs);color:var(--muted);margin-top:2px;">${formatINR(item.price)} × ${item.qty}</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="cqv-item-price">${formatINR(line)}</span>
        <button class="cqv-remove" onclick="removeFromCart(${i})" aria-label="Remove ${escapeHtml(item.name)}" style="background:none;border:none;color:var(--muted);cursor:pointer;padding:4px;font-size:var(--fs-lg);line-height:1;" title="Remove">✕</button>
      </div>
    </div>`;
  }
  html += `<div class="cqv-total"><span>Total</span><span>${formatINR(total)}</span></div>`;
  body.innerHTML = html;
}

function openCartQuickview() {
  const overlay = $('#cart-overlay');
  const panel = $('#cart-panel');
  if (!overlay || !panel) return;

  updateCartQuickview();
  overlay.classList.add('open');
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = 'hidden';

  // Focus management
  const closeBtn = panel.querySelector('.cqv-close');
  if (closeBtn) closeBtn.focus();

  // Trap focus
  panel._focusTrap = trapFocus(panel);
}

function closeCartQuickview() {
  const overlay = $('#cart-overlay');
  const panel = $('#cart-panel');
  if (overlay) overlay.classList.remove('open');
  if (panel) {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    if (panel._focusTrap) panel._focusTrap();
  }
  document.body.style.overflow = '';
  $('#cart-icon-link')?.focus();
}

function trapFocus(element) {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  function handleTab(e) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  }

  element.addEventListener('keydown', handleTab);
  return () => element.removeEventListener('keydown', handleTab);
}

/* PRODUCT QUICK VIEW MODAL  */
function openQuickview(product) {
  currentQuickviewProduct = product;
  const overlay = $('#quickview-overlay');
  const modal = overlay?.querySelector('.quickview-modal');
  if (!overlay || !modal) return;

  // Populate content
  $('#qv-image').src = assetUrl(product.image);
  $('#qv-image').alt = product.alt;
  $('#qv-title').textContent = product.name;
  $('#qv-price').textContent = formatINR(product.price);
  $('#qv-desc').textContent = product.desc;
  $('#qv-eco-tag').textContent = '🌱 Eco Certified';
  $('#qv-qty').value = 1;
  $('#qv-add-cart').dataset.productId = product.id;
  $('#qv-wishlist').dataset.productId = product.id;
  $('#qv-qty-minus').dataset.productId = product.id;
  $('#qv-qty-plus').dataset.productId = product.id;

  updateWishlistUI();

  overlay.style.display = 'flex';
  requestAnimationFrame(() => overlay.classList.add('open'));
  document.body.style.overflow = 'hidden';

  // Focus management
  const closeBtn = $('#quickview-close');
  if (closeBtn) closeBtn.focus();

  // Trap focus
  modal._focusTrap = trapFocus(modal);
}

function closeQuickview() {
  const overlay = $('#quickview-overlay');
  const modal = overlay?.querySelector('.quickview-modal');
  if (!overlay) return;

  overlay.classList.remove('open');
  setTimeout(() => {
    overlay.style.display = 'none';
    document.body.style.overflow = '';
    if (modal?._focusTrap) modal._focusTrap();
    $('#' + currentQuickviewProduct?.id)?.focus();
    currentQuickviewProduct = null;
  }, 300);
}

/* PRODUCT PAGE RENDERING  */
function renderFeaturedProducts() {
  const grid = document.getElementById('featured-grid');
  if (!grid) return;
  const featured = products.slice(0, 4);
  grid.innerHTML = featured.map(product => `
    <article class="product-card" id="featured-${product.id}">
      ${product.badge ? `<span class="product-badge">${escapeHtml(product.badge)}</span>` : ''}
      <div class="product-thumb">
        <img src="${assetUrl(product.image)}" alt="${escapeHtml(product.alt)}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div style="display:none;font-size:64px;">📦</div>
      </div>
      <div class="product-body">
        <h3>${escapeHtml(product.name)}</h3>
        <p class="product-desc">${escapeHtml(product.desc)}</p>
        <div class="product-meta"><span class="eco-tag">🌿 Eco Certified</span></div>
        <div class="product-price">${formatINR(product.price)}</div>
        <div class="product-actions">
          <div class="qty-box">
            <button class="qty-minus" type="button" aria-label="Decrease quantity">−</button>
            <span class="qty-count">1</span>
            <button class="qty-plus" type="button" aria-label="Increase quantity">+</button>
          </div>
          <button class="add-to-cart" type="button" data-product-id="${product.id}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  `).join('');
  // wire up cards (use product ids from data-product-id)
  grid.querySelectorAll('.product-card').forEach(card => {
    const btn = card.querySelector('.add-to-cart');
    const pid = btn?.getAttribute('data-product-id');
    const product = products.find(p => p.id === pid);
    if (!product) return;
    const qtyDisplay = card.querySelector('.qty-count');
    const minusBtn = card.querySelector('.qty-minus');
    const plusBtn = card.querySelector('.qty-plus');
    let qty = 1;
    minusBtn?.addEventListener('click', () => { if (qty > 1) { qty--; if (qtyDisplay) qtyDisplay.textContent = qty; } });
    plusBtn?.addEventListener('click', () => { qty++; if (qtyDisplay) qtyDisplay.textContent = qty; });
    btn?.addEventListener('click', () => addToCart(product.name, product.price, qty, btn));
  });
}

function renderProducts(filter = 'all', sort = 'featured', search = '') {
  const grid = document.getElementById('product-grid') || document.getElementById('products-grid');
  const noProducts = document.getElementById('no-products');
  if (!grid) return;

  let filtered = products.filter(p => {
    const matchesFilter = filter === 'all' || p.category === filter;
    const matchesSearch = search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.desc.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  switch (sort) {
    case 'price-low': filtered.sort((a, b) => a.price - b.price); break;
    case 'price-high': filtered.sort((a, b) => b.price - a.price); break;
    case 'name-az': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
    default: break;
  }

  if (filtered.length === 0) {
    grid.innerHTML = '';
    if (noProducts) noProducts.style.display = 'block';
    return;
  }

  if (noProducts) noProducts.style.display = 'none';

  grid.innerHTML = filtered.map((product, index) => `
    <article class="product-card" id="${product.id}" data-category="${product.category}" style="animation-delay:${index * 40}ms;">
      ${product.badge ? `<span class="product-badge">${escapeHtml(product.badge)}</span>` : ''}
      <div class="product-thumb">
        <img src="${assetUrl(product.image)}" alt="${escapeHtml(product.alt)}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div style="display:none;font-size:64px;align-items:center;justify-content:center;width:100%;height:100%;">📦</div>
      </div>
      <div class="product-body">
        <h3>${escapeHtml(product.name)}</h3>
        <p class="product-desc">${escapeHtml(product.desc)}</p>
        <div class="product-meta"><span class="eco-tag">🌿 Eco Certified</span></div>
        <div class="product-price">${formatINR(product.price)}</div>
        <div class="product-actions">
          <div class="qty-box">
            <button class="qty-minus" type="button" aria-label="Decrease quantity">−</button>
            <span class="qty-count">1</span>
            <button class="qty-plus" type="button" aria-label="Increase quantity">+</button>
          </div>
          <button class="add-to-cart" type="button" data-product-id="${product.id}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            Add to cart
          </button>
          <button class="quick-view-btn" type="button" data-product-id="${product.id}" aria-label="Quick view ${escapeHtml(product.name)}">Quick view</button>
        </div>
      </div>
    </article>
  `).join('');

  initProductCards();
}

function initProductCards() {
  $$('.product-card').forEach(card => {
    const productId = card.id;
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const qtyDisplay = card.querySelector('.qty-count');
    const addBtn = card.querySelector('.add-to-cart');
    const quickviewBtn = card.querySelector('.product-quickview, .quick-view-btn');
    const wishlistBtn = card.querySelector('.product-wishlist');
    const minusBtn = card.querySelector('.qty-minus');
    const plusBtn = card.querySelector('.qty-plus');

    let qty = 1;
    minusBtn?.addEventListener('click', () => { if (qty > 1) { qty--; if (qtyDisplay) qtyDisplay.textContent = qty; } });
    plusBtn?.addEventListener('click', () => { qty++; if (qtyDisplay) qtyDisplay.textContent = qty; });
    addBtn?.addEventListener('click', () => addToCart(product.name, product.price, qty, addBtn));
    quickviewBtn?.addEventListener('click', () => openQuickview(product));
    wishlistBtn?.addEventListener('click', () => {
      toggleWishlist(productId);
      wishlistBtn.classList.toggle('active', isInWishlist(productId));
      wishlistBtn.setAttribute('aria-pressed', isInWishlist(productId));
    });
  });
}

/* QUICK VIEW MODAL INTERACTIONS */
function initQuickviewModal() {
  const overlay = $('#quickview-overlay');
  const closeBtn = $('#quickview-close');
  const qtyInput = $('#qv-qty');
  const minusBtn = $('#qv-qty-minus');
  const plusBtn = $('#qv-qty-plus');
  const addBtn = $('#qv-add-cart');
  const wishlistBtn = $('#qv-wishlist');

  if (!overlay) return;

  // Close handlers
  closeBtn?.addEventListener('click', closeQuickview);
  overlay?.addEventListener('click', e => {
    if (e.target === overlay) closeQuickview();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeQuickview();
  });

  // Quantity controls
  minusBtn?.addEventListener('click', () => {
    const val = parseInt(qtyInput?.value) || 1;
    if (val > 1) qtyInput.value = val - 1;
  });

  plusBtn?.addEventListener('click', () => {
    const val = parseInt(qtyInput?.value) || 1;
    if (val < 99) qtyInput.value = val + 1;
  });

  qtyInput?.addEventListener('change', () => {
    let val = parseInt(qtyInput.value) || 1;
    val = Math.max(1, Math.min(99, val));
    qtyInput.value = val;
  });

  // Add to cart
  addBtn?.addEventListener('click', () => {
    if (!currentQuickviewProduct) return;
    const qty = parseInt(qtyInput?.value) || 1;
    addToCart(currentQuickviewProduct.name, currentQuickviewProduct.price, qty, addBtn);
    closeQuickview();
  });

  // Wishlist
  wishlistBtn?.addEventListener('click', () => {
    if (!currentQuickviewProduct) return;
    toggleWishlist(currentQuickviewProduct.id);
    updateWishlistUI();
  });
}

/* SORT & FILTER  */
function initSortFilter() {
  const sortSelect = $('#sort-products');
  const filterSelect = $('#filter-category');
  const searchInput = $('#header-search');

  const updateProducts = debounce(() => {
    const filter = filterSelect?.value || 'all';
    const sort = sortSelect?.value || 'featured';
    const search = searchInput?.value?.trim() || '';
    renderProducts(filter, sort, search);
  }, 150);

  sortSelect?.addEventListener('change', updateProducts);
  filterSelect?.addEventListener('change', updateProducts);

  // Header search on products page
  if (searchInput && location.pathname.includes('products.html')) {
    searchInput.addEventListener('input', updateProducts);
  }
}

/* FORM VALIDATION */
function isValidEmail(email) {
  const at = email.indexOf('@');
  const dot = email.lastIndexOf('.');
  return at > 0 && dot > at + 1 && dot < email.length - 1;
}

function isValidPhone(phone) {
  return phone.length === 10 && /^\d{10}$/.test(phone);
}

function markError(id) {
  const el = $(`#${id}`);
  if (el) el.closest('.form-group').classList.add('error');
}

function clearError(id) {
  const el = $(`#${id}`);
  if (el) el.closest('.form-group').classList.remove('error');
}

function validateField(input) {
  const value = input.value.trim();
  let valid = true;

  if (input.required && !value) valid = false;
  if (input.type === 'email' && value && !isValidEmail(value)) valid = false;
  if (input.type === 'tel' && value && !isValidPhone(value)) valid = false;
  if (input.type === 'password' && value && value.length < 6) valid = false;
  if (input.id === 'signup-username' && value && value.length < 3) valid = false;

  input.closest('.form-group').classList.toggle('error', !valid);
  input.closest('.form-group').classList.toggle('success', valid && value);
  return valid;
}

function initFormValidation() {
  $$('form[novalidate]').forEach(form => {
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.closest('.form-group').classList.contains('error')) {
          validateField(input);
        }
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      let allValid = true;
      inputs.forEach(input => { if (!validateField(input)) allValid = false; });
      if (allValid) {
        // Call specific form handler based on form ID
        const handler = formHandlers[form.id];
        if (handler) handler(form);
      } else {
        const firstError = form.querySelector('.form-group.error input, .form-group.error textarea, .form-group.error select');
        firstError?.focus();
        showToast('Please fix the errors above', 'error');
      }
    });
  });
}

const formHandlers = {
  'order-form': handleOrderSubmit,
  'login-form': handleLoginSubmit,
  'signup-form': handleSignupSubmit,
  'feedback-form': handleFeedbackSubmit,
  'card-form': function () { processPayment(); },
  'cod-form': function () { processPayment(); }
};

/* ORDER PAGE */
function showCartOnOrderPage() {
  const box = $('#cart-summary-box');
  if (!box) return;

  const cart = getCart();
  if (cart.length === 0) {
    box.innerHTML = '<p class="empty-cart-note">🛒 Your cart is empty. <a href="' + pageUrl('products.html') + '" style="color:var(--green);font-weight:600;">Browse products →</a></p>';
    return;
  }

  let rows = '';
  let total = 0;
  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    const line = item.price * item.qty;
    total += line;
    rows += `<div class="cart-item-row">
      <span class="cart-item-info">${escapeHtml(item.name)}</span>
      <span class="cart-item-controls">
        <button class="cart-qty-btn" onclick="updateCartQty(${i}, ${item.qty - 1})" aria-label="Decrease quantity">−</button>
        <span class="cart-qty">${item.qty}</span>
        <button class="cart-qty-btn" onclick="updateCartQty(${i}, ${item.qty + 1})" aria-label="Increase quantity">+</button>
        <span class="cart-item-price">${formatINR(line)}</span>
        <button class="cart-qty-btn" onclick="removeFromCart(${i})" aria-label="Remove ${escapeHtml(item.name)}" style="background:#fef2f2;border-color:#fca5a5;color:var(--red);" title="Remove">✕</button>
      </span>
    </div>`;
  }
  box.innerHTML = `<h3>🛒 Your Cart</h3>${rows}<div class="cart-total-row"><span>Total</span><span>${formatINR(total)}</span></div>`;
}

function handleOrderSubmit(form) {
  const fname = $('#order-fname').value.trim();
  const lname = $('#order-lname').value.trim();
  const email = $('#order-email').value.trim();
  const phone = $('#order-phone').value.trim();
  const address = $('#order-address').value.trim();

  if (!fname || !lname || !isValidEmail(email) || !isValidPhone(phone) || address.length <= 5) {
    showToast('Please fill all fields correctly', 'error');
    return;
  }

  // Save order to localStorage for payment page
  const orderData = {
    customer: { fname, lname, email, phone, address },
    items: getCart(),
    total: getCart().reduce((sum, item) => sum + item.price * item.qty, 0),
    timestamp: Date.now(),
    orderId: 'ECO' + Date.now().toString(36).toUpperCase()
  };
  localStorage.setItem('currentOrder', JSON.stringify(orderData));

  saveCart([]);
  $('#order-form-section').style.display = 'none';
  $('#order-success').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  showToast('✅ Order confirmed! Redirecting to payment...', 'success');
}

/* PAYMENT */
function showPayMethod(method, tab) {
  $$('.pay-section').forEach(s => s.classList.remove('active'));
  $$('.method-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); t.setAttribute('tabindex', '-1'); });
  document.getElementById(method)?.classList.add('active');
  const activeTab = tab || document.querySelector(`[data-pay-method="${method}"]`) || document.getElementById(`${method}-tab`);
  if (activeTab) { activeTab.classList.add('active'); activeTab.setAttribute('aria-selected', 'true'); activeTab.setAttribute('tabindex', '0'); }
}

function selectPayment(method, el) {
  showPayMethod(method, el);
}

function processPayment() {
  const order = JSON.parse(localStorage.getItem('currentOrder') || 'null');
  const cart = getCart();
  const hasItems = (cart && cart.length) || (order && order.items && order.items.length);
  if (!hasItems) { showToast('Your cart is empty. Add a product before paying.', 'error'); return; }
  const active = document.querySelector('.pay-section.active');
  const method = active ? active.id : 'card';

  if (method === 'card') {
    const name = (document.getElementById('card-name')?.value || '').trim();
    const num = (document.getElementById('card-number')?.value || '').replace(/\s/g,'');
    const exp = (document.getElementById('card-expiry')?.value || '').trim();
    const cvv = (document.getElementById('card-cvv')?.value || '').trim();
    if (!name || num.length < 16 || exp.length < 4 || cvv.length < 3) { showToast('Please enter valid card details', 'error'); return; }
  } else if (method === 'upi') {
    const upi = (document.getElementById('upi-id')?.value || '').trim();
    if (upi && !/^[\w.\-]+@[\w.\-]+$/.test(upi)) { showToast('Please enter a valid UPI ID', 'error'); return; }
  }

  const btn = document.querySelector('.pay-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Processing...'; }
  setTimeout(() => {
    saveCart([]);
    localStorage.removeItem('currentOrder');
    const form = document.getElementById('payment-form');
    const success = document.getElementById('payment-success');
    if (form) form.style.display = 'none';
    if (success) { success.style.display = 'block'; }
    else { showToast('Payment successful! Thank you for your order.', 'success'); setTimeout(()=>{ window.location.href = pageUrl('index.html'); }, 1200); }
    window.scrollTo({top:0, behavior:'smooth'});
  }, 900);
}

/* card number: keep only digits, add space every 4 */
function formatCard(input) {
  let digits = '';
  for (let i = 0; i < input.value.length; i++) {
    if (input.value[i] >= '0' && input.value[i] <= '9') digits += input.value[i];
    if (digits.length === 16) break;
  }
  let formatted = '';
  for (let i = 0; i < digits.length; i++) {
    if (i > 0 && i % 4 === 0) formatted += ' ';
    formatted += digits[i];
  }
  input.value = formatted;
}

/* expiry: MM / YY format */
function formatExpiry(input) {
  let digits = '';
  for (let i = 0; i < input.value.length; i++) {
    if (input.value[i] >= '0' && input.value[i] <= '9') digits += input.value[i];
    if (digits.length === 4) break;
  }
  if (digits.length >= 3) input.value = digits.substring(0, 2) + ' / ' + digits.substring(2);
  else input.value = digits;
}

function togglePw(inputId, btn) {
  const input = $(`#${inputId}`);
  if (!input) return;
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
    btn.setAttribute('aria-label', 'Hide password');
  } else {
    input.type = 'password';
    btn.textContent = '👁️';
    btn.setAttribute('aria-label', 'Show password');
  }
}

function confirmPayment() {
  const activeSection = $('.pay-section.active');
  if (!activeSection) return;

  let valid = true;
  const inputs = activeSection.querySelectorAll('input[required]');
  inputs.forEach(input => { if (!validateField(input)) valid = false; });

  if (!valid) {
    showToast('Please fill all required fields', 'error');
    return;
  }

  // Simulate payment processing
  const payBtn = $('.pay-btn');
  if (payBtn) {
    payBtn.disabled = true;
    payBtn.innerHTML = '<span class="spinner" style="display:inline-block;width:18px;height:18px;border:2px solid #fff;border-right-color:transparent;border-radius:50%;animation:spin 0.8s linear infinite;margin-right:8px;"></span>Processing...';
  }

  // Simulate API call
  setTimeout(() => {
    const orderData = JSON.parse(localStorage.getItem('currentOrder') || '{}');
    if (orderData.orderId) {
      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      orders.push({ ...orderData, status: 'paid', paidAt: Date.now() });
      localStorage.setItem('orders', JSON.stringify(orders));
      localStorage.removeItem('currentOrder');
    }

    $('#payment-form').style.display = 'none';
    $('#success-screen').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('🎉 Payment successful!', 'success');
  }, 1500);
}

/* AUTH  */
function showAuthTab(tab, btn) {
  $$('.auth-tab-section').forEach(s => s.classList.remove('active'));
  $$('.method-tab').forEach(t => t.classList.remove('active'));
  $(`#${tab}`)?.classList.add('active');
  btn?.classList.add('active');
  btn?.setAttribute('aria-selected', 'true');
  $$('.method-tab').forEach(t => {
    if (t !== btn) t.setAttribute('aria-selected', 'false');
  });
}

function switchToTab(tab) {
  const btn = document.getElementById(tab + '-tab');
  if (btn) { showAuthTab(tab, btn); return; }
  const fallback = $('.method-tab:' + (tab === 'login' ? 'first-child' : 'last-child'));
  if (fallback) showAuthTab(tab, fallback);
}

function handleLoginSubmit(form) {
  const username = $('#login-username').value.trim();
  const password = $('#login-password').value.trim();
  const errEl = $('#login-error');
  errEl.textContent = '';

  if (!username || !password) {
    errEl.textContent = 'Please enter both username and password.';
    return;
  }

  const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
  for (let i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i].username === username && storedUsers[i].password === password) {
      localStorage.setItem('ecoShopUser', username);
      showToast('👋 Welcome back, ' + username + '!', 'success');
      setTimeout(() => window.location.href = pageUrl('index.html'), 800);
      return;
    }
  }
  errEl.textContent = 'Invalid username or password.';
}

function handleSignupSubmit(form) {
  const username = $('#signup-username').value.trim();
  const password = $('#signup-password').value.trim();
  const email = $('#signup-email').value.trim();
  const phone = $('#signup-phone').value.trim();
  const dob = $('#signup-dob').value;
  const errEl = $('#signup-error');
  errEl.textContent = '';
  errEl.style.color = '';

  if (username.length < 3) { errEl.textContent = 'Username must be at least 3 characters.'; return; }
  if (!isValidEmail(email)) { errEl.textContent = 'Please enter a valid email address.'; return; }
  if (password.length < 6) { errEl.textContent = 'Password must be at least 6 characters.'; return; }
  if (!isValidPhone(phone)) { errEl.textContent = 'Contact number must be exactly 10 digits.'; return; }
  if (!dob) { errEl.textContent = 'Date of birth is required.'; return; }

  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age--;
  if (age < 13) { errEl.textContent = 'You must be at least 13 years old to sign up.'; return; }
  if (age > 120) { errEl.textContent = 'Please enter a valid date of birth.'; return; }

  const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
  for (let i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i].username === username) { errEl.textContent = 'Username already taken.'; return; }
  }

  storedUsers.push({ username, password, email, phone });
  localStorage.setItem('users', JSON.stringify(storedUsers));
  errEl.style.color = 'var(--green)';
  errEl.textContent = '✅ Account created! Please log in.';
  setTimeout(() => switchToTab('login'), 1500);
}

function logout() {
  localStorage.removeItem('ecoShopUser');
  window.location.href = pageUrl('login.html');
}

function updateAccountHeader() {
  const btn = $('#account-btn');
  if (!btn) return;
  const user = localStorage.getItem('ecoShopUser');
  if (user) {
    btn.textContent = '👤 ' + user;
    btn.title = 'Click to logout';
    btn.href = '#';
    btn.onclick = e => {
      e.preventDefault();
      if (confirm('Log out of Eco Shop?')) logout();
    };
    btn.setAttribute('aria-label', `Logged in as ${user}, click to logout`);
  } else {
    btn.textContent = 'Login';
    btn.href = 'login.html';
    btn.onclick = null;
    btn.setAttribute('aria-label', 'Login to your account');
  }
}

function updateLoginCartPill() {
  const pill = $('#auth-cart-pill');
  const count = $('#auth-cart-count');
  if (!pill || !count) return;
  const cart = getCart();
  let total = 0;
  for (let i = 0; i < cart.length; i++) total += cart[i].qty;
  count.textContent = total;
  const labelSpan = pill.querySelector('span:nth-child(2)');
  if (labelSpan) {
    labelSpan.textContent = total > 0 ? `View Cart (${total} item${total > 1 ? 's' : ''})` : 'View Cart (Empty)';
  }
}

/* FEEDBACK  */
function setRating(value) {
  selectedRating = value;
  const btns = $$('.rating-row button');
  for (let i = 0; i < btns.length; i++) {
    if (i < value) {
      btns[i].classList.add('selected');
      btns[i].setAttribute('aria-checked', 'true');
    } else {
      btns[i].classList.remove('selected');
      btns[i].setAttribute('aria-checked', 'false');
    }
  }
  $('#feedback-rating').value = value;
}

function initRatingButtons() {
  const btns = $$('.rating-row button');
  btns.forEach((btn, index) => {
    btn.addEventListener('click', () => setRating(index + 1));
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' && index < btns.length - 1) {
        e.preventDefault();
        btns[index + 1].focus();
      } else if (e.key === 'ArrowLeft' && index > 0) {
        e.preventDefault();
        btns[index - 1].focus();
      } else if (e.key >= '1' && e.key <= '5') {
        setRating(parseInt(e.key));
      }
    });
  });
}

function handleFeedbackSubmit(form) {
  const name = $('#feedback-name').value.trim();
  const email = $('#feedback-email').value.trim();
  const message = $('#feedback-message').value.trim();
  const rating = selectedRating;

  if (!name || !isValidEmail(email) || !message || rating === 0) {
    showToast('Please fill all fields including rating', 'error');
    return;
  }

  const emojis = ['😞', '😐', '🙂', '😊', '🤩'];
  const ratingEmoji = emojis[rating - 1];
  const feedbacks = JSON.parse(localStorage.getItem('feedbacks') || '[]');
  feedbacks.push({ name, message, rating: ratingEmoji, email, date: Date.now() });
  localStorage.setItem('feedbacks', JSON.stringify(feedbacks));

  $('#feedback-form').style.display = 'none';
  $('#feedback-success').style.display = 'block';
  showToast('🙏 Thank you for your feedback!', 'success');
  setTimeout(() => window.location.href = pageUrl('index.html'), 1800);
}

function loadFeedbacksOnHome() {
  const list = $('#feedback-list');
  if (!list) return;
  const feedbacks = JSON.parse(localStorage.getItem('feedbacks') || '[]');
  if (feedbacks.length === 0) {
    list.innerHTML = '<p class="no-feedback">No feedback yet. <a href="contact.html" style="color:var(--green);font-weight:600;">Be the first!</a></p>';
    return;
  }
  let html = '';
  for (let i = feedbacks.length - 1; i >= 0; i--) {
    const fb = feedbacks[i];
    const date = new Date(fb.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    html += `<div class="feedback-item">
      ${fb.rating ? `<div class="fb-rating">${fb.rating}</div>` : ''}
      <div class="fb-name">${escapeHtml(fb.name)} <span style="font-weight:400;color:var(--muted);font-size:var(--fs-xs);">${date}</span></div>
      <div class="fb-msg">${escapeHtml(fb.message)}</div>
    </div>`;
  }
  list.innerHTML = html;
}

/* HEADER SEARCH */
function initHeaderSearch() {
  const btn = $('#header-search-btn');
  const input = $('#header-search');
  if (!btn || !input) return;

  const page = location.pathname.split('/').pop() || 'index.html';

  function doSearch() {
    const q = input.value.trim();
    if (!q) { if (page === 'products.html') renderProducts('all', document.getElementById('sort-products')?.value || 'featured', ''); return; }
    if (page === 'products.html') {
      renderProducts(document.getElementById('filter-category')?.value || 'all', document.getElementById('sort-products')?.value || 'featured', q);
    } else {
      window.location.href = pageUrl('products.html') + '?q=' + encodeURIComponent(q);
    }
  }

  btn.addEventListener('click', doSearch);
  input.addEventListener('keypress', e => { if (e.key === 'Enter') doSearch(); });
}

/* HAMBURGER MENU */
function initHamburger() {
  const btn = $('#hamburger');
  const nav = $('#nav-menu');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const isOpen = btn.classList.toggle('open');
    nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen);
    nav.setAttribute('aria-hidden', !isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  $$('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
      btn.classList.remove('open');
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      nav.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  });

  // Close on escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      btn.classList.remove('open');
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      nav.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      btn.focus();
    }
  });
}

/* BACK TO TOP */
function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;

  const toggleVisibility = throttle(() => {
    btn.classList.toggle('visible', window.scrollY > 300);
  }, 100);

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* NEWSLETTER */
function initNewsletter() {
  $$('#footer-subscribe').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      const email = input?.value?.trim();
      if (!email || !isValidEmail(email)) {
        showToast('Please enter a valid email', 'error');
        input?.focus();
        return;
      }

      const subscriptions = JSON.parse(localStorage.getItem('newsletter') || '[]');
      if (!subscriptions.includes(email)) {
        subscriptions.push(email);
        localStorage.setItem('newsletter', JSON.stringify(subscriptions));
      }

      showToast('📧 Subscribed successfully!', 'success');
      input.value = '';
    });

    // Enter key support
    const input = btn.previousElementSibling;
    input?.addEventListener('keypress', e => {
      if (e.key === 'Enter') btn.click();
    });
  });
}

/* CHATBOT */
let chatbotOpen = false;
let chatbotFirstOpen = true;
let chatbotHistory = [];

const OPENROUTER_API_KEY = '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';
const OPENROUTER_MODEL = 'google/gemini-2.0-flash-001';

function buildSystemPrompt() {
  return `You are "Eco Assistant" for Eco Shop - a sustainable electronics e-commerce store based in India.

KEY INFO ABOUT ECO SHOP:
- Products: Eco Phone (₹39,999), Eco Laptop (₹99,999), Eco Speaker (₹9,999), Eco Headphones (₹4,999)
- All products are eco-certified and made from recycled materials
- For every order, we plant a tree in customer's name
- Payment: Credit/Debit Card, UPI, Cash on Delivery
- Shipping: 3-7 business days across India (carbon-neutral)
- Returns: 7-day return policy, refunds in 5-7 business days
- Contact: support@ecoshop.in, +91 1400 481238
- Location: Mohali, Punjab, India

YOU CAN HELP USERS WITH THE FOLLOWING ACTIONS:
- To add product to cart: include "[ADD_TO_CART:product_name]" in your response
- To view cart: tell user to click the cart icon or go to order page

Your personality: Friendly, helpful, eco-conscious, concise. Use bullet points for lists. Respond in English.`;
}

async function callOpenRouterAPI(userMessage) {
  chatbotHistory.push({ role: 'user', content: userMessage });

  const messages = [
    { role: 'system', content: buildSystemPrompt() },
    ...chatbotHistory.slice(-10)
  ];

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + OPENROUTER_API_KEY,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.href,
        'X-Title': 'Eco Shop Chatbot'
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages,
        max_tokens: 500,
        temperature: 0.7
      })
    });

    if (!response.ok) throw new Error('API request failed');

    const data = await response.json();
    const assistantReply = data.choices[0].message.content;
    chatbotHistory.push({ role: 'assistant', content: assistantReply });
    return assistantReply;
  } catch (error) {
    console.error('Open Router API error:', error);
    return "I apologize, but I'm having trouble connecting right now. Please try again later or contact support@ecoshop.in for assistance.";
  }
}

function initChatbot() {
  const page = location.pathname.split('/').pop() || 'index.html';
  if (page === 'login.html') return;

  // Build bubble
  const bubble = document.createElement('div');
  bubble.id = 'chatbot-bubble';
  bubble.className = 'chatbot-bubble';
  bubble.title = 'Chat with Eco Assistant';
  bubble.setAttribute('aria-label', 'Open chat assistant');
  bubble.onclick = toggleChatbot;
  bubble.innerHTML =
    '<span class="chatbot-bubble-icon" id="chatbot-icon" aria-hidden="true">🤖</span>' +
    '<span class="chatbot-unread" id="chatbot-unread" aria-label="1 unread message">1</span>';
  document.body.appendChild(bubble);

  // Build chat window
  const win = document.createElement('div');
  win.id = 'chatbot-window';
  win.className = 'chatbot-window';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'Eco Assistant chat');
  win.setAttribute('aria-modal', 'true');
  win.innerHTML =
    '<div class="chatbot-header">' +
      '<div class="chatbot-avatar" aria-hidden="true">🍀</div>' +
      '<div class="chatbot-info"><strong>Eco Assistant</strong><span class="chatbot-status">● Online</span></div>' +
      '<button class="chatbot-close" onclick="toggleChatbot()" aria-label="Close chat"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>' +
    '</div>' +
    '<div class="chatbot-messages" id="chatbot-messages" role="log" aria-live="polite" aria-atomic="false"></div>' +
    '<div class="chatbot-suggestions" id="chatbot-suggestions" role="group" aria-label="Suggested questions"></div>' +
    '<div class="chatbot-input-area">' +
      '<input type="text" id="chatbot-input" placeholder="Ask me anything…" onkeypress="handleChatKey(event)" autocomplete="off" aria-label="Chat message">' +
      '<button class="chatbot-send" onclick="sendChatMessage()" aria-label="Send message"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg></button>' +
    '</div>';
  document.body.appendChild(win);
}

const suggestionCommands = {
  'Our products': 'Tell me about your products',
  'Shipping info': 'Tell me about shipping',
  'Return policy': 'What is your return policy?',
  'How to order?': 'How do I place an order?',
  'Payment methods': 'What payment methods do you accept?',
  'Contact support': 'How do I contact support?'
};

function toggleChatbot() {
  chatbotOpen = !chatbotOpen;
  const win = $('#chatbot-window');
  const bubble = $('#chatbot-bubble');
  const unread = $('#chatbot-unread');
  const icon = $('#chatbot-icon');
  if (!win || !bubble) return;

  if (chatbotOpen) {
    win.classList.add('open');
    bubble.classList.add('open');
    win.setAttribute('aria-hidden', 'false');
    bubble.setAttribute('aria-expanded', 'true');
    if (icon) icon.textContent = '✕';
    if (unread) unread.style.display = 'none';
    if (chatbotFirstOpen) {
      chatbotFirstOpen = false;
      const initialGreeting = "👋 Hi there! I'm your **Eco Assistant**. I'm here to help with products, orders, shipping, and more!\n\nWhat can I help you with today?";
      setTimeout(() => {
        appendBotMessage(initialGreeting, ['Our products', 'How to order?', 'Shipping info', 'Return policy']);
        callOpenRouterAPI("Hello");
      }, 400);
    }
    setTimeout(() => {
      const msgs = $('#chatbot-messages');
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
      const input = $('#chatbot-input');
      if (input) input.focus();
    }, 350);
  } else {
    win.classList.remove('open');
    bubble.classList.remove('open');
    win.setAttribute('aria-hidden', 'true');
    bubble.setAttribute('aria-expanded', 'false');
    if (icon) icon.textContent = '🤖';
  }
}

function appendBotMessage(text, suggestions) {
  const msgs = $('#chatbot-messages');
  const sugg = $('#chatbot-suggestions');
  if (!msgs) return;

  const addToCartMatch = text.match(/\[ADD_TO_CART:([^\]]+)\]/i);
  const addToCartProduct = addToCartMatch ? addToCartMatch[1].trim() : null;
  if (addToCartProduct) {
    text = text.replace(/\[ADD_TO_CART:[^\]]+\]/gi, '').trim();
  }

  const typing = document.createElement('div');
  typing.className = 'chat-typing';
  typing.innerHTML = '<span></span><span></span><span></span>';
  msgs.appendChild(typing);
  msgs.scrollTop = msgs.scrollHeight;

  setTimeout(() => {
    if (typing.parentNode) msgs.removeChild(typing);
    const msg = document.createElement('div');
    msg.className = 'chat-msg bot';
    msg.innerHTML = escapeHtml(text)
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    msgs.appendChild(msg);
    msgs.scrollTop = msgs.scrollHeight;

    if (addToCartProduct) {
      const productKey = Object.keys(productInfo).find(k =>
        productInfo[k].name.toLowerCase().includes(addToCartProduct.toLowerCase())
      );
      if (productKey) {
        const pInfo = productInfo[productKey];
        const cart = getCart();
        let found = false;
        for (let i = 0; i < cart.length; i++) {
          if (cart[i].name === pInfo.name) { cart[i].qty += 1; found = true; break; }
        }
        if (!found) cart.push({ name: pInfo.name, price: pInfo.price, qty: 1 });
        saveCart(cart);
        showToast('🛒 ' + pInfo.name + ' added to cart!');
        const cartBtn = document.createElement('button');
        cartBtn.className = 'chat-action-btn';
        cartBtn.textContent = '✓ Added to Cart! View Cart →';
        cartBtn.onclick = () => { window.location.href = pageUrl('order.html'); };
        msgs.appendChild(cartBtn);
      }
    }

    if (sugg) {
      sugg.innerHTML = '';
      if (suggestions && suggestions.length > 0) {
        suggestions.forEach(s => {
          const btn = document.createElement('button');
          btn.className = 'chat-suggestion';
          btn.textContent = s;
          btn.setAttribute('role', 'button');
          btn.onclick = () => sendChatSuggestion(s);
          sugg.appendChild(btn);
        });
      }
    }
  }, 700);
}

function appendUserMessage(text) {
  const msgs = $('#chatbot-messages');
  if (!msgs) return;
  const msg = document.createElement('div');
  msg.className = 'chat-msg user';
  msg.textContent = text;
  msgs.appendChild(msg);
  msgs.scrollTop = msgs.scrollHeight;
  const sugg = $('#chatbot-suggestions');
  if (sugg) sugg.innerHTML = '';
}

async function sendChatMessage() {
  const input = $('#chatbot-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  appendUserMessage(text);
  const response = await callOpenRouterAPI(text);
  appendBotMessage(response, []);
}

async function sendChatSuggestion(label) {
  const query = suggestionCommands[label] || label;
  appendUserMessage(label);
  const response = await callOpenRouterAPI(query);
  appendBotMessage(response, []);
}

function handleChatKey(e) {
  if (e.key === 'Enter') sendChatMessage();
}

/* INIT */
document.addEventListener('DOMContentLoaded', () => {
  setActiveNavLink();
  updateCartBadge();
  updateAccountHeader();
  loadFeedbacksOnHome();
  showCartOnOrderPage();
  initRatingButtons();
  initHeaderSearch();
  initHamburger();
  initBackToTop();
  initFormValidation();
  initNewsletter();
  initQuickviewModal();
  initSortFilter();
  updateLoginCartPill();
  initFallbackBindings();
  initCartDrawer();
  initPaymentPage();
  initChatbot();

  const page = location.pathname.split('/').pop() || 'index.html';
  if (page === 'products.html') {
    const urlParams = new URLSearchParams(window.location.search);
    const q = urlParams.get('q') || '';
    const filter = urlParams.get('filter') || 'all';
    const searchInput = document.getElementById('header-search');
    const filterSelect = document.getElementById('filter-category');
    if (q && searchInput) searchInput.value = q;
    if (filter && filterSelect) filterSelect.value = filter;
    renderProducts(filter, 'featured', q);
  }
  if (page === 'index.html' || page === '') {
    renderFeaturedProducts();
  }

  if (!document.getElementById('spin-style')) {
    const style = document.createElement('style');
    style.id = 'spin-style';
    style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
    document.head.appendChild(style);
  }
});

/* CART */
function initPaymentPage() {
  const summary = document.getElementById('payment-order-summary');
  if (!summary) return;
  const order = JSON.parse(localStorage.getItem('currentOrder') || 'null');
  const cart = getCart();
  const items = (order && order.items && order.items.length) ? order.items : cart;
  const total = items.reduce((s, i) => s + (i.price * i.qty), 0);
  if (!items.length) {
    summary.innerHTML = '<p style="color:var(--muted); text-align:center; margin:0;">Your cart is empty. <a href="' + pageUrl('products.html') + '" style="color:var(--green); font-weight:600;">Browse products</a></p>';
    const btn = document.getElementById('pay-btn');
    if (btn) { btn.disabled = true; btn.style.opacity = '.65'; btn.style.cursor = 'not-allowed'; }
    return;
  }
  const name = order && (order.fname || order.firstName || order.name) ? (order.fname || order.firstName || order.name) : '';
  let html = '<div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:10px;"><strong style="color:var(--dark);">Order summary</strong><span style="color:var(--muted); font-size:13px;">' + items.length + ' item(s)</span></div>';
  if (name) html += '<p style="margin:0 0 10px; color:var(--muted); font-size:13px;">For: ' + escapeHtml(String(name)) + '</p>';
  items.forEach(item => {
    html += '<div style="display:flex; justify-content:space-between; gap:12px; padding:8px 0; border-bottom:1px dashed #e5e7eb; font-size:14px;">'
      + '<span style="color:var(--dark);">' + escapeHtml(item.name) + ' <span style="color:var(--muted);">× ' + item.qty + '</span></span>'
      + '<span style="font-weight:600; color:var(--dark); white-space:nowrap;">' + formatINR(item.price * item.qty) + '</span></div>';
  });
  html += '<div style="display:flex; justify-content:space-between; margin-top:12px; font-weight:700; color:var(--dark);"><span>Total</span><span style="color:var(--green);">' + formatINR(total) + '</span></div>';
  summary.innerHTML = html;
}

function initFallbackBindings() {
  document.querySelectorAll('[data-auth-tab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = btn.getAttribute('data-auth-tab');
      if (typeof showAuthTab === 'function') showAuthTab(tab, btn);
    });
  });
  document.querySelectorAll('[data-pay-method]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // onclick already handles it; this is just a safe fallback
      if (!btn.classList.contains('active')) showPayMethod(btn.getAttribute('data-pay-method'), btn);
    });
  });
}

function initCartDrawer() {
  const cartLink = document.getElementById('cart-icon-link');
  if (cartLink) {
    cartLink.addEventListener('click', (e) => {
      e.preventDefault();
      openCartQuickview();
    });
  }
  const overlay = document.getElementById('cart-overlay');
  const closeBtn = document.getElementById('cqv-close');
  const cont = document.getElementById('cqv-continue');
  overlay?.addEventListener('click', closeCartQuickview);
  closeBtn?.addEventListener('click', closeCartQuickview);
  cont?.addEventListener('click', closeCartQuickview);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeCartQuickview(); closeQuickview(); }
  });
}

/* ACTIVE NAV LINK */
function setActiveNavLink() {
  const page = location.pathname.split('/').pop() || 'index.html';
  $$('.nav-menu a').forEach(link => {
    const isActive = link.getAttribute('href') === page;
    link.classList.toggle('active', isActive);
    link.setAttribute('aria-current', isActive ? 'page' : 'false');
  });
}

/* SERVICE WORKER REGISTRATION (Optional)  */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Uncomment to enable service worker
    // navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

/* EXPORT FOR GLOBAL ACCESS  */
window.EcoShop = { renderFeaturedProducts, openQuickview, closeQuickview, openCartQuickview, closeCartQuickview,
  showToast,
  addToCart,
  removeFromCart,
  updateCartQty,
  toggleWishlist,
  openCartQuickview,
  closeCartQuickview,
  openQuickview,
  closeQuickview,
  formatINR,
  confirmPayment,
  processPayment,
  showPayMethod,
  showAuthTab,
  switchToTab,
  togglePw,
  formatCard,
  formatExpiry,
  getCart,
  saveCart
};function openQuickView(p){ return openQuickview(p); }
function closeQuickView(){ return closeQuickview(); }
