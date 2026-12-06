#!/usr/bin/env python3
"""
Generate elegant flat-illustration dress images for the Cute Wear sample catalogue.
Output: assets/images/products/<slug>.svg  (600x800, 3:4)

Design: soft studio backdrop + stylised garment silhouette in the dress palette.
Every file is local, so no image can 404.
"""

import os
import math

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "images", "products")
os.makedirs(OUT, exist_ok=True)


def clamp(v):
    return max(0, min(255, int(round(v))))


def shade(hex_color, factor):
    """factor <1 darkens, >1 lightens."""
    h = hex_color.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    if factor <= 1:
        r, g, b = r * factor, g * factor, b * factor
    else:
        t = factor - 1
        r, g, b = r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t
    return "#%02X%02X%02X" % (clamp(r), clamp(g), clamp(b))


def backdrop(slug, soft_hex):
    """Studio background: warm cream gradient, glow, floor shadow."""
    return f"""  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0%" stop-color="#FBF6F1"/>
      <stop offset="55%" stop-color="#F6EDE5"/>
      <stop offset="100%" stop-color="#EFE4DA"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="34%" r="52%">
      <stop offset="0%" stop-color="{soft_hex}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="{soft_hex}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="floor" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7A6250" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#7A6250" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg)"/>
  <ellipse cx="300" cy="300" rx="250" ry="270" fill="url(#glow)"/>
  <ellipse cx="300" cy="726" rx="168" ry="26" fill="url(#floor)"/>"""


def svg_doc(title, slug, body, soft_hex):
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800" role="img" aria-label="{title}">
  <title>{title}</title>
{backdrop(slug, soft_hex)}
{body}
</svg>
"""


def garment_defs(hex_color):
    base = hex_color
    light = shade(hex_color, 1.28)
    dark = shade(hex_color, 0.74)
    deep = shade(hex_color, 0.52)
    return f"""  <defs>
    <linearGradient id="cloth" x1="0.15" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="{light}"/>
      <stop offset="42%" stop-color="{base}"/>
      <stop offset="100%" stop-color="{dark}"/>
    </linearGradient>
    <linearGradient id="clothSoft" x1="0.5" y1="0" x2="0.5" y2="1">
      <stop offset="0%" stop-color="{light}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="{dark}" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="46%" stop-color="#FFFFFF" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
  </defs>"""


def folds(paths, color, width=2.0, opacity=0.3):
    out = []
    for d in paths:
        out.append(
            f'  <path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" '
            f'stroke-linecap="round" opacity="{opacity}"/>'
        )
    return "\n".join(out)


# ---------------------------------------------------------------- silhouettes

def dress_strappy_aline(c, deco=""):
    """Bodice + straps + flared midi skirt."""
    light, dark, deep = shade(c, 1.28), shade(c, 0.74), shade(c, 0.5)
    body = f"""{garment_defs(c)}
  <!-- skirt -->
  <path d="M252,392 Q300,410 348,392 L408,636 Q300,672 192,636 Z" fill="url(#cloth)"/>
  <path d="M252,392 Q300,410 348,392 L408,636 Q300,672 192,636 Z" fill="url(#sheen)" opacity="0.5"/>
  <!-- bodice -->
  <path d="M258,246 Q300,232 342,246 L348,392 Q300,408 252,392 Z" fill="url(#cloth)"/>
  <!-- straps -->
  <path d="M262,250 L268,196" stroke="{dark}" stroke-width="7" stroke-linecap="round" fill="none"/>
  <path d="M338,250 L332,196" stroke="{dark}" stroke-width="7" stroke-linecap="round" fill="none"/>
  <!-- neckline -->
  <path d="M268,196 Q300,244 332,196" fill="none" stroke="{deep}" stroke-width="2.5" opacity="0.55"/>
{folds(["M300,408 L300,650", "M276,414 Q262,520 246,628", "M324,414 Q338,520 354,628"], deep)}
  <path d="M300,392 L300,406" stroke="{deep}" stroke-width="6" opacity="0.35"/>"""
    return body + deco


def dress_evening_gown(c, deco=""):
    light = shade(c, 1.3)
    dark, deep = shade(c, 0.72), shade(c, 0.48)
    body = f"""{garment_defs(c)}
  <path d="M256,398 Q300,414 344,398 L400,724 Q300,752 200,724 Z" fill="url(#cloth)"/>
  <path d="M256,398 Q300,414 344,398 L400,724 Q300,752 200,724 Z" fill="url(#sheen)" opacity="0.45"/>
  <path d="M262,392 Q252,250 268,214 Q300,254 332,214 Q348,250 338,392 Q300,408 262,392 Z" fill="url(#cloth)"/>
  <path d="M268,214 Q300,254 332,214" fill="none" stroke="{deep}" stroke-width="2.5" opacity="0.6"/>
  <path d="M266,392 Q300,406 334,392" fill="none" stroke="{deep}" stroke-width="2" opacity="0.4"/>
{folds(["M300,412 L300,736", "M278,420 Q264,570 250,712", "M322,420 Q336,570 350,712", "M290,412 Q284,560 272,724"], deep, 2.2, 0.28)}
  <!-- beaded bodice sparkle -->
  <g fill="{light}" opacity="0.9">
    <circle cx="284" cy="300" r="2.2"/><circle cx="300" cy="316" r="2.2"/>
    <circle cx="316" cy="300" r="2.2"/><circle cx="292" cy="340" r="2"/>
    <circle cx="308" cy="352" r="2"/><circle cx="300" cy="284" r="1.8"/>
  </g>"""
    return body + deco


def dress_kurta(c, deco=""):
    dark, deep = shade(c, 0.72), shade(c, 0.5)
    accent = "#B0846A"
    body = f"""{garment_defs(c)}
  <!-- short set-in sleeves -->
  <path d="M266,248 L236,268 L228,388 L246,398 L260,332 Z" fill="url(#clothSoft)"/>
  <path d="M334,248 L364,268 L372,388 L354,398 L340,332 Z" fill="url(#clothSoft)"/>
  <path d="M236,268 L228,388" fill="none" stroke="{deep}" stroke-width="1.6" opacity="0.3"/>
  <path d="M364,268 L372,388" fill="none" stroke="{deep}" stroke-width="1.6" opacity="0.3"/>
  <!-- straight tunic body -->
  <path d="M262,244 L338,244 L344,436 L346,664 L254,664 L256,436 Z" fill="url(#cloth)"/>
  <!-- side slits -->
  <path d="M256,548 L254,664" stroke="{deep}" stroke-width="2" opacity="0.4"/>
  <path d="M344,548 L346,664" stroke="{deep}" stroke-width="2" opacity="0.4"/>
  <!-- neckline opening + mandarin collar -->
  <path d="M280,244 Q300,296 320,244 Q300,258 280,244 Z" fill="{deep}" opacity="0.5"/>
  <path d="M280,244 Q300,300 320,244" fill="none" stroke="{accent}" stroke-width="3" opacity="0.9"/>
  <path d="M286,240 Q300,252 314,240" fill="none" stroke="{accent}" stroke-width="2.2" opacity="0.6"/>
  <path d="M300,298 L300,352" stroke="{accent}" stroke-width="2.2" opacity="0.6"/>
  <!-- embroidery bands -->
  <path d="M262,244 L338,244" stroke="{accent}" stroke-width="2.4" opacity="0.5"/>
  <path d="M258,600 L344,600" stroke="{accent}" stroke-width="3" opacity="0.6"/>
  <path d="M254,664 L346,664" stroke="{accent}" stroke-width="3.5" opacity="0.72"/>
  <g fill="{accent}" opacity="0.6">
    <circle cx="272" cy="284" r="2.4"/><circle cx="328" cy="284" r="2.4"/>
    <circle cx="266" cy="316" r="2.2"/><circle cx="334" cy="316" r="2.2"/>
    <circle cx="272" cy="262" r="2"/><circle cx="328" cy="262" r="2"/>
  </g>
{folds(["M276,436 Q272,546 274,660", "M324,436 Q328,546 326,660"], deep, 1.8, 0.22)}"""
    return body + deco


def dress_shirt(c, deco=""):
    dark, deep = shade(c, 0.7), shade(c, 0.46)
    body = f"""{garment_defs(c)}
  <path d="M264,232 L336,232 L346,420 L350,650 L250,650 L254,420 Z" fill="url(#cloth)"/>
  <path d="M264,240 L212,296 L220,412 L258,392 L258,262 Z" fill="url(#clothSoft)"/>
  <path d="M336,240 L388,296 L380,412 L342,392 L342,262 Z" fill="url(#clothSoft)"/>
  <!-- collar -->
  <path d="M282,232 L300,272 L276,262 Z" fill="{shade(c,1.35)}" stroke="{dark}" stroke-width="1.6" opacity="0.95"/>
  <path d="M318,232 L300,272 L324,262 Z" fill="{shade(c,1.35)}" stroke="{dark}" stroke-width="1.6" opacity="0.95"/>
  <!-- button placket -->
  <path d="M300,272 L300,648" stroke="{deep}" stroke-width="2.2" opacity="0.55"/>
  <g fill="{shade(c,1.5)}" stroke="{deep}" stroke-width="1.1" opacity="0.85">
    <circle cx="300" cy="304" r="4"/><circle cx="300" cy="372" r="4"/>
    <circle cx="300" cy="440" r="4"/><circle cx="300" cy="508" r="4"/>
    <circle cx="300" cy="576" r="4"/><circle cx="300" cy="628" r="4"/>
  </g>
  <!-- belt -->
  <path d="M252,432 L348,432 L348,464 L252,464 Z" fill="{dark}" opacity="0.85"/>
  <rect x="286" y="436" width="28" height="24" rx="4" fill="{shade(c,1.45)}" stroke="{deep}" stroke-width="1.4" opacity="0.9"/>
{folds(["M276,470 L272,646", "M324,470 L328,646"], deep, 1.8, 0.28)}"""
    return body + deco


def dress_wrap(c, deco=""):
    dark, deep = shade(c, 0.7), shade(c, 0.46)
    body = f"""{garment_defs(c)}
  <path d="M254,396 Q300,412 346,396 L404,628 Q300,662 196,628 Z" fill="url(#cloth)"/>
  <path d="M254,396 Q300,412 346,396 L404,628 Q300,662 196,628 Z" fill="url(#sheen)" opacity="0.4"/>
  <!-- wrap bodice -->
  <path d="M258,238 L342,238 L346,396 Q300,412 254,396 Z" fill="url(#cloth)"/>
  <path d="M258,238 L300,300 L254,396 L258,340 Z" fill="{shade(c,1.3)}" opacity="0.9"/>
  <path d="M342,238 L300,300 L346,396 L342,340 Z" fill="{shade(c,0.86)}" opacity="0.95"/>
  <path d="M258,238 L300,300 L342,238" fill="none" stroke="{deep}" stroke-width="2.2" opacity="0.6"/>
  <!-- sleeves 3/4 -->
  <path d="M258,244 L214,300 L222,404 L252,392 L254,266 Z" fill="url(#clothSoft)"/>
  <path d="M342,244 L386,300 L378,404 L348,392 L346,266 Z" fill="url(#clothSoft)"/>
  <!-- tie belt -->
  <path d="M258,386 L342,386 L342,414 L258,414 Z" fill="{dark}" opacity="0.9"/>
  <path d="M300,404 Q294,436 284,452" stroke="{dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M300,404 Q316,430 330,444" stroke="{dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
{folds(["M278,418 Q264,520 250,620", "M322,418 Q336,520 350,620"], deep, 1.9, 0.28)}"""
    return body + deco


def dress_saree(c, deco=""):
    dark, deep = shade(c, 0.68), shade(c, 0.44)
    gold = "#D8AE63"
    body = f"""{garment_defs(c)}
  <!-- skirt -->
  <path d="M256,398 Q300,414 344,398 L398,690 Q300,718 202,690 Z" fill="url(#cloth)"/>
  <!-- pleats -->
  <path d="M240,690 L300,410 L316,412 L268,692 Z" fill="{shade(c,1.22)}" opacity="0.75"/>
  <path d="M268,692 L316,412 L330,414 L296,694 Z" fill="{shade(c,0.88)}" opacity="0.7"/>
  <!-- blouse -->
  <path d="M262,242 Q300,232 338,242 L342,392 Q300,406 258,392 Z" fill="url(#cloth)"/>
  <path d="M262,260 L222,300 L228,356 L258,346 L260,300 Z" fill="url(#clothSoft)"/>
  <path d="M338,260 L378,300 L372,356 L342,346 L340,300 Z" fill="url(#clothSoft)"/>
  <!-- blouse neckline -->
  <path d="M278,242 Q300,278 322,242 Q300,252 278,242 Z" fill="{deep}" opacity="0.5"/>
  <!-- pallu: diagonal sash from left shoulder to right hip -->
  <path d="M262,244 L288,232 L348,388 L320,404 Z" fill="{shade(c,1.14)}" opacity="0.96"/>
  <!-- pallu tail falling from the right hip to the hem -->
  <path d="M348,386 L378,406 L398,684 L352,700 Z" fill="{shade(c,1.06)}" opacity="0.9"/>
  <path d="M262,244 L288,232 L348,388 L320,404 Z" fill="none" stroke="{gold}" stroke-width="2.6" opacity="0.7"/>
  <path d="M378,406 L398,684" fill="none" stroke="{gold}" stroke-width="2.6" opacity="0.6"/>
  <path d="M202,690 Q300,718 398,690" fill="none" stroke="{gold}" stroke-width="4" opacity="0.85"/>
{folds(["M286,404 Q276,540 262,684", "M320,406 Q330,540 344,684"], deep, 1.8, 0.24)}"""
    return body + deco


def dress_sundress(c, deco=""):
    dark, deep = shade(c, 0.72), shade(c, 0.48)
    body = f"""{garment_defs(c)}
  <!-- tiered skirt -->
  <path d="M256,404 Q300,418 344,404 L392,540 Q300,566 208,540 Z" fill="url(#cloth)"/>
  <path d="M210,536 Q300,562 390,536 L424,690 Q300,726 176,690 Z" fill="url(#cloth)"/>
  <path d="M210,536 Q300,562 390,536" fill="none" stroke="{deep}" stroke-width="2" opacity="0.35"/>
  <!-- bodice square neck -->
  <path d="M256,246 L344,246 L344,406 Q300,420 256,406 Z" fill="url(#cloth)"/>
  <path d="M268,246 L268,286 L332,286 L332,246 Z" fill="#FBF6F1" opacity="0.0"/>
  <path d="M268,250 L268,290 L332,290 L332,250" fill="none" stroke="{deep}" stroke-width="2.2" opacity="0.45"/>
  <!-- straps -->
  <path d="M264,250 L272,205" stroke="{dark}" stroke-width="7" stroke-linecap="round"/>
  <path d="M336,250 L328,205" stroke="{dark}" stroke-width="7" stroke-linecap="round"/>
  <!-- pockets hint -->
  <path d="M232,586 Q244,574 256,586" fill="none" stroke="{deep}" stroke-width="2" opacity="0.3"/>
  <path d="M344,586 Q356,574 368,586" fill="none" stroke="{deep}" stroke-width="2" opacity="0.3"/>
{folds(["M300,420 L300,706", "M276,424 Q266,556 252,700", "M324,424 Q334,556 348,700"], deep, 1.9, 0.26)}"""
    return body + deco


def dress_sequin_mini(c, deco=""):
    dark, deep = shade(c, 0.66), shade(c, 0.42)
    body = f"""{garment_defs(c)}
  <!-- long sleeves hugging the arms -->
  <path d="M268,250 L242,266 L234,452 L258,458 L262,332 Z" fill="url(#clothSoft)"/>
  <path d="M332,250 L358,266 L366,452 L342,458 L338,332 Z" fill="url(#clothSoft)"/>
  <!-- short skirt -->
  <path d="M258,400 Q300,414 342,400 L378,516 Q300,540 222,516 Z" fill="url(#cloth)"/>
  <!-- fitted bodice high neck -->
  <path d="M266,238 L334,238 L338,400 Q300,414 262,400 Z" fill="url(#cloth)"/>
  <path d="M266,238 L334,238 L334,266 L266,266 Z" fill="{dark}" opacity="0.9"/>
  <path d="M274,238 Q300,252 326,238" fill="none" stroke="{deep}" stroke-width="2" opacity="0.4"/>
  <!-- sequins -->
  <g fill="#FFFFFF" opacity="0.55">
    <circle cx="282" cy="292" r="2"/><circle cx="300" cy="278" r="2"/>
    <circle cx="318" cy="292" r="2"/><circle cx="290" cy="322" r="2"/>
    <circle cx="310" cy="322" r="2"/><circle cx="300" cy="352" r="2"/>
    <circle cx="280" cy="382" r="2"/><circle cx="320" cy="382" r="2"/>
    <circle cx="262" cy="446" r="2"/><circle cx="300" cy="470" r="2"/>
    <circle cx="338" cy="446" r="2"/><circle cx="282" cy="494" r="2"/>
    <circle cx="320" cy="496" r="2"/><circle cx="248" cy="360" r="2"/>
    <circle cx="352" cy="360" r="2"/>
  </g>
{folds(["M300,418 L300,528", "M276,420 L262,524", "M324,420 L338,524"], deep, 1.7, 0.25)}"""
    return body + deco


def dress_boho_maxi(c, deco=""):
    dark, deep = shade(c, 0.7), shade(c, 0.46)
    body = f"""{garment_defs(c)}
  <path d="M254,402 Q300,418 346,402 L400,560 Q300,588 200,560 Z" fill="url(#cloth)"/>
  <path d="M200,556 Q300,584 400,556 L430,716 Q300,750 170,716 Z" fill="url(#cloth)"/>
  <path d="M200,556 Q300,584 400,556" fill="none" stroke="{deep}" stroke-width="2" opacity="0.32"/>
  <path d="M254,402 Q300,418 346,402" fill="none" stroke="{deep}" stroke-width="2" opacity="0.32"/>
  <!-- bodice V neck smocked -->
  <path d="M256,236 L344,236 L346,404 Q300,420 254,404 Z" fill="url(#cloth)"/>
  <path d="M268,236 L300,318 L332,236" fill="none" stroke="{deep}" stroke-width="2.4" opacity="0.5"/>
  <path d="M282,236 L300,318 L318,236 Z" fill="#FBF6F1" opacity="0.16"/>
  <!-- tassel ties -->
  <path d="M284,300 L272,344" stroke="{dark}" stroke-width="4" stroke-linecap="round"/>
  <path d="M316,300 L328,344" stroke="{dark}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="272" cy="348" r="4" fill="{dark}"/><circle cx="328" cy="348" r="4" fill="{dark}"/>
  <!-- bishop sleeves -->
  <path d="M256,242 Q212,258 202,318 Q216,372 236,364 Q228,312 256,286 Z" fill="url(#clothSoft)"/>
  <path d="M344,242 Q388,258 398,318 Q384,372 364,364 Q372,312 344,286 Z" fill="url(#clothSoft)"/>
{folds(["M300,422 L300,736", "M274,426 Q262,570 246,722", "M326,426 Q338,570 354,722"], deep, 1.9, 0.26)}"""
    return body + deco


def dress_anarkali(c, deco=""):
    dark, deep = shade(c, 0.68), shade(c, 0.44)
    gold = "#D8AE63"
    body = f"""{garment_defs(c)}
  <!-- huge flare -->
  <path d="M258,400 Q300,414 342,400 L442,730 Q300,762 158,730 Z" fill="url(#cloth)"/>
  <path d="M258,400 Q300,414 342,400 L442,730 Q300,762 158,730 Z" fill="url(#sheen)" opacity="0.34"/>
  <!-- kalis / panel folds -->
{folds(["M300,414 L300,752", "M284,412 Q258,580 216,742", "M316,412 Q342,580 384,742", "M272,410 Q236,570 188,736", "M328,410 Q364,570 412,736"], deep, 2.0, 0.24)}
  <!-- fitted bodice -->
  <path d="M262,238 Q300,228 338,238 L342,398 Q300,412 258,398 Z" fill="url(#cloth)"/>
  <!-- sleeves -->
  <path d="M262,246 Q228,282 226,352 L252,372 L258,300 Z" fill="url(#clothSoft)"/>
  <path d="M338,246 Q372,282 374,352 L348,372 L342,300 Z" fill="url(#clothSoft)"/>
  <!-- embroidered yoke -->
  <path d="M268,244 Q300,236 332,244 L334,300 Q300,310 266,300 Z" fill="{shade(c,1.2)}" opacity="0.9"/>
  <path d="M268,244 Q300,236 332,244" fill="none" stroke="{gold}" stroke-width="3" opacity="0.85"/>
  <path d="M266,300 Q300,310 334,300" fill="none" stroke="{gold}" stroke-width="2.4" opacity="0.7"/>
  <g fill="{gold}" opacity="0.7">
    <circle cx="284" cy="268" r="2.4"/><circle cx="300" cy="272" r="2.6"/>
    <circle cx="316" cy="268" r="2.4"/><circle cx="292" cy="290" r="2"/>
    <circle cx="308" cy="290" r="2"/>
  </g>
  <path d="M158,730 Q300,762 442,730" fill="none" stroke="{gold}" stroke-width="4" opacity="0.85"/>"""
    return body + deco


def dress_offshoulder(c, deco=""):
    dark, deep = shade(c, 0.72), shade(c, 0.48)
    body = f"""{garment_defs(c)}
  <path d="M258,400 Q300,414 342,400 L392,566 Q300,592 208,566 Z" fill="url(#cloth)"/>
  <path d="M258,400 Q300,414 342,400 L392,566 Q300,592 208,566 Z" fill="url(#sheen)" opacity="0.4"/>
  <!-- fitted bodice -->
  <path d="M258,286 Q300,272 342,286 L342,402 Q300,416 258,402 Z" fill="url(#cloth)"/>
  <!-- off shoulder band + sleeves -->
  <path d="M246,276 Q300,252 354,276 L354,300 Q300,278 246,300 Z" fill="{shade(c,1.16)}" opacity="0.95"/>
  <path d="M246,278 Q210,286 202,314 L214,340 Q224,308 248,300 Z" fill="url(#clothSoft)"/>
  <path d="M354,278 Q390,286 398,314 L386,340 Q376,308 352,300 Z" fill="url(#clothSoft)"/>
  <!-- sweetheart neckline hint -->
  <path d="M270,284 Q300,306 330,284" fill="none" stroke="{deep}" stroke-width="2" opacity="0.4"/>
{folds(["M300,416 L300,580", "M278,418 Q266,500 254,578", "M322,418 Q334,500 346,578"], deep, 1.9, 0.28)}"""
    return body + deco


# ---------------------------------------------------------------- decorations

def deco_floral(base_hex):
    """Scattered small flowers for the floral dress."""
    petals = [("#4A90D9", 0), ("#E8B4B8", 1), ("#F5E6A0", 2)]
    out = ['  <g opacity="0.9">']
    spots = [(268, 470), (330, 512), (286, 566), (352, 452), (240, 560),
             (312, 610), (270, 628), (356, 596), (292, 348), (318, 322)]
    for i, (x, y) in enumerate(spots):
        col = petals[i % 3][0]
        for k in range(5):
            a = math.radians(k * 72 + i * 12)
            px = x + 7 * math.cos(a)
            py = y + 7 * math.sin(a)
            out.append(f'    <circle cx="{px:.1f}" cy="{py:.1f}" r="4" fill="{col}" opacity="0.85"/>')
        out.append(f'    <circle cx="{x}" cy="{y}" r="2.6" fill="#FFFFFF" opacity="0.95"/>')
    out.append("  </g>")
    return "\n".join(out)


def deco_paisley():
    out = ['  <g opacity="0.55" stroke="#7A3B10" fill="none" stroke-width="1.6">']
    for x, y in [(264, 468), (330, 520), (286, 588), (346, 640), (250, 620)]:
        out.append(f'    <path d="M{x},{y} c9,-14 26,-6 22,10 c-4,15 -22,14 -26,2 c-3,-9 4,-17 12,-15"/>')
    out.append("  </g>")
    return "\n".join(out)


def deco_embroidery():
    out = ['  <g opacity="0.6" stroke="#B0846A" fill="none" stroke-width="1.6">']
    for y in range(466, 660, 34):
        out.append(f'    <path d="M250,{y} q14,-12 28,0 q14,12 28,0 q14,-12 28,0"/>')
    out.append("  </g>")
    return "\n".join(out)


def deco_sequin_glow():
    return ('  <g fill="#FFFFFF" opacity="0.35">\n'
            + "".join(f'    <circle cx="{300 + 74*math.cos(math.radians(a)):.1f}" '
                      f'cy="{470 + 46*math.sin(math.radians(a)):.1f}" r="2.4"/>\n'
                      for a in range(0, 360, 30))
            + "  </g>")


# ---------------------------------------------------------------- catalogue

DRESSES = [
    ("dress-001", "Floral Summer Midi Dress", "#4A90D9", dress_strappy_aline, lambda: deco_floral("#4A90D9")),
    ("dress-002", "Elegant Evening Gown", "#1B2A4A", dress_evening_gown, lambda: ""),
    ("dress-003", "Traditional Embroidered Kurta", "#F2E4CE", dress_kurta, lambda: ""),
    ("dress-004", "Casual Denim Shirt Dress", "#A8D0E6", dress_shirt, lambda: ""),
    ("dress-005", "Satin Cocktail Dress", "#E0A9AE", dress_wrap, lambda: ""),
    ("dress-006", "Handwoven Cotton Saree Dress", "#DC143C", dress_saree, lambda: ""),
    ("dress-007", "Linen Summer Sundress", "#EFE3CB", dress_sundress, lambda: ""),
    ("dress-008", "Sequin Party Mini Dress", "#B9BDC4", dress_sequin_mini, deco_sequin_glow),
    ("dress-009", "Boho Maxi Dress", "#B7410E", dress_boho_maxi, deco_paisley),
    ("dress-010", "Silk Blend Anarkali", "#6A0DAD", dress_anarkali, lambda: ""),
    ("dress-011", "Wrap Dress with Belt", "#1B2A4A", dress_wrap, lambda: ""),
    ("dress-012", "Off-Shoulder Party Dress", "#E8B4B8", dress_offshoulder, lambda: ""),
]

# Alternate vignette variants so each product has a "second angle".
ALTERNATES = {
    "dress-001": ("#4A90D9", dress_strappy_aline, lambda: deco_floral("#E8B4B8")),
    "dress-002": ("#8B1A2E", dress_evening_gown, lambda: ""),
    "dress-003": ("#D9C4A8", dress_kurta, lambda: ""),
    "dress-004": ("#6B9AC4", dress_shirt, lambda: ""),
    "dress-005": ("#1B2A4A", dress_wrap, lambda: ""),
    "dress-006": ("#4169E1", dress_saree, lambda: ""),
    "dress-007": ("#E2725B", dress_sundress, lambda: ""),
    "dress-008": ("#D9C07A", dress_sequin_mini, deco_sequin_glow),
    "dress-009": ("#008080", dress_boho_maxi, deco_paisley),
    "dress-010": ("#800000", dress_anarkali, lambda: ""),
    "dress-011": ("#228B22", dress_wrap, lambda: ""),
    "dress-012": ("#DC143C", dress_offshoulder, lambda: ""),
}


def write(slug, title, hex_color, fn, deco, suffix):
    body = fn(hex_color, deco() if callable(deco) else deco)
    soft = shade(hex_color, 1.55)
    path = os.path.join(OUT, f"{slug}-{suffix}.svg")
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg_doc(title, slug, body, soft))
    return os.path.getsize(path)


total = 0
count = 0
for slug, title, hex_color, fn, deco in DRESSES:
    total += write(slug, title, hex_color, fn, deco, 1)
    count += 1
    if slug in ALTERNATES:
        h2, f2, d2 = ALTERNATES[slug]
        total += write(slug, title, h2, f2, d2, 2)
        count += 1

print(f"generated {count} images, total {total/1024:.1f} KB")
