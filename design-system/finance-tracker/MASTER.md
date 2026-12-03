# Finance Tracker — Design System

**Direction:** Fintech Neon, light-first with full dark support
**Stack:** Vue 3 + Ionic 9 + Capacitor (Android/iOS/web)
**Last updated:** 2026-12-03

This is the source of truth for the UI overhaul. Read this before changing a page.

---

## 1. Design intent

A personal finance app should feel **trustworthy, fast and quietly premium**. Fintech Neon
uses deep-navy anchors, an electric violet→cyan brand gradient, luminous accents and bold
tabular numerals — without sacrificing readability or accessibility.

Principles:

1. **Money first.** Amounts are the largest, clearest elements on every screen.
2. **Calm in light, glowing in dark.** Light mode is soft and airy; dark mode is OLED-deep
   with restrained neon glows.
3. **One brand accent, semantic status colors.** Violet is action; emerald is income/positive;
   rose is expense/negative; amber is warning.
4. **Soft depth, not glass everywhere.** White/dark surfaces with hairline borders and
   layered shadows; glass is reserved for app chrome (header, tab bar, sheets).
5. **Touch-native.** 44px minimum targets, safe-area aware, no hover-only affordances.

---

## 2. Color tokens

All tokens live in `src/theme/tokens.css` and adapt via `prefers-color-scheme: dark`.
Do not hardcode hex values in components.

| Role               | Light           | Dark            |
| ------------------ | --------------- | --------------- |
| Primary / action   | `#6d4aff`       | `#a78bfa`       |
| Primary soft       | `rgba(...,.10)` | `rgba(...,.14)` |
| Secondary / cyan   | `#0891b2`       | `#22d3ee`       |
| Positive / income  | `#047857`       | `#34d399`       |
| Negative / expense | `#e11d48`       | `#fb7185`       |
| Warning            | `#b45309`       | `#fbbf24`       |
| App background     | `#f4f3fb`       | `#070b16`       |
| Surface            | `#ffffff`       | `#101626`       |
| Surface 2          | `#f7f5fe`       | `#151c2f`       |
| Text               | `#0b1020`       | `#f4f6ff`       |
| Muted text         | `#6c7288`       | `#8f98b4`       |

Brand gradient: `linear-gradient(135deg, #7c5cff, #5b6cff 48%, #22d3ee)`.

Contrast rules:

- Body/muted text ≥ 4.5:1 on its surface.
- Meaningful icons and control borders ≥ 3:1.
- Never use color as the only status signal: pair it with text or an icon.
- Verify dark mode independently — do not infer it from light mode.

---

## 3. Typography

**Family:** Plus Jakarta Sans Variable (bundled locally via
`@fontsource-variable/plus-jakarta-sans`; no runtime network request).

| Token         | Size / weight              | Use                          |
| ------------- | -------------------------- | ---------------------------- |
| Page title    | clamp(1.7–2.25rem) / 800   | One per page                 |
| Section title | 1rem / 800                 | Card and section headings    |
| Hero amount   | clamp(2.2–3rem) / 800      | Net balance / headline money |
| Card amount   | 1.35rem / 800              | Stat values                  |
| Body          | 0.88–0.95rem / 500         | Descriptions, notes          |
| Eyebrow       | 0.68rem / 800, +0.15em     | Period labels, overlines     |
| Label         | 0.7rem / 800, +0.1em, caps | Form labels                  |

Money always uses `.money` (`font-variant-numeric: tabular-nums`). Headings use tight
tracking (`-0.02em` to `-0.045em`).

---

## 4. Spacing, radius, elevation, motion

- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 56 (`--s-1` … `--s-9`).
- Radius: 8 / 12 / 16 / 22 / 28 / pill (`--r-xs` … `--r-pill`).
- Elevation: `--shadow-1` resting cards, `--shadow-2` floating surfaces,
  `--shadow-brand` brand CTAs/FAB.
- Motion: 140ms press, 220ms state, 320ms entrance. Easing
  `cubic-bezier(.2,.8,.2,1)`. All motion collapses under `prefers-reduced-motion`.
- Press feedback uses scale ≤ 0.975 and never changes layout bounds.

---

## 5. App chrome

- **Header** (`AppHeader.vue`): glass toolbar, gradient brand tile, wordmark, page actions.
  Compact 64px; safe-area handled by Ionic.
- **Tab bar**: 5 slots — Dashboard, Transactions, center gradient Add FAB, Budgets, Settings.
  Glass background, outline nav icons, soft pill behind the selected icon.
- **Global composer**: center add opens `TransactionComposer` once for the whole app. Pages
  call `useUiStore().openTransactionComposer()`.
- **Page shell**: `.page` (max 820/900px), `.page-head`, `.eyebrow`, `.page-title`,
  `.page-subtitle`.

---

## 6. Page blueprints

### Dashboard

1. Period switcher + title.
2. Hero balance card: label, large net balance, income/expense split, brand gradient.
3. Two stat cards: income (positive), expenses (negative).
4. Budget health: overall ring + top category progress rows.
5. Spending by category: doughnut with center total + readable legend.
6. Recent activity: last 5 transactions with category avatars.

### Transactions

1. Title + add action.
2. Month switcher and income/expense/net summary strip.
3. Search + segmented type filter + category chips.
4. Grouped-by-day list (`Today`, `Yesterday`, weekday date) with day totals.
5. Rows open the composer on tap; trailing menu for edit/delete.
6. Styled empty state with CTA.

### Budgets

1. Title + add action.
2. Month switcher.
3. Monthly summary card: total budget, spent, remaining, progress ring.
4. Budget cards: category avatar, spent/limit, progress bar, status pill, actions.
5. Empty state with CTA.

### Settings

1. Title.
2. Preferences card (currency, offline/local data note).
3. Category manager with type-filter chips, colored icon rows, edit/delete actions.
4. About card (version, storage policy).

### Forms (sheets)

Transaction, budget and category editors share the `.sheet` pattern:

- Drag handle, title, close button.
- Large amount input with currency prefix; segmented type control; icon/color pickers.
- Inline error message, disabled submit until valid, saving state label.
- Sticky footer with primary action.

---

## 7. Component rules

- Use `CategoryAvatar` for every category glyph (consistent tint + icon family).
- Use `ProgressRing` for budget health and monthly summary.
- Use `EmptyState` instead of bare "No data" rows.
- Use Ionicons outline icons for navigation/actions; filled glyphs only inside category avatars.
- Icon-only buttons require `aria-label`; decorative icons are `aria-hidden`.
- Use `ion-alert` for destructive confirmation and `ion-toast` for recoverable errors.
- Charts keep an accessible text summary; canvas remains `aria-hidden`.

---

## 8. Accessibility & quality checklist

- [ ] Text contrast ≥ 4.5:1; non-text ≥ 3:1 in light and dark.
- [ ] Touch targets ≥ 44×44px, including icon buttons.
- [ ] Visible `:focus-visible` ring on all interactive elements.
- [ ] Screen-reader order matches visual order; icon controls named.
- [ ] Modals trap focus and restore it on dismiss.
- [ ] Safe-area padding on header, tab bar and sheet footers.
- [ ] Scroll content not hidden behind fixed bars.
- [ ] Reduced motion honored.
- [ ] 375px, 768px, 1024px, 1440px verified.
- [ ] Empty, loading, error and over-budget states designed.
