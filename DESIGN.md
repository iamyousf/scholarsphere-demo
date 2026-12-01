# ScholarSphere Design System — *Warm Campus Commons*

> **Aesthetic Direction:** Serious, trustworthy, editorial academic commons — inspired by university research portals, Coursera catalog clarity, and clean LinkedIn-style scholarly profiles.  
> **Non-Negotiables:** Zero purple/blue gradients, zero `backdrop-blur` glassmorphism, zero UI emoji icons, zero heavy drop shadows.

---

## 1. Color Palette

| Token / Role | Hex | Tailwind Usage | Purpose |
| :--- | :--- | :--- | :--- |
| **Canvas (Page)** | `#FAF9F6` | `bg-campus-canvas` (`bg-[#FAF9F6]`) | Warm stone/ivory page background |
| **Surface (Card)** | `#FFFFFF` | `bg-white` | Primary content cards, forms, modals |
| **Subtle Surface** | `#F4F2EC` | `bg-campus-subtle` | Secondary panels, table headers, input backgrounds |
| **Hairline Border** | `#E5E3DC` | `border-campus-border` | Crisp `1px` borders across cards, dividers, inputs |
| **Primary Accent (Forest)** | `#14532D` | `bg-forest-900` / `text-forest-900` | Primary CTAs, active nav indicators, headings accent |
| **Forest Hover** | `#0F3F22` | `hover:bg-forest-950` | Button hover state |
| **Forest Tint** | `#ECFDF5` | `bg-emerald-50` / `border-emerald-200` | High-match, 1st call free, verified feedback, success |
| **Charcoal Ink** | `#111827` | `text-ink-900` (`text-slate-900`) | Primary headings and card titles |
| **Slate Body** | `#334155` | `text-slate-700` | Body copy and descriptions |
| **Muted Metadata** | `#64748B` | `text-slate-500` | Dates, counts, secondary labels |
| **Warm Amber (Urgency/Demo)** | `#92400E` / `#FFFBEB` | `bg-amber-50 border-amber-200 text-amber-800` | Closing soon badges, pending states, `Demo` markers |
| **Crimson (Error/Declined)** | `#991B1B` / `#FEF2F2` | `bg-red-50 border-red-200 text-red-800` | Validation errors, declined requests |

---

## 2. Typography

- **Editorial Serif Headings (`font-serif`):** `Source Serif 4`, Georgia, serif — used for page titles (`h1`), section titles (`h2`), landing hero display text, and scholarship/mentor profile names.
- **UI & Body Sans (`font-sans`):** `Plus Jakarta Sans`, system-ui, sans-serif — used for navigation, body copy, form controls, buttons, and metadata.
- **Numeric Precision (`tabular-nums`):** Applied to GPAs, match percentages, budgets, prices, review ratings, and deadline countdowns.

### Type Scale
- Hero Title: `text-3xl sm:text-5xl font-serif font-semibold tracking-tight leading-tight`
- Page Title (`h1`): `text-xl sm:text-2xl font-serif font-semibold tracking-tight text-slate-900`
- Section Title (`h2`): `text-sm font-semibold uppercase tracking-wider text-slate-500` or `text-base font-serif font-semibold text-slate-900`
- Card Title (`h3`): `text-base font-serif font-semibold text-slate-900 leading-snug`
- Body: `text-sm text-slate-700 leading-relaxed` (compact metadata `text-xs text-slate-500`)

---

## 3. Elevation, Borders & Spacing

- **Borders over Shadows:** Every card, input, dropdown, and modal uses a crisp `1px solid` border (`border-campus-border` / `border-slate-200`).
- **Elevation Cap:** Cards sit flat or use subtle `shadow-xs` (`0 1px 2px rgba(17, 24, 39, 0.04)`). Hover states darken the border (`hover:border-forest-700/40` or `hover:border-slate-300`) rather than applying heavy floating shadows.
- **Corner Radius:** `rounded-xl` (`12px`) for cards/modals, `rounded-lg` (`8px`) for buttons/inputs/alerts, `rounded-full` for avatars and status pills.
- **Iconography:** Exclusively `lucide-react` stroke icons (`1.75` stroke weight). Zero emojis anywhere in the UI.

---

## 4. Motion & Accessibility Policy

- Subtle, purposeful transitions only (`150ms–200ms ease-out`) on button states, border hovers, accordion disclosures, and light `fadeSlideIn` page/card entry.
- **Reduced Motion:** `index.css` includes a global `@media (prefers-reduced-motion: reduce)` rule, and animated elements include `motion-reduce:transition-none motion-reduce:transform-none motion-reduce:animate-none`.
- **Keyboard & Touch Accessibility:** All dropdown menus use explicit click toggles + outside-click / Escape handling (never hover-only), with clear `focus-visible:ring-2 focus-visible:ring-forest-800` outlines.
