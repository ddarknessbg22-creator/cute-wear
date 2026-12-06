# Cute Wear - Owner Publishing Workflow

This guide explains how to add, edit, and remove dresses from your Cute Wear catalogue using a secure, GitHub-based workflow. No backend server required.

## 🎯 Overview

Since GitHub Pages is static hosting, we use a **GitHub-backed content management workflow**:

1. You edit the `assets/data/products.json` file
2. Commit changes to your GitHub repository
3. GitHub Pages automatically rebuilds and deploys your site
4. Changes go live within 1-2 minutes

This approach is:
- ✅ **Secure** - No passwords or tokens in frontend code
- ✅ **Free** - Uses GitHub's free hosting and Actions
- ✅ **Version controlled** - Full history of all changes
- ✅ **Simple** - Edit one JSON file to manage all products

---

## 📦 Adding a New Dress

### Method 1: Direct GitHub Web Edit (Easiest)

1. Go to your repository on GitHub: `https://github.com/YOUR_USERNAME/cute-wear`
2. Navigate to `assets/data/products.json`
3. Click the **pencil icon (✏️)** to edit
4. Add a new product object to the `products` array (see format below)
5. Commit changes with a message like: `Add: New floral summer dress`
6. Wait 1-2 minutes for GitHub Pages to deploy

### Method 2: Local Edit + Git Push

```bash
# Clone your repo (first time only)
git clone https://github.com/YOUR_USERNAME/cute-wear.git
cd cute-wear

# Edit the file
# ... edit assets/data/products.json ...

# Commit and push
git add assets/data/products.json
git commit -m "Add: New floral summer dress"
git push origin main
```

---

## 📝 Product JSON Format

Each product must follow this exact structure:

```json
{
  "id": "dress-013",
  "name": "Your Dress Name",
  "price": 3500,
  "category": "casual",
  "isNew": true,
  "onSale": false,
  "stock": "in-stock",
  "description": "Detailed description of the dress...",
  "sizes": ["XS", "S", "M", "L", "XL"],
  "colors": [
    { "name": "Color Name", "hex": "#HEXCODE", "image": null },
    { "name": "Another Color", "hex": "#HEXCODE", "image": "https://..." }
  ],
  "images": [
    "https://image-url-1.jpg",
    "https://image-url-2.jpg",
    "https://image-url-3.jpg"
  ]
}
```

### Field Reference

| Field | Required | Type | Description |
|-------|----------|------|-------------|
| `id` | Yes | String | Unique identifier (use `dress-XXX` format) |
| `name` | Yes | String | Dress name (2-100 chars) |
| `price` | Yes | Number | Price in BDT (no currency symbol) |
| `category` | Yes | String | One of: `casual`, `party`, `traditional`, `new` |
| `isNew` | No | Boolean | Shows "New" badge (default: false) |
| `onSale` | No | Boolean | Shows "Sale" badge (default: false) |
| `stock` | No | String | One of: `in-stock`, `low-stock`, `out-of-stock` |
| `description` | Yes | String | Detailed description (10-2000 chars) |
| `sizes` | Yes | Array | Array of size strings (e.g., `["S", "M", "L"]`) |
| `colors` | Yes | Array | Array of color objects with `name`, `hex`, optional `image` |
| `images` | Yes | Array | Array of image URLs (min 1, max 5 recommended) |

### Category Values

- `casual` → **Casual Wear**
- `party` → **Party Wear**
- `traditional` → **Traditional Wear**
- `new` → **New Arrivals** (also shows in "New Arrivals" section)

### Stock Values

- `in-stock` → Green badge "In Stock"
- `low-stock` → Yellow badge "Low Stock"
- `out-of-stock` → Red badge "Out of Stock"

### Color Object Format

```json
{
  "name": "Blush Pink",
  "hex": "#E8B4B8",
  "image": "https://optional-pattern-image.jpg"
}
```

- `hex` is used for color swatches
- `image` is optional - for fabric/pattern images

---

## 🖼️ Image Guidelines

### Recommended Specs
- **Aspect ratio**: 3:4 (portrait) - e.g., 600×800, 900×1200, 1200×1600
- **Format**: JPG or WebP
- **Size**: Under 500KB each for fast loading
- **Count**: 2-3 images per dress (main + detail/alternate angles)

### Image Hosting Options

#### Option 1: GitHub Repository (Free, Simple)
1. Create `assets/images/products/` folder in your repo
2. Upload images there
3. Reference as: `assets/images/products/dress-013-1.jpg`

#### Option 2: Cloudinary (Free Tier - Recommended)
1. Create free account at cloudinary.com
2. Upload images, get URLs
3. Auto-optimization, CDN delivery
4. Reference as: `https://res.cloudinary.com/your-cloud/image/upload/...`

#### Option 3: Imgur / ImgBB / PostImages
- Free image hosting
- Direct image links
- Good for small catalogues

#### Option 4: Your Own Domain/CDN
- If you have hosting elsewhere
- Best performance control

> **Tip**: Use consistent naming: `dress-{id}-{number}.jpg` (e.g., `dress-013-1.jpg`, `dress-013-2.jpg`)

---

## ✏️ Editing an Existing Dress

1. Open `assets/data/products.json` on GitHub
2. Find the product by `id`
3. Modify any fields
4. Commit changes

### Common Edits
- **Price change**: Update `price` value
- **Stock update**: Change `stock` to `low-stock` or `out-of-stock`
- **Add sale**: Set `onSale: true`
- **New arrival**: Set `isNew: true` (auto-removes after 30 days manually)
- **Update images**: Replace URLs in `images` array
- **Add size/color**: Add to respective arrays

---

## 🗑️ Removing a Dress

1. Open `assets/data/products.json` on GitHub
2. Delete the entire product object (including commas)
3. Commit changes

> **Alternative**: Set `stock: "out-of-stock"` to hide from main view but keep record

---

## 🔄 Bulk Updates

For multiple changes at once, edit locally:

```bash
# Pull latest
git pull origin main

# Edit products.json in your favorite editor
# VS Code, Sublime, Notepad++, etc.

# Validate JSON syntax before committing!
# Use: cat assets/data/products.json | python -m json.tool

# Commit and push
git add assets/data/products.json
git commit -m "Update: Seasonal collection refresh"
git push origin main
```

---

## ✅ Validation Checklist

Before committing, verify:

- [ ] Valid JSON syntax (no trailing commas, proper brackets)
- [ ] All required fields present
- [ ] `id` is unique
- [ ] `price` is a number (not string)
- [ ] `category` is one of the 4 valid values
- [ ] `stock` is one of the 3 valid values
- [ ] `sizes` array has at least 1 item
- [ ] `colors` array has at least 1 item with `name` and `hex`
- [ ] `images` array has at least 1 valid URL
- [ ] Image URLs are accessible (test in browser)
- [ ] Description is meaningful (not placeholder text)

---

## 🛠️ Helper Tools

### Online JSON Validator
- [jsonlint.com](https://jsonlint.com)
- [codebeautify.org/jsonvalidator](https://codebeautify.org/jsonvalidator)

### Generate Product JSON (Browser Console)
Open your live site, open DevTools Console, and run:

```javascript
// Fill in your product details
const productData = {
  name: "Your Dress Name",
  price: "3500",
  category: "casual",
  isNew: "true",
  onSale: "false",
  stock: "in-stock",
  description: "Your detailed description...",
  sizes: "XS, S, M, L, XL",
  colors: "Blush Pink|#E8B4B8, Navy Blue|#1B2A4A",
  images: "https://img1.jpg, https://img2.jpg"
};

// Generate JSON
console.log(CuteWear.generateProductJSON(productData));
```

Copy the output and paste into `products.json`.

### Validate Product Data (Browser Console)
```javascript
const errors = CuteWear.validateProductData(productData);
if (errors.length) {
  console.error('Validation errors:', errors);
} else {
  console.log('✅ Valid product data');
}
```

---

## 🚀 Deployment & Going Live

### Initial Setup (One Time)

1. **Create GitHub Repository**
   - Go to github.com/new
   - Name: `cute-wear`
   - Public (required for free GitHub Pages)
   - Don't initialize with README

2. **Upload Files**
   ```bash
   cd cute-wear
   git init
   git add .
   git commit -m "Initial commit: Cute Wear boutique website"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/cute-wear.git
   git push -u origin main
   ```

3. **Enable GitHub Pages**
   - Go to Settings → Pages
   - Source: "Deploy from a branch"
   - Branch: `main` / `(root)`
   - Save

4. **Wait 1-2 minutes**, then visit: `https://YOUR_USERNAME.github.io/cute-wear/`

### Custom Domain (Optional)
1. In Settings → Pages → Custom domain: `cutewear.com`
2. Add CNAME record in your DNS: `cutewear.com` → `YOUR_USERNAME.github.io`
3. Enable "Enforce HTTPS"

---

## 📱 Testing Your Changes

After pushing changes:
1. Wait for GitHub Actions to complete (check Actions tab)
2. Visit your live site
3. Hard refresh (Ctrl+Shift+R / Cmd+Shift+R)
4. Check:
   - New dress appears in correct category
   - Images load properly
   - Price displays correctly
   - Contact buttons work
   - Mobile layout looks good

---

## 🆘 Troubleshooting

### Changes Not Showing
- Check GitHub Actions tab for build status
- Clear browser cache (hard refresh)
- Wait 2-3 minutes for CDN propagation

### JSON Parse Error
- Validate at jsonlint.com
- Check for trailing commas
- Ensure all strings are quoted

### Images Not Loading
- Verify URLs are direct image links (not HTML pages)
- Check CORS if using external hosts
- Try opening image URL directly in browser

### Layout Broken
- Check browser console for errors
- Ensure all required fields present
- Verify image aspect ratios (3:4 recommended)

---

## 📞 Quick Reference Commands

```bash
# Clone repo
git clone https://github.com/YOUR_USERNAME/cute-wear.git

# Pull latest changes
git pull origin main

# Check status
git status

# Add and commit
git add assets/data/products.json
git commit -m "Add: New dress name"

# Push to GitHub
git push origin main

# View commit history
git log --oneline -10
```

---

## 💡 Pro Tips

1. **Batch updates**: Make multiple changes in one commit
2. **Use descriptive commit messages**: `Add: Floral summer dress`, `Fix: Price correction for dress-005`
3. **Keep backups**: Download `products.json` periodically
4. **Test locally**: Open `index.html` directly in browser before pushing
5. **Image optimization**: Use TinyPNG or Squoosh before uploading
6. **Seasonal cleanup**: Archive old products by moving to separate file

---

## 🔐 Security Notes

- **Never** commit API keys, tokens, or passwords
- **Never** put sensitive data in `products.json`
- Repository must be **Public** for free GitHub Pages
- Only you (or collaborators you add) can push changes
- All changes are tracked in Git history

---

## 📚 Additional Resources

- [GitHub Pages Docs](https://docs.github.com/en/pages)
- [GitHub Actions for Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [JSON Specification](https://www.json.org/json-en.html)
- [Unsplash for free images](https://unsplash.com)

---

**Need help?** Open an issue on your GitHub repo or check the main README.md for support contacts.
