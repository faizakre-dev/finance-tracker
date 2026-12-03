# Progress

Living status for the Finance Tracker. The plan itself is in [PLAN.md](./PLAN.md); usage in [README.md](./README.md).

_Last updated: 2026-12-03_

## Snapshot

| Area                     | State                                                             |
| ------------------------ | ----------------------------------------------------------------- |
| Web app                  | ✅ built & running                                                |
| Android                  | ⚠️ project generated, native build not revalidated (see Blockers) |
| iOS                      | ⏸️ project generated, needs macOS/Xcode to build                  |
| Data layer               | ✅ local-only (`localStorage` behind repositories)                |
| Cloud sync (backend API) | ⬜ not started (future)                                           |
| Git                      | ✅ UI overhaul committed on `main`                                |

## Milestones

| Phase                                      | Status                   |
| ------------------------------------------ | ------------------------ |
| 1. Foundation (Vue + Ionic + tabs shell)   | ✅ done                  |
| 2. Domain + storage + repositories + tests | ✅ done                  |
| 3. Transactions UI                         | ✅ done                  |
| 4. Budgets UI                              | ✅ done                  |
| 5. Dashboard + charts                      | ✅ done                  |
| 6. Settings / categories                   | ✅ done                  |
| 7. Capacitor (web / android / ios)         | ✅ generated + syncing   |
| 8. Validation + README                     | ✅ done                  |
| 9. Android native build                    | 🔴 in progress           |
| 10. iOS native build                       | ⏸️ blocked (needs macOS) |
| 11. Backend API + cloud sync               | ⬜ not started           |

## What's implemented

- **Tabs**: Dashboard, Transactions, Budgets, Settings (`src/views/`, `src/views/TabsPage.vue`).
- **Transactions**: list with month picker + type/category filters, visible edit/delete actions with confirmation, add/edit modal (`src/views/TransactionsPage.vue`, `src/components/TransactionForm.vue`, `TransactionListItem.vue`).
- **Budgets**: per-category monthly limits, progress vs actual, over-budget highlight (`src/views/BudgetsPage.vue`, `BudgetForm.vue`, `BudgetProgressCard.vue`).
- **Dashboard**: month income/expense/balance cards, budget progress, chart.js doughnut by category, recent transactions.
- **Settings**: category CRUD (icon + color), currency selection.
- **Design system**: tokenized Fintech Neon theme with light-first violet/cyan surfaces, OLED dark mode, Plus Jakarta Sans, reduced-motion handling, and centralized styling (`src/theme/`).
- **Reliability/accessibility**: unique month-picker IDs, labeled icon actions, accessible chart summaries, inline form save/error states, local-date defaults, category deletion guards, and budget upserts.
- **Storage**: `localStorage` behind async repositories + seed default categories (`src/repositories/`). Designed to swap in a cloud-sync implementation later behind the same interfaces.
- **State**: Pinia stores (`src/stores/`).
- **Native**: Capacitor 8 shells, Android hardware back-button handling (`src/App.vue`), generated `android/` and `ios/`.

## Verification

- `pnpm exec vp check --fix` — clean
- `pnpm test` — 4 files / 25 tests passed
- `pnpm build` — clean; emits the existing large UI chunk warning
- Transactions browser QA — clean at 390px in light and dark mode; no overflow or undersized targets
- `git diff --check` — clean

## Blockers

- **Android build fails in Android Studio.** Only visible message is the benign warning `using flatDir should be avoided...` (from `android/app/build.gradle`). The real error has not been captured yet.
  - Setup: Gradle `8.14.3`, AGP `8.13.0`, `compileSdk/targetSdk 36`, `minSdk 24`, `local.properties` has valid `sdk.dir`.
  - Next: get the actual failure via `gradlew.bat assembleDebug --stacktrace` (Windows) and fix.
  - Likely causes: missing SDK Platform/Build-Tools 36, wrong Gradle JDK (< 17), or stale Gradle cache.
- **iOS** cannot be built here — requires macOS + Xcode.

## Next steps

1. Capture and fix the Android Gradle error; run the app on an emulator/device.
2. Verify budgets/transactions/dashboard behaviour on Android.
3. Re-run the full Vite+ check/test/build pipeline after restoring the native binding.
4. Restore app icon/splash (`@capacitor/assets`) and continue native theming polish.
5. Backend API + auth + cloud sync across web/Android/iOS, implemented behind the repository layer.

## Environment notes

- Developed on WSL/Linux; project lives on `E:\` and is built with Android Studio on Windows.
- Versions: Vue `3.5`, Ionic `9.0`, Capacitor `8.5`, Pinia `4.1`, chart.js `4.5`, Vite+ `1.3`.
- Storage policy: data stays 100% on device until the sync backend lands.
