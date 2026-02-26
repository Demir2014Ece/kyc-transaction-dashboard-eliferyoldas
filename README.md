# KYC Transaction Analytics Dashboard

A React + Vite analytics dashboard for monitoring KYC-blocked transactions across Latin American payment corridors. Built for TurboWallet's compliance and operations teams to understand verification funnel performance, detect anomalies, and investigate blocked transaction patterns.

![React](https://img.shields.io/badge/React-19-blue) ![Recharts](https://img.shields.io/badge/Recharts-3.7-green) ![Tailwind](https://img.shields.io/badge/Tailwind-3.4-cyan) ![Vite](https://img.shields.io/badge/Vite-7-purple)

---

## Setup Instructions

### Prerequisites

- **Node.js 20.19+ or 22.x** — Vite 7 requires this. If your system Node is older, download from [nodejs.org](https://nodejs.org) or use a version manager like `nvm`:
  ```bash
  nvm install 22
  nvm use 22
  ```

### Install & Run

```bash
git clone https://github.com/Demir2014Ece/kyc-transaction-dashboard-eliferyoldas.git
cd kyc-transaction-dashboard-eliferyoldas
npm install
npm run dev
# App opens at http://localhost:5173
```

### Production Build

```bash
npm run build   # outputs to dist/
npm run preview # serve the production build locally
```

### Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| React | 19.2 | UI framework |
| Vite | 7 | Dev server & bundler |
| Recharts | 3.7 | All chart components |
| Tailwind CSS | 3.4 | Utility-first styling |
| PostCSS + Autoprefixer | latest | CSS processing |

---

## How Mock Data Was Generated

`src/data/mockData.js` contains **850 pre-generated transactions** spanning 30 days (2026-01-27 → 2026-02-25). Data was generated using a **mulberry32 seeded PRNG** (seed = 42) for full reproducibility, then serialized to a static array — no runtime computation, no external fixture files.

### Fields per transaction

| Field | Type | Description |
|---|---|---|
| `id` | string | Unique `TXN-XXXXX` identifier |
| `date` | ISO 8601 | Timestamp within the 30-day window |
| `country` | `MX\|CO\|BR\|AR\|PE` | Originating country |
| `amount` | number | Transaction value $10–$8,000 |
| `status` | enum | `pending`, `in_progress`, `completed`, `failed`, `abandoned` |
| `kycLevel` | `0\|1\|2` | Verification tier required |
| `userType` | `new\|returning` | User cohort |
| `transactionType` | enum | `bill-payment`, `p2p-transfer`, `merchant-purchase` |
| `paymentCorridor` | string | Origin→Destination pair (e.g. `MX→CO`) |
| `verificationCompletedAt` | ISO 8601 \| null | Set only when `status === "completed"` |

### Engineered Patterns

| Pattern | Details |
|---|---|
| **Mexico dominance** | Country weights: MX 35%, BR 22%, CO 18%, AR 15%, PE 10% |
| **KYC-0 abandonment** | Level 0: 45% abandoned, 20% completed, 15% failed, 10% pending, 10% in-progress |
| **KYC-2 high completion** | Level 2: 60% completed, 15% failed, 5% abandoned |
| **Weekend volume spike** | Saturday/Sunday transactions multiplied by 1.2× |
| **Campaign spike (Feb 5–7)** | Days at period index 9–11 generated 2× normal volume, simulating a marketing push |
| **Realistic corridors** | Corridors always pair two different countries |
| **Verification timing** | `verificationCompletedAt` is 1–168 hours after the block timestamp |

---

## Visualization Design Rationale

### KPI Cards
Four headline metrics — total blocked transactions, total blocked GMV, average verification time, and completion rate — anchor the top of the layout so any operator landing on the page gets a health snapshot before scrolling. Each card computes a rolling delta against the prior equivalent period (trend arrows) and runs **anomaly detection** (mean + 2σ across the daily distribution for that metric over the full 30-day dataset). A red `⚠ Anomaly` badge fires when the current value exceeds that threshold, surfacing the engineered campaign spike without manual investigation.

### Volume Chart (Area Chart)
An area chart rather than a bar chart was chosen because the continuous fill makes trend direction and the two-day campaign spike visually obvious — bar charts fragment the time axis and hide velocity. The gradient opacity creates a natural reading direction from left (past) to right (present). Every data point is clickable and opens the drill-down modal filtered to that calendar day.

### Status Breakdown (Donut Pie Chart)
A donut preserves whitespace at the center (available for a future total count label) and uses five perceptually distinct, semantically consistent colors: indigo for pending, blue for in-progress, green for completed, red for failed, amber for abandoned. Clicking any slice opens the transaction table filtered to that status, enabling one-click triage of the `abandoned` and `failed` cohorts that most need attention.

### Country Heatmap (Composed Bar + Line Chart)
Grouped bars show raw count and GMV side-by-side per country while a secondary-axis line overlays completion rate. This three-variable encoding prevents the common error of optimising for volume while ignoring quality: a country may have the highest block count but also the worst completion rate. The disconnect between the bars and the line is the signal. Country bars are clickable for drill-down.

### KYC Level Distribution (Grouped Bar Chart)
Dual bars (count on left axis, GMV in thousands on right axis) per KYC level reveal whether higher-verified users transact in larger amounts — they do (Level 2 has the highest avg amount). The dual-axis layout avoids scale distortion between absolute counts and dollar values. Click-to-drill enables fast comparison of which level holds the most at-risk GMV.

### Verification Funnel (Horizontal Bar + Breakdown Table)
A horizontal bar funnel shows the pipeline from all blocked transactions down to each terminal outcome, with percentage labels showing drop-off at each stage. The **By Country / By KYC Level toggle** switches to a breakdown table that answers "is our abandonment rate a Mexico problem or a Level-0 problem?" without needing to cross-reference other charts. Full-width layout reinforces its role as the primary operational summary.

### Transaction Table (Paginated, Sortable)
The escape hatch for every aggregate insight. When a chart raises a question only row-level data can answer, the table is already filtered to the same scope (or drill-down scope via the modal). Sortable on all eight columns, searchable by corridor, paginated at 25 rows. The corridor search is particularly useful for investigating specific payment routes that appear in fraud reports.

---

## Most Valuable Visualization

The **Verification Funnel** is the single most operationally valuable visualization for TurboWallet.

Every other chart in this dashboard answers a *diagnostic* question: how many transactions were blocked, where, at what KYC level, with what outcome distribution. These are useful for reporting and anomaly detection. But the funnel answers the *strategic* question that drives revenue directly: **of all the transactions we blocked, how many did we actually recover, and at which stage are we losing users?**

For a payments company, a blocked transaction is not a failed transaction — it is a *paused* one. The KYC gate exists to prevent fraud, but it simultaneously creates abandonment risk. The funnel makes this commercial tension visible in a single view: when the abandoned segment is larger than the completed segment, TurboWallet's verification UX or friction level is costing more in lost legitimate revenue than it is saving in fraud losses.

The toggle to break down by **KYC Level** immediately confirms the core product insight: Level 0 users abandon at ~45% because they face the highest unexpected friction, while Level 2 users — who self-selected into a more thorough verification path — complete at ~60%. This tells the product team exactly which user cohort needs a lighter or better-designed initial verification step.

The **By Country** breakdown adds a geographic dimension. If MX, despite having the highest volume, shows a disproportionately low completion rate, that surfaces a country-specific friction point addressable through localized UX or corridor-specific KYC thresholds.

No other chart encodes this cause-and-effect relationship between blocking, verifying, and recovering transactions. The funnel is the one view an operations lead should open first every morning.

---

## Stretch Goals Attempted

### Anomaly Detection Badges ✅
Implemented on all four KPI cards. For each metric, the system computes the full 30-day daily distribution from the unfiltered dataset, calculates mean and standard deviation, and displays a red `⚠ Anomaly` badge when the current period's value exceeds `mean + 2σ`. The engineered campaign spike (Feb 5–7) correctly triggers the anomaly badge on the "Total Blocked Transactions" and "Total Blocked GMV" cards when those days are isolated in the date filter.

### Drill-Down Modal ✅
Every chart is fully interactive. Clicking any area-chart data point, pie slice, bar, or country column opens a full-screen modal overlay filtered to that exact dimension. The modal renders a complete, sortable, paginated transaction table. Closes on `Escape` key or backdrop click. Includes a transaction count subtitle confirming the active filter.

### Cohort Retention Tab ⬜ (Not implemented)
The plan specified a cohort analysis: of users blocked on day X, what percentage verified within 1d / 3d / 7d / never. The `verificationCompletedAt` timestamp is present on every completed transaction specifically to support this calculation. The visualization would use a stacked bar chart with one bar per cohort date. This was scoped out of the initial build but the data model is fully ready for a follow-up sprint.
