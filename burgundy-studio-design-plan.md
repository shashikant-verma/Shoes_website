# SOLEVIBE — BURGUNDY STUDIO VISUAL TRANSFORMATION PLAN
**Document File:** `burgundy-studio-design-plan.md`  
**Execution Phase:** Visual Design System Transformation  
**Aesthetic Identity:** **Fashion • Bold • Premium • Luxury Streetwear**  
**Visual Reference:** Burgundy Studio Footwear Flagship (Deep Burgundy, Warm Ivory, Rose Red, Soft Beige)  
**Status:** **APPROVED BY USER — IMPLEMENTATION AND VERIFICATION IN PROGRESS**

---

## 1. Executive Overview & Design Vision

This document outlines the authoritative blueprint for transforming the entire SoleVibe footwear e-commerce platform into an international luxury streetwear and high-fashion brand experience inspired by the **Burgundy Studio** visual reference.

The objective is to replace the fragmented athletic vermilion/orange styling, contrasting bright color cards, and legacy remnants with a cohesive, editorial, and deeply refined luxury aesthetic:
- **Primary Mood:** Architectural luxury streetwear (Aimé Leon Dore × New Balance Made in USA × Balenciaga Luxury Minimal).
- **Core Emotional Tone:** Sophisticated, disciplined, high-craftsmanship, and exclusive.
- **Architectural Scope:** Comprehensive visual design-system overhaul across all storefront components while strictly preserving 100% of the underlying business logic, APIs, Mongoose data models, Razorpay checkout, and administrative tooling.

---

## 2. Audit of Existing Styles & Visual Conflicts

### 2.1 Identified Issues in Current Implementation
1. **Uncoordinated Accent Hues:** 
   The platform currently relies on `--color-kinetic-red` (`#FF4D2E`), an energetic neon vermilion orange-red, mixed with cyan (`#00F0FF`), volt lime (`#D4FF00`), and dark charcoal (`#111827`).
2. **Jarring Multi-Colored Card Backgrounds:**
   The homepage discipline cards and catalog cards currently feature mismatched, high-saturation background tiles (bright solid crimson, neon green, flat cyan, dark black). This creates a disjointed marketplace look rather than a single luxury brand flagship.
3. **Hero Section Composition:**
   The existing hero places a solid red card block on the left with no clear primary Call-to-Action (CTA) button, leaving the hero visually static and unbalanced.
4. **Campaign Banner Saturation:**
   The "Daily Rotation" editorial showcase uses a flat primary cyan-blue container that clashes with high-end luxury fashion aesthetics.
5. **Badge & Label Clutter:**
   Discount badges (`-35%`) utilize chunky orange pills, and stock labels lack typographical subtlety.
6. **Footer Inconsistency:**
   The footer uses a dark navy tone (`#0B0F19`) that contrasts abruptly with the warm alabaster storefront without tonal bridge.

---

## 3. Mandatory Burgundy Studio Colour System

### 3.1 Design Tokens Specification

All primary, secondary, surface, and interactive color variables will be centralized in `src/styles/design-tokens.css` and `src/styles/fashion-overrides.css`:

```css
:root {
  /* ==========================================================================
     BURGUNDY STUDIO PRIMARY PALETTE (MANDATORY TOKENS)
     ========================================================================== */
  --color-burgundy-deep:    #351923;  /* Deep Burgundy: Brand Anchor, Primary Headings, Buttons, Footer */
  --color-burgundy-hover:   #4A2230;  /* Subtle Lighter Burgundy for active states */
  --color-warm-ivory:       #F4EFEA;  /* Warm Ivory: Page Canvas, Card Backgrounds, Inverted Text */
  --color-rose-red:         #A52A45;  /* Rose Red: Interactive Hover, Sale Badges, Key Highlights */
  --color-rose-red-hover:   #8C223A;  /* Darker Rose Red for focused actions */
  --color-soft-beige:       #D8C8B8;  /* Soft Beige: Secondary Surfaces, Technical Dividers, Borders */
  --color-pure-white:       #FFFFFF;  /* Pure White: Product Card Canvases, Floating Flyouts, Modals */
  --color-text-primary:     #292323;  /* Near-Black Espresso: Primary Headings and High-Contrast Body */
  --color-text-secondary:   #756B68;  /* Warm Charcoal: Secondary Descriptions and Specs */
  --color-text-muted:       #9E938F;  /* Subdued Labels, Captions, Breadcrumbs */
  --color-border-subtle:    #E5DAD3;  /* Subtle Hairline Borders, Card Outlines */
  --color-border-strong:    #D8C8B8;  /* Input Borders, Active Selection Outlines */

  /* ==========================================================================
     SEMANTIC SYSTEM MAPPINGS (STOREFRONT COHESION)
     ========================================================================== */
  --bg-page:                var(--color-warm-ivory);
  --bg-surface:             var(--color-pure-white);
  --bg-surface-warm:        var(--color-warm-ivory);
  --bg-surface-subtle:      #EDE5DD;
  --bg-surface-card:        #F9F6F2;
  --bg-footer:              var(--color-burgundy-deep);

  --text-primary:           var(--color-text-primary);
  --text-secondary:         var(--color-text-secondary);
  --text-muted:             var(--color-text-muted);
  --text-inverted:          var(--color-warm-ivory);

  --border-subtle:          var(--color-border-subtle);
  --border-strong:          var(--color-border-strong);
  --border-focus:           var(--color-burgundy-deep);

  --accent-primary:         var(--color-burgundy-deep);
  --accent-primary-hover:   var(--color-rose-red);
  --accent-secondary:       var(--color-rose-red);
  --accent-warm:            var(--color-soft-beige);

  /* Legacy Backward-Compatibility Aliases */
  --color-kinetic-red:      var(--color-burgundy-deep);
  --color-kinetic-hover:    var(--color-rose-red);
  --color-racing-crimson:   var(--color-rose-red);
  --color-volt-lime:        var(--color-rose-red);
  --color-cyber-cyan:       var(--color-burgundy-deep);
  --brand-red:              var(--color-burgundy-deep);
  --brand-red-dark:         var(--color-rose-red);
}
```

### 3.2 Prohibited Colors
The following colors from previous iterations are strictly forbidden on storefront pages:
- Neon Orange / Kinetic Vermilion (`#FF4D2E`, `#E03E22`)
- Volt Lime (`#D4FF00`, `#CCFF00`)
- Electric Cyber Cyan (`#00F0FF`, `#00C2D1`)
- Electric Purple / Indigo (`#8B5CF6`, `#6366F1`)
- Bright Saturated Primary Red (`#E11D48`, `#DC2626`)

---

## 4. Typography Hierarchy & Font Stacks

To evoke the authoritative luxury editorial feel of international fashion houses:

- **Google Font: Playfair Display** — weights 600, 700, 800.
- **Google Font: Manrope** — weights 400, 500, 600, 700.
- `--font-display: 'Playfair Display', Georgia, serif;`
- `--font-body: 'Manrope', sans-serif;`

```css
:root {
  /* Editorial Luxury Headings: Playfair Display */
  --font-display: 'Playfair Display', Georgia, serif;

  /* Refined High-Legibility Body & UI: Manrope */
  --font-body:    'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  /* Precise Technical Telemetry & Serial Codes: JetBrains Mono */
  --font-mono:    'JetBrains Mono', 'SF Mono', Consolas, monospace;
}
```

### Typographic Styling Rules
- **Playfair Display (`--font-display`) must be used for:**
  - Giant `SOLE VIBE` hero title.
  - `Crafted For Greatness` editorial heading.
  - `CURATED COLLECTIONS` section heading.
  - `CURRENT RELEASES` section heading.
  - `CRAFTSMANSHIP & ARCHITECTURE` section heading.
- **Manrope (`--font-body`) must be used for:**
  - Navigation menus and links.
  - Descriptions and body text.
  - Buttons and interactive CTA pills.
  - Product pricing and metadata.
  - General customer-facing body content.

---

## 5. Component-by-Component Redesign Specifications

### 5.1 Announcement Bar & Top Navigation (`Navbar.js` & `Navbar.css`)
- **Announcement Strip:**
  - Background: Deep Burgundy (`#351923`).
  - Text: Warm Ivory (`#F4EFEA`), uppercase monospaced, font weight 700.
  - Border: None. Clean flush integration.
- **Navbar Bar:**
  - Background: Warm Ivory (`#F4EFEA`) with $98\%$ backdrop-blur glassmorphism.
  - Border Bottom: $1\text{px}$ subtle border `#E5DAD3`.
  - Brand Logo: Crown icon in Deep Burgundy + `SOLE VIBE` in bold tracked typography.
  - Nav Links (`MEN`, `WOMEN`, `RUNNING`, `COLLECTIONS`, `PERFORMANCE`): Deep Burgundy `#351923` with Rose Red hover indicators.
  - Cart / Wishlist Badges: Rose Red (`#A52A45`) circular pills with Ivory numbers.
  - Search Input: Subtle Ivory pill container with Soft Beige border and Burgundy focus ring.

### 5.2 Homepage Hero Section (`Hero3D.js` & `Hero3D.css`)

Exact three-layer editorial composition:

**Layer 1 — Background Typography (z-index: 1):**
- Centered oversized `SOLE VIBE`.
- Deep Burgundy `#351923`.
- 100% opacity; solid and crisp, not faint.
- Font family: Playfair Display (`--font-display`).
- `font-size: clamp(4.5rem, 11.5vw, 11rem)`.
- `line-height: 0.9`.
- `letter-spacing: -0.02em`.

**Layer 2 — Main Sneaker (z-index: 10):**
- Centered hero sneaker image.
- Desktop `margin-top: -5rem`.
- `transform: rotate(-16deg)`.
- `filter: drop-shadow(0 28px 32px rgba(53, 25, 35, 0.28))`.
- No box or card container around the sneaker.
- The sneaker must visibly overlap the lower half of `SOLE VIBE`.

**Layer 3 — Side Editorial Columns (z-index: 20):**
- **Left Column:**
  - `PREMIUM` kicker in tracked uppercase.
  - `Crafted For Greatness` serif heading in Playfair Display.
  - Short descriptive text in `#756B68`.
  - $40\text{px}$ horizontal accent line in `#351923`.
  - Rectangular or subtly rounded Burgundy `SHOP COLLECTION →` button with Ivory text.
- **Right Column:**
  - Circular `PREMIUM QUALITY • CRAFTED FOR GREATNESS` emblem with Crown icon.
  - `EXCLUSIVE` kicker label.
  - Large serif `01 / 500` counter.

**Bottom Curved Burgundy Ribbon:**
- Organic SVG wave separator connecting the Warm Ivory hero stage to the Deep Burgundy base band.
- Solid Deep Burgundy `#351923` bottom band.
- Four distinct columns:
  1. Crown + **PREMIUM MATERIALS** + *"Finest selected leather for superior quality."*
  2. Feather/Leaf + **ALL DAY COMFORT** + *"Engineered for comfort that lasts all day."*
  3. Shield + **TIMELESS DURABILITY** + *"Built to last. Designed to stand the test of time."*
  4. Ivory mini card with $12\text{px}$ radius, sneaker leather thumbnail, centered circular play overlay and caption: *"THE SOLE VIBE STORY — Our passion. Your journey. Discover more."* (Visual play treatment retained cleanly without broken interactive promises).

### 5.3 Curated Collections / Disciplines (`HomePage.js` & `HomePage.css`)
- **Section Heading:** `CURATED COLLECTIONS` in Playfair Display — *"Explore precision craftsmanship across disciplines."*
- **4 Editorial Discipline Cards:**
  1. `ROAD RUNNING`
  2. `COURT & STREET`
  3. `TRAIL ARCHIVE`
  4. `LIMITED EDITIONS`
- **Uniform Image Box & Card Aesthetics:**
  - Image Container Background: `#EDE5DD`.
  - Border: `1px solid #E5DAD3`.
  - Border radius: `14px`.
  - Product images: `mix-blend-mode: multiply` or clean studio cutout treatment.
  - Compact Deep Burgundy `QUICK VIEW` pill in the top-right corner of every product image box.
  - Action link: `EXPLORE [CATEGORY] →` in Deep Burgundy with hover underline.

### 5.4 Product Cards & Product Grids (`ProductCard.js` & `ProductCard.css`)
- **Section Heading:** `CURRENT RELEASES` in Playfair Display.
- **Uniform Product Image Container Backdrops:**
  - Background: `#EDE5DD`.
  - Border: `1px solid #E5DAD3`.
  - Border radius: `14px`.
  - Product images: `mix-blend-mode: multiply` or clean studio cutout treatment preserving dark, light, and transparent images.
  - Compact Deep Burgundy `QUICK VIEW` pill positioned in top-right corner of the image box.
- **Card Surface:** Pure White (`#FFFFFF`) or Warm Ivory (`#F9F6F2`) with $16\text{px}$ rounded corners.
- **Badges:**
  - Sale Badge: Rose Red (`#A52A45`) pill with white text.
  - Bestseller / New Badge: Deep Burgundy (`#351923`) pill with ivory text.
- **Pricing & Ratings:**
  - Price: Deep Burgundy / Near-Black `#292323`.
  - Strikethrough Price: Muted `#9E938F`.
  - Star Ratings: Refined warm bronze/gold stars (`#C5A880`).

### 5.5 Product Details Page (PDP) (`ProductDetail.js` & `ProductDetail.css`)
- **Gallery & Canvas:** Clean Warm Ivory background with high-resolution image zoom.
- **Product Title & Specs:** High-contrast Deep Burgundy typography.
- **Size Selector Grid:**
  - Default: Warm Ivory pill with Soft Beige border.
  - Hover: Soft Beige background.
  - Selected: Deep Burgundy (`#351923`) fill with Pure White/Ivory text.
  - Out-of-Stock: Slashed diagonal line with muted opacity.
- **Purchase Actions:**
  - "Add to Bag": Full-width Deep Burgundy pill with Rose Red hover.
  - "Buy Now": Solid Deep Burgundy button.
- **Technical Specs Grid:** Clean monospaced table with Soft Beige dividers and Warm Charcoal labels.
- **Sticky Mobile Purchase Bar:** Docked Warm Ivory bar with shoe thumbnail, price, and Burgundy CTA.

### 5.6 Cart & Checkout Experience (`Cart.js`, `Cart.css`, `OrderConfirmation.js`)
- **Order Summary Card:** Warm Ivory container (`#F4EFEA`) with Soft Beige borders (`#E5DAD3`).
- **Free Shipping Progress Bar:** Deep Burgundy fill with Soft Beige track; celebratory text when exceeding ₹15,000 threshold.
- **Address Book Cards:** Refined Warm Ivory tiles with Deep Burgundy radio selections and edit buttons.
- **Coupon Module:** Elegant input with Deep Burgundy "Apply" button.
- **Checkout Action:** Prominent Deep Burgundy CTA with secure lock icon.

### 5.7 Customer Account & Authentication (`Login.js`, `Login.css`, `CustomerAccount.js`)
- **Auth Modals & Tabs:** Warm Ivory modal container with Deep Burgundy active tabs and Rose Red link highlights.
- **Input Fields:** Soft Beige borders (`#E5DAD3`), focused with Deep Burgundy outline (`#351923`).
- **Account Dashboard:** Navigation rail in Warm Ivory, selected item highlighted with Deep Burgundy indicator.
- **Order History & Returns:** Itemized cards with status badges in Deep Burgundy (Confirmed), Rose Red (Processing/Shipped), and Soft Sage Green (Delivered).

### 5.8 Luxury Footer (`Footer.js` & `Footer.css`)
- **Background:** Solid Deep Burgundy (`#351923`).
- **Typography:** Warm Ivory (`#F4EFEA`) for titles, Soft Beige (`#D8C8B8`) for links.
- **Brand Column:** Crown emblem, `SOLE VIBE` wordmark, and brand manifesto.
- **Newsletter Card ("The Insider Journal"):**
  - Integrated email input with Soft Beige border and Deep Burgundy/Ivory submit button.
- **Bottom Bar:** Subtle Ivory divider, copyright line, and refined payment badges (Visa, Mastercard, UPI, RuPay).

### 5.9 Mobile Experience & Touch Navigation (`MobileBottomNav.js`)
- **Mobile Bottom Navigation Bar:**
  - Background: Warm Ivory (`#F4EFEA`) with top hairline border `#E5DAD3`.
  - Active Item: Deep Burgundy (`#351923`) icon and label with subtle indicator dot.
  - Inactive Item: Muted Charcoal (`#756B68`).
  - Badge: Rose Red (`#A52A45`) notification badge.
- **Mobile Slide-Out Drawer:**
  - Drawer canvas: Warm Ivory with Deep Burgundy category navigation links and close icon.

---

## 6. Strict Isolation of the Admin Panel

The Admin Fulfillment Console (`src/components/admin/AdminLayout.css` and administrative views) must **remain visually isolated**:
- **Design Philosophy:** High-productivity Dark Slate workspace (`#0B0F19`, `#0F172A`, `#1E293B`, `#334155`).
- **Zero Style Leakage:** All storefront Burgundy Studio CSS variables will be strictly scoped outside `.admin-layout`.
- **Administrative Intactness:** No admin charts, tables, order state machines, or analytics telemetry will be altered or recolored in a manner that degrades contrast or operational clarity.

---

## 7. Complete File Inventory for Implementation

| Target File | Component / Layer | Primary Visual Changes |
| :--- | :--- | :--- |
| `src/styles/design-tokens.css` | Global Design System | Introduce Burgundy Studio color palette, typography mappings, and button standards. |
| `src/styles/fashion-overrides.css` | Storefront Layout Layer | Update global overrides to Warm Ivory canvas, Deep Burgundy anchors, and clean borders. |
| `src/index.css` & `src/App.css` | Base Resets & Wrappers | Set root background to Warm Ivory (`#F4EFEA`) and default text to `#292323`. |
| `src/components/Navbar.js` & `Navbar.css` | Navigation & Header | Add Crown logo emblem, Deep Burgundy links, and Ivory navbar glassmorphism. |
| `src/components/Hero3D.js` & `Hero3D.css` | Homepage Hero Section | Add watermark, Crafted For Greatness headline, Burgundy CTAs, and curved wave arc. |
| `src/components/HomePage.js` & `HomePage.css` | Homepage Layout & Feeds | Update Curated Collections, Current Releases grid, Craftsmanship cards, and newsletter. |
| `src/components/ProductCard.js` & `ProductCard.css` | Catalog Shoe Cards | Warm Ivory/White card surface, Burgundy Quick View tag, refined badges and pricing. |
| `src/components/ProductDetail.js` & `ProductDetail.css` | Product Details Page | Burgundy purchase CTAs, Ivory size selectors, clean specs grid, and sticky bar. |
| `src/components/CollectionPage.js` & `CollectionPage.css` | Shop / Catalog Page | Filter sidebar with Burgundy toggles, clean Ivory sorting dropdowns, and card grid. |
| `src/components/Cart.js` & `Cart.css` | Bag & Checkout Drawer | Burgundy checkout CTA, Warm Ivory order summary, Soft Beige coupon module. |
| `src/components/OrderConfirmation.js` & `.css` | Order Confirmation | Elegant receipt presentation in Warm Ivory with Burgundy confirmation seal. |
| `src/components/Login.js` & `Login.css` | Customer Auth Modal | Burgundy Studio branded auth modal with Warm Ivory inputs and Burgundy buttons. |
| `src/components/CustomerAccount.js` & `.css` | Customer Account Hub | Deep Burgundy profile tabs, refined order cards, and Ivory address manager. |
| `src/components/Footer.js` & `Footer.css` | Storefront Footer | Deep Burgundy background, Warm Ivory typography, Crown logo, and Insider Journal. |
| `src/components/MobileBottomNav.js` & `.css` | Mobile Docked Navigation | Warm Ivory bottom bar with Deep Burgundy active states and Rose Red badges. |

---

## 8. Functionality Preservation & Zero-Regression Strategy

The following architectural and business constraints will be strictly respected:
1. **API Contracts:** Zero modifications to backend controllers (`server/controllers/*`) or routes (`server/routes/*`).
2. **Database Schemas:** All 14 Mongoose models (`Product`, `Order`, `Category`, `Address`, etc.) remain completely untouched.
3. **Business Rules:**
   - Free Standard Shipping Threshold strictly maintained at **₹15,000**.
   - Express Courier Shipping Fee strictly maintained at **₹350**.
   - Return Request Window strictly maintained at **7 Days**.
4. **State Management & Routing:** All React state hooks, HTML5 History API `pushState` / `popstate` listeners, and URL slug handlers remain intact.
5. **Testing Verification:** All 12 regression test suites (`245/245 assertions`) and `npm run build` must pass cleanly with 0 errors upon implementation.

---

## 9. Verification & Sign-Off Checklist

Once approved for implementation, verification will follow this structured protocol:
- [ ] Centralize tokens in `design-tokens.css` and verify zero broken variable references.
- [ ] Inspect storefront pages in browser on desktop (1440px), laptop (1024px), tablet (768px), and mobile (375px/360px).
- [ ] Confirm no horizontal scrollbars or layout shifts.
- [ ] Confirm all orange, neon green, and electric blue colors are completely eliminated from storefront.
- [ ] Verify Admin Panel (`/admin`) retains Dark Slate theme without CSS leakage.
- [ ] Execute `npm run build` to verify 0 Webpack compilation errors or warnings.
- [ ] Run full 12-suite regression matrix (`node server/testFinalAudit6789.js`, etc.) to verify 100% test pass rate.
- [ ] Generate `burgundy-studio-redesign-completion-report.md`.

---

## 10. Phase Gate Status

**Current Action:** Plan created and documented in [burgundy-studio-design-plan.md](file:///c:/Users/SHASHIKANT/Downloads/Shoes_website-main/Shoes_website-main/burgundy-studio-design-plan.md).  
**Phase Gate:** **STOPPED FOR USER APPROVAL.** No application code has been modified. Awaiting confirmation to begin implementation.
