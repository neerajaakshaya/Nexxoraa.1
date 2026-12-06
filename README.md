# NEXORA — Revenue & Operations Intelligence

A pure HTML5, CSS3, and Vanilla JavaScript (ES6+) executive analytics and operations dashboard. Zero frameworks, zero build tools, zero npm runtime dependencies.

## Project Structure

```
NEXORA/
  index.html
  css/
    style.css
  js/
    data.js
    filters.js
    charts.js
    dashboard.js
    transactions.js
    customers.js
    reports.js
    settings.js
    app.js
  assets/
    nexora-logo.svg
    avatar-elena.svg
  README.md
```

## Screens & Capabilities

1. **Overview Dashboard**: Dynamic KPI cards with SVG sparklines, interactive Revenue Trajectory SVG chart, Revenue by Plan breakdown, Recent Transactions quick table, date range & category filters, and CSV export.
2. **Analytics**: Channel selector (`Direct Enterprise`, `Self-Serve Web`, `Partner API`), Actual vs. Forecast Target interactive SVG chart, Regional Distribution breakdown, and live HTML5 `<canvas>` settlement volume chart.
3. **Transactions**: Live search, status tabs (`All`, `Paid`, `Pending`, `Failed`, `Refunded`), plan and date range filters, sortable columns, pagination, record/edit/delete modals, slide-over transaction detail drawer, and CSV export.
4. **Customers**: Account directory with plan tier filter, summary ARR/seats strip, customer detail drawer, and account creation modal.
5. **Reports**: Category-filtered report library, custom report snapshot builder, and CSV export per report.
6. **Settings**: Organization and operator preferences, Light/Dark theme switcher, alert toggles, webhook endpoint verification, and persistent `localStorage` state.

## Running Locally

Open `index.html` directly in any modern browser, or serve the `NEXORA` folder with any static HTTP server:

```bash
python3 -m http.server 3000 --directory NEXORA
```
