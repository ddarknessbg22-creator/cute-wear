# Cute Wear 🌸

> **Elegant dresses handpicked with love**

A dress boutique website for **Cute Wear** — vanilla HTML, CSS and JavaScript.
No frameworks, no backend, no build step. Customers browse and message you to
order; you publish dresses from a built-in owner studio.

**Live:** https://ddarknessbg22-creator.github.io/cute-wear/
**Studio:** https://ddarknessbg22-creator.github.io/cute-wear/admin.html

Hosting is portable: the site is plain static files plus a `_headers` file, so it
runs unchanged on Cloudflare Pages, Netlify or GitHub Pages. See
[Hosting](#hosting) below.

---

## How it works

| Who | What they can do |
|---|---|
| **Customers** | Browse, search, open a dress, contact you. Nothing else. |
| **You** | Everything above, plus publish, edit and delete dresses from `/admin.html` |

There are no customer accounts, no carts and no checkout. An order is a chat
message you receive — pre-filled with the dress, its reference, the chosen size,
colour and price.

---

## Features

**Shop**
- One responsive catalogue grid — no category tabs to click through
- A single search box (name, colour, size, description)
- Dress detail view: photo gallery, price, description, sizes, colours, stock
- Messengers/WhatsApp ordering with a pre-filled, itemised message
- Mobile-first, keyboard accessible, no layout shift

**Owner studio (`admin.html`)**
- Add, edit and delete dresses from the browser — no code, no JSON by hand
- Photo upload straight from a phone camera roll, resized in the browser
- Size chips, colour pickers, stock state, New/Sale badges
- Publishes by committing to GitHub, so the live site updates in about a minute
- Authorised by a GitHub access key held only in your browser

---

## Project structure

```
cute-wear/
├── index.html              shop
├── styles.css              shop styles
├── script.js               shop behaviour
├── admin.html              owner studio
├── admin.css               studio styles
├── admin.js                studio logic + GitHub API
├── assets/
│   ├── data/products.json  the catalogue (the studio writes this)
│   └── images/
│       ├── products/       dress photos
│       ├── favicon.svg
│       └── placeholder.svg
├── tools/
│   └── generate_dress_images.py   regenerates the sample artwork
├── OWNER_WORKFLOW.md       how to publish dresses (start here)
└── README.md
```

---

## Publishing dresses

Open **`/admin.html`**, connect once with a GitHub access key, then use the form.
Full step-by-step instructions, including creating the key, are in
[OWNER_WORKFLOW.md](OWNER_WORKFLOW.md).

### The security model, plainly

GitHub Pages is static hosting, so there is no server to check a password. Rather
than fake it with a JavaScript password (which anyone can read), the studio is
authorised by **GitHub itself**:

- The site contains **no credentials** — there is nothing to leak in the code.
- You supply a *fine-grained* personal access token scoped to this one
  repository, with `Contents: Read and write`.
- It is kept in `sessionStorage`, or `localStorage` only if you tick
  "Remember on this device".
- The token is only ever sent to `api.github.com`.
- Anyone can open the page; only a key holder can save. GitHub checks that on
  every write.

This is a genuine authorisation boundary rather than an obfuscated URL.

---

## Hosting

Any static host works. The only rule is that it must build from **this GitHub
repository** — not from files uploaded by hand — because the studio publishes by
committing to GitHub, and the host needs to see that commit.

### Cloudflare Pages (recommended)

Free, unlimited bandwidth, free SSL, global CDN.

1. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. Authorise Cloudflare for GitHub and pick the `cute-wear` repository
3. Build settings:
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Build output directory: **`/`**
4. **Save and Deploy**

You get `https://cute-wear.pages.dev`, or `https://<project>.pages.dev`.

### Netlify

Free, 100 GB/month. Same flow: **Add new site → Import an existing project →
GitHub → `cute-wear`**, build command empty, publish directory `/`.

### Custom domain

Buy the domain anywhere (`.app`, `.xyz`, `.shop`, `.com` — none are free), then
in Cloudflare Pages: **Custom domains → Set up a domain** and follow the DNS
instruction. HTTPS is automatic.

The studio keeps working on any domain — it detects the repository from the
GitHub Pages address, otherwise falls back to the default in `admin.js`, and the
*Repository* field in the studio lets you set it manually.

### GitHub Pages (current)

Settings → Pages → *Deploy from a branch* → `main` / `(root)`.

> Note: GitHub Pages serves the project under `/cute-wear/`, so use relative
> paths in HTML (this project does). On a custom domain the site sits at the
> root instead.

---

## Local preview

```bash
cd cute-wear
python3 -m http.server 8000
# open http://localhost:8000
```

`admin.html` works locally too — it derives the repository from the URL on
GitHub Pages, and you can type the owner/repo manually in the *Repository*
section otherwise.

---

## Customising

| What | Where |
|---|---|
| Contact links | `CONFIG.contact` at the top of `script.js`, plus the same links in `index.html` |
| Colours | `:root` custom properties in `styles.css` |
| Fonts | `--font-heading`, `--font-body` in `styles.css` |
| Shop text | `index.html` |
| Sample dress artwork | `tools/generate_dress_images.py` |

### The theme is deliberately light-only

Cute Wear has a fixed boutique palette — warm cream and soft pink. It does not
follow the phone's dark-mode setting. An automatic dark theme made the cream
header and hero go black while the logo turned white and vanished, and the footer
went light with white links. A boutique brand is better served by one consistent
look, so `color-scheme: light` is declared and no `prefers-color-scheme` override
exists.

---

## Technology

| Layer | |
|---|---|
| HTML | HTML5, semantic landmarks, ARIA |
| CSS | Custom properties, Grid, Flexbox, no framework |
| JS | Vanilla ES2020, `fetch`, `FileReader`, canvas image resize |
| Fonts | Playfair Display + DM Sans (Google Fonts CDN, system fallback) |
| Hosting | GitHub Pages |
| Images | Local files under `assets/images/products/` — nothing hotlinked, so nothing can 404 |
| Owner writes | GitHub Contents API, browser-held fine-grained token |

No dependencies, no bundler, no `package.json`.

---

## Browser support

Chrome/Edge 90+, Firefox 88+, Safari 14+, iOS 14+, Android 10+.
The studio additionally needs `createImageBitmap` (or falls back to `<img>`).

---

## Accessibility

Semantic landmarks, labelled controls, visible focus rings, 44 px touch targets,
`aria-pressed` on size and colour chips, `role="status"` on live counts, Escape to
close dialogs, and `prefers-reduced-motion` support.

---

## License

MIT — use it for your own shop.
