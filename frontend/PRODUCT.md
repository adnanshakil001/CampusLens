# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary — Indian students researching colleges.** Class 11/12 students exploring options by rank, budget, location, and course, and entrance-exam rank-holders (JEE Main, JEE Advanced, BITSAT, VITEEE, SRMJEEE, MHT CET, KCET, COMEDK, WBJEE) deciding which colleges to target or shortlist.
- **Secondary — parents/guardians and counsellors.** People helping a student compare fees, placement outcomes, and rank fit who need the evidence quickly and on a phone.
- **Situation:** a high-stakes, price- and rank-sensitive decision made across several institutions, often on a phone and often while signed out. Users need to test a rank, compare a short list, and know where the data came from before acting.

## Product Purpose

CampusLens is an Indian college discovery, side-by-side comparison, rank/cutoff prediction, and student Q&A web app. It turns an exam rank and budget into a shortlist that can be checked against NIRF ranking, annual tuition, placement outcomes, and cutoff ranges. Success means a student can search/filter colleges, compare up to three side by side, see Safe/Target/Reach predictions from a rank, save a shortlist, and read or ask peer questions — with honest data provenance.

## Positioning

CampusLens pairs a real rank-based cutoff predictor (using the backend `predictor_cutoffs` table and margin rules) with a fee-vs-outcome comparison matrix and student Q&A in one place. It is a student project that shows its limits: cutoffs, fees, and placements are indicative and must be verified against official NIRF/JoSAA/institute portals. It does not claim admission guarantees, sponsored rankings, or a support organisation it does not have.

## Operating Context

- **Stack:** Next.js 16 App Router + React 19 + TypeScript + Tailwind CSS v4 frontend (`frontend/`), Express + TypeScript REST API (`backend/`), PostgreSQL (Neon in development). Frontend runs on `:3000`, API on `:3001` with origin-whitelisted CORS.
- **Auth:** NextAuth Credentials provider in `frontend/src/app/api/auth/[...nextauth]/route.ts`; backend issues a JWT bearer token. Browsing, directory search, comparison, prediction, and Q&A reading work signed out. Saved shortlist, posting reviews/questions/answers, and voting need an account.
- **Data on hand (verified against the development database on 2026-12-21):** 732 colleges across 35 states/UTs, 3,660 courses, 2,196 placement records across 2023–2025, and 11,224 predictor cutoff rows (year 2025) across 9 exams: BITSAT, COMEDK, JEE Advanced, JEE Main, KCET, MHT CET, SRMJEEE, VITEEE, WBJEE. Reviews, questions, answers, votes, and users are currently 0 rows in the development database — empty states must be real, not hidden with fake content.
- **Prediction rule (`backend/src/controllers/predictor.controller.ts`):** eligibility is `rank_cutoff >= user_rank`; margin = `rank_cutoff - user_rank`; margin > 3000 → `Safe`, margin > 1000 → `Target`, otherwise `Reach`.
- **Student-project operations:** no dedicated support team, no response-time guarantee, and no verified support inbox. The public GitHub issue tracker (`https://github.com/adnanshakil001/CampusLens/issues`) is the contact for privacy/data/correction requests and is used on `/privacy` and `/terms`. The existing footer's `support@campuslens.in` is unverified and must be replaced/removed in Phase 3.

## Capabilities and Constraints

- **Routes:** `/` (home), `/colleges`, `/colleges/[slug]`, `/compare` (up to 3 IDs via `?ids=`), `/predictor` (POST `/api/predictor`), `/discussions`, `/discussions/[id]`, `/dashboard`, `/auth/login`, `/auth/signup`, plus new static `/privacy` and `/terms`.
- **Approved redesign scope:** frontend UI/UX only, governed by `plan.md` (§7 decisions 1–12): Framer Motion + native CSS transitions only; light + dark via `next-themes`; Home and Compare use existing `GET /colleges` instead of hardcoded data; save buttons wired to existing saved-college hooks; Predictor state in shareable URL params; auth prompts preserve a validated same-origin `callbackUrl` + one-shot intent; copy rewrite; footer links to `/#methodology`, `/privacy`, `/terms`; docs-only Phase 6 for README + Archify diagrams.
- **Frozen contracts:** `backend/**`, PostgreSQL schema, `frontend/src/hooks/**`, `frontend/src/lib/api.ts`, `frontend/src/types/**`, `frontend/src/app/api/**`, and exported component prop interfaces must stay compatible. No new API endpoints are introduced by the redesign.
- **Approved dependencies:** runtime `next-themes`, `@base-ui-components/react`; dev `@playwright/test`, `lighthouse`, `@next/bundle-analyzer` (already installed for baseline). Rejected: GSAP/`@gsap/react`/Lenis/Anime.js, `three`/`@react-three/*`, `recharts`, `cmdk`, `@number-flow/react`, `cva`, `dnd-kit`, `Virtuoso`, `input-otp`, shadcn/ui registry, StyleX, `@astryxdesign/core`.
- **Open / not available:** real campus photography licensing is not present — use data-driven covers only where an image is genuinely available and an honest monogram/fallback otherwise; no analytics provider has been chosen; no real support inbox exists.

## Brand Commitments

- **Name:** CampusLens. Keep the existing warm-paper / cobalt / vermilion editorial identity and the Newsreader + Inter + JetBrains Mono type pairing, carried forward as **"The Instrumented Prospectus"**.
- **Voice:** second person, outcome-first, specific, plain-spoken. Lead with the student's decision (rank, budget, shortlist) rather than database internals. No hype ("seamless", "supercharge", "revolutionary", "AI-powered", "calm workspace"), no exclamation marks, no unverified counts, testimonials, or guarantees.
- **Trust posture:** state what the data is and what it is not; cite NIRF/JoSAA alignment and official-portal verification. Never fabricate statistics or claims to fill a layout.

## Evidence on Hand

- `plan.md` — approved v1.3 master redesign plan, token contract, routes, frozen contracts, decision log.
- `frontend/DESIGN.md` — design contract for "The Instrumented Prospectus" (tokens, type, motion, states, contrast, anti-patterns).
- `frontend/artifacts/baseline/` (local/gitignored) — Phase 1.1 production build log, 24 screenshots, 8 Lighthouse reports, route JS baseline, frozen-contract hashes, baseline observations.
- `frontend/artifacts/baseline/README.md` — measured baseline issues (e.g. `/privacy`+`/terms` 404, broken remote cover images, shared route title, mobile `/predictor` CLS 0.136, `/colleges` Best Practices 73).
- `LANDING_PAGE_IMPROVEMENTS.md`, `LANDING_PAGE_DESIGN_IDEAS.md`, `ques.md`, `.stitch-designs/*.html`, `files/*/DESIGN.md` — research/source material kept in the working tree.
- Verified source data: 732 colleges / 3,660 courses / 2,196 placement records (2023–2025) / 11,224 cutoff rows across 9 exams (2025) in the development database.
- No existing testimonials, student quotes, user counts, review scores, or support-team evidence — do not invent them.

## Product Principles

1. **Rank first, then fit.** Start from the student's rank and constraints, show what is eligible, and let them compare the trade-offs.
2. **Show the evidence, not adjectives.** Real NIRF/fee/CTC/cutoff figures and honest empty states beat confident claims.
3. **One clear next action per state.** Search/predict → compare → save shortlist; remove dead-end CTAs and competing buttons.
4. **No dead ends.** Every empty, error, loading, and signed-out state has a recovery step.
5. **Quiet interface, rich data moments.** Chrome stays calm; the hero preview, compare winners/ROI bars, and numeric readouts carry the visual weight.
6. **Accessible by default.** Keyboard, screen reader, reduced motion, light/dark contrast, and touch targets are part of "done", not a later pass.

## Accessibility & Inclusion

- Target **WCAG 2.2 AA**: text contrast ≥4.8:1 where tokens allow (minimum 4.5:1 normal text, 3:1 large text/graphics), visible solid focus ring, keyboard-operable menus/dialogs/tabs, skip link, landmarks, form labels/error descriptions, live announcements for async results, and meaningful alt text.
- Support light and dark themes, `prefers-reduced-motion: reduce`, 360px mobile width, 200%/400% zoom and reflow, safe-area insets, and touch targets of at least 24×24px (44px preferred for primary controls).
- Never encode Safe/Target/Reach, winner cells, or saved/compare state with color alone: pair with icon and text.
