---
name: e-RKAS Sekolah
colors:
  surface: '#FFFFFF'
  surface-dim: '#d3daea'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eefe'
  surface-container-high: '#e2e8f8'
  surface-container-highest: '#dce2f3'
  on-surface: '#151c27'
  on-surface-variant: '#434655'
  inverse-surface: '#2a313d'
  inverse-on-surface: '#ebf1ff'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#4e5c91'
  on-secondary: '#ffffff'
  secondary-container: '#b6c4ff'
  on-secondary-container: '#425084'
  tertiary: '#004ebe'
  on-tertiary: '#ffffff'
  tertiary-container: '#2166e4'
  on-tertiary-container: '#eef0ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#dce1ff'
  secondary-fixed-dim: '#b6c4ff'
  on-secondary-fixed: '#051749'
  on-secondary-fixed-variant: '#364477'
  tertiary-fixed: '#dae2ff'
  tertiary-fixed-dim: '#b1c5ff'
  on-tertiary-fixed: '#001847'
  on-tertiary-fixed-variant: '#0040a0'
  background: '#f9f9ff'
  on-background: '#151c27'
  surface-variant: '#dce2f3'
  primary-dark: '#111827'
  bg: '#F5F7FB'
  border: '#E5E7EB'
  text: '#111827'
  text-realized: '#9CA3AF'
  success: '#16A34A'
  success-bg: '#DCFCE7'
  warning: '#D97706'
  warning-bg: '#FEF3C7'
  danger: '#DC2626'
  danger-bg: '#FEE2E2'
  info: '#2563EB'
  info-bg: '#DBEAFE'
  neutral-bg: '#F3F4F6'
  highlight: '#FEF9C3'
  highlight-border: '#FACC15'
  cash-row: '#EFF6FF'
  accent-banner: '#F5A623'
typography:
  page-title:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  summary-nominal:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
  summary-nominal-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
  card-title:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-semibold:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  table-header:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
  table-cell:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  badge:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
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

This design system establishes a **Corporate / Modern** interface blended with **Minimalism**, tailored for Indonesian school financial governance (*e-RKAS Sekolah*) and modeled on the operational familiarity of ARKAS 4. The primary audience consists of school treasurers (*Bendahara Sekolah*), principals (*Kepala Sekolah*), and administrative operators who manage high-density budget planning (*RKAS*) and cashbook (*BKU*) workflows daily.

The UI evokes calmness, institutional trust, and administrative precision. Visual noise is eliminated in favor of high-contrast legibility, strict structural alignment, and semantic clarity. Color is never decorative; it is reserved exclusively for navigation hierarchy, primary actions, and financial validation states.

## Colors

The palette operates strictly in **light mode** to maximize readability for dense financial tables and printed A4 reports.

- **Navigation & Surfaces:** A deep navy left sidebar (`#1B2A5C`) anchors the workspace, using a vibrant blue pill (`#2F6FED`) for the active menu item. Content sits on crisp white cards (`#FFFFFF`) over a cool light-gray canvas (`#F5F7FB`), separated by `1px` borders (`#E5E7EB`).
- **Actions:** Primary CTAs (*Ajukan Pengesahan*, *Simpan*, *Masukkan ke Anggaran*) use `#2563EB`. Secondary high-priority administrative actions (*Review*, *Aktivasi Kertas Kerja*, *Tutup BKU*) use `#111827`.
- **Typography Hierarchy:** Primary text uses `#111827`, muted labels use `#6B7280`, and fully realized budget line items are de-emphasized in `#9CA3AF`.
- **Semantic Statuses:** Every status indicator pairs a high-contrast foreground with a soft tinted background:
  - **Success (`#16A34A` on `#DCFCE7`):** *Sudah Disahkan*, *Sudah Selesai*, and zero-difference (`0`) reconciliations.
  - **Warning (`#D97706` on `#FEF3C7`):** *Menunggu Pengesahan*, *Belum Lapor Pajak*, and *Mengajukan Hapus*.
  - **Danger (`#DC2626` on `#FEE2E2`):** *Perlu Revisi*, *Lewat Batas Lapor*, non-zero differences (`≠ 0`), and *Pajak Wajib Lapor* without NTPN.
  - **Info (`#2563EB` on `#DBEAFE`):** *Draf* status and *Kotak Panduan* (Guide box).
  - **Neutral (`#6B7280` on `#F3F4F6`):** *Belum Aktif* and locked months.
- **Domain Row Highlights:** Newly added, edited, or inserted (*Sisip*) table rows use `#FEF9C3` with a `#FACC15` left border. Cash withdrawal (*Tarik Tunai*) rows in the BKU table use `#EFF6FF`. Program/Component tags (`Ref_Kegiatan.warna`) use 8–12 soft categorical colors maintaining at least a `4.5:1` text contrast ratio.

## Typography

**Inter** is used across all UI levels, with a system fallback stack of `system-ui, Segoe UI, Roboto, sans-serif`. The scale is intentionally compact to accommodate dense financial data without sacrificing scannability:

- **Numeric Alignment:** All monetary figures, quantities, and summary totals (`summary-nominal`, `table-cell`) must apply `font-variant-numeric: tabular-nums` and be right-aligned inside tables for instant vertical comparison.
- **Print Stylesheet:** Printed RKAS and BKU PDF documents scale body text down to `10pt–11pt` within `15mm` A4 page margins.

## Layout & Spacing

This design system uses a **desktop-first fluid grid** optimized for a minimum target resolution of `1366×768`. The main content area stretches fluidly beside a fixed left navigation sidebar, maintaining `1.5rem` (`24px`) outer canvas margins and `1rem` (`16px`) grid gutters.

### Responsive Adaptation
- **Desktop (`≥ 1280px`):** Full persistent navy sidebar, multi-column summary cards, and full-width data tables.
- **Compact Desktop / Tablet Landscape (`1024px–1279px`):** The sidebar collapses into a `64px` icon rail with hover tooltips.
- **Tablet Portrait (`768px–1023px`):** The sidebar converts to a slide-out drawer triggered by a hamburger menu. Summary cards stack into 2 columns, and data tables scroll horizontally with the first column and the *Aksi* column pinned sticky.
- **Mobile (`< 768px`, down to `360px`):** Data tables transform into stacked per-row cards. Month tabs scroll horizontally, modals and multi-step wizards expand to full-screen, and primary action buttons stick to the bottom of the viewport.

## Elevation & Depth

Hierarchy relies on **crisp 1px borders (`#E5E7EB`)** and **tonal surface contrast** (`#FFFFFF` cards on `#F5F7FB` background) rather than heavy drop shadows. Cards use a minimal ambient shadow (`0 1px 2px rgba(0, 0, 0, 0.05)`) solely to separate content from the canvas.

- **Layering Stack:**
  1. **Sticky Table Headers:** Remain pinned during vertical table scrolling.
  2. **Floating Toasts:** Bottom-right notification cards with `aria-live="polite"` that auto-dismiss after `4 seconds`.
  3. **Modal Dialogs:** Centered overlays backed by a dimmed backdrop.
  4. **Process Overlay (*Overlay Proses*):** Top-most blocking layer with a spinner and contextual Indonesian status message to prevent double-clicks during server requests.
  5. **Print Watermark:** Draft PDF exports render a diagonal **DRAFT** watermark in gray at `15%` opacity.

## Shapes

A **Soft** shape language balances approachability with administrative rigor:
- **Buttons & Inputs:** `6px` (`0.375rem`) corner radius.
- **Cards & Modals:** `8px` (`0.5rem`) corner radius.
- **Status Chips & Active Sidebar Pill:** `12px` pill radius for instant visual distinction from interactive buttons.
- **Focus State:** All interactive elements display a `2px` solid blue (`#2563EB`) focus ring for keyboard accessibility.

## Components

- **Buttons:** Fixed `36px` height, `6px` radius, `14px` semibold text. Primary actions use `#2563EB` fill with white text; secondary dark actions use `#111827` fill with white text.
- **Status Chips:** `12px` pill radius, `12px` semibold text, paired with semantic background/foreground tokens (e.g., *Sudah Disahkan* in `#16A34A` on `#DCFCE7`). Always pair red danger values with a `⚠` warning icon for color-blind accessibility.
- **Data Tables:** `13px` text, `1px solid #E5E7EB` row dividers, sticky headers, and right-aligned `tabular-nums` for all currency columns. Highlighted rows (*Sisip Uraian* or edited items) use `#FEF9C3` background with a `3px` `#FACC15` left border. *Tarik Tunai* rows use `#EFF6FF`. Realized items use `#9CA3AF` text.
- **Cards:** White (`#FFFFFF`) background, `8px` radius, `1px solid #E5E7EB` border, `0 1px 2px rgba(0,0,0,0.05)` shadow, and `16px` semibold titles.
- **Input Fields:** `36px` height, `6px` radius, `1px solid #E5E7EB` border, `14px` text, transitioning to a `2px` blue focus ring on focus.
- **Lists, Checkboxes & Radio Buttons:** Clean `1px` borders with `#2563EB` active states and `14px` labels.
- **Domain Components:**
  - **Kotak Panduan (Guide Box):** `#DBEAFE` background with `#2563EB` info icon `(i)` and text.
  - **Summary Charts:** Powered by **Chart.js 4** for horizontal bar charts (Honor & Book proportions) and donut charts (spending type breakdown).