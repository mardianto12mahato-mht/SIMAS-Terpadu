---
name: Generator PBD Sekolah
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
  on-surface-variant: '#434655'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#747686'
  outline-variant: '#c4c5d7'
  surface-tint: '#2151da'
  primary: '#0037b0'
  on-primary: '#ffffff'
  primary-container: '#1d4ed8'
  on-primary-container: '#cad3ff'
  inverse-primary: '#b7c4ff'
  secondary: '#0051d5'
  on-secondary: '#ffffff'
  secondary-container: '#316bf3'
  on-secondary-container: '#fefcff'
  tertiary: '#7f2500'
  on-tertiary: '#ffffff'
  tertiary-container: '#a73400'
  on-tertiary-container: '#ffc9b7'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b7c4ff'
  on-primary-fixed: '#001551'
  on-primary-fixed-variant: '#0039b5'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b4c5ff'
  on-secondary-fixed: '#00174b'
  on-secondary-fixed-variant: '#003ea8'
  tertiary-fixed: '#ffdbcf'
  tertiary-fixed-dim: '#ffb59c'
  on-tertiary-fixed: '#390c00'
  on-tertiary-fixed-variant: '#832700'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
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
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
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

This design system supports **Generator PBD Sekolah**, a clean, calm, and functional web application for Indonesian school data-based planning (*Perencanaan Berbasis Data*). The target audience consists of school principals, treasurers, and administrative staff who need to process complex multi-year planning matrices, budgets, and official documents without visual fatigue.

The interface evokes clarity, reliability, and calm focus. It adopts a **Corporate / Modern** and **Minimalist** aesthetic: generous whitespace, crisp 1px borders, restrained elevation, and high-legibility typography. Visual noise is minimized so that dense tabular data, budget calculations, and step-by-step wizard workflows remain approachable and error-free.

## Colors

The palette is anchored in cool, neutral slates paired with a trustworthy institutional blue:

- **Page Background:** `#F8FAFC` provides a soft, low-glare canvas that separates from white content cards.
- **Surface / Card:** `#FFFFFF` paired with a `1px solid #E2E8F0` border for crisp structural definition.
- **Primary (`#1D4ED8`):** Used for primary action buttons, active wizard tabs, and keyboard focus rings.
- **Auto-fill & Hover Tint (`#EFF6FF`):** A subtle blue tint reserved for auto-filled form fields and table row hover states.
- **Text Hierarchy:** `#0F172A` for primary headings and body copy; `#64748B` for secondary labels, helper text, and metadata.
- **Semantic Status:**
  - **Success (`#16A34A`):** Completed wizard steps, valid inputs, and within-budget indicators.
  - **Warning / Amber (`#D97706`):** Approaching budget limits or non-blocking cautions.
  - **Danger (`#DC2626`):** Destructive delete actions, over-budget alerts, and validation errors.
  - **Info (`#2563EB`):** Informational banners, tooltips, and system guidance.

## Typography

**Inter** is used exclusively across all roles to maintain a unified, utilitarian, and highly legible interface for data-heavy planning workflows. Only three weights are used: **400 (Regular)** for body copy and table cells, **500 (Medium)** for form labels, tabs, and buttons, and **600 (Semibold)** for section headings and key metrics.

Tabular figures (`font-variant-numeric: tabular-nums`) should be enabled on all budget numbers, currency values, and data table columns to ensure vertical alignment.

## Layout & Spacing

The layout follows an **8px base grid** (`0.5rem` increments) within a **12-column fluid grid** constrained to a comfortable reading and working width (e.g., `1280px` max-width) centered on the `#F8FAFC` canvas.

- **Desktop (`>= 1024px`):** 12-column grid with `1rem` (`16px`) gutters and `1.5rem` (`24px`) outer margins. Wide data matrices (such as RKJM 4-Year and Pra-ARKAS) span all 12 columns.
- **Tablet (`768px - 1023px`):** 8-column grid with `1rem` gutters; multi-column form groups stack into 2 columns.
- **Mobile (`< 768px`):** 4-column grid with `1rem` outer margins; wizard tabs scroll horizontally, and data tables enable horizontal scrolling with sticky first columns.

## Elevation & Depth

Depth is conveyed primarily through **low-contrast outlines** (`1px solid #E2E8F0`) and subtle tonal separation between the `#F8FAFC` page background and `#FFFFFF` cards.

When shadows are applied to cards, sticky headers, or floating elements like toast notifications, they remain minimal and diffused: `0 1px 3px rgba(0, 0, 0, 0.06)`. Heavy drop shadows are avoided to preserve the calm, flat-surface aesthetic.

## Shapes

The shape language balances structured precision with approachable softness:

- **Cards & Containers:** `12px` (`0.75rem`) corner radius.
- **Buttons, Inputs, & Form Controls:** `8px` (`0.5rem`) corner radius.
- **Pills & Badges:** Full pill rounding (`9999px`) for toggle pill checkboxes, status badges, and step indicators.

## Components

All iconography uses **Lucide** outline icons (`1.75px` or `2px` stroke width) sized at `16px` for inline controls and `20px` for navigation and headers.

- **Top Horizontal Wizard Tab Bar:** Displays the 6 numbered steps (*1. Upload*, *2. Identitas Sekolah*, *3. Matriks RKJM (4 Tahun)*, *4. RKT*, *5. Kertas Kerja Pra-ARKAS*, *6. Unduh Dokumen*). Active steps use `#1D4ED8` text and bottom indicator; completed steps show a `#16A34A` check icon.
- **Buttons:** `8px` radius, `500` weight. Primary buttons use `#1D4ED8` fill with `#FFFFFF` text; secondary buttons use `#FFFFFF` fill with `1px solid #E2E8F0` border; danger actions use `#DC2626`.
- **Input Fields & Auto-fill:** `8px` radius, `1px solid #E2E8F0` border, `#1D4ED8` focus ring. Fields populated automatically from uploaded data use a `#EFF6FF` background tint.
- **Dashed Dropzones:** `12px` radius with a `2px dashed #CBD5E1` border on `#F8FAFC` background, transitioning to `#1D4ED8` border and `#EFF6FF` background on drag-over.
- **Interactive Data Tables:** Sticky `#FFFFFF` header row with `1px solid #E2E8F0` bottom border, alternating zebra rows (`#FFFFFF` and `#F8FAFC`), and `#EFF6FF` row hover state.
- **Toggle Pill Checkboxes:** Full-pill controls with `#1D4ED8` active state and clear label pairing.
- **Budget Meter Progress Bar:** Horizontal bar with `#E2E8F0` track. Fill transitions from `#16A34A` (within budget) to `#D97706` (approaching limit) to `#DC2626` (over-budget).
- **Toast Notifications:** Floating `#FFFFFF` cards with `12px` radius, `1px solid #E2E8F0` border, `0 1px 3px rgba(0,0,0,0.06)` shadow, and semantic left accent icons.