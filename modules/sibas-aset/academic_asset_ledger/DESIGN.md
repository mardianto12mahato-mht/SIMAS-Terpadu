---
name: Academic Asset Ledger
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
  on-surface-variant: '#43474e'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#74777f'
  outline-variant: '#c4c6cf'
  surface-tint: '#455f87'
  primary: '#022448'
  on-primary: '#ffffff'
  primary-container: '#1e3a5f'
  on-primary-container: '#8aa4cf'
  inverse-primary: '#adc8f5'
  secondary: '#835500'
  on-secondary: '#ffffff'
  secondary-container: '#feae2c'
  on-secondary-container: '#6b4500'
  tertiary: '#341f00'
  on-tertiary: '#ffffff'
  tertiary-container: '#503300'
  on-tertiary-container: '#c69b5f'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d5e3ff'
  primary-fixed-dim: '#adc8f5'
  on-primary-fixed: '#001c3b'
  on-primary-fixed-variant: '#2d486d'
  secondary-fixed: '#ffddb4'
  secondary-fixed-dim: '#ffb955'
  on-secondary-fixed: '#291800'
  on-secondary-fixed-variant: '#633f00'
  tertiary-fixed: '#ffddb2'
  tertiary-fixed-dim: '#edbf7f'
  on-tertiary-fixed: '#291800'
  on-tertiary-fixed-variant: '#60410c'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
  surface-canvas: '#F5F7FA'
  surface-card: '#FFFFFF'
  border-subtle: '#E2E8F0'
  text-primary: '#1A1A2E'
  status-baik-bg: '#DCFCE7'
  status-baik-text: '#166534'
  status-rusak-ringan-bg: '#FEF9C3'
  status-rusak-ringan-text: '#854D0E'
  status-rusak-berat-bg: '#FEE2E2'
  status-rusak-berat-text: '#991B1B'
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.03em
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

This design system supports **SIBAS (Sistem Inventaris Barang Sekolah)**, a formal academic administration platform built for school leadership, Wakil Kepala Sekolah Bidang Sarana dan Prasarana (Wakasek Sarpras), Staf Tata Usaha (TU), and Bendahara BOS. The interface must evoke institutional trust, precision, and effortless clarity—transforming complex asset ledgers, room-by-room inventory (KIR), and BOS fund audits into an organized, scannable workspace.

The visual direction blends **Corporate / Modern** structure with **data-first minimalism**:
- **Authoritative & Structured:** A deep navy navigation rail anchors the workspace, separating persistent system navigation from the high-legibility light content canvas.
- **Data-First Clarity:** Generous whitespace, crisp `1px` borders, and restrained use of color ensure that dense inventory tables, asset valuations, and condition statuses remain immediately readable.
- **Purposeful Accents:** Chromatic color is reserved strictly for primary actions, institutional branding, and semantic condition indicators (Baik, Rusak Ringan, Rusak Berat) so administrators can spot maintenance needs at a glance.

## Colors

The palette pairs a formal academic navy with a neutral, high-contrast light canvas to maximize legibility during extended administrative sessions.

- **Primary (`#1E3A5F`):** Used for the persistent left sidebar, primary action buttons, active navigation indicators, and key table headers.
- **Secondary / Accent Gold (`#F5A623`):** Used sparingly for high-priority highlights, active tab underlines, and key metric accents.
- **Canvas & Surfaces:** The main workspace uses `#F5F7FA` to reduce eye strain, while data cards, modals, and tables sit on pure white (`#FFFFFF`) bounded by `#E2E8F0`.
- **Typography:** `#1A1A2E` provides crisp contrast for primary data and headings; `#64748B` is used for metadata, table column headers, and secondary labels.
- **Semantic Condition Badges:**
  - **Baik (`B`):** `#DCFCE7` background with `#166534` text.
  - **Rusak Ringan (`RR`):** `#FEF9C3` background with `#854D0E` text.
  - **Rusak Berat (`RB`):** `#FEE2E2` background with `#991B1B` text.

## Typography

The type system pairs **Plus Jakarta Sans** for headings and KPI figures with **Inter** for dense data tables, forms, and UI labels.

- **Tabular Numerals:** All numeric columns—including unit counts (`Jumlah Unit`), unit prices (`Harga Satuan`), total asset values (`Total Nilai Aset`), and condition percentages—must use `font-variant-numeric: tabular-nums` in Inter so figures align vertically across rows.
- **Table Headers:** Use `label-md` (`12px`, `600` weight) in `#64748B` with subtle uppercase or sentence-case styling to distinguish column headers from cell data (`body-md`, `14px`, `#1A1A2E`).
- **Responsive Scaling:** Page titles using `headline-lg` (`32px`) step down to `headline-lg-mobile` (`24px`) on viewports below `768px`.

## Layout & Spacing

The application uses a **persistent sidebar + fluid 12-column grid** architecture:
- **Desktop (`>= 1024px`):** A fixed `256px` navy sidebar (`#1E3A5F`) sits on the left. The main content area (`#F5F7FA`) uses a fluid 12-column grid with `24px` (`1.5rem`) outer margins and `16px` (`1rem`) column gutters.
- **Tablet (`768px – 1023px`):** The sidebar collapses into a toggleable drawer or icon-only rail (`72px`), preserving full width for inventory tables.
- **Mobile (`< 768px`):** The sidebar becomes a slide-over drawer. Outer margins tighten to `16px` (`1rem`), KPI summary cards stack into a single column, and wide tables scroll horizontally within their card containers.
- **Rhythm:** Card internal padding uses `space-lg` (`1.5rem`), form field groups use `space-md` (`1rem`), and inline icon-to-label gaps use `space-sm` (`0.5rem`).

## Elevation & Depth

Hierarchy is established through **crisp borders paired with subtle ambient shadows** rather than heavy drop shadows:
- **Base Canvas:** `#F5F7FA` acts as the recessed background layer.
- **Surface Cards & Data Tables:** `#FFFFFF` containers sit on top of the canvas with a `1px solid #E2E8F0` border and a soft ambient shadow (`0 2px 8px rgba(0, 0, 0, 0.06)`).
- **Sticky Table Headers & Popovers:** Dropdown menus, room filter popovers, and sticky table headers use a slightly firmer border (`#CBD5E1`) and `0 4px 12px rgba(0, 0, 0, 0.08)` to separate them cleanly from underlying rows.

## Shapes

The shape language is **structured and approachable**, avoiding sharp brutalist corners or overly playful pill containers:
- **Cards & Containers:** `12px` (`0.75rem`) corner radius for KPI cards, data table wrappers, and modal dialogs.
- **Interactive Controls:** `8px` (`0.5rem`) corner radius for buttons, text inputs, select dropdowns, and sidebar navigation items.
- **Status Badges & Chips:** Full pill radius (`9999px`) for condition badges (`Baik`, `Rusak Ringan`, `Rusak Berat`) and room category tags so they read immediately as non-interactive status indicators.

## Components

All UI icons use **Lucide outline icons** (`1.75px` stroke width, `16px`–`20px` size) to maintain visual lightness alongside Inter and Plus Jakarta Sans.

- **Sidebar Navigation:** Deep navy (`#1E3A5F`) background with `#FFFFFF` text at `80%` opacity for inactive items. Active items use a `#FFFFFF` background at `12%` opacity, `100%` white text, and a `3px` `#F5A623` left accent bar.
- **Buttons:**
  - *Primary:* `#1E3A5F` background, `#FFFFFF` text, `8px` radius, `10px 16px` padding.
  - *Secondary / Outline:* `#FFFFFF` background, `1px solid #E2E8F0` border, `#1A1A2E` text, `8px` radius.
  - *Export / Print (KIR):* Secondary button paired with a Lucide `Printer` or `FileSpreadsheet` icon.
- **Condition Badges (Chips):** Compact pills (`4px 10px` padding, `label-sm` typography) using the semantic pairs:
  - `Baik`: `#DCFCE7` bg / `#166534` text
  - `Rusak Ringan`: `#FEF9C3` bg / `#854D0E` text
  - `Rusak Berat`: `#FEE2E2` bg / `#991B1B` text
- **Data Tables (Buku Induk & KIR):** White card container (`12px` radius, `1px solid #E2E8F0`). Header row uses `#F8FAFC` background with `label-md` text. Body rows have `48px` minimum height, `1px solid #E2E8F0` bottom dividers, and subtle `#F8FAFC` hover states.
- **Input Fields & Filters:** `8px` radius, `1px solid #E2E8F0` border, `#FFFFFF` background, `40px` height. Focus states apply a `2px` `#1E3A5F` ring at `20%` opacity.
- **Checkboxes & Radio Buttons:** `16px`–`18px` controls with `#1E3A5F` checked fill and `#FFFFFF` checkmark, used for bulk asset selection and condition filters.
- **KPI Summary Cards:** `12px` radius, `24px` padding, displaying a `label-md` title in `#64748B`, a large `Plus Jakarta Sans` metric in `#1A1A2E`, and an optional Lucide icon badge tinted with `#1E3A5F` or `#F5A623`.