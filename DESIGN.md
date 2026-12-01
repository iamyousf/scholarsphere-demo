# ScholarSphere Design System: *Meridian*

> **Status:** Active (replaces *Warm Campus Commons*). Rollout runs screen by screen on `feature/ui-redesign`.
> **Direction:** A calm night atlas for students. A dark charcoal canvas, hairline panels, and a living world map show where scholarships open and where alumni mentors are. It should feel like a precise, trustworthy instrument, not a game and not an alarm console.
> **Origin:** The mood (dark base, thin borders, soft glow, live map, KPI strip) was inspired by a futuristic "operations center" reference. The layout, wording, colors, iconography and branding here are original. We avoid that reference's crimson-alert language, 3D city scenes and dense telemetry tables on purpose.

---

## 1. Principles

1. **Content first.** The map is atmosphere and orientation. It never sits behind body text at full strength, and it never competes with a form or a list.
2. **Honest signals.** Every number comes from the database. Countdowns use real deadlines. We don't invent urgency, scarcity or social proof. Seeded records always carry a **Demo** label.
3. **Quiet motion.** Motion confirms an action or reveals structure. It must be under 250ms for UI, slow and ambient for the map, and fully removable with `prefers-reduced-motion`.
4. **Readable everywhere.** Every text/background pair meets WCAG AA. There is a full light mode for long reading.

---

## 2. Color tokens

Tokens live as CSS variables in `frontend/src/index.css` (`[data-theme="dark"]` / `[data-theme="light"]`). Tailwind exposes them under the `m-*` color namespace (e.g. `bg-m-bg`, `text-m-ink`, `border-m-line`). Use the token, never a raw hex.

| Token | Dark (default) | Light (reading) | Role |
| :--- | :--- | :--- | :--- |
| `m-bg` | `#0D1114` | `#F6F5F1` | Page canvas |
| `m-panel` | `#151A1E` | `#FFFFFF` | Cards, panels, modals |
| `m-raised` | `#1C2227` | `#EEEDE8` | Inputs, hovered rows, nested tiles |
| `m-line` | `#262E34` | `#E2E0D9` | 1px hairline borders |
| `m-line-strong` | `#36404A` | `#C9C6BD` | Hover / focus-adjacent borders |
| `m-ink` | `#E9EDEF` | `#12171A` | Headings, primary text |
| `m-body` | `#B4BEC5` | `#3B464E` | Body copy |
| `m-muted` | `#8A959D` | `#5D6870` | Metadata, labels |
| `m-teal` | `#3DD6C3` | `#0E7268` | **Mentors, verified, primary action** |
| `m-gold` | `#E9B949` | `#8A5800` | **Deadlines, dates, application windows** |
| `m-coral` | `#FF8466` | `#B23A22` | **Closing soon** (< 30 days), destructive |
| `m-demo` | `#C9A86A` | `#7A5A1E` | Demo label text (with a dashed border) |

**Accent meaning stays fixed:** teal is people and trust, gold is time, coral is "closing soon / needs attention". Don't use an accent for decoration only.

**Glow:** accents may cast a soft glow (`shadow-glow-teal` etc., e.g. `0 0 0 1px rgb(teal/.25), 0 0 24px -6px rgb(teal/.45)`). Glow goes on focus states, live markers and the single primary CTA in view. It's never on body cards.

**Banned:** purple/indigo gradients, `backdrop-blur` / glassmorphism, emoji as icons, heavy drop shadows, red "alarm" styling for non-errors.

### Measured contrast (WCAG 2.1)
| Pair | Dark | Light |
| :--- | :--- | :--- |
| ink / bg | 16.1 | 16.6 |
| body / panel | 9.3 | 9.7 |
| muted / raised (worst case) | 5.25 | 5.2 |
| teal / panel | 9.7 | 5.8 |
| gold / panel | 9.6 | 6.0 |
| coral / panel | 7.3 | 6.0 |
| bg-colored text on teal button | 10.5 | (white on `#0E7268`) 5.8 |

All pairs pass AA for normal text (≥ 4.5:1).

---

## 3. Typography

| Role | Family | Use |
| :--- | :--- | :--- |
| Display (`font-display`) | **Fraunces** (opsz, 400–600), Georgia fallback | Page titles, hero lines, profile names. A refined, slightly soft serif that keeps the academic feel. |
| UI / body (`font-sans`) | **Manrope** (400–700), system-ui fallback | Navigation, body copy, forms, buttons |
| Data (`font-data`) | **JetBrains Mono** (400–600), ui-monospace fallback | GPAs, match %, counts, countdowns, prices. Always add `tabular-nums`. |

Scale (mobile → desktop):
- Hero: `font-display text-4xl sm:text-6xl font-medium tracking-tight leading-[1.05]`
- Page title: `font-display text-2xl sm:text-3xl font-medium`
- Section label: `text-[11px] font-semibold uppercase tracking-[0.14em] text-m-muted`
- Card title: `text-[15px] font-semibold text-m-ink`
- Body: `text-sm leading-relaxed text-m-body` (long reading pages: `text-base leading-7`)
- Data: `font-data tabular-nums`

---

## 4. Shape, borders, elevation

- Radii: `rounded-xl` (12px) for panels and modals, `rounded-lg` (8px) for inputs and buttons, `rounded-md` for tiles in dense strips, `rounded-full` for avatars, pills and rings.
- Every panel has a 1px `border-m-line`. Hover moves to `border-m-line-strong`, plus an optional 2px lift.
- Elevation comes from a lighter surface (`m-panel` → `m-raised`), not from shadows. Modals get a single soft shadow `0 24px 48px -24px rgb(0 0 0 / .6)` over a `bg-black/60` scrim (no blur).
- Corner ticks: hero panels may use 6px "registration" corner marks in `m-line-strong`. They are the brand's original detail, used sparingly.
- Icons: `lucide-react` only, 1.75 stroke, 16px in UI, 14px in dense tiles.

---

## 5. Signature elements

### 5.1 Atlas (world map), `components/atlas/AtlasMap.jsx`
- **Tech:** `d3-geo` (Natural Earth projection) + `topojson-client` + `world-atlas` 110m, drawn on a single `<canvas>` (no WebGL, no 3D). Lazy-loaded with `React.lazy`.
- **Look:** land is a flat fill `#161C20` with `#222A30` country edges, plus a faint graticule. A "2.5D" lift comes from a 2px offset shadow layer of land under the fill. There's no relief texture.
- **Markers:** each country with open scholarships gets a gold core dot and a pulsing ring (1 pulse / 2.8s). Coral ring if it has any closing-soon program. Teal dots mark mentor host countries.
- **Arcs:** great-circle arcs from the student community hub (Pakistan, the home of all demo students) to each mentor host country. Width and brightness scale with mentor count. A small light "comet" travels each arc. The legend states exactly what the arcs mean.
- **Scan sweep:** a soft vertical light band crosses the map once every ~45s (hero mode only), and never in calm or reduced-motion mode.
- **Modes:**
  - `hero` (landing, login): full brightness, arcs + comets, pulses, sweep.
  - `calm` (signed-in backdrop): 35% opacity, a slow arc drift only, ~12fps, faint grid, ±6px parallax on pointer. No pulses, no sweep.
  - `static`: a single frame. Used for `prefers-reduced-motion`, hidden tabs and offscreen states.
- **Performance:** the frame rate is capped (30fps hero, 12fps calm). The loop pauses when offscreen (`IntersectionObserver`) or when the tab is hidden. DPR is capped at 2 (1.5 on phones). On viewports under 640px there are fewer arcs, no comets and no sweep.

### 5.2 Callout card
Hovering or focusing a country marker opens a compact panel next to it: country name, open / closing-soon / upcoming scholarship counts, the nearest deadline (gold, real date), mentor count, and up to 3 scholarship titles. Markers are also listed in an accessible, keyboard-focusable country list for screen-reader and keyboard users.

### 5.3 Stats strip, `components/atlas/StatsStrip.jsx`
A bottom bar of tiles. Each tile has a label, an animated counter (`font-data`, counts up once over 900ms, static under reduced motion) and an optional micro-sparkline.
- Counts come from `GET /api/stats/overview`: students, mentors, scholarships, countries.
- **Honesty rule:** `total_sessions_count` (padded server-side) and `success_rate_percent` (a constant) are **not displayed** until the API reports measured values.
- Sparklines only appear where a real series exists. Today that's the deadlines-per-month curve for the next 12 months, derived from `GET /api/scholarships`. Time-series stats such as "students matched this week" need an additive API field. Until then those tiles are omitted, not faked.

### 5.4 Top bar
A 52px bar on `m-bg` with a bottom hairline: logo mark (an original meridian-ring glyph), wordmark, search (`/` focuses it), notifications bell with a count, a theme toggle and an avatar menu. Menus open on click and close on Escape or an outside click.

---

## 6. Motion (Framer Motion)

| Pattern | Spec |
| :--- | :--- |
| Page transition | fade + 8px rise, 220ms, `[0.22, 1, 0.36, 1]` |
| Button press | `whileTap={{ scale: 0.97 }}`, 120ms |
| Card hover | `y: -2`, border to `m-line-strong`, 180ms |
| Scroll reveal | `whileInView` fade + 12px rise, once, 240ms |
| Staggered lists | 40ms stagger, max 8 items animated (the rest appear instantly) |
| Tabs | shared `layoutId` underline, 200ms spring (stiffness 500, damping 40) |
| Success | SVG checkmark path draw, 360ms. **No confetti.** |
| Skeletons | `m-raised` blocks with a 1.4s shimmer (static under reduced motion) |

Global rule: `MotionConfig reducedMotion="user"` wraps the app, and the CSS fallback in `index.css` kills keyframe animation under `prefers-reduced-motion`. The map renders `static`.

---

## 7. Engagement (honest)

- Profile completion ring (computed from real profile fields) with one "next step" hint.
- Application tracker with next-step hints from `tracker_status`.
- Real deadline countdowns only (`days_remaining` from the API).
- Social proof only from real counts. Phrasing stays literal ("50 alumni mentors", not "thousands").
- Milestone badges for saved and applied scholarships come from real counts. The success animation is a checkmark.
- Personal greeting by time of day plus "Continue where you left off", built from the last viewed scholarship or mentor kept in `localStorage`.
- Empty states always suggest the next concrete action.

---

## 8. Accessibility checklist

- A visible focus ring on everything interactive: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-m-teal focus-visible:ring-offset-2 focus-visible:ring-offset-m-bg`.
- The map canvas is `aria-hidden`. Its information is duplicated in a keyboard-accessible country list and in the stats strip.
- Forms: real `<label>`s, `aria-invalid` and `aria-describedby` for errors, and errors announced via `role="alert"`.
- Target size ≥ 40px on touch. No hover-only affordances.
- Text never sits directly on the animated map. It sits on panels (`m-panel` at ≥ 92% opacity), or the map is dimmed under it.

---

## 9. Rollout

1. **Step 1 (this step):** tokens, fonts, atlas, stats strip, landing and login. Then stop for approval.
2. **Step 2:** app shell (top bar, calm atlas backdrop, page transitions), student dashboard (scholarship radar, completion ring, tracker).
3. **Step 3:** scholarship cards, browse, detail and saved.
4. **Step 4:** mentor and student profiles (LinkedIn-style), marketplace.
5. **Step 5:** mentor dashboard, bookings, live sessions, requests, notifications, queries, admin, messages, assistant, every modal. Then remove the legacy `campus-*` / `forest-*` tokens once nothing references them.

During rollout, the legacy *Warm Campus Commons* tokens stay in `tailwind.config.js` so screens that haven't been redesigned keep working.
