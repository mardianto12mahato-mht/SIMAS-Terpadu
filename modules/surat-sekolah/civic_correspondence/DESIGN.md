---
name: Civic Correspondence
colors:
  surface: '#f9f9ff'
  surface-dim: '#d3daea'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eefe'
  surface-container-high: '#e2e8f8'
  surface-container-highest: '#dce2f3'
  on-surface: '#151c27'
  on-surface-variant: '#424654'
  inverse-surface: '#2a313d'
  inverse-on-surface: '#ebf1ff'
  outline: '#737785'
  outline-variant: '#c3c6d6'
  surface-tint: '#0d56ce'
  primary: '#0047b0'
  on-primary: '#ffffff'
  primary-container: '#1f5fd6'
  on-primary-container: '#dee4ff'
  inverse-primary: '#b2c5ff'
  secondary: '#00639a'
  on-secondary: '#ffffff'
  secondary-container: '#46afff'
  on-secondary-container: '#004167'
  tertiary: '#414d74'
  on-tertiary: '#ffffff'
  tertiary-container: '#59658d'
  on-tertiary-container: '#dfe4ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2ff'
  primary-fixed-dim: '#b2c5ff'
  on-primary-fixed: '#001847'
  on-primary-fixed-variant: '#0040a0'
  secondary-fixed: '#cee5ff'
  secondary-fixed-dim: '#96ccff'
  on-secondary-fixed: '#001d32'
  on-secondary-fixed-variant: '#004a76'
  tertiary-fixed: '#dbe1ff'
  tertiary-fixed-dim: '#b9c5f3'
  on-tertiary-fixed: '#0c193e'
  on-tertiary-fixed-variant: '#3a456c'
  background: '#f9f9ff'
  on-background: '#151c27'
  surface-variant: '#dce2f3'
  surat-masuk: '#F7A21B'
  penting-dibatalkan: '#F05A3C'
  template-info: '#1CC4EE'
  terbit-success: '#22B07D'
  surface-canvas: '#F4F6FB'
  surface-border: '#E6EAF2'
  sidebar-text: '#A7B1CC'
  dark-canvas: '#0F172A'
  dark-card: '#1E293B'
  dark-border: '#334155'
typography:
  headline-lg:
    fontFamily: Poppins
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Poppins
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Poppins
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Poppins
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  title-md:
    fontFamily: Poppins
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
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.02em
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

This design system establishes a modern, bright, and approachable administrative aesthetic tailored for school correspondence management. It balances institutional authority with everyday usability, ensuring that school administrators, teachers, and staff can process incoming and outgoing letters with confidence and minimal cognitive load.

The visual language follows a **Corporate / Modern** approach:
- **Clarity & Hierarchy:** A deep navy navigation sidebar anchors the workspace, contrasting against a luminous, cool-tinted canvas and crisp white content cards.
- **Semantic Color-Coding:** Functional categories—such as outgoing mail, incoming mail, published letters, templates, and urgent items—are immediately distinguishable through vibrant, friendly accent colors.
- **Responsive & Low-Latency:** The interface is designed to feel instantaneous and adaptable, scaling seamlessly from a full desktop workspace down to a touch-friendly mobile dashboard.

## Colors

The palette pairs a trustworthy institutional navy with a bright, energetic royal blue primary and high-clarity semantic accents.

- **Primary & Gradient:** `#1F5FD6` serves as the primary action color and represents *Surat Keluar* (Outgoing Mail). It pairs with `#33A3F2` in a `135deg` linear gradient for welcome banners and featured callouts.
- **Navigation Anchor:** The sidebar uses `#1E2A4F` with `#A7B1CC` for inactive labels. Active navigation items use a translucent white highlight (`rgba(255, 255, 255, 0.12)`) paired with `#FFFFFF` text.
- **Surfaces & Text:** The main canvas uses `#F4F6FB` to let `#FFFFFF` cards stand out cleanly, framed by `#E6EAF2` borders. Primary text is `#1F2937` and muted secondary text is `#6B7280`.
- **Semantic Accents:**
  - *Surat Masuk* (Incoming Mail): `#F7A21B`
  - *Penting / Dibatalkan* (Important / Cancelled): `#F05A3C`
  - *Template / Info*: `#1CC4EE`
  - *Terbit / Success* (Published): `#22B07D`
- **Dark Mode:** Supported using deep slate equivalents (`#0F172A` canvas, `#1E293B` cards, `#334155` borders) while preserving the same semantic hues adjusted for contrast.

## Typography

This design system pairs **Poppins** (`600` SemiBold) for headings and section titles with **Inter** (`400` Regular, `500` Medium) for body copy, tables, and UI labels.

- **Headings:** Poppins provides geometric warmth and clear hierarchy for page headers, welcome banners, and card titles. On viewports below `768px`, large display headings scale down to `headline-lg-mobile` (`26px`) to preserve breathing room.
- **Body & Controls:** Inter ensures high legibility across dense correspondence tables, metadata, and form inputs. Use `500` weight for navigation items, table headers, and status badges.

## Layout & Spacing

The layout uses a **12-column fluid grid** with `1rem` (`16px`) gutters and `1.5rem` (`24px`) outer canvas margins, paired with a persistent left navigation sidebar.

### Responsive Breakpoints
- **Desktop (`≥ 1024px`):** Full expanded sidebar (`#1E2A4F`) alongside the fluid 12-column content area. Stat cards sit in a 4-column row.
- **Tablet (`768px – 1023px`):** Sidebar collapses to a compact icon-only rail, maximizing horizontal space for correspondence tables.
- **Mobile (`< 768px`, minimum `360px`):** Sidebar converts into an overlay drawer. Stat cards reflow into a `2×2` grid, data tables transform into stacked cards, filter chips become horizontally scrollable, and a floating `+` action button appears. All interactive touch targets must be at least `44px × 44px`.

## Elevation & Depth

Depth is achieved through a combination of **tonal layering**, **low-contrast borders**, and **soft ambient shadows**:

- **Surface Contrast:** The `#1E2A4F` sidebar anchors the left edge, while `#FFFFFF` cards sit cleanly atop the `#F4F6FB` canvas.
- **Ambient Shadows:** Elevated cards and floating elements use a diffused shadow (`0 4px 16px rgba(17, 24, 39, 0.06)`) paired with a crisp `1px solid #E6EAF2` border.
- **Overlays & Motion:** Mobile drawers and modals use a subtle backdrop dim. Perceived performance is prioritized with a `90ms` delayed skeleton loader, content dimming during background refreshes, and `prefers-reduced-motion` support.

## Shapes

The shape language is **Rounded**, creating a friendly, approachable, and modern feel:

- **Cards & Containers:** `16px` (`1rem`) corner radius for dashboard cards, stat tiles, and welcome banners.
- **Interactive Controls:** `10px` (`0.625rem`) corner radius for buttons, input fields, selects, and sidebar active-item highlights.
- **Chips & Badges:** Pill-shaped (`9999px`) for status tags and filter chips.

## Components

All components use clean **Lucide-style** line icons (`1.75px`–`2px` stroke) and follow the `10px` / `16px` radius system.

- **Buttons:** Primary actions use `#1F5FD6` fill with `#FFFFFF` text and `10px` radius. Secondary actions use `#FFFFFF` fill with a `1px solid #E6EAF2` border and `#1F2937` text. On mobile, primary creation is surfaced via a floating `+` action button.
- **Chips & Status Badges:** Pill-shaped (`9999px`) with `Inter 500` (`12px`) text. Use soft tinted backgrounds paired with their corresponding semantic text colors (`#1F5FD6` for *Surat Keluar*, `#F7A21B` for *Surat Masuk*, `#22B07D` for *Terbit*, `#F05A3C` for *Penting/Dibatalkan*, `#1CC4EE` for *Template/Info*).
- **Input Fields:** `10px` radius, `1px solid #E6EAF2` border, `#FFFFFF` background, and `Inter 400` (`14px`) text. Focus states highlight with `#1F5FD6`.
- **Checkboxes & Radio Buttons:** `1px solid #E6EAF2` border with `#1F5FD6` active fill and crisp white checkmarks.
- **Cards:** `#FFFFFF` background, `16px` radius, `1px solid #E6EAF2` border, `0 4px 16px rgba(17, 24, 39, 0.06)` shadow, and `1.5rem` internal padding.
- **Lists & Tables:** Clean horizontal dividers (`#E6EAF2`), `Inter 500` column headers in `#6B7280`, and hover row highlights. On mobile (`< 768px`), rows convert into individual summary cards.
- **Welcome Banner:** Uses `linear-gradient(135deg, #1F5FD6 0%, #33A3F2 100%)` with `16px` radius and `#FFFFFF` Poppins headings.