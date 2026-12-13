---
name: Editorial Civic Ledger
colors:
  surface: '#f1fbff'
  surface-dim: '#cfdce1'
  surface-bright: '#f1fbff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#e9f6fb'
  surface-container: '#e3f0f5'
  surface-container-high: '#ddeaf0'
  surface-container-highest: '#d8e5ea'
  on-surface: '#111d21'
  on-surface-variant: '#40484b'
  inverse-surface: '#263236'
  inverse-on-surface: '#e6f3f8'
  outline: '#70787c'
  outline-variant: '#c0c8cb'
  surface-tint: '#306576'
  primary: '#003441'
  on-primary: '#ffffff'
  primary-container: '#0f4c5c'
  on-primary-container: '#87bbce'
  inverse-primary: '#9acee1'
  secondary: '#006a66'
  on-secondary: '#ffffff'
  secondary-container: '#97efe8'
  on-secondary-container: '#006f6a'
  tertiary: '#412b00'
  on-tertiary: '#ffffff'
  tertiary-container: '#5e4000'
  on-tertiary-container: '#deab54'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#b6ebfe'
  primary-fixed-dim: '#9acee1'
  on-primary-fixed: '#001f28'
  on-primary-fixed-variant: '#114d5d'
  secondary-fixed: '#9af2eb'
  secondary-fixed-dim: '#7dd5cf'
  on-secondary-fixed: '#00201e'
  on-secondary-fixed-variant: '#00504c'
  tertiary-fixed: '#ffdeac'
  tertiary-fixed-dim: '#f3be65'
  on-tertiary-fixed: '#281900'
  on-tertiary-fixed-variant: '#604100'
  background: '#f1fbff'
  on-background: '#111d21'
  surface-variant: '#d8e5ea'
  canvas-cream: '#F5F1E8'
  surface-warm: '#FFFDF8'
  status-purple: '#7A5C8A'
  status-draft: '#6B7280'
typography:
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 18px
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
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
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
  gutter: 1.25rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system establishes a calm, warm, and authoritative editorial aesthetic tailored for Indonesian school financial administration. Designed for school treasurers (Bendahara), principals (Kepala Sekolah), and staff (Pegawai), the interface transforms complex payroll and receipt workflows into an approachable, trustworthy daily workspace.

The visual language blends **Corporate / Modern** structural clarity with **Minimalist Editorial** warmth. Deep teal and burnished gold evoke institutional dignity, while warm cream and off-white surfaces reduce eye strain during extended ledger reviews. Every interaction is designed to feel deliberate, transparent, and audit-ready, ensuring financial data and approval states are immediately legible across desktop and mobile devices.

*Note: This visual style applies strictly to the interactive web dashboard. Official printed Amprah and Kwitansi PDFs retain their formal black-and-white F4 landscape formatting.*

## Colors

The palette is anchored in a light, warm editorial mode that balances institutional authority with approachable clarity.

- **Primary (`#0F4C5C`):** Deep teal used for the persistent navigation sidebar, primary action buttons, and high-emphasis headers.
- **Secondary (`#1A7F7A`):** Vibrant teal reserved for active navigation states, data visualization lines, and "Disetujui" (Approved) status indicators.
- **Tertiary (`#D4A24C`):** Burnished gold used for sidebar line icons, "Kwitansi Terbit" (Receipt Issued) badges, and subtle decorative accents.
- **Neutral (`#1E2A2E`):** Deep blue-charcoal for primary body text, table figures, and headings, ensuring crisp legibility.
- **Surfaces & Statuses:** The page canvas uses a soft cream (`#F5F1E8`), while elevated cards sit on warm white (`#FFFDF8`). Muted purple (`#7A5C8A`) denotes secondary statuses such as "Menunggu Persetujuan" (Pending Approval), and neutral gray (`#6B7280`) represents "Draft" states.

All text and interactive elements must maintain a minimum WCAG AA contrast ratio (4.5:1 for normal text, 3:1 for large text and UI components).

## Typography

Typography pairs the editorial warmth of **Playfair Display** for page and section headings with the utilitarian precision of **Inter** for body copy, financial tables, and UI labels.

- **Headlines:** `Playfair Display` establishes an authoritative, human-centered hierarchy for page titles and summary card metrics. On mobile viewports, `headline-lg-mobile` scales down to `24px` to preserve horizontal breathing room.
- **Body & Data Tables:** `Inter` is used across all data-dense interfaces—including Amprah detail tables, Kwitansi forms, and approval lists. Financial figures and currency values should use `tabular-nums` (`font-variant-numeric: tabular-nums`) to ensure vertical alignment across columns.
- **Labels:** `Inter` in medium and semibold weights provides crisp legibility for status badges, table headers, and form labels.

## Layout & Spacing

The design system uses a **12-column fluid grid** that adapts seamlessly from mobile-first field use to wide desktop ledger management.

- **Desktop (`>= 1024px`):** Features a fixed left sidebar (`#0F4C5C`) alongside a fluid main content area with `1.5rem` outer margins and `1.25rem` column gutters. Summary KPIs span 3 columns each (4 cards per row), while data tables and trend charts span 6 to 12 columns.
- **Tablet (`768px - 1023px`):** The sidebar collapses into a compact icon-only rail. Summary cards reflow into a 2x2 grid, and complex forms stack into 2 columns.
- **Mobile (`< 768px`):** The sidebar transitions into a bottom navigation bar or compact top drawer. Outer margins tighten to `1rem`, summary cards stack in a single column, and multi-column Amprah creation forms reflow into a single-column vertical flow.

## Elevation & Depth

Visual hierarchy is achieved through **tonal surface layering** paired with **extra-soft ambient shadows**, avoiding harsh borders or heavy drop shadows.

- **Canvas vs. Surface:** The warm cream background (`#F5F1E8`) acts as the recessed base layer, allowing warm white cards (`#FFFDF8`) to lift naturally without visual noise.
- **Ambient Shadows:** Cards and floating containers use a diffused, low-opacity shadow (`0 2px 12px rgba(30, 42, 46, 0.06)`) tinted with the neutral charcoal hue (`#1E2A2E`) to maintain warmth.
- **Tactile Accents:** Summary KPI cards feature a faint, low-opacity wave pattern watermark in the bottom-right corner, adding subtle depth without interfering with the legibility of financial figures.

## Shapes

The shape language is **Rounded**, balancing approachable warmth with structured precision.

- **Cards & Containers:** Primary dashboard cards, modal dialogs, and table wrappers use a `14px` (`0.875rem`) corner radius to create a soft, editorial feel.
- **Buttons & Inputs:** Interactive controls, including primary action buttons, search inputs, and dropdowns, use a `10px` (`0.625rem`) corner radius for a crisp, tactile click target.
- **Badges & Chips:** Status indicators and filter chips use pill-shaped corners (`9999px`) to clearly distinguish metadata from actionable buttons.

## Components

- **Sidebar Navigation:** Deep teal (`#0F4C5C`) container with burnished gold (`#D4A24C`) line icons. Active items receive a subtle lighter teal (`#1A7F7A`) pill highlight and crisp white label text. Collapses to an icon rail on tablet and a bottom bar on mobile.
- **Summary KPI Cards:** Warm white (`#FFFDF8`) surface with `14px` radius, soft ambient shadow, and a faint corner wave pattern. Displays a muted label, large `Playfair Display` metric, and a percentage trend pill.
- **Buttons:** `10px` corner radius with `Inter` semibold labels. Primary actions (e.g., "Setuju Bayar", "Buat Amprah") use `#0F4C5C` with white text. Secondary actions use a transparent background with a subtle `#1E2A2E` border.
- **Status Badges:** Pill-shaped chips with high-contrast text:
  - *Draft:* Neutral gray (`#6B7280`) tint.
  - *Disetujui:* Teal (`#1A7F7A`) tint.
  - *Kwitansi Terbit:* Gold (`#D4A24C`) tint.
  - *Menunggu Persetujuan:* Muted purple (`#7A5C8A`) tint.
- **Data Tables (Amprah & Kwitansi):** Warm white container with generous row padding (`space-md`), subtle horizontal dividers, and `tabular-nums` alignment for currency columns (`Total`, `PPh 21`, `Diterima`). Includes inline action icons for PDF download and approval.
- **Input Fields & Forms:** `10px` radius inputs with clear top-aligned labels (`label-md`), `#FFFDF8` fill, and a `#1A7F7A` focus ring. Currency and numeric fields validate inline to prevent negative values or PPh 21 exceeding Total.