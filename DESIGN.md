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

## 1a. Research: what we borrow (and what we don't)

The reference video (a dark telecom "operations center") couldn't be fetched as a page, so the frame sheet was studied instead. Fifteen further references were reviewed. Each row lists one idea taken from it. No layout, wording or branding is copied from any single source.

| Reference | What we take | What we leave |
| :--- | :--- | :--- |
| [GitHub globe engineering series](https://github.blog/engineering/user-experience/how-we-built-the-github-globe/) | Arcs drawn from *real* events (opened → merged), an ease-out landing, and a static first frame so something paints immediately | The WebGL globe. We use a flat 2.5D canvas |
| [Stripe "interactive globe" post](https://stripe.com/blog/globe) | Arcs mean something specific (country → country), and data drives which regions light up | Dot-matrix sphere |
| [GitHub homepage performance](https://github.blog/engineering/user-experience/making-githubs-new-homepage-fast-and-performant/) | Lazy-load the heavy visual, pause it offscreen, and ship a placeholder first | — |
| [Mapbox Dark style](https://docs.mapbox.com/map-styles/reference/dark/) and [Mapbox light/dark for data viz](https://blog.mapbox.com/light-and-dark-maps-for-data-visualization-3c4aed88b2e8) | The basemap gives location context without competing with data: low-saturation land, bright data on top | Street-level detail |
| [Stamen dark map materials](https://stamen.com/stamens-dark-map-materials/) | A compressed lightness range for land/borders so overlays read clearly | — |
| [Command-center layering guide (Mapline)](https://mapline.com/how-to-combine-maps-charts-and-kpis-into-a-single-operational-command-center/) | Build in layers: map, then KPIs, then the explanation of the numbers | Dense alert feeds and red alarm states |
| [SOC dashboard case study](https://medium.com/@sarathb1998sb/threats-at-a-glance-soc-threat-intelligence-dashboard-case-study-cfca25f5c5eb) | Dark theme for long sessions, colour reserved for meaning | Threat-level vocabulary |
| [Linear design refresh](https://linear.app/blog/behind-the-latest-design-refresh) | Near-black surfaces, hairline borders, a keyboard-first command palette | Purple accent |
| [cmdk](https://github.com/dip/cmdk) | Accessible combobox command palette (Ctrl/Cmd+K), the same library behind Vercel's menu | — |
| [Vercel Geist](https://vercel.com/geist) | A mono face for data, a strict type scale, quiet hover states | Pure black/white contrast |
| [Grafana stat panel](https://grafana.com/docs/grafana/latest/panels-visualizations/visualizations/stat/) | Stat tile = big value + optional sparkline, and the sparkline only appears when a real time column exists | Threshold-coloured backgrounds |
| [ADPList mentor profiles](https://adplist.org/blog/getting-started-as-a-ux-mentor-on-adplist) | The profile leads with sessions completed and reviews. Experience and education are separate sections. Short bio above the fold | — |
| [Coursera redesign case study](https://uxplanet.org/coursera-redesign-a-ux-case-study-bcb2dc6a9644) | Put the essentials (level, cost, deadline) at the top of a detail page, and support comparison | Bulky hero |
| [Perplexity citation teardown](https://ai-design-patterns.pages.dev/teardowns/perplexity/citations) | The Advisor shows numbered source cards the user can verify without leaving the answer | — |
| [deck.gl ArcLayer](https://deck.gl/docs/api-reference/layers/arc-layer) | Raised arcs between source/target pairs, which we imitate with a sine lift in 2D | WebGL dependency (too heavy for the backdrop) |
| [magnetic-wrapper (Framer Motion)](https://github.com/alexjedi/magnetic-wrapper) | Magnetic CTA built from `useMotionValue` + `useSpring` with a small pull radius | Large pull distances |
| [GSAP + React (`useGSAP`) guides](https://blog.logrocket.com/how-to-use-the-gsap-scrolltrigger-plugin-in-react/) | The reveal threshold (~80% viewport) and a reduced-motion guard | **GSAP itself.** Framer Motion's `whileInView` covers our reveals with one animation library |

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

### 5.4 App shell (signed-in and public app pages), `components/shell/`
Replaces the old Navbar + LinkedIn 3-column layout everywhere.

```
┌────────────────────────── Top bar 52px ───────────────────────────┐
│ logo · Ctrl+K search · ·········· theme · bell · avatar           │
├──┬─────────────────────────────────────────────┬──────────────────┤
│R │  Workspace (bordered panels, max-w 1100)     │ Context panel    │
│a │  page header → content panels                │ 320px, per page  │
│i │                                              │ (xl and up)      │
│l │                                              │                  │
│64├──────────────── Stats strip 48px (lg and up) ┴──────────────────┤
└──┴────────────────────────────────────────────────────────────────┘
   calm atlas fixed behind everything (dimmed, parallax)
```
- **Top bar:** logo, a search button that opens the **command palette** (Ctrl/Cmd+K or `/`), theme toggle, notifications popover (unread count, mark read), and an avatar menu (profile, saved, bookings, queries, admin/mentor portal, sign out).
- **Icon rail (64px, md and up):** Home, Scholarships, Mentors, Community, Advisor, Messages, Calls, Network, Services. Each has a tooltip label on hover *and* focus. The active item gets a 2px teal bar that slides via `layoutId`. Items adapt by role: for mentors, Network goes to the mentor portal and Services to open requests. Routes that need sign-in send guests to /login.
- **Workspace:** the page content. Pages compose `Panel` blocks (1px line, `m-panel` at 94% over the atlas, optional `glow`).
- **Context panel (xl and up):** pages portal their own content into it with `<ContextPanel>`. Without one, the shell shows a default (greeting, next deadlines, real social proof). On smaller screens it opens as a slide-over from the top bar.
- **Stats strip (lg and up):** a compact 48px version of 5.3 with live counts and the deadline sparkline.
- **Mobile (< md):** no rail. A bottom tab bar (Home, Scholarships, Mentors, Messages, More), where **More** opens a slide-over with every other destination. The context panel becomes a slide-over sheet.

### 5.5 Top bar (public)
A 52px bar on `m-bg` with a bottom hairline: logo mark (an original meridian-ring glyph), wordmark, search (`/` focuses it), notifications bell with a count, a theme toggle and an avatar menu. Menus open on click and close on Escape or an outside click.

---

## 5b. Spacing and layout

- 4px base grid. Panel padding is `p-4` (dense) or `p-5 sm:p-6` (reading). Gaps between panels are `gap-4`, and `gap-6` between page sections.
- The workspace is capped at 1100px wide. Reading pages (scholarship detail, profiles) keep prose at a 68ch measure.
- Page header: eyebrow label, then `font-display` title, then a one-line description, then actions on the right. It wraps under 640px.

## 5c. Component inventory

| Component | File | Notes |
| :--- | :--- | :--- |
| Button / Magnetic | `meridian/index.jsx` | primary teal, secondary, ghost, danger. Magnetic pull ≤ 6px, fine pointers only |
| Panel, PageHeader, StatTile | `ui/Primitives.jsx` | Primitives keep their old export names, so every page inherits the system |
| DemoTag / DemoBadge | `meridian`, `ui/Primitives` | dashed demo-gold outline |
| VerifiedFeedbackBadge | `ui/Primitives` | teal check when verified, pending count otherwise |
| Ring | `meridian/Ring.jsx` | SVG progress/stat ring with count-up. Profile completion, match %, sessions, rating |
| Tabs | `meridian/Tabs.jsx` | arrow-key roving focus, `layoutId` underline |
| Modal / Sheet | `meridian/Modal.jsx` | focus trap, Escape, scrim `bg-black/60`, no blur |
| Skeleton, EmptyState, ErrorState, LoadingState | `ui/Primitives` | empty states always offer the next action |
| Toasts | `context/ToastContext.jsx` | slide in from the right, `role=status` |
| Countdown | `meridian/index.jsx` | days left from the real `deadline`. Gold, or coral when ≤ 30 days |
| CommandPalette | `shell/CommandPalette.jsx` | cmdk. Pages, scholarships, mentors, actions |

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
| Shared element | Scholarship / mentor card image carries `layoutId` into the detail page (220ms) |
| Magnetic CTA | `useSpring` (stiffness 300, damping 20), max 6px pull, `pointer: fine` only |
| Toasts | slide 16px from the right + fade, 200ms; exit 160ms |
| Count-up | 900ms ease-out, once per mount, when in view |

**Performance budget:** animate only `transform` and `opacity`. The atlas is capped at 30/12fps and pauses offscreen. Routes are code-split with `React.lazy`. The target is 60fps scrolling on a mid laptop.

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

1. **Step 1 (done):** tokens, atlas, stats strip, landing, login.
2. **Step 2:** app shell (top bar, command palette, icon rail, context panel, stats strip, mobile tab bar, calm atlas), theme toggle, restyled primitives and toasts, lazy routes. The old Navbar / LeftProfileCard / RightSuggestedCard / Layout are removed.
3. **Step 3:** student dashboard (scholarship radar), scholarship directory, detail, saved, compare.
4. **Step 4:** mentor directory, mentor profile, student profiles.
5. **Step 5:** community, Advisor, messages, calls, network, services, bookings, requests, notifications, queries, mentor dashboard, admin, signup, and every modal.

The build runs after each step, then headless-browser screenshots (desktop and mobile) are checked, and the step is committed.
