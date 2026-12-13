---
name: SIPLah BOSP Ledger
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#444651'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#757682'
  outline-variant: '#c5c5d3'
  surface-tint: '#4059aa'
  primary: '#00236f'
  on-primary: '#ffffff'
  primary-container: '#1e3a8a'
  on-primary-container: '#90a8ff'
  inverse-primary: '#b6c4ff'
  secondary: '#0051d5'
  on-secondary: '#ffffff'
  secondary-container: '#316bf3'
  on-secondary-container: '#fefcff'
  tertiary: '#003211'
  on-tertiary: '#ffffff'
  tertiary-container: '#004b1d'
  on-tertiary-container: '#44c365'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b6c4ff'
  on-primary-fixed: '#00164e'
  on-primary-fixed-variant: '#264191'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b4c5ff'
  on-secondary-fixed: '#00174b'
  on-secondary-fixed-variant: '#003ea8'
  tertiary-fixed: '#7ffc97'
  tertiary-fixed-dim: '#62df7d'
  on-tertiary-fixed: '#002109'
  on-tertiary-fixed-variant: '#005320'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
  bg-canvas: '#F8FAFC'
  surface-card: '#FFFFFF'
  border-default: '#E2E8F0'
  border-outline-btn: '#CBD5E1'
  btn-print: '#374151'
  status-lunas-bg: '#DCFCE7'
  status-lunas-text: '#166534'
  status-belum-bg: '#FEE2E2'
  status-belum-text: '#991B1B'
  status-proses-bg: '#FEF9C3'
  status-proses-text: '#854D0E'
  row-kurang-bg: '#FEF9C3'
  row-kurang-text: '#B91C1C'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 22px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  table-header:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '700'
    lineHeight: 18px
  table-cell:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  table-numeric:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  caption:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system is built for Indonesian school financial and asset administration—specifically Bendahara BOSP, Pengurus Barang, Operator SIPLah, and Kepala Sekolah. The interface must evoke institutional trust, clerical accuracy, and calm efficiency during high-volume data entry and auditing.

The aesthetic follows a **Corporate / Modern** approach tailored for dense, functional data-entry workflows. It prioritizes high information density, crisp structural borders, and unmistakable visual hierarchy over decorative flourishes. Every surface, badge, and action button is calibrated to reduce cognitive load when scanning 16-column purchasing logs, verifying delivery discrepancies, and preparing official F4 printouts.

## Colors

The palette operates strictly in **light mode** to maximize legibility in bright administrative offices and ensure accurate translation to printed F4 (Folio) paper.

- **Canvas & Surfaces:** A cool off-white canvas (`#F8FAFC`) provides subtle separation behind crisp white surface cards (`#FFFFFF`) framed by `#E2E8F0` borders.
- **Institutional Primary:** Deep navy (`#1E3A8A`) anchors the 16-column table headers with white bold text, establishing clear column boundaries.
- **Action Hierarchy:** Primary actions (`+ Tambah Belanja`) use `#2563EB`. Data export (`Ekspor Excel`) uses `#16A34A` to signal spreadsheet operations, while print actions (`Cetak F4`) use `#374151`. Secondary outline actions (`Impor Excel`, `Template Excel`) sit on `#FFFFFF` with `#CBD5E1` borders.
- **Semantic Status & Alerts:**
  - `Lunas`: `#DCFCE7` background with `#166534` text.
  - `Belum Bayar`: `#FEE2E2` background with `#991B1B` text.
  - `Proses Transfer`: `#FEF9C3` background with `#854D0E` text.
  - **Delivery Discrepancy (`Kurang > 0`):** Rows with unfulfilled quantities are highlighted with `#FEF9C3` background and `#B91C1C` text so missing items are immediately actionable.

## Typography

**Inter** is used uniformly across headlines, body copy, table cells, and UI labels for its neutral geometry and exceptional legibility at small sizes.

- **Dense Table Standard:** All table headers and cells use `13px` Inter. Table headers are set in bold (`700`) white text against `#1E3A8A`.
- **Tabular Numerals:** All numeric columns (`Thn`, `Pesanan`, `Datang`, `Kurang`, `Harga Satuan (Rp)`, `Jumlah Nilai (Rp)`) must apply `font-variant-numeric: tabular-nums` and right alignment so currency values and quantities align vertically for rapid scanning.
- **Scale Restraint:** Because this is a dense administrative tool, display sizes are capped at `24px` (`headline-lg`), eliminating the need for separate mobile headline overrides.

## Layout & Spacing

The layout uses a **12-column fluid grid** with `1rem` (`16px`) gutters and `1.5rem` (`24px`) outer canvas margins, allowing the interface to expand cleanly across wide desktop monitors common in school administrative offices.

- **Toolbar & Filter Rhythm:** Action buttons on the left and search/filter controls on the right are separated by `space-sm` (`0.5rem`) gaps, wrapping gracefully on narrower viewports.
- **Table Density:** Table cells use compact vertical padding (`space-sm`, `8px`) and horizontal padding (`0.75rem`, `12px`) to maximize visible rows without sacrificing touch or click targets.
- **Responsive Adaptation:**
  - **Desktop (`>= 1024px`):** Full 12-column fluid layout; toolbar items sit on a single horizontal row; the 16-column table supports smooth horizontal scrolling within its card container.
  - **Tablet (`768px - 1023px`):** Outer margins tighten to `1rem`; toolbar wraps into two balanced rows (actions above, search/filters below).
  - **Mobile (`< 768px`):** Outer margins set to `0.75rem`; category tabs scroll horizontally; action buttons stack or wrap cleanly while preserving horizontal scroll on the data table.

## Elevation & Depth

Hierarchy is communicated through **low-contrast outlines** and **minimal ambient shadows** rather than heavy drop shadows or glassmorphism.

- **Crisp Borders:** Cards, inputs, and table containers rely on `1px solid #E2E8F0` borders against the `#F8FAFC` canvas to define clear boundaries.
- **Minimal Shadow:** Main surface cards use a subtle, low-opacity shadow (`0 1px 2px 0 rgba(15, 23, 42, 0.05)`) to gently lift the ledger above the background without creating visual noise.
- **Tonal Separation:** Interactive states (such as hovered table rows or active category tabs) use subtle background shifts rather than elevation changes.

## Shapes

The design system uses a **Rounded** shape language (`roundedness: 2`) that balances modern software approachability with structured administrative precision:

- **Buttons & Inputs:** `8px` (`0.5rem`) border radius.
- **Surface Cards & Modals:** `10px` (`0.625rem`) border radius to frame the data table and summary containers cleanly.
- **Status Badges & Tab Counters:** Full pill radius (`9999px`) for compact semantic tags (`Lunas`, `Belum Bayar`, `Proses Transfer`) and tab item counters.

## Components

All icons use **Lucide outline icons** (`16px` in buttons and inputs, `18px` in tab headers) with a consistent `1.75px` stroke width.

- **Buttons:** `8px` radius, `13px` medium/semibold Inter, `8px 14px` padding, with `6px` icon-to-label gap.
  - *Primary (`+ Tambah Belanja`):* `#2563EB` fill, `#FFFFFF` text.
  - *Export (`Ekspor Excel`):* `#16A34A` fill, `#FFFFFF` text.
  - *Print (`Cetak F4 (Folio)`):* `#374151` fill, `#FFFFFF` text.
  - *Outline (`Impor Excel`, `Template Excel`):* `#FFFFFF` fill, `1px solid #CBD5E1` border, `#334155` text.
- **Category Tabs:** Three horizontal tabs (`1. Belanja Barang (300rb s.d 999rb)`, `2. Belanja Modal Peralatan & Mesin`, `3. Belanja Aset Lainnya (Buku)`). Active tab features `#1E3A8A` text and a `2px` bottom indicator; each tab includes a pill badge counter.
- **Data Table:** Contained in a `#FFFFFF` card (`10px` radius, `#E2E8F0` border) with horizontal scroll. Header row is `#1E3A8A` with `#FFFFFF` bold `13px` text. Numeric columns are right-aligned with `tabular-nums`. Rows where `Kurang > 0` receive a `#FEF9C3` background and `#B91C1C` text. Row actions (`Edit`, `Hapus`) use compact icon buttons.
- **Status Badges:** Pill-shaped (`9999px`), `12px` semibold text, `2px 10px` padding, using the semantic color pairs for `Lunas`, `Belum Bayar`, and `Proses Transfer`.
- **Input Fields & Selects:** `#FFFFFF` background, `1px solid #CBD5E1` border, `8px` radius, `13px` Inter text, with `#2563EB` focus ring. Search input includes a leading Lucide `Search` icon.
- **Checkboxes & Radio Buttons:** `16px` size, `4px` radius for checkboxes, `#CBD5E1` border, `#2563EB` checked fill with white indicator.
- **Cards:** `#FFFFFF` background, `1px solid #E2E8F0` border, `10px` radius, minimal shadow, and `1.5rem` (`24px`) internal padding for modal forms and summary panels.