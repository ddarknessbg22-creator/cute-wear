/**
 * Cute Wear — storefront
 * One catalogue, one search box. No categories, no tabs.
 */

const CONFIG = {
  contact: {
    facebook: 'https://m.me/cutewear',
    whatsapp: 'https://wa.me/8801XXXXXXXXX',
    email: 'hello@cutewear.com'
  },
  currency: { symbol: '৳', locale: 'en-US' },
  placeholderImage: 'assets/images/placeholder.svg'
};

const CATEGORY_LABELS = {
  new: 'New Arrival',
  casual: 'Casual Wear',
  party: 'Party Wear',
  traditional: 'Traditional Wear'
};

const STATUS_LABELS = {
  'in-stock': 'In stock',
  'low-stock': 'Only a few left',
  'out-of-stock': 'Sold out'
};

const state = {
  products: [],
  results: [],
  query: '',
  selected: null,
  size: null,
  color: null
};

const el = {
  grid: document.getElementById('collection-grid'),
  noResults: document.getElementById('no-results'),
  resultsCount: document.getElementById('results-count'),
  search: document.getElementById('search-input'),
  searchClear: document.getElementById('search-clear'),
  resetSearch: document.getElementById('reset-search'),
  modal: document.getElementById('product-modal'),
  modalClose: document.querySelector('.modal-close'),
  modalOverlay: document.querySelector('.modal-overlay'),
  mImage: document.getElementById('modal-main-image'),
  mThumbs: document.getElementById('modal-thumbnails'),
  mCategory: document.getElementById('modal-category'),
  mTitle: document.getElementById('modal-title'),
  mPrice: document.getElementById('modal-price'),
  mDescription: document.getElementById('modal-description'),
  mSizes: document.getElementById('modal-sizes'),
  mColors: document.getElementById('modal-colors'),
  mStatus: document.getElementById('modal-status'),
  mContact: document.getElementById('modal-contact-btn'),
  mWhatsapp: document.getElementById('modal-whatsapp-btn'),
  navToggle: document.querySelector('.nav-toggle'),
  navMenu: document.getElementById('nav-menu'),
  toasts: document.getElementById('toast-container'),
  contactForm: document.getElementById('contact-form')
};

/* ---------------------------------------------------------------- helpers */

function formatPrice(n) {
  return `${CONFIG.currency.symbol}${Number(n).toLocaleString(CONFIG.currency.locale)}`;
}

function statusClass(s) {
  return s === 'in-stock' ? 'status-badge--in-stock'
    : s === 'low-stock' ? 'status-badge--low-stock'
      : 'status-badge--out-of-stock';
}

/**
 * Order message shared by Messenger and WhatsApp.
 * Includes name, reference, size, colour and price so the seller
 * has everything needed to confirm the order without asking again.
 */
function buildOrderMessage(product, size, color) {
  const bits = [`Ref ${product.id}`, `Size ${size || '—'}`, color ? `Colour ${color}` : null]
    .filter(Boolean)
    .join(' · ');
  return `Hi Cute Wear! I'd like to order:\n\n${product.name}\n${bits}\n${formatPrice(product.price)}\n\nIs it available?`;
}

function orderLink(base, product, size, color) {
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}text=${encodeURIComponent(buildOrderMessage(product, size, color))}`;
}

function debounce(fn, wait) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

function showToast(message, type = 'info') {
  const icons = {
    success: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>',
    error: '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>',
    info: '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>'
  };
  const t = document.createElement('div');
  t.className = `toast toast--${type}`;
  t.setAttribute('role', 'alert');
  t.innerHTML = `
    <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${icons[type] || icons.info}</svg>
    <span class="toast-message"></span>
    <button class="toast-close" aria-label="Dismiss notification">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
    </button>`;
  t.querySelector('.toast-message').textContent = message;
  el.toasts.appendChild(t);
  const timer = setTimeout(() => t.remove(), 4500);
  t.querySelector('.toast-close').addEventListener('click', () => { clearTimeout(timer); t.remove(); });
}

/* ---------------------------------------------------------------- cards */

function createCard(product, index) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.setAttribute('role', 'listitem');
  card.dataset.productId = product.id;

  const badges = [];
  if (product.isNew) badges.push('<span class="badge badge--new">New</span>');
  if (product.onSale) badges.push('<span class="badge badge--sale">Sale</span>');
  if (product.stock === 'out-of-stock') badges.push('<span class="badge badge--out">Sold out</span>');

  const soldOut = product.stock === 'out-of-stock';

  card.innerHTML = `
    <div class="product-card__image-wrapper">
      <img class="product-card__image" src="${product.images && product.images[0] ? product.images[0] : CONFIG.placeholderImage}"
           alt="${product.name}" loading="${index < 4 ? 'eager' : 'lazy'}" width="400" height="533">
      ${badges.length ? `<div class="product-card__badges">${badges.join('')}</div>` : ''}
    </div>
    <div class="product-card__content">
      <h3 class="product-card__name">${product.name}</h3>
      <p class="product-card__price">${formatPrice(product.price)}</p>
      <p class="product-card__sizes">${(product.sizes || []).join(' · ')}</p>
      <button class="btn product-card__btn" type="button">View &amp; Order</button>
    </div>`;

  card.querySelector('.product-card__btn').addEventListener('click', () => openModal(product));
  if (soldOut) card.classList.add('product-card--soldout');
  return card;
}

function render(list) {
  el.grid.innerHTML = '';
  if (!list.length) {
    el.noResults.hidden = false;
    el.resultsCount.textContent = '';
    return;
  }
  el.noResults.hidden = true;

  const frag = document.createDocumentFragment();
  list.forEach((p, i) => frag.appendChild(createCard(p, i)));
  el.grid.appendChild(frag);

  el.resultsCount.textContent = list.length === state.products.length
    ? `${list.length} dress${list.length === 1 ? '' : 'es'}`
    : `${list.length} of ${state.products.length} dresses`;
}

/* ---------------------------------------------------------------- search */

function search() {
  const q = state.query.trim().toLowerCase();
  if (!q) { state.results = [...state.products]; render(state.results); return; }

  state.results = state.products.filter(p => {
    const haystack = [
      p.name,
      p.description,
      CATEGORY_LABELS[p.category] || p.category,
      ...(p.sizes || []),
      ...(p.colors || []).map(c => c.name)
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  });
  render(state.results);
}

/* ---------------------------------------------------------------- modal */

function openModal(product) {
  state.selected = product;
  state.size = (product.sizes && product.sizes[0]) || null;
  state.color = (product.colors && product.colors[0]) ? product.colors[0].name : null;

  el.mCategory.textContent = CATEGORY_LABELS[product.category] || product.category || '';
  el.mTitle.textContent = product.name;
  el.mPrice.textContent = formatPrice(product.price);
  el.mDescription.textContent = product.description || '';
  el.mImage.src = (product.images && product.images[0]) || CONFIG.placeholderImage;
  el.mImage.alt = product.name;

  el.mThumbs.innerHTML = '';
  (product.images || []).forEach((src, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `thumbnail${i === 0 ? ' active' : ''}`;
    b.setAttribute('role', 'listitem');
    b.setAttribute('aria-label', `View image ${i + 1}`);
    b.innerHTML = `<img src="${src}" alt="" loading="lazy" width="80" height="80">`;
    b.addEventListener('click', () => {
      el.mImage.src = src;
      el.mThumbs.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
      b.classList.add('active');
    });
    el.mThumbs.appendChild(b);
  });
  el.mThumbs.hidden = (product.images || []).length < 2;

  el.mSizes.innerHTML = '';
  (product.sizes || []).forEach(size => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `size-chip${size === state.size ? ' selected' : ''}`;
    b.textContent = size;
    b.setAttribute('aria-pressed', String(size === state.size));
    b.addEventListener('click', () => {
      state.size = size;
      el.mSizes.querySelectorAll('.size-chip').forEach(c => {
        c.classList.remove('selected');
        c.setAttribute('aria-pressed', 'false');
      });
      b.classList.add('selected');
      b.setAttribute('aria-pressed', 'true');
      refreshOrderLinks();
    });
    el.mSizes.appendChild(b);
  });

  el.mColors.innerHTML = '';
  (product.colors || []).forEach(color => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `color-chip${color.name === state.color ? ' selected' : ''}`;
    b.title = color.name;
    b.setAttribute('aria-label', color.name);
    b.setAttribute('aria-pressed', String(color.name === state.color));
    b.style.background = color.hex;
    b.addEventListener('click', () => {
      state.color = color.name;
      el.mColors.querySelectorAll('.color-chip').forEach(c => {
        c.classList.remove('selected');
        c.setAttribute('aria-pressed', 'false');
      });
      b.classList.add('selected');
      b.setAttribute('aria-pressed', 'true');
      refreshOrderLinks();
    });
    el.mColors.appendChild(b);
  });

  el.mStatus.className = `status-badge ${statusClass(product.stock)}`;
  el.mStatus.textContent = STATUS_LABELS[product.stock] || 'Availability on request';

  const soldOut = product.stock === 'out-of-stock';
  el.mContact.disabled = soldOut;
  el.mContact.textContent = soldOut ? 'Sold out' : 'Contact to Order';
  el.mWhatsapp.style.pointerEvents = soldOut ? 'none' : '';
  el.mWhatsapp.style.opacity = soldOut ? '0.5' : '';

  refreshOrderLinks();
  el.modal.showModal();
  document.body.style.overflow = 'hidden';
  el.modalClose.focus();
}

function refreshOrderLinks() {
  if (!state.selected) return;
  el.mWhatsapp.href = orderLink(CONFIG.contact.whatsapp, state.selected, state.size, state.color);
  el.mContact.onclick = () => {
    window.open(orderLink(CONFIG.contact.facebook, state.selected, state.size, state.color),
      '_blank', 'noopener,noreferrer');
  };
}

function closeModal() {
  el.modal.close();
  document.body.style.overflow = '';
  state.selected = null;
}

/* ---------------------------------------------------------------- nav */

function closeNav() {
  el.navToggle.setAttribute('aria-expanded', 'false');
  el.navMenu.classList.remove('active');
}

/* ---------------------------------------------------------------- data */

async function loadProducts() {
  try {
    const res = await fetch('assets/data/products.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    state.products = (data.products || []).filter(p => p && p.name);
  } catch (err) {
    console.error('Could not load products.json', err);
    state.products = [];
    el.grid.innerHTML = '';
    el.noResults.hidden = false;
    el.noResults.querySelector('p').textContent = 'The catalogue could not be loaded. Please refresh the page.';
    return;
  }
  // newest first: newly added dresses appear at the top of the grid
  state.results = [...state.products];
  render(state.results);
}

/* ---------------------------------------------------------------- events */

function init() {
  const debounced = debounce(() => { state.query = el.search.value; search(); }, 180);

  el.search.addEventListener('input', () => {
    el.searchClear.hidden = !el.search.value;
    debounced();
  });
  el.searchClear.addEventListener('click', () => {
    el.search.value = '';
    el.searchClear.hidden = true;
    state.query = '';
    search();
    el.search.focus();
  });
  el.resetSearch.addEventListener('click', () => {
    el.search.value = '';
    el.searchClear.hidden = true;
    state.query = '';
    search();
  });

  el.modalClose.addEventListener('click', closeModal);
  el.modalOverlay.addEventListener('click', closeModal);
  el.modal.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  el.navToggle.addEventListener('click', () => {
    const open = el.navToggle.getAttribute('aria-expanded') === 'true';
    el.navToggle.setAttribute('aria-expanded', String(!open));
    el.navMenu.classList.toggle('active', !open);
  });
  document.querySelectorAll('.nav-menu a').forEach(a => a.addEventListener('click', closeNav));

  el.contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = el.contactForm.querySelector('button[type="submit"]');
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Sending…';
    const data = new FormData(el.contactForm);
    try {
      const res = await fetch(el.contactForm.action, {
        method: 'POST', body: data, headers: { Accept: 'application/json' }
      });
      if (!res.ok) throw new Error('failed');
      showToast('Message sent. We will reply soon.', 'success');
      el.contactForm.reset();
    } catch {
      const body = encodeURIComponent(
        `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`);
      window.location.href = `mailto:${CONFIG.contact.email}?subject=Enquiry from ${data.get('name')}&body=${body}`;
      showToast('Opening your email app instead.', 'info');
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });

  loadProducts();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
