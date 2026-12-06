/**
 * Cute Wear - Main JavaScript
 * Vanilla JS for catalogue, filtering, modal, and interactions
 */

// ========================================
// Configuration & Constants
// ========================================
const CONFIG = {
  // Contact configuration - UPDATE THESE WITH YOUR ACTUAL DETAILS
  contact: {
    facebook: 'https://m.me/cutewear',
    whatsapp: 'https://wa.me/8801XXXXXXXXX',
    email: 'hello@cutewear.com',
    phone: '+8801XXXXXXXXX'
  },
  // Currency configuration
  currency: {
    symbol: '৳',
    locale: 'bn-BD'
  },
  // Image placeholder
  placeholderImage: 'assets/images/placeholder.svg',
  // Products per page (for future pagination)
  productsPerPage: 12
};

// Category labels
const CATEGORY_LABELS = {
  all: 'All Dresses',
  new: 'New Arrivals',
  casual: 'Casual Wear',
  party: 'Party Wear',
  traditional: 'Traditional Wear'
};

// Status labels
const STATUS_LABELS = {
  'in-stock': 'In Stock',
  'low-stock': 'Low Stock',
  'out-of-stock': 'Out of Stock'
};

const STATUS_CLASSES = {
  'in-stock': 'status-badge--in-stock',
  'low-stock': 'status-badge--low-stock',
  'out-of-stock': 'status-badge--out-of-stock'
};

// ========================================
// State Management
// ========================================
const state = {
  products: [],
  filteredProducts: [],
  currentFilter: 'all',
  searchQuery: '',
  selectedProduct: null,
  selectedSize: null,
  selectedColor: null
};

// ========================================
// DOM Elements Cache
// ========================================
const elements = {
  // Grids
  featuredGrid: document.getElementById('featured-grid'),
  newArrivalsGrid: document.getElementById('new-arrivals-grid'),
  collectionGrid: document.getElementById('collection-grid'),
  noResults: document.getElementById('no-results'),

  // Search & Filter
  searchInput: document.getElementById('search-input'),
  filterButtons: document.querySelectorAll('.filter-btn'),

  // Modal
  modal: document.getElementById('product-modal'),
  modalClose: document.querySelector('.modal-close'),
  modalOverlay: document.querySelector('.modal-overlay'),
  modalMainImage: document.getElementById('modal-main-image'),
  modalThumbnails: document.getElementById('modal-thumbnails'),
  modalCategory: document.getElementById('modal-category'),
  modalTitle: document.getElementById('modal-title'),
  modalPrice: document.getElementById('modal-price'),
  modalDescription: document.getElementById('modal-description'),
  modalSizes: document.getElementById('modal-sizes'),
  modalColors: document.getElementById('modal-colors'),
  modalStatus: document.getElementById('modal-status'),
  modalContactBtn: document.getElementById('modal-contact-btn'),
  modalWhatsAppBtn: document.getElementById('modal-whatsapp-btn'),

  // Navigation
  navToggle: document.querySelector('.nav-toggle'),
  navMenu: document.getElementById('nav-menu'),
  navLinks: document.querySelectorAll('.nav-link:not(.nav-link--social)'),

  // Toast
  toastContainer: document.getElementById('toast-container'),

  // Contact Form
  contactForm: document.getElementById('contact-form')
};

// ========================================
// Utility Functions
// ========================================

/**
 * Format price in BDT
 */
function formatPrice(price) {
  return `${CONFIG.currency.symbol}${price.toLocaleString(CONFIG.currency.locale)}`;
}

/**
 * Generate WhatsApp message for a product
 */
function generateWhatsAppMessage(product, size = null) {
  const sizeText = size ? ` (Size: ${size})` : '';
  const message = `Hi Cute Wear! I'm interested in "${product.name}"${sizeText} - ${formatPrice(product.price)}. Is this available? Could you share more details and confirm the order process?`;
  return encodeURIComponent(message);
}

/**
 * Generate Facebook Messenger link with pre-filled message
 */
function generateMessengerLink(product, size = null) {
  const message = generateWhatsAppMessage(product, size);
  return `${CONFIG.contact.facebook}?text=${message}`;
}

/**
 * Generate WhatsApp link with pre-filled message
 */
function generateWhatsAppLink(product, size = null) {
  const message = generateWhatsAppMessage(product, size);
  return `${CONFIG.contact.whatsapp}?text=${message}`;
}

/**
 * Debounce function
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'polite');

  const icons = {
    success: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
    error: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
    warning: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
    info: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
  };

  toast.innerHTML = `
    ${icons[type] || icons.info}
    <span class="toast-message">${message}</span>
    <button class="toast-close" aria-label="Dismiss notification">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  `;

  elements.toastContainer.appendChild(toast);

  // Auto-dismiss after 5 seconds
  const dismissTimeout = setTimeout(() => dismissToast(toast), 5000);

  // Manual dismiss
  toast.querySelector('.toast-close').addEventListener('click', () => {
    clearTimeout(dismissTimeout);
    dismissToast(toast);
  });
}

function dismissToast(toast) {
  toast.style.animation = 'slideInRight 0.25s ease reverse';
  setTimeout(() => toast.remove(), 250);
}

/**
 * Create product card HTML
 */
function createProductCard(product, index = 0) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.setAttribute('role', 'listitem');
  card.style.animationDelay = `${index * 50}ms`;
  card.dataset.productId = product.id;

  const badges = [];
  if (product.isNew) badges.push('<span class="badge badge--new">New</span>');
  if (product.onSale) badges.push('<span class="badge badge--sale">Sale</span>');
  if (product.stock === 'low-stock') badges.push('<span class="badge badge--low-stock">Low Stock</span>');

  const sizesHtml = product.sizes.map(size =>
    `<span class="size-chip">${size}</span>`
  ).join('');

  const statusClass = product.stock === 'in-stock' ? 'status-dot--in-stock' :
                      product.stock === 'low-stock' ? 'status-dot--low-stock' :
                      'status-dot--out-of-stock';

  const statusText = STATUS_LABELS[product.stock] || 'Unknown';

  card.innerHTML = `
    <div class="product-card__image-wrapper">
      <img
        class="product-card__image"
        src="${product.images[0] || CONFIG.placeholderImage}"
        alt="${product.name}"
        loading="lazy"
        width="400"
        height="533"
      >
      ${badges.length ? `<div class="product-card__badges">${badges.join('')}</div>` : ''}
    </div>
    <div class="product-card__content">
      <span class="product-card__category">${CATEGORY_LABELS[product.category] || product.category}</span>
      <h3 class="product-card__name">${product.name}</h3>
      <p class="product-card__price">${formatPrice(product.price)}</p>
      <div class="product-card__meta">
        <span class="product-card__sizes">${sizesHtml}</span>
      </div>
      <div class="product-card__status">
        <span class="status-dot ${statusClass}" aria-hidden="true"></span>
        <span>${statusText}</span>
      </div>
      <div class="product-card__actions">
        <button class="btn product-card__btn product-card__btn--view" data-action="view" aria-label="View ${product.name} details">
          View Details
        </button>
        <button class="btn product-card__btn product-card__btn--order" data-action="order" aria-label="Contact to order ${product.name}">
          Order
        </button>
      </div>
    </div>
  `;

  // Add event listeners
  card.querySelector('[data-action="view"]').addEventListener('click', () => openProductModal(product));
  card.querySelector('[data-action="order"]').addEventListener('click', () => contactForOrder(product));

  return card;
}

/**
 * Render product grid
 */
function renderProductGrid(products, container, limit = null) {
  if (!container) return;

  container.innerHTML = '';

  const productsToRender = limit ? products.slice(0, limit) : products;

  if (productsToRender.length === 0) {
    container.innerHTML = '<p class="no-results-text" style="grid-column: 1/-1; text-align: center; color: var(--color-text-light); padding: var(--space-xl);">No dresses found</p>';
    return;
  }

  const fragment = document.createDocumentFragment();
  productsToRender.forEach((product, index) => {
    fragment.appendChild(createProductCard(product, index));
  });
  container.appendChild(fragment);
}

/**
 * Filter products based on current filter and search query
 */
function filterProducts() {
  let filtered = state.products;

  // Category filter
  if (state.currentFilter !== 'all') {
    filtered = filtered.filter(p => p.category === state.currentFilter);
  }

  // Search filter
  if (state.searchQuery) {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.colors.some(c => c.name.toLowerCase().includes(query))
    );
  }

  state.filteredProducts = filtered;
  renderProductGrid(filtered, elements.collectionGrid);
  updateNoResultsMessage(filtered.length === 0);
}

/**
 * Update no results message visibility
 */
function updateNoResultsMessage(show) {
  if (elements.noResults) {
    elements.noResults.hidden = !show;
  }
}

/**
 * Open product detail modal
 */
function openProductModal(product) {
  state.selectedProduct = product;
  state.selectedSize = product.sizes[0] || null;
  state.selectedColor = product.colors[0] || null;

  // Update modal content
  elements.modalCategory.textContent = CATEGORY_LABELS[product.category] || product.category;
  elements.modalTitle.textContent = product.name;
  elements.modalPrice.textContent = formatPrice(product.price);
  elements.modalDescription.textContent = product.description;

  // Main image
  elements.modalMainImage.src = product.images[0] || CONFIG.placeholderImage;
  elements.modalMainImage.alt = product.name;

  // Thumbnails
  elements.modalThumbnails.innerHTML = '';
  product.images.forEach((image, index) => {
    const thumb = document.createElement('button');
    thumb.className = `thumbnail ${index === 0 ? 'active' : ''}`;
    thumb.setAttribute('role', 'listitem');
    thumb.setAttribute('aria-label', `View image ${index + 1}`);
    thumb.innerHTML = `<img src="${image}" alt="" loading="lazy" width="80" height="80">`;
    thumb.addEventListener('click', () => {
      elements.modalMainImage.src = image;
      document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
    });
    elements.modalThumbnails.appendChild(thumb);
  });

  // Sizes
  elements.modalSizes.innerHTML = '';
  product.sizes.forEach(size => {
    const chip = document.createElement('button');
    chip.className = `size-chip ${size === state.selectedSize ? 'selected' : ''}`;
    chip.textContent = size;
    chip.addEventListener('click', () => {
      state.selectedSize = size;
      document.querySelectorAll('#modal-sizes .size-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      updateContactButtons();
    });
    elements.modalSizes.appendChild(chip);
  });

  // Colors
  elements.modalColors.innerHTML = '';
  product.colors.forEach(color => {
    const chip = document.createElement('button');
    chip.className = `color-chip ${color.name === state.selectedColor?.name ? 'selected' : ''}`;
    chip.setAttribute('aria-label', `Select color: ${color.name}`);
    chip.style.backgroundColor = color.hex;
    if (color.image) {
      chip.classList.add('has-image');
      chip.style.backgroundImage = `url(${color.image})`;
    }
    chip.addEventListener('click', () => {
      state.selectedColor = color;
      document.querySelectorAll('.color-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
    });
    elements.modalColors.appendChild(chip);
  });

  // Status
  elements.modalStatus.className = `status-badge ${STATUS_CLASSES[product.stock] || ''}`;
  elements.modalStatus.innerHTML = `
    <span class="status-dot ${product.stock === 'in-stock' ? 'status-dot--in-stock' :
                                  product.stock === 'low-stock' ? 'status-dot--low-stock' :
                                  'status-dot--out-of-stock'}" aria-hidden="true"></span>
    ${STATUS_LABELS[product.stock] || 'Unknown'}
  `;

  // Update contact buttons
  updateContactButtons();

  // Show modal
  elements.modal.showModal();
  document.body.style.overflow = 'hidden';

  // Focus trap
  elements.modalClose.focus();
}

/**
 * Update contact buttons with current selection
 */
function updateContactButtons() {
  if (!state.selectedProduct) return;

  const messengerLink = generateMessengerLink(state.selectedProduct, state.selectedSize);
  const whatsappLink = generateWhatsAppLink(state.selectedProduct, state.selectedSize);

  elements.modalContactBtn.onclick = () => {
    window.open(messengerLink, '_blank', 'noopener,noreferrer');
    showToast('Opening Facebook Messenger...', 'success');
  };

  elements.modalWhatsAppBtn.href = whatsappLink;
}

/**
 * Contact for order from product card
 */
function contactForOrder(product) {
  const messengerLink = generateMessengerLink(product);
  window.open(messengerLink, '_blank', 'noopener,noreferrer');
  showToast('Opening Facebook Messenger...', 'success');
}

/**
 * Close product modal
 */
function closeProductModal() {
  elements.modal.close();
  document.body.style.overflow = '';
  state.selectedProduct = null;
  state.selectedSize = null;
  state.selectedColor = null;
}

/**
 * Handle keyboard navigation in modal
 */
function handleModalKeydown(e) {
  if (e.key === 'Escape') {
    closeProductModal();
  }

  // Focus trap
  if (e.key === 'Tab') {
    const focusableElements = elements.modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault();
      lastElement.focus();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault();
      firstElement.focus();
    }
  }
}

/**
 * Toggle mobile navigation
 */
function toggleNav() {
  const isExpanded = elements.navToggle.getAttribute('aria-expanded') === 'true';
  elements.navToggle.setAttribute('aria-expanded', !isExpanded);
  elements.navMenu.classList.toggle('active');
}

/**
 * Close mobile nav on link click
 */
function closeNav() {
  elements.navToggle.setAttribute('aria-expanded', 'false');
  elements.navMenu.classList.remove('active');
}

/**
 * Smooth scroll to section
 */
function scrollToSection(href) {
  if (href.startsWith('#')) {
    const target = document.querySelector(href);
    if (target) {
      const headerHeight = document.querySelector('.header').offsetHeight;
      const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    }
  }
}

/**
 * Handle contact form submission
 */
async function handleContactForm(e) {
  e.preventDefault();

  const formData = new FormData(elements.contactForm);
  const data = Object.fromEntries(formData);

  // Show loading state
  const submitBtn = elements.contactForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Sending...';

  try {
    // For Formspree or similar service
    const response = await fetch(elements.contactForm.action, {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      showToast('Message sent successfully! We\'ll get back to you soon.', 'success');
      elements.contactForm.reset();
    } else {
      throw new Error('Form submission failed');
    }
  } catch (error) {
    // Fallback: open email client
    const mailtoLink = `mailto:${CONFIG.contact.email}?subject=Inquiry from ${data.name}&body=${encodeURIComponent(
      `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || 'Not provided'}\n\nMessage:\n${data.message}`
    )}`;
    window.location.href = mailtoLink;
    showToast('Opening your email client...', 'info');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

// ========================================
// Data Loading
// ========================================

/**
 * Load products from JSON file
 */
async function loadProducts() {
  try {
    const response = await fetch('assets/data/products.json');
    if (!response.ok) throw new Error('Failed to load products');
    const data = await response.json();
    state.products = data.products || [];
    initializeProducts();
  } catch (error) {
    console.error('Error loading products:', error);
    // Fallback to sample data
    loadSampleProducts();
  }
}

/**
 * Initialize products after loading
 */
function initializeProducts() {
  // Featured: first 4 products
  renderProductGrid(state.products, elements.featuredGrid, 4);

  // New arrivals: products marked as new
  const newArrivals = state.products.filter(p => p.isNew).slice(0, 4);
  renderProductGrid(newArrivals, elements.newArrivalsGrid, 4);

  // All products
  state.filteredProducts = [...state.products];
  renderProductGrid(state.products, elements.collectionGrid);
}

/**
 * Load sample products (fallback)
 */
function loadSampleProducts() {
  state.products = getSampleProducts();
  initializeProducts();
}

/**
 * Sample product data
 */
function getSampleProducts() {
  return [
    {
      id: 'dress-001',
      name: 'Floral Summer Midi Dress',
      price: 3200,
      category: 'casual',
      isNew: true,
      onSale: false,
      stock: 'in-stock',
      description: 'A beautiful floral print midi dress perfect for summer days. Made from lightweight, breathable cotton blend fabric with a flattering A-line silhouette. Features a V-neckline, adjustable spaghetti straps, and a concealed side zipper. The vibrant floral pattern adds a touch of elegance to your casual wardrobe.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Floral Blue', hex: '#4A90D9', image: null },
        { name: 'Floral Pink', hex: '#E8B4B8', image: null },
        { name: 'Floral Yellow', hex: '#F5E6A0', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1562157873-818b0701d30d?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-002',
      name: 'Elegant Evening Gown',
      price: 8500,
      category: 'party',
      isNew: true,
      onSale: false,
      stock: 'in-stock',
      description: 'Stunning floor-length evening gown crafted from premium chiffon with a subtle shimmer. Features a sweetheart neckline, fitted bodice with delicate beading, and a flowing A-line skirt. The back features a subtle keyhole detail with a button closure. Perfect for formal events, weddings, and special occasions.',
      sizes: ['XS', 'S', 'M', 'L'],
      colors: [
        { name: 'Midnight Navy', hex: '#1B2A4A', image: null },
        { name: 'Burgundy', hex: '#8B1A2E', image: null },
        { name: 'Emerald Green', hex: '#1A5C3E', image: null },
        { name: 'Champagne', hex: '#F7E7CE', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1566174053879-31a68575e9be?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-003',
      name: 'Traditional Embroidered Kurta',
      price: 4500,
      category: 'traditional',
      isNew: false,
      onSale: true,
      stock: 'in-stock',
      description: 'Exquisite hand-embroidered kurta dress celebrating traditional craftsmanship. Made from premium cotton silk blend with intricate thread work on the neckline, sleeves, and hem. Features a comfortable straight cut with side slits for ease of movement. Comes with matching dupatta.',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: [
        { name: 'Ivory White', hex: '#FFFFF0', image: null },
        { name: 'Soft Peach', hex: '#FFDAB9', image: null },
        { name: 'Mint Green', hex: '#98FF98', image: null },
        { name: 'Powder Blue', hex: '#B0E0E6', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1583391733956-3750e0342cf5?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600180758890-88a33b43886e?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-004',
      name: 'Casual Denim Shirt Dress',
      price: 2800,
      category: 'casual',
      isNew: false,
      onSale: false,
      stock: 'low-stock',
      description: 'Versatile denim shirt dress that transitions effortlessly from day to night. Made from soft, washed denim with a relaxed fit. Features a classic collar, button-down front, chest pockets, and a removable waist belt. Roll up the sleeves for a laid-back look or wear it open over a tank as a light jacket.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Light Wash', hex: '#A8D0E6', image: null },
        { name: 'Medium Wash', hex: '#6B9AC4', image: null },
        { name: 'Dark Wash', hex: '#3B5D8C', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-005',
      name: 'Satin Cocktail Dress',
      price: 5200,
      category: 'party',
      isNew: true,
      onSale: false,
      stock: 'in-stock',
      description: 'Luxurious satin cocktail dress with a flattering wrap silhouette. The fluid fabric drapes beautifully, creating an elegant V-neckline and a subtle ruching at the waist. Features a midi length with a slight high-low hem and short kimono sleeves. The perfect choice for cocktail parties and evening events.',
      sizes: ['XS', 'S', 'M', 'L'],
      colors: [
        { name: 'Rose Gold', hex: '#E8B4B8', image: null },
        { name: 'Pearl White', hex: '#F8F8FF', image: null },
        { name: 'Sage Green', hex: '#9CAF88', image: null },
        { name: 'Lavender', hex: '#E6E6FA', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1566174053879-31a68575e9be?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-006',
      name: 'Handwoven Cotton Saree Dress',
      price: 3800,
      category: 'traditional',
      isNew: false,
      onSale: false,
      stock: 'in-stock',
      description: 'Modern take on traditional wear - a pre-draped saree dress made from handwoven cotton. Combines the elegance of a saree with the comfort of a dress. Features a structured bodice, pleated drape, and attached pallu. No draping skills needed - just zip and go!',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Crimson Red', hex: '#DC143C', image: null },
        { name: 'Royal Blue', hex: '#4169E1', image: null },
        { name: 'Mustard Yellow', hex: '#FFDB58', image: null },
        { name: 'Forest Green', hex: '#228B22', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1583391733956-3750e0342cf5?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600180758890-88a33b43886e?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-007',
      name: 'Linen Summer Sundress',
      price: 2600,
      category: 'casual',
      isNew: true,
      onSale: false,
      stock: 'in-stock',
      description: 'Effortlessly chic linen sundress for warm weather. Made from 100% European linen that gets softer with every wash. Features a square neckline, wide straps, elasticated back bodice for comfort, and a tiered skirt with pockets. The natural texture and relaxed fit make it a summer essential.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Natural Linen', hex: '#F5F0E1', image: null },
        { name: 'Terracotta', hex: '#E2725B', image: null },
        { name: 'Olive Green', hex: '#6B8E23', image: null },
        { name: 'Sky Blue', hex: '#87CEEB', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-008',
      name: 'Sequin Party Mini Dress',
      price: 4800,
      category: 'party',
      isNew: false,
      onSale: true,
      stock: 'low-stock',
      description: 'Show-stopping sequin mini dress that catches every light. Fully lined with soft mesh for comfort. Features a high neckline, long sleeves with slight puff at shoulders, and a concealed back zipper. The all-over sequin pattern creates a dazzling effect perfect for holiday parties and celebrations.',
      sizes: ['XS', 'S', 'M', 'L'],
      colors: [
        { name: 'Silver Sparkle', hex: '#C0C0C0', image: null },
        { name: 'Gold Glitter', hex: '#FFD700', image: null },
        { name: 'Black Shimmer', hex: '#1A1A1A', image: null },
        { name: 'Rose Quartz', hex: '#E8B4B8', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1566174053879-31a68575e9be?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-009',
      name: 'Boho Maxi Dress',
      price: 3500,
      category: 'casual',
      isNew: false,
      onSale: false,
      stock: 'in-stock',
      description: 'Free-spirited bohemian maxi dress with a romantic vibe. Made from flowing viscose crepe with an all-over paisley print. Features a deep V-neckline with tassel ties, billowy bishop sleeves, and a tiered skirt that moves beautifully. The smocked waist provides a flattering fit.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Rust Orange', hex: '#B7410E', image: null },
        { name: 'Deep Teal', hex: '#008080', image: null },
        { name: 'Burgundy', hex: '#800020', image: null },
        { name: 'Mustard', hex: '#FFDB58', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-010',
      name: 'Silk Blend Anarkali',
      price: 6200,
      category: 'traditional',
      isNew: true,
      onSale: false,
      stock: 'in-stock',
      description: 'Regal Anarkali dress crafted from premium silk blend fabric. Features a heavily embroidered yoke with zari and sequin work, flowing kalis (panels) that create beautiful volume, and a matching chiffon dupatta with embroidered border. The floor-length silhouette creates a majestic presence.',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Royal Purple', hex: '#6A0DAD', image: null },
        { name: 'Deep Maroon', hex: '#800000', image: null },
        { name: 'Teal Green', hex: '#008080', image: null },
        { name: 'Gold Beige', hex: '#F5E6A0', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1583391733956-3750e0342cf5?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1600180758890-88a33b43886e?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-011',
      name: 'Wrap Dress with Belt',
      price: 3100,
      category: 'casual',
      isNew: false,
      onSale: false,
      stock: 'in-stock',
      description: 'Classic wrap dress that flatters every figure. Made from jersey knit fabric with a beautiful drape. Features a true wrap front with tie closure, three-quarter sleeves, and a midi length. Comes with a matching fabric belt. Versatile enough for office, brunch, or evening drinks.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Navy Blue', hex: '#1B2A4A', image: null },
        { name: 'Forest Green', hex: '#228B22', image: null },
        { name: 'Brick Red', hex: '#CB4154', image: null },
        { name: 'Black', hex: '#1A1A1A', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop'
      ]
    },
    {
      id: 'dress-012',
      name: 'Off-Shoulder Party Dress',
      price: 4200,
      category: 'party',
      isNew: true,
      onSale: false,
      stock: 'in-stock',
      description: 'Romantic off-shoulder dress with a fitted bodice and flared skirt. Made from structured crepe fabric that holds its shape beautifully. Features a sweetheart neckline with elasticated off-shoulder sleeves, boned bodice for support, and a knee-length A-line skirt. Perfect for date nights and parties.',
      sizes: ['XS', 'S', 'M', 'L'],
      colors: [
        { name: 'Blush Pink', hex: '#E8B4B8', image: null },
        { name: 'Classic Red', hex: '#DC143C', image: null },
        { name: 'Midnight Black', hex: '#1A1A1A', image: null },
        { name: 'Ivory', hex: '#FFFFF0', image: null }
      ],
      images: [
        'https://images.unsplash.com/photo-1566174053879-31a68575e9be?w=600&h=800&fit=crop',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop'
      ]
    }
  ];
}

// ========================================
// Event Listeners
// ========================================

/**
 * Initialize all event listeners
 */
function initEventListeners() {
  // Search input with debounce
  const debouncedSearch = debounce(() => {
    state.searchQuery = elements.searchInput.value.trim();
    filterProducts();
  }, 300);

  elements.searchInput.addEventListener('input', debouncedSearch);

  // Filter buttons
  elements.filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active state
      elements.filterButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      // Update filter
      state.currentFilter = btn.dataset.filter;
      filterProducts();
    });
  });

  // Modal close
  elements.modalClose.addEventListener('click', closeProductModal);
  elements.modalOverlay.addEventListener('click', closeProductModal);

  // Modal keyboard
  elements.modal.addEventListener('keydown', handleModalKeydown);

  // Navigation toggle
  elements.navToggle.addEventListener('click', toggleNav);

  // Navigation links
  elements.navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        e.preventDefault();
        scrollToSection(href);
        closeNav();
      } else {
        closeNav();
      }
    });
  });

  // Contact form
  elements.contactForm.addEventListener('submit', handleContactForm);

  // Close modal on escape key globally
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && elements.modal.open) {
      closeProductModal();
    }
  });

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href !== '#') {
        e.preventDefault();
        scrollToSection(href);
      }
    });
  });
}

// ========================================
// Initialization
// ========================================

/**
 * Initialize the application
 */
async function init() {
  // Load products
  await loadProducts();

  // Initialize event listeners
  initEventListeners();

  // Add loaded class for CSS animations
  document.body.classList.add('loaded');

  // Announce ready for screen readers
  showToast('Welcome to Cute Wear!', 'info');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// ========================================
// Owner Management Functions (for admin workflow)
// ========================================

/**
 * Generate product JSON for owner to copy
 * This is used in the owner publishing workflow
 */
function generateProductJSON(productData) {
  const product = {
    id: `dress-${Date.now()}`,
    name: productData.name,
    price: parseInt(productData.price),
    category: productData.category,
    isNew: productData.isNew || false,
    onSale: productData.onSale || false,
    stock: productData.stock || 'in-stock',
    description: productData.description,
    sizes: productData.sizes.split(',').map(s => s.trim()),
    colors: productData.colors.split(',').map(c => {
      const [name, hex] = c.split('|').map(s => s.trim());
      return { name, hex: hex || '#E8B4B8', image: null };
    }),
    images: productData.images.split(',').map(i => i.trim())
  };

  return JSON.stringify(product, null, 2);
}

/**
 * Validate product data
 */
function validateProductData(data) {
  const errors = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push('Product name is required (minimum 2 characters)');
  }

  if (!data.price || isNaN(parseInt(data.price)) || parseInt(data.price) <= 0) {
    errors.push('Valid price in BDT is required');
  }

  if (!data.category || !CATEGORY_LABELS[data.category]) {
    errors.push('Valid category is required');
  }

  if (!data.description || data.description.trim().length < 10) {
    errors.push('Description is required (minimum 10 characters)');
  }

  if (!data.sizes || data.sizes.trim().length === 0) {
    errors.push('At least one size is required');
  }

  if (!data.colors || data.colors.trim().length === 0) {
    errors.push('At least one color is required (format: Name|#HEX)');
  }

  if (!data.images || data.images.trim().length === 0) {
    errors.push('At least one image URL is required');
  }

  return errors;
}

// Export for potential owner tool usage
window.CuteWear = {
  generateProductJSON,
  validateProductData,
  formatPrice,
  generateWhatsAppLink,
  generateMessengerLink,
  CONFIG
};
