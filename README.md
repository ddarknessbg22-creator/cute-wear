# Cute Wear 🌸

> **Elegant dresses handpicked with love**

A beautiful, responsive dress boutique website for **Cute Wear** — built with vanilla HTML, CSS, and JavaScript. No frameworks, no backend, free hosting on GitHub Pages.

![Cute Wear Preview](assets/images/preview.jpg)

## ✨ Features

### 🛍️ Customer Experience
- **Beautiful Product Catalogue** — Responsive grid with category filters & search
- **Detailed Product Views** — Modal with image gallery, size/color selection, stock status
- **Easy Contact & Ordering** — One-click Facebook Messenger & WhatsApp with pre-filled messages
- **Mobile-First Design** — Works perfectly on phones, tablets, and desktops
- **Fast & Accessible** — Semantic HTML, proper ARIA, optimized images

### 👗 Product Management (Owner Only)
- **Secure GitHub-based Workflow** — Edit `assets/data/products.json` to manage inventory
- **No Backend Required** — Free hosting on GitHub Pages
- **Version Controlled** — Full history of all changes
- **Simple JSON Format** — Easy to understand and edit

### 🎨 Design Highlights
- Elegant boutique aesthetic with soft pastel colors
- Playfair Display + DM Sans typography
- Smooth animations & micro-interactions
- Rounded product cards with hover effects
- Premium spacing & visual hierarchy

---

## 🚀 Quick Start

### 1. Fork / Clone This Repository
```bash
git clone https://github.com/YOUR_USERNAME/cute-wear.git
cd cute-wear
```

### 2. Customize Configuration
Edit `script.js` — Update the `CONFIG.contact` object with your actual contact details:
```javascript
contact: {
  facebook: 'https://m.me/YOUR_FACEBOOK_PAGE',
  whatsapp: 'https://wa.me/YOUR_WHATSAPP_NUMBER',
  email: 'hello@yourdomain.com',
  phone: '+8801XXXXXXXXX'
}
```

### 3. Add Your Products
Edit `assets/data/products.json` with your dress catalogue. See [OWNER_WORKFLOW.md](OWNER_WORKFLOW.md) for detailed format.

### 4. Deploy to GitHub Pages
1. Push to your GitHub repository
2. Go to **Settings → Pages**
3. Source: **Deploy from a branch** → `main` / `(root)`
4. Save → Your site lives at `https://YOUR_USERNAME.github.io/cute-wear/`

### 5. (Optional) Custom Domain
Add your domain in **Settings → Pages → Custom domain** and configure DNS.

---

## 📁 Project Structure

```
cute-wear/
├── index.html              # Main HTML file
├── styles.css              # All styles (CSS custom properties, responsive)
├── script.js               # Vanilla JS (catalogue, modal, filters, contact)
├── README.md               # This file
├── OWNER_WORKFLOW.md       # Detailed owner publishing guide
├── assets/
│   ├── data/
│   │   └── products.json   # Product catalogue (edit this to manage products)
│   └── images/
│       ├── favicon.svg     # Site favicon
│       └── placeholder.svg # Fallback image
```

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| **HTML** | HTML5, Semantic markup, ARIA attributes |
| **CSS** | CSS3, Custom Properties, Flexbox, Grid, Media Queries |
| **JS** | Vanilla ES6+, Modules pattern, IntersectionObserver |
| **Fonts** | Google Fonts: Playfair Display + DM Sans (CDN, with system serif fallback) |
| **Hosting** | GitHub Pages (free, HTTPS, CDN) |
| **Images** | Local SVG artwork in `assets/images/products/` — no external image host, nothing can 404 |
| **Theme** | Deliberately light-only (fixed boutique palette); ignores the phone's dark-mode setting |

---

## 📱 Browser Support

| Browser | Version |
|---------|---------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Edge | 90+ |
| Mobile Safari | iOS 14+ |
| Chrome Mobile | Android 10+ |

Graceful degradation for older browsers.

---

## 🎯 Customization Guide

### Colors & Branding
Edit CSS custom properties in `styles.css`:
```css
:root {
  --color-pink: #E8B4B8;        /* Primary accent */
  --color-pink-dark: #D4A0A5;   /* Hover states */
  --color-cream: #FDF6F0;       /* Background */
  --color-text: #3D3D3D;        /* Primary text */
  /* ... more variables */
}
```

### Typography
```css
:root {
  --font-heading: 'Playfair Display', Georgia, serif;
  --font-body: 'DM Sans', -apple-system, sans-serif;
}
```

### Contact Links
Update in `script.js`:
```javascript
const CONFIG = {
  contact: {
    facebook: 'https://m.me/yourpage',
    whatsapp: 'https://wa.me/8801XXXXXXXXX',
    email: 'hello@yourdomain.com',
    phone: '+8801XXXXXXXXX'
  }
};
```

---

## 📦 Product Management

### Adding a Dress
1. Edit `assets/data/products.json`
2. Add new object to `products` array
3. Commit & push → Auto-deploys in ~1 minute

### Product Fields
```json
{
  "id": "dress-013",
  "name": "Dress Name",
  "price": 3500,
  "category": "casual|party|traditional",
  "isNew": true,
  "onSale": false,
  "stock": "in-stock|low-stock|out-of-stock",
  "description": "Detailed description...",
  "sizes": ["XS", "S", "M", "L"],
  "colors": [{"name": "Red", "hex": "#FF0000"}],
  "images": ["https://img1.jpg", "https://img2.jpg"]
}
```

See [OWNER_WORKFLOW.md](OWNER_WORKFLOW.md) for complete guide.

---

## 🔧 Development

### Local Preview
Simply open `index.html` in your browser, or use a local server:
```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .

# PHP
php -S localhost:8000
```

### Code Style
- 2-space indentation
- Semantic class names (BEM-ish)
- CSS custom properties for theming
- Vanilla JS with no dependencies

---

## ♿ Accessibility

- ✅ Semantic HTML5 elements
- ✅ ARIA labels & roles
- ✅ Focus management (modal trap)
- ✅ Keyboard navigation
- ✅ Color contrast (WCAG AA)
- ✅ Reduced motion support
- ✅ Screen reader announcements
- ✅ Alt text for all images

---

## 📄 License

MIT License — Feel free to use for your own boutique!

```
MIT License

Copyright (c) 2025 Cute Wear

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software...
```

---

## 🤝 Support & Contributing

### Need Help?
- Open a [GitHub Issue](https://github.com/YOUR_USERNAME/cute-wear/issues)
- Check [OWNER_WORKFLOW.md](OWNER_WORKFLOW.md) for common questions

### Want to Contribute?
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a Pull Request

---

## 🙏 Acknowledgments

- **Fonts**: [Google Fonts](https://fonts.google.com) — Playfair Display & DM Sans
- **Sample Images**: [Unsplash](https://unsplash.com) — Beautiful dress photography
- **Icons**: Custom SVG icons
- **Inspiration**: Boutique fashion websites worldwide

---

## 📞 Contact

**Cute Wear Boutique**
- 📍 Dhaka, Bangladesh
- 📧 hello@cutewear.com
- 📱 +880 1XXX XXXXXX
- 💬 [Facebook Messenger](https://m.me/cutewear)
- 💚 [WhatsApp](https://wa.me/8801XXXXXXXXX)

---

**Made with 💖 for small business owners who deserve beautiful websites without the complexity.**

---

## 🎨 About the sample images

The 12 sample dresses ship with **locally generated SVG artwork** (`assets/images/products/dress-XXX-1.svg` and `-2.svg`), not stock photographs.

Two reasons:

1. **Nothing can break.** There is no external image host to go offline or rate-limit you, so no product card can ever show a broken image.
2. **They are tiny.** All 24 files together are about 108 KB, versus several MB of JPEGs.

They are placeholders so you can see the finished layout. **Replace them with your real dress photos** when you are ready — see below.

### Swapping in your own photos

1. Put your photos in `assets/images/products/` (JPG or WebP, portrait 3:4, ideally under 300 KB each).
2. Point each dress at them in `assets/data/products.json`:

```json
"images": [
  "assets/images/products/my-dress-front.jpg",
  "assets/images/products/my-dress-back.jpg"
]
```

That is the only change needed. Any URL also works (`https://...`) if you prefer an external image host.

> The generator script stays in `tools/generate_dress_images.py` if you ever want to re-run or restyle the placeholder artwork. You can delete it once your photos are in.
