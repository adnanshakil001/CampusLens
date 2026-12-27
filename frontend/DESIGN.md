# CampusLens Design System — "The Instrumented Prospectus"

> **Status:** Approved v1 (Phase 1.3–1.6 design contract, 2026-12-21).
> **Scope:** `frontend/` UI/UX redesign per `plan.md` v1.3. Implementation starts in Phase 2.
> **Authority:** Resolves visual, token, motion, state, copy, and component decisions. If this file conflicts with old component classes, this file wins; frozen contracts (`hooks/**`, `api.ts`, `types/**`, `app/api/**`, backend, exported prop interfaces) never change for visual work.

---

## 1. Direction Brief

- **Product:** A rank-first college shortlist tool for Indian students — predict eligible colleges, compare fees vs placement outcomes, and save a shortlist with honest data provenance.
- **Character:** Editorial, exact, warm-restrained. Never glossy, gamified, or "SaaS dashboard".
- **World:** Printed academic prospectus + precision measurement instruments: warm paper, ink navy, hairline rules, broadsheet grids, tabular figures, small technical readouts (rank, fee, CTC, cutoff).
- **Moments that carry the richness:**
  1. **Hero product preview** — the live two-tab `HeroPreview` (`Check my rank` default / `Find a college`) with the `QuickRankCheck` result reveal as the single signature moment.
  2. **Data moments** — compare winner cells + ROI bars, college card metric strips, predictor chance/distribution readouts, placement bars. Color appears here and in status, not on chrome.
- **Signature visual:** **"The Cutoff Field"** — a lightweight Canvas 2D network of campus nodes and rank-contour lines, subordinate to the product preview, never the LCP element. DPR capped at 1.5, pauses off-screen, renders a static frame under reduced motion. No stock-photo hero, no carousel.
- **Signature motion:** one moment only — the hero Quick Rank result reveal (rank field → eligible college cards). Everything else is quiet feedback.
- **Recurring detail:** hairline **instrument readouts** — mono, `tabular-nums` figures for ranks, fees, CTC, and cutoffs, used consistently across cards, tables, and results.

### 1.1 Non-negotiable direction rules

- Aesthetic is warm-paper editorial + precision instrument, not a generic SaaS template.
- Hero is **exactly two tabs**: `Check my rank` (default, `QuickRankCheck`) and `Find a college` (existing `HeroSearch`). No "Campus Spotlight" tab; `CampusShowcase.tsx` is deleted in Phase 3.1. No autoplaying carousel or stock-photo hero.
- Photography appears only as data-driven college cover images (`cover_url`/`logo_url` from the database) with a monogram/fallback when missing or broken. Never imply a generic stock photo is a real campus.
- Detail page drops the dead-end "Start application" toast CTA and fake "Admissions Open 2026" copy; primary action is **Save to shortlist**, secondary is **Compare** (`/compare?ids=${college.id}`); sidebar shows real fields only. Unused `CollegeDetailHeader.tsx` is deleted in Phase 3.3 (zero imports; confirm scan first).
- Quiet chrome: navigation, backgrounds, buttons, and borders stay neutral/tokenized; one warm accent and semantic status colors carry meaning.
- No purple/blue neon gradients, gradient text, glassmorphism stacks, 3D, emoji labels, or decorative blobs.

### 1.2 Page & component information architecture (summary)

| Surface | Primary hierarchy |
| :--- | :--- |
| **Home `/`** | Hero (`HeroPreview` two tabs + `CutoffField` + trust microcopy) → provenance/trust band → bento tools (predictor tile leads) → `FeaturedDirectory` from `GET /colleges` → popular comparisons → how it works → Q&A preview (honest empty state when 0 rows) → `#methodology` / FAQ → final CTA |
| **Directory `/colleges`** | Search + desktop sticky `CollegeFilters` rail / mobile filter `Sheet`, result count, `CollegeGrid` with stretched-link `CollegeCard`s, compare dock, honest loading/empty/error recovery |
| **Detail `/colleges/[slug]`** | Breadcrumbs + inline overview hero (real fields), sidebar snapshot (real fields), Save to shortlist + Compare actions, courses, placements data bars, reviews with auth-aware composer, per-college metadata/JSON-LD |
| **Compare `/compare`** | Picker via `GET /colleges` (no hardcoded IDs), up to 3 selected, grouped `CompareTable` (Ranking, Cost, Outcomes, Programs) with sticky label column, winner cells (tint + trophy icon + visually hidden text), hand-built CSS/SVG ROI bars, shareable `?ids=` |
| **Predictor `/predictor`** | Rank form (exam, rank, category, quota) synced to URL `?exam=&rank=&category=&quota=`, auto-run on valid shared params, results with icon+label `Safe`/`Target`/`Reach` badges, distribution meter, share/copy link, recovery empty state |
| **Discussions** | `/discussions`: searchable question list, vote counts, auth-aware ask modal; `/discussions/[id]`: question, answers, votes, answer composer. Signed-out actions preserve return-to-intent |
| **Dashboard `/dashboard`** | Signed-in saved-college shortlist with unsave pending/rollback states; signed-out redirects to login with validated `callbackUrl` |
| **Auth `/auth/login`, `/auth/signup`** | `AuthShell`; honor validated same-origin `callbackUrl` (default `/dashboard`), preserve one-shot intent across cross-links and signup auto-signin; after auth resume once or reopen composer, then strip one-shot params |
| **Legal `/privacy`, `/terms`** | Static server pages in `LegalPageShell`; honest data-practices content; contact = public GitHub Issues `https://github.com/adnanshakil001/CampusLens/issues` with "student project, no dedicated support team / no response-time guarantee"; no `support@campuslens.in`, no invented legal certifications |
| **Global chrome** | Skip link → 64px sticky `Header` (active `aria-current`, primary CTA "Predict my rank", `⌘K` palette, profile menu, accessible mobile drawer) → `<main id="main-content">` → `Footer` (Methodology `/#methodology`, Privacy, Terms + real tool/account links, trust/provenance band) → `ThemeToggle` (light/dark/system) → token-themed Sonner `Toaster` |

---

## 2. Color & Theme Tokens

Implement in `frontend/src/app/globals.css` as CSS variables with `.dark` overrides (`@custom-variant dark (&:where(.dark, .dark *));` for Tailwind v4) and map via `@theme inline`. Theme switching uses `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`, `suppressHydrationWarning` retained on `<html>`). Set `color-scheme: light` / `dark` per theme so native controls match.

### 2.1 Semantic tokens (locked)

| Token | Light | Dark | Role / usage |
| :--- | :--- | :--- | :--- |
| `--background` | `#F7F4EE` | `#0A101E` | Warm paper page canvas |
| `--surface` | `#FFFDF9` | `#101829` | Cards, modals, raised panels |
| `--surface-muted` | `#EEEAE1` | `#162034` | Rails, skeletons, muted panels, quiet fills |
| `--foreground` / `--on-surface` | `#101827` | `#F2EFE7` | Primary ink / warm white |
| `--on-surface-variant` | `#3E4757` | `#B9C1CF` | Secondary copy, descriptions |
| `--outline` | `#5F6878` | `#9099AB` | Metadata, placeholders (fixed; ≥4.5:1) |
| `--border-subtle` | `#DDD6C9` | `#263149` | 1px structural hairlines |
| `--primary` | `#1B3B82` | `#2F5BC4` | Primary fill/buttons (fill role only in dark) |
| `--primary-container` | `#142D66` | `#26489C` | Primary hover/pressed fill |
| `--primary-text` | `#1B3B82` | `#A8C0FF` | Links, icons, primary-tinted text on surfaces |
| `--on-primary` | `#FFFFFF` | `#FFFFFF` | Text/icons on `--primary` / `--primary-container` |
| `--accent` | `#D94E28` | `#FF7A55` | Warm vermilion for large marks/decor only (not small text in light) |
| `--secondary` | `#C0401E` | `#C0401E` | Action background (white text passes) |
| `--secondary-container` | `#A93A1E` | `#A93A1E` | Secondary action hover/pressed |
| `--secondary-text` | `#B8401F` | `#FF8A66` | Eyebrows and small accent text (fixed; ≥4.5:1) |
| `--on-secondary` | `#FFFFFF` | `#FFFFFF` | Text/icons on `--secondary` |
| `--status-success` | `#14603A` | `#4FC38B` | Safe chance, positive outcome |
| `--status-info` | `#0369A1` | `#6CB6FF` | Informational callouts |
| `--warning` | `#7A4E00` | `#F2C14E` | Target chance, caution |
| `--error` | `#B91C1C` | `#FF7B72` | Validation errors, Reach chance |
| `--ring` | `#1B3B82` | `#A8C0FF` | Solid focus outline (never alpha) |

**Status mapping (locked):** `Safe → --status-success`, `Target → --warning`, `Reach → --error`. Every chance badge, distribution segment, and status message pairs **icon + text label** (never color alone). Badges use a 10% tint background of the status token over `--surface` with the status token as text (ratios below pass).

**Focus ring:** global `:focus-visible` uses `outline: 2px solid var(--ring); outline-offset: 2px;` (solid token, never translucent alpha). Applies to links, buttons, inputs/selects, tabs, cards, menu items, and dialog controls. Do not remove outlines without an equivalent visible replacement.

**Selection:** `::selection { background: var(--primary); color: var(--on-primary); }`. **Scrollbars:** track `--surface-muted`, thumb `--outline` at rest / `--on-surface-variant` on hover (token-based; no hardcoded grays).

### 2.2 Elevation, borders & radius

- **Two shadow tiers only** (`--shadow-card`, `--shadow-lift`) plus hairline `1px solid var(--border-subtle)`. No `shadow-sm/md/lg/xl` grab-bag. Hover uses border/transform, not animated `box-shadow` on lists.
- Light: `--shadow-card: 0 1px 2px rgb(16 24 39 / 0.05), 0 1px 3px rgb(16 24 39 / 0.04)`; `--shadow-lift: 0 2px 4px rgb(16 24 39 / 0.05), 0 12px 28px -16px rgb(16 24 39 / 0.18)`.
- Dark: depth comes from surface steps + hairlines; `--shadow-card: 0 1px 2px rgb(0 0 0 / 0.35)`; `--shadow-lift: 0 12px 32px -16px rgb(0 0 0 / 0.65)`.
- **Radius contract:** cards `16px` (`rounded-2xl`), controls/inputs/buttons `12px` (`rounded-xl`), chips/small badges `8px` (`rounded-lg`), pills (`9999px`) only for avatars/status pills/count badges. Nested radius = outer radius − padding, minimum 4px.
- Do not put a border on every section; separate major bands with whitespace or a `--surface-muted` band rather than repeating hairlines.

### 2.3 Contrast validation (measured 2026-12-21; re-measured 2026-12-23 after Phase 4.3 fixes)

Method: WCAG 2.x relative-luminance contrast on the exact hex tokens above; alpha-tint badge rows composite 10% token over `--surface` (`#FFFDF9` / `#101829`). Normal text threshold **4.5:1**; large text (≥24px or ≥18.66px bold) / UI graphics threshold **3:1**.

**Approved text/background pairs — all pass in both themes:**

| Pair | Threshold | Light | Dark | Result |
| :--- | ---: | ---: | ---: | :--- |
| `--foreground` on `--background` | 4.5 | 16.18 | 16.53 | Pass |
| `--foreground` on `--surface` | 4.5 | 17.49 | 15.43 | Pass |
| `--foreground` on `--surface-muted` | 4.5 | 14.80 | 14.16 | Pass |
| `--on-surface-variant` on `--background` | 4.5 | 8.53 | 10.48 | Pass |
| `--on-surface-variant` on `--surface` | 4.5 | 9.21 | 9.78 | Pass |
| `--on-surface-variant` on `--surface-muted` | 4.5 | 7.80 | 8.98 | Pass |
| `--outline` on `--background` | 4.5 | 5.12 | 6.63 | Pass |
| `--outline` on `--surface` | 4.5 | 5.53 | 6.19 | Pass |
| `--outline` on `--surface-muted` | 4.5 | 4.68 | 5.68 | Pass |
| `--primary-text` on `--background` | 4.5 | 9.59 | 10.53 | Pass |
| `--primary-text` on `--surface` | 4.5 | 10.36 | 9.83 | Pass |
| `--primary-text` on `--surface-muted` | 4.5 | 8.77 | 9.03 | Pass |
| `--on-primary` on `--primary` | 4.5 | 10.53 | 6.15 | Pass |
| `--on-primary` on `--primary-container` | 4.5 | 13.15 | 8.44 | Pass |
| `--on-secondary` on `--secondary` | 4.5 | 5.26 | 5.26 | Pass |
| `--on-secondary` on `--secondary-container` | 4.5 | 6.34 | 6.34 | Pass |
| `--secondary-text` on `--background` | 4.5 | 5.05 | 8.21 | Pass |
| `--secondary-text` on `--surface` | 4.5 | 5.45 | 7.66 | Pass |
| `--secondary-text` on `--surface-muted` | 4.5 | 4.61 | 7.04 | Pass |
| `--status-success` on `--background` | 4.5 | 6.92 | 8.60 | Pass |
| `--status-success` on `--surface` | 4.5 | 7.48 | 8.03 | Pass |
| `--status-info` on `--background` | 4.5 | 5.41 | 8.84 | Pass |
| `--status-info` on `--surface` | 4.5 | 5.84 | 8.25 | Pass |
| `--status-info` on `--surface-muted` | 4.5 | 4.94 | 7.57 | Pass |
| `--error` on `--background` | 4.5 | 5.89 | 7.53 | Pass |
| `--error` on `--surface` | 4.5 | 6.37 | 7.03 | Pass |
| `--error` on `--surface-muted` | 4.5 | 5.39 | 6.45 | Pass |
| `--warning` on `--background` | 4.5 | 6.56 | 11.32 | Pass |
| `--warning` on `--surface` | 4.5 | 7.09 | 10.56 | Pass |
| `--warning` on `--surface-muted` | 4.5 | 6.00 | 9.70 | Pass |

**Approved tinted badge pairs (status text on 10% tint over `--surface`):**

| Pair | Threshold | Light | Dark | Result |
| :--- | ---: | ---: | ---: | :--- |
| `--status-success` on 10% success tint | 4.5 | 6.41 | 6.80 | Pass |
| `--status-info` on 10% info tint | 4.5 | 5.04 | 6.91 | Pass |
| `--error` on 10% error tint | 4.5 | 5.40 | 6.12 | Pass |
| `--warning` on 10% warning tint | 4.5 | 6.10 | 8.68 | Pass |
| `--primary-text` on 10% primary tint | 4.5 | 8.74 | 9.11 | Pass |
| `--secondary-text` on 10% secondary tint | 4.5 | 4.71 | 6.62 | Pass |

**Focus ring (UI graphics threshold 3:1):**

| Pair | Threshold | Light | Dark | Result |
| :--- | ---: | ---: | ---: | :--- |
| `--ring` on `--background` | 3.0 | 9.59 | 10.53 | Pass |
| `--ring` on `--surface` | 3.0 | 10.36 | 9.83 | Pass |
| `--ring` on `--surface-muted` | 3.0 | 8.77 | 9.03 | Pass |

**Restricted pairs — never use for normal-size text:**

| Pair | Light | Dark | Rule |
| :--- | ---: | ---: | :--- |
| `--accent` on `--background` | 3.77 | 7.39 | Decorative/large marks only (≥3:1; light passes large/graphics, not 4.5 normal text). Use `--secondary-text` for small accent copy. |
| `--accent` on `--surface` | 4.08 | 6.89 | Same as above. |
| `--primary` (#2F5BC4 dark) as text | — | fill-only | Use `--primary-text` for all text/icons on dark surfaces; `--primary` is a button/fill token. |

---

## 3. Typography

- **Display — `Newsreader`** (trim to weights 500, 600; `font-optical-sizing: auto`): H1 hero `clamp(2.5rem, 6vw, 4.75rem)`, page H1 `clamp(2rem, 4.2vw, 3.25rem)`, section H2 `clamp(1.5rem, 2.6vw, 2.25rem)`, card H3 `1.125–1.25rem`. Headings use `text-balance`, tight display tracking; never gradient text.
- **Body/UI — `Inter`** (weights 400, 500, 600): body `1rem/1.5rem`, small `0.875rem/1.25rem`, micro minimum `0.75rem/1rem` (12px). **No 10px or 11px text anywhere.**
- **Numbers/metadata — `JetBrains Mono`** (400, 500, 600): `tabular-nums` for NIRF ranks, fees, LPA/CTC, cutoffs, counts, dates, and score readouts. Use `.tabular-nums`.
- **Eyebrows:** mono uppercase 12px `tracking-[0.08em]` used sparingly for section labels/section index (`01 — Discover`), never on every micro-label or paragraph.
- Sentence case for headings, labels, and buttons. No italic emphasis; hierarchy comes from size/color/weight. `text-pretty` on paragraphs. One `<h1>` per page; section `<h2>`; card titles `<h3>`.

---

## 4. Spacing, Layout & Responsive Rules

- **4px base grid**; section rhythm on 8pt steps: `64px` compact, `80px` standard, `96px` hero/final CTA. Same component, same padding/gap.
- **Container:** `max-w-7xl` with `px-4 sm:px-6 lg:px-8`, used consistently. Design mobile-first from `360px`; verify at `390px`, `768px`, `1024px`, `1440px`.
- **Shell:** `min-h-dvh` (not `min-h-screen`), `html { scroll-padding-top: 5rem; }` for the `64px` sticky header, safe-area padding for fixed docks/sheets.
- **Inputs:** 16px font on mobile to prevent iOS zoom; visible labels; error text wired with `aria-invalid` + `aria-describedby`; 44px preferred touch target (24px minimum).
- **Card grid:** 1 col mobile / 2 col tablet / 3 col desktop for directory; unequal bento weighting for tools (predictor tile leads).
- **Broadsheet motifs:** thin column rules, section index numerals, hairline dividers; paper grain only on marketing bands (inline SVG noise at low opacity, no extra request). No decorative card-border accents or blobs.
- **Images:** cover aspect `16/10` on cards; reserve dimensions to prevent CLS; data-driven covers with monogram fallback when missing/broken.

---

## 5. Component State Contract

Every interactive primitive must visibly implement the states that apply: **rest, hover, focus-visible, active/pressed, disabled, loading, error**, in both themes. Shared focus ring applies everywhere.

| Component | Required state behavior |
| :--- | :--- |
| `Button` | Solid primary/secondary fills, outline/ghost with hairline borders; hover uses named color/background/border transitions; `active:scale-[0.97]`; loading shows spinner + preserves label/width; disabled reduces affordance and blocks activation; focus ring solid. |
| `Input` / `Select` | Rest hairline border; hover border step; focus border `--primary` + solid ring (not alpha); error border `--error` + message text + `aria-describedby`; disabled muted fill; loading helper where needed. Native `<select>` semantics preserved; 16px mobile text. |
| `Card` / `CollegeCard` | Stretched-link full-card click; hairline border + `--shadow-card`; hover lift `-translate-y-0.5` + border step; focus-visible ring; pressed feedback where interactive; save/compare controls use distinct pressed states + labels/aria. Save has pending/disabled spinner and error rollback toast. Missing cover → monogram fallback. |
| `Badge` | Variants success/info/warning/error/primary/secondary/muted/outline using token + 10% tint; optional icon + text; never color alone; ≥12px. |
| `Modal` / `Sheet` / `CommandPalette` / mobile drawer | Base UI Dialog semantics: focus trap, initial focus, `Esc` close, outside click, scroll lock with scrollbar compensation, `aria-modal`/`aria-labelledby`; focus returns to trigger; `overscroll-behavior: contain`; sheet respects safe areas. Enter 180–240ms; instant-feeling open/close for palette. |
| `Tabs` | `role="tablist"/"tab"/"tabpanel"`, arrow-key navigation, `aria-selected`, visible focus, animated active indicator via `layoutId`; tab content preserves state; no hidden LCP. |
| `Header` / nav | 64px sticky translucent token surface + hairline (no heavy blur); active link `aria-current="page"` + underline; all links focus-visible; primary CTA "Predict my rank"; `⌘K` trigger; profile menu `aria-haspopup="menu"`, `aria-expanded`, Esc/outside close, focus management; mobile drawer `aria-controls`, Esc, scroll lock, focus return. Sign-in links carry validated `callbackUrl`. |
| `ThemeToggle` | Light/dark/system cycle or toggle with `aria-label`/pressed state; mounted guard; persists across navigation; no theme flash on hard reload; hydrated icons don't shift layout. |
| `Footer` | 4-column editorial layout + provenance/trust band; real links only: `/#methodology`, `/privacy`, `/terms`, tool/account routes; themed bottom bar; no `support@campuslens.in`. |
| `Skeleton` / `EmptyState` | Skeleton uses token shimmer, static under reduced motion; empty states include title, one-line reason, primary recovery action, optional secondary link; loading state preserves layout dimensions. |
| `CollegeFilters` / `CollegeSearch` | Desktop sticky rail; mobile Base UI Sheet with active count + Apply/Reset; controlled inputs keep existing props/handlers; clear button with label; search debounced where appropriate; honest result count + recovery empty state. |
| `CompareTable` | Sticky label column + header row on mobile horizontal scroll with affordance; grouped rows (Ranking, Cost, Outcomes, Programs); winner cell = subtle success tint + trophy icon + visually hidden "best value"; ROI bars are CSS/SVG pairs (4-year tuition vs avg CTC) with labels; never color-only. |
| `ReviewForm` / auth forms | Visible labels, inline validation summary, error `aria-describedby`, pending/submitting button state, `aria-live` status; signup auto-signin fallback preserves `callbackUrl`/intent; signed-out submissions return-to-intent. |
| `StarRating` | Interactive stars are real buttons with labels/pressed state ≥24px targets; display mode has `role="img"` + `aria-label`; hover/focus states visible. |

**Toasts:** Sonner, token-themed in both themes (surface, border, ink, radius 12px); never the only feedback for destructive/persistent state. Announce async results via `aria-live` polite or visible count.

---

## 6. Motion Contract (Framer Motion + native CSS only)

- **Division of labor:** native **CSS transitions** for simple state changes — hover/active/focus `color`, `background-color`, `border-color`, `opacity`, and press `transform` (named properties only, 150–200ms). **Framer Motion** for staged reveals, presence/exit, layout (`layoutId`), gestures, stagger, and scroll-linked effects. Never animate the same property with both mechanisms on one element.
- **Tokens:** one easing curve `[0.16, 1, 0.3, 1]` (`--ease-out`); micro feedback 150–200ms; menu/modal/toast enter 180–240ms; reveals 300–450ms (`y: 12–16px` + fade, `once: true`, 40–60ms stagger, viewport margin `-10%`); spring `stiffness 300 / damping 30`. Shared constants live in new `frontend/src/lib/motion.ts`; reveal wrapper `components/motion/Reveal.tsx` uses `LazyMotion` + `m` (`domAnimation`).
- **Animation property allowlist:** `transform`, `opacity`, `color`, `background-color`, `border-color`, and rare `clip-path`. **Never `transition-all`**, layout properties (`width/height/top/left`), or `box-shadow` on lists. Never leave `will-change` on after animation.
- **LCP rule:** hero H1 and hero preview (`HeroPreview`) are server-rendered visible; never start LCP candidates at `opacity: 0` or animate them from hidden. Canvas `CutoffField` is lazy/client-only, DPR capped 1.5, pauses off-screen, not the LCP candidate.
- **Signature moment:** hero Quick Rank result reveal only (rank field → eligible cards with chance badges). Everything else quiet; no looping/bouncing animation.
- **Reduced motion:** global CSS `@media (prefers-reduced-motion: reduce)` collapses animation/transition durations to ~0ms and disables smooth scroll; `useReducedMotion()` gates JS (canvas renders static frame, reveals render visible immediately, no autoplay/looping/carousel).
- **Banned:** scroll-jacking, Lenis/GSAP/Anime, 3D/WebGL scenes, parallax jank on mobile, decorative glows/pulses, autoplaying marquees/carousels, animating `box-shadow` on lists.

---

## 7. Copy & Trust Rules

- **Voice:** second person, outcome-first, specific. Headline names the audience and outcome ("Find the Indian college that actually fits your rank."). Buttons name the action ("Find colleges", "Predict my colleges", "Save to shortlist").
- **Avoid:** "premium", "seamless", "revolutionary", "supercharge", "unlock", "magic", "AI-powered", "calm workspace", "decision-grade" (except sparingly in footer if useful), exclamation marks, greeting headlines, hype.
- **Data honesty:** use real, verified counts or omit them. Current verified data (2026-12-21 dev DB): 732 colleges, 35 states/UTs, 3,660 courses, 2,196 placement records (2023–2025), 11,224 cutoff rows across 9 exams (2025 data). Prefer dynamic counts derived from real API responses where possible; never invent "730+", "10,000+ students", ratings, or testimonials (0 reviews/users seeded).
- **Never claim:** admission guarantees, sponsored-free rankings without evidence, acceptance rates, "Admissions Open 2026", verified placement metrics beyond the data, or response-time guarantees. Cutoffs/fees/placements are indicative — verify with official NIRF/JoSAA/institute portals.
- **Placeholders/empty states:** honest and recoverable (e.g., "No colleges match these filters — Reset filters"); never fake rows or lorem ipsum.
- **Contact/legal:** `/privacy` and `/terms` explain actual data handling (account email/name, saved colleges, reviews/questions/answers/votes, NextAuth session cookies) and direct requests to the public GitHub Issues tracker with the student-project/no-SLA note. Remove the existing unverified `support@campuslens.in` footer link.
- **Auth intent copy:** signed-out prompts name the action ("Sign in to save this college / post your review / submit your vote"), preserve validated same-origin `callbackUrl` + one-shot intent, and never auto-submit text on return.

---

## 8. Accessibility & QA Checklist (WCAG 2.2 AA)

- [ ] Every page has one `<h1>`, logical landmarks, skip link to `#main-content`, and a descriptive document title/canonical.
- [ ] Keyboard walkthrough on all flows: header, `⌘K` palette, mobile drawer, modal/sheet, tabs, forms, compare, votes, auth. Focus order logical; visible solid focus ring; styled focus not clipped.
- [ ] `Esc` closes overlays; focus returns to trigger; scroll locked without layout shift; toasts/announcements use `aria-live` appropriately.
- [ ] Text contrast meets approved pairs in §2.3 in both themes; 12px minimum text; no color-only meaning (Safe/Target/Reach, winner cells, saved/compare, errors).
- [ ] Touch targets ≥24×24px, primary controls 44px preferred; tap highlight handled; hover effects gated behind hover-capable pointers; active/pressed feedback exists.
- [ ] Forms have visible labels (not placeholder-only), `aria-invalid`/`aria-describedby` errors, no auto-submit surprises; 16px inputs on mobile.
- [ ] `prefers-reduced-motion` leaves static canvas and no non-essential motion; no autoplay carousels.
- [ ] Reflow at 320–360px, 200%/400% zoom, and landscape; safe areas respected; no horizontal page overflow (table scrollers intentional and labeled).
- [ ] Auth-gated UI is not treated as security; signed-out users get prompts/redirects with return-to-intent; provider/auth session states handled.
- [ ] Run Lighthouse accessibility + manual keyboard/screen-reader spot check after Phase 3–4.

---

## 9. Anti-Pattern List (Unslop Pass — Do Not Ship)

- No purple/violet/indigo/blue-purple gradients or gradient text; no colored glow blobs/radial halos/spotlights; no neon borders; no gradient primary buttons.
- No glassmorphism stacks/frosted panels as default surfaces; at most one restrained translucent sticky header with hairline (no heavy blur).
- No emoji as icons, headings, bullets, or labels; no "✨ New", "PRO", "Beta 🚀", or confetti icon grids. Use `lucide-react` (16/18px, 1.5 stroke) + handcrafted hairlines where needed.
- No centered-everything walls; no cookie-cutter 3-column icon-circle feature grid; no same-shape equal-weight card grids; no bento-as-decoration without hierarchy.
- No tracked uppercase micro-labels except eyebrow/section index; no 10px/11px text; no negative tracking on small text; no italic display emphasis.
- No `transition-all`, animated `box-shadow` on lists, looping/pulsing/bouncing motion, parallax jank, autoplay carousel, or scroll-jacking.
- No stock-photo hero/carousel; no fake campus claims; no invented statistics, testimonials, user counts, ratings, acceptance rates, "Admissions Open", or support SLAs; no dead-end CTAs ("Start application" toast).
- No decorative card left-border accents, nested cards-in-cards, blobby rounded-everything, or mixed shadow tiers.
- No dead footer links or placeholder contact email; no color-only status/winner indication; no tiny 6px carousel dots. (Carousel is deleted entirely.)

*Unslop checklist adapted from Damir Sokolovsky's unslop (CC BY 4.0).*

---

## 10. Dependency & UI Library Ratification (Phase 1.4)

Approved plan §3 install list — task → pick → why. **Install status (end of Phase 2.1):** all approved runtime deps (`next-themes`, `@base-ui-components/react`) and dev tooling (`@playwright/test`, `lighthouse`, `@next/bundle-analyzer`) are installed. Base UI is pinned at `@base-ui-components/react@1.0.0-rc.0` (npm reports the package renamed upstream to `@base-ui/react`; kept at the approved package/version).

| Task | Choice | Why |
| :--- | :--- | :--- |
| General animation, presence, layout, gestures | `framer-motion` (already installed) + native CSS transitions | Single JS animation engine already in the app; CSS covers simple hover/active/focus/color/press so no second engine. |
| Accessible unstyled primitives (dialog, menu, popover, sheet) | `@base-ui-components/react` | Accessible focus trap/dismissal/ARIA without visual lock-in; replaces hand-rolled modal/dropdown internals while keeping exported props. |
| Theme / dark mode without flash | `next-themes` | System-aware, persisted, class strategy matching `.dark` tokens; hydration-safe. |
| Toasts | `sonner` (already installed) | Already present; token-theme it in both themes. |
| Icons | `lucide-react` (already installed) + handcrafted hairline SVG | One consistent icon family/stroke; no emoji. |
| Server data / client state | `@tanstack/react-query`, `zustand` (already installed) | Existing query/cache and local compare state. |
| Charts / ROI bars | Hand-built CSS/SVG bars | Compare ROI and placement bars are simple paired/stacked bars; avoids `recharts` payload. Revisit only if Phase 3 proves a real chart need; check Bundlephobia before adding. |
| Numeric counters | Framer Motion `useMotionValue()` + `.tabular-nums` | Count-up effect is light and consistent; no `@number-flow/react`. |
| E2E / visual / a11y / perf / bundle | `@playwright/test`, `lighthouse`, `@next/bundle-analyzer` (dev, installed in Phase 1.1) | Baseline + regression evidence for Phase 5 budgets. |

**Rejected / not installing:** `gsap`, `@gsap/react`, `lenis`, Anime.js (second motion engine/scroll-jacking); `three`, `@react-three/fiber`, `@react-three/drei` (no 3D); `recharts` for now (simple SVG/CSS bars); `cmdk` (overlaps Base UI Dialog + custom listbox); `@number-flow/react`; `cva`, `dnd-kit`, `Virtuoso`, `input-otp`, `shadcn/ui` registry (unnecessary overlap/visual lock-in); StyleX, `@astryxdesign/core`, other CSS systems (conflict with Tailwind v4 tokens). No dependency additions without approval and bundle check.

---

## 11. Handoff Notes for Phase 2

- Implement tokens/theme in `frontend/src/app/globals.css`, `components/providers/ThemeProvider.tsx`, `AppProviders.tsx`, `layout.tsx` (skip link, `<main id="main-content">`, `lang="en-IN"` optional), `SkipLink.tsx`, `ThemeToggle.tsx`.
- Restyle UI primitives without changing exported prop interfaces; verify `tsc --noEmit` and prop diffs against baseline; preserve all frozen hooks/API/types/backend files byte-for-byte.
- Use shared motion constants in `frontend/src/lib/motion.ts` and `Reveal.tsx`; never hardcode easing/durations in components.
- Run `/prototype` in Phase 2.5 for 2–3 live variants of school header, hero preview card, college card, compare table; record winner/rationale back into this file.

---

## 12. Phase 2.5 — Live Variant Exploration Results (2026-12-21)

The `/prototype` skill was used to build a dev-only `/prototype` harness with 3 genuinely different live variants per piece, rendered at full page context (1440×1000 desktop, 390×844 mobile) with a verbatim PICKER.md picker, keyboard (`1–3`, `←/→`, `R` replay) and URL state. Evidence screenshots are in git-ignored `frontend/artifacts/prototype/`. The harness, variants and temporary `RootChrome` wrapper were deleted after selection; only the winners below ship.

| Piece | Variants tested | Winner | Rationale |
| :--- | :--- | :--- | :--- |
| **School header** | 1. **Broadsheet** — single 64px bar, underlined active nav, quiet utility cluster. 2. **Instrument bar** — 56px bar, segmented pill nav, compact search. 3. **Masthead stack** — 36px provenance rail + 64px wordmark/nav row. | **1. Broadsheet** (64px single bar) | Matches the Phase 2.3 spec (64px, hairline, no heavy blur) and leaves maximum vertical room on directory/compare pages. Underline + `aria-current` reads immediately as editorial navigation without turning the nav into a separate pill widget. The provenance message is already carried once in the Footer trust band and hero eyebrow; repeating it in a sticky masthead would add 36px of permanent height for little wayfinding value. |
| **Hero preview card** | 1. **Prospectus card** — light editorial card, underlined two-tab strip, inline match rows. 2. **Instrument console** — forced-dark token panel, segmented tabs, mono readouts, full-width CTA. 3. **Split ledger** — vertical tab rail left, ruled match ledger right. | **1. Prospectus card** | Keeps the hero as one coherent paper surface in both themes (no forced-dark island that fights light mode or doubles contrast risk), keeps both tabs readable on a 360px screen without vertical-rail wrapping, and shows the same rank → status → margin logic in one scan line. The console's mono framing and margin readout already appear in the winner's rows. |
| **College card** | 1. **Prospectus card** — 16/10 cover (monogram fallback), NIRF badge, logo/monogram chip + title, two-cell fee/CTC stat strip, heart save on cover, Compare + Details actions. 2. **Ledger row** — horizontal listing row with inline metrics and actions. 3. **Catalogue plate** — typographic plate, grid-paper header, ruled spec rows, text-link actions. | **1. Prospectus card** | Meets the Phase 2.4 contract directly (16/10 cover with monogram fallback, fee + CTC mono stats, ≥44px pressed-state controls) and scans best in the 3-column grid on desktop while still stacking cleanly on mobile. The ledger row loses cover affordance and compresses poorly below 360px; the catalogue plate drops the real cover image and dilutes action affordance into text links. |
| **Compare table** | 1. **Grouped ledger** — sticky label column and header, 4 numbered `tbody` groups (Ranking, Cost, Outcomes, Programs), winner tint + trophy + sr-only "best value", paired CSS ROI bars, mobile scroll rail. 2. **Scorecards** — one independent card per college. 3. **Dense grid** — compact mono matrix with a single inline bar column. | **1. Grouped ledger** | Row-aligned scanning is the core compare task: ranking, cost and outcomes read across columns at the same baseline, which independent cards break on long college names. Numbered groups preserve the editorial/instrument rhythm, sticky label + header hold orientation on scroll, and the paired 4-yr tuition vs Avg CTC bars satisfy the "fees against real outcomes" brief (scorecards and the dense grid drop the paired comparison or groups). |

**Interaction smoke checks during exploration (dev server, Playwright):** all hero variants switched tabs and returned 3 result links after a rank check; compare variants removed a column and recalculated (3 → 2 remove buttons); picker keyboard changed `?v=` and active state; mobile header menu opened. Card save/compare toggles update `aria-pressed` both ways (the initial click on the pre-saved sample card flips it to `false`, as expected). A 404 from one sample Unsplash cover URL was handled by the `onError` monogram fallback — the designed behavior for broken remote covers.

**Final decision:** ship Variant 1 for all four pieces. No losing variant code remains in the application tree.
