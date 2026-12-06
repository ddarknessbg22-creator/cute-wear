# Cute Wear — Owner Guide

How to add, change and remove dresses on your website. No code required.

---

## The short version

1. Open **`https://ddarknessbg22-creator.github.io/cute-wear/admin.html`**
2. Paste your access key once
3. Tap **+ New dress**, fill the form, add photos
4. Tap **Save & publish**
5. Your shop updates in about a minute

Bookmark that address — it is your control panel. It is not linked from the
public site.

---

## First time: create your access key

The shop is a static website, so there is no password server to log in to.
Publishing is authorised by GitHub itself, using a personal access key that
belongs to you. One key is enough, and you only do this once per device.

1. Go to **https://github.com/settings/personal-access-tokens/new**
2. **Token name:** `Cute Wear Studio`
3. **Expiration:** 90 days (or whatever you prefer — you can always make a new one)
4. **Repository access:** *Only select repositories* → **`cute-wear`**
5. **Permissions → Repository permissions → Contents:** *Read and write*
   - Leave every other permission alone
6. Press **Generate token** and copy it. It starts with `github_pat_`
7. Paste it into the Studio and press **Connect**

> **The two settings that matter.** If the Studio ever says it can read but not
> write, one of these is wrong:
>
> 1. **Repository access** must be *Only select repositories* with `cute-wear`
>    ticked. Choosing *Public repositories (read-only)* makes the key
>    permanently read-only — it cannot save, even with the right permission.
> 2. **Contents** must be *Read and write*, not *Read*.
>
> Fix either one, press **Update** on the key page, then reconnect.

> **Keep the key private, like a password.** It can edit this one repository and
> nothing else. If it leaks, delete it on that same GitHub page and make a new
> one — your website is not affected.

### Why this is safe

- The key is **never** written into the website files. There is nothing to steal
  from the public code.
- It lives **only in your browser**: until you close the tab, or on this device
  if you tick "Remember on this device".
- Anyone can *open* the Studio page, but only someone holding a write-capable key
  can actually save. Publishing is checked by GitHub on every save.
- A password typed into JavaScript would have been fake security — anyone could
  read it. This is real authorisation.

---

## Adding a dress

1. **+ New dress**
2. **Photos** — tap *Add photos* and pick from your gallery. The first photo is
   the cover. They are resized automatically, so phone photos are fine.
3. **Name** and **Price** in taka
4. **Availability** — In stock / Only a few left / Sold out
5. **Category** — Casual, Party, Traditional or New Arrival
6. **Description** — fabric, fit, occasion
7. **Sizes** — tap the ones you offer; add anything unusual in the box
8. **Colours** — tap the swatch to pick a colour, type its name
9. **Save & publish**

The dress appears at the top of your shop.

### About the badges

- **New** — shows a small "New" tag; useful for the first few weeks
- **Sale** — shows a "Sale" tag

Both are optional switches.

### About "Sold out"

A sold-out dress stays visible but is greyed out, and customers cannot start an
order. That is usually better than deleting it — it shows the dress existed and
sold.

---

## Editing a dress

Tap it in the list on the left, change anything, then **Save changes**.

## Deleting a dress

Open it, tap **Delete**, confirm. The photos you uploaded stay in the repository
(they cost nothing), but the dress disappears from the shop.

---

## What customers see

- One catalogue with a single search box — they can search by name, colour or size
- Tap a dress → photos, price, description, sizes, colours, availability
- **Contact to Order** opens Facebook Messenger or WhatsApp with a message already
  written for them:

  > Hi Cute Wear! I'd like to order:
  >
  > Handwoven Cotton Saree Dress
  > Ref dress-006 · Size S · Colour Crimson Red
  > ৳3,800
  >
  > Is it available?

  That gives you the dress, the reference number, the size, the colour and the
  price — everything needed to confirm.

---

## Change your contact details

In `script.js`, at the very top:

```js
const CONFIG = {
  contact: {
    facebook: 'https://m.me/YOUR_PAGE',       // your Messenger link
    whatsapp: 'https://wa.me/8801712345678',  // digits only, with country code
    email: 'hello@cutewear.com'
  },
  ...
};
```

Also update the same links in `index.html` (the Contact section and the footer),
and the address and phone number in the footer.

> These are placeholders right now. Replace them before you share the site.

---

## Advanced: editing the catalogue file directly

The Studio just writes `assets/data/products.json` for you. If you ever prefer
to edit it by hand (for bulk changes), the file is a plain JSON list:

```json
{
  "products": [
    {
      "id": "dress-013",
      "name": "Dress name",
      "price": 3500,
      "category": "casual",
      "isNew": true,
      "onSale": false,
      "stock": "in-stock",
      "description": "…",
      "sizes": ["S", "M", "L"],
      "colors": [{ "name": "Blush Pink", "hex": "#E8B4B8", "image": null }],
      "images": ["assets/images/products/my-photo.jpg"]
    }
  ]
}
```

| Field | Values |
|---|---|
| `category` | `casual`, `party`, `traditional`, `new` |
| `stock` | `in-stock`, `low-stock`, `out-of-stock` |
| `price` | a number, no ৳ symbol |
| `colors[].hex` | any `#RRGGBB` colour |
| `images` | relative paths or full `https://` URLs |

Validate the file at [jsonlint.com](https://jsonlint.com) before committing.

---

## Photos

Uploaded photos go to `assets/images/products/` and are shrunk to a maximum of
1200 pixels on the long edge as JPEG, so pages stay fast.

The 12 sample dresses ship with simple illustrated artwork. Replace them with
your own photos through the Studio — open the dress, add your photos, remove the
old ones, save.

---

## If something goes wrong

| Problem | What to do |
|---|---|
| "That key was not accepted" | The key was copied incompletely, or expired. Make a new one. |
| "The key can read … but not write" | Edit the key's permissions: Contents → Read and write |
| "No access to owner/repo" | Check the repository name in the Studio's *Repository* section |
| "The catalogue changed elsewhere" | Tap **Reload**, then save again |
| Saved but the site looks old | Wait a minute, then pull to refresh |
| Photos did not upload | Check your connection; very large files are rejected over 25 MB |

---

## Cost

Everything here is free: GitHub Pages hosting, the repository, and the access
key.
