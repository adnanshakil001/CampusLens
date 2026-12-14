# CampusLens Design System (`DESIGN.md`)

## 1. Visual Direction
- **Character:** Editorial, authoritative, crisp, warm-academic.
- **World:** Academic prospectuses, NIRF data tables, printed university directories.
- **Rule of Restraint:** Keep chrome quiet (warm paper + hairline borders). Let photography, charts, and key numeric callouts carry color.

## 2. Color Tokens
| Token | Hex | Role |
| :--- | :--- | :--- |
| `--background` | `#FAF8F5` | Warm paper page canvas |
| `--surface` | `#FFFFFF` | Cards, modals, tables |
| `--surface-muted` | `#F2EFE9` | Secondary panels, muted pills, skeletons |
| `--foreground` / `--on-surface` | `#141820` | Primary ink |
| `--on-surface-variant` | `#4A5260` | Secondary copy & labels |
| `--outline` | `#747C8A` | Muted metadata & placeholders |
| `--border-subtle` | `#E4E0D8` | 1px structural hairline borders |
| `--primary` | `#1B3B82` | Deep Cobalt Ink (primary brand & trust) |
| `--primary-container` | `#142D66` | Hover state for primary |
| `--secondary` | `#D94E28` | Warm Vermilion (primary CTA & active highlight) |
| `--secondary-container` | `#C0401E` | Hover state for vermilion |
| `--status-success` | `#1F7A4C` | Safe rank / positive metrics |
| `--error` | `#B91C1C` | Validation errors / reach rank |
| `--status-info` | `#0369A1` | Informational callouts |

## 3. Typography
- **Display (`--font-display`):** `Newsreader` (500, 600, 700) — editorial headlines and college titles.
- **Body & UI (`--font-sans`):** `Inter` (400, 500, 600, 700) — dense data UI, filters, tables.
- **Numeric / Code (`--font-mono`):** `JetBrains Mono` (400, 500, 600) — ranks, fees, LPA packages, cutoffs.
- **Tabular Numerals:** Apply `.tabular-nums` on all NIRF ranks, INR fees, LPA packages, and cutoffs.

## 4. Spacing, Motion & Craft Rules
- **4px Grid:** All padding, gaps, and control heights use multiples of `4px`.
- **No `transition-all`:** Always specify exact GPU-composited properties (`transform`, `opacity`, `background-color`, `border-color`, `color`).
- **Tactile Press:** Buttons and interactive cards use `active:scale-[0.97]` with `cubic-bezier(0.23, 1, 0.32, 1)` (`150ms`).
- **Reduced Motion:** Global `@media (prefers-reduced-motion: reduce)` disables non-essential transitions and animations.
