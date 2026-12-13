---
name: Aplikasi Manajemen KKG dan KKKS
colors:
  surface: '#f6faff'
  surface-dim: '#d5dae0'
  surface-bright: '#f6faff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4fa'
  surface-container: '#e9eef4'
  surface-container-high: '#e4e9ef'
  surface-container-highest: '#dee3e9'
  on-surface: '#171c21'
  on-surface-variant: '#444650'
  inverse-surface: '#2b3136'
  inverse-on-surface: '#ecf1f7'
  outline: '#747781'
  outline-variant: '#c4c6d1'
  surface-tint: '#415d9b'
  primary: '#001a47'
  on-primary: '#ffffff'
  primary-container: '#0b2f6b'
  on-primary-container: '#7d99db'
  inverse-primary: '#b0c6ff'
  secondary: '#005cbd'
  on-secondary: '#ffffff'
  secondary-container: '#4e92fe'
  on-secondary-container: '#002b5f'
  tertiary: '#371100'
  on-tertiary: '#ffffff'
  tertiary-container: '#592000'
  on-tertiary-container: '#da845b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d9e2ff'
  primary-fixed-dim: '#b0c6ff'
  on-primary-fixed: '#001945'
  on-primary-fixed-variant: '#274581'
  secondary-fixed: '#d7e2ff'
  secondary-fixed-dim: '#acc7ff'
  on-secondary-fixed: '#001a40'
  on-secondary-fixed-variant: '#004591'
  tertiary-fixed: '#ffdbcc'
  tertiary-fixed-dim: '#ffb694'
  on-tertiary-fixed: '#351000'
  on-tertiary-fixed-variant: '#743411'
  background: '#f6faff'
  on-background: '#171c21'
  surface-variant: '#dee3e9'
  surface-card: '#FFFFFF'
  text-primary: '#1A2638'
  text-secondary: '#6B7A90'
  status-active: '#1E6FD9'
  status-completed: '#16A34A'
  status-upcoming: '#D97706'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  title-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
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
    letterSpacing: 0.02em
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

This design system establishes a clean, organized, and approachable visual language tailored for **Aplikasi Manajemen KKG dan KKKS**, an education management and online-learning platform serving school principals, teachers, and core administrators.

- **Brand Personality:** Institutional yet modern, trustworthy, structured, and welcoming. It balances administrative rigor with an encouraging, collaborative atmosphere for educator development.
- **Target Audience:** Elementary school principals (*Kepala Sekolah*), teachers (*Guru/Anggota*), and forum administrators (*Pengurus Inti*) who need quick access to schedules, attendance, learning materials, and activity reports across desktop and mobile devices.
- **Emotional Response:** Clarity, confidence, and ease of use—reducing administrative friction so educators can focus on collaboration and learning.
- **Design Style:** **Corporate / Modern** dashboard architecture. It pairs a signature navy-to-blue vertical navigation rail with crisp white content cards resting on a cool, muted slate-gray canvas. High-contrast typography, outline iconography, and purposeful status badges ensure immediate scannability.

## Colors

The palette is anchored in **light mode** by default, using a cool, low-glare neutral canvas (`#E9EEF4`) that allows pure white cards (`#FFFFFF`) to stand out without harsh borders.

- **Primary (`#0B2F6B`) & Secondary (`#1E6FD9`):** Deep institutional navy and vibrant accent blue form the vertical sidebar gradient (`#0B2F6B` to `#1E6FD9`). Accent blue (`#1E6FD9`) also drives primary actions, active states, and progress bars.
- **Typography Colors:** Deep slate (`#1A2638`) ensures high readability for headings and body copy, while muted slate (`#6B7A90`) is reserved for metadata, timestamps, and secondary labels.
- **Semantic Status Colors:**
  - **Aktif (`#1E6FD9`):** Indicates ongoing activities or active forum sessions.
  - **Selesai (`#16A34A`):** Indicates completed schedules, verified reports, or submitted documentation.
  - **Akan Datang (`#D97706`):** Indicates upcoming events or pending reminders.

## Typography

The design system pairs **Plus Jakarta Sans** for headlines and card titles with **Inter** for body copy, data tables, and UI labels. This combination delivers a warm, approachable personality at larger scales while maintaining crisp legibility in dense administrative tables and forms.

- **Hierarchy:** Use `headline-lg` (or `headline-lg-mobile` on viewports under 768px) for page titles, `headline-sm` for section headers, and `title-lg` for card headers.
- **Data & Tables:** Use `body-md` for table cells and form inputs, and `label-md` for status badges, table column headers, and navigation items.

## Layout & Spacing

The layout uses a **fluid grid** paired with a fixed **240px** vertical sidebar on desktop viewports, ensuring maximum screen real estate for calendars, data tables, and reporting charts.

- **Desktop (≥ 1024px):** Persistent 240px left sidebar with a 12-column fluid content grid on the right, using `1.25rem` (20px) gutters and `1.5rem` (24px) outer margins.
- **Tablet (768px – 1023px):** Collapsible sidebar (toggleable via header menu icon) with an 8-column fluid grid.
- **Mobile (< 768px):** Sidebar transforms into a slide-over drawer triggered by a hamburger menu. Content reflows into a single-column stack (4-column grid) with `1rem` (16px) outer margins.
- **Spacing Rhythm:** Card internal padding uses `space-lg` (`1.5rem`), while vertical stacking between dashboard sections uses `space-lg` to `space-xl`. Compact element groups (such as icon-to-label pairs or badge rows) use `space-xs` and `space-sm`.

## Elevation & Depth

Visual hierarchy is achieved through **ambient shadows** and **tonal surface contrast** rather than heavy borders.

- **Surface Contrast:** Pure white cards (`#FFFFFF`) sit directly on the cool slate-gray page background (`#E9EEF4`), creating immediate separation.
- **Ambient Shadows:** Cards and elevated containers use a thin, diffused, navy-tinted shadow (`0 2px 10px rgba(11, 47, 107, 0.08)`) that anchors them softly to the canvas.
- **Interactive States:** Hovering over clickable cards or table rows subtly deepens the shadow or applies a light tint (`rgba(30, 111, 217, 0.04)`), while modals and dropdown menus use a slightly stronger elevation (`0 8px 24px rgba(11, 47, 107, 0.12)`).

## Shapes

The design system uses a **rounded** shape language that feels modern, approachable, and cohesive across all interactive and container elements.

- **Cards & Containers:** `14px` border radius for dashboard cards, data table wrappers, and modal dialogs.
- **Buttons & Inputs:** `10px` border radius for primary/secondary buttons, text inputs, and select dropdowns.
- **Badges & Chips:** Pill-shaped (`9999px`) for status badges (*Aktif*, *Selesai*, *Akan Datang*) and filter chips.
- **Navigation Items:** `10px` border radius for active sidebar menu items.

## Components

All components use **outline-style line icons** (2px stroke weight) for clarity and visual lightness.

- **Sidebar Navigation:** Fixed 240px vertical rail with a linear gradient from `#0B2F6B` (top) to `#1E6FD9` (bottom). Features the application logo at the top, navigation links (*Beranda, Kalender, Data, Materi & Tutor, Dokumentasi, Kepengurusan, Laporan, Pengaturan*), and a *Keluar* action anchored at the bottom. Active items are highlighted with a translucent white background (`rgba(255, 255, 255, 0.16)`) and crisp white text/icons.
- **Header:** Sticky top bar displaying the current page title on the left, and notification/message icon buttons paired with the user profile menu on the right.
- **Buttons:** `10px` corner radius. Primary buttons use `#1E6FD9` fill with white text; secondary/outline buttons use `#FFFFFF` fill with a `#E2E8F0` border and `#1A2638` text. Destructive actions (*Hapus*) use a soft red tint or outline with confirmation dialogs.
- **Status Badges & Chips:** Pill-shaped with `label-md` typography and subtle tinted backgrounds:
  - *Aktif:* `#1E6FD9` text on `rgba(30, 111, 217, 0.12)` background.
  - *Selesai:* `#16A34A` text on `rgba(22, 163, 74, 0.12)` background.
  - *Akan Datang:* `#D97706` text on `rgba(217, 119, 6, 0.12)` background.
- **Progress Bars:** `8px` height, pill-shaped track (`#E9EEF4`) with `#1E6FD9` fill to indicate activity completion or data readiness.
- **Cards:** `#FFFFFF` surface, `14px` corner radius, `1.5rem` padding, and `0 2px 10px rgba(11, 47, 107, 0.08)` shadow.
- **Data Tables & Lists:** Clean horizontal dividers (`#E9EEF4`), `body-md` cell text, school/role filter dropdowns, search input, and inline action buttons (*Simpan*, *Ubah*, *Hapus*).
- **Input Fields, Checkboxes & Radio Buttons:** `10px` radius inputs with `#FFFFFF` fill, `1px solid #CBD5E1` border, and `#1E6FD9` focus ring. Checkboxes and radio buttons use `#1E6FD9` when selected.
- **Charts & Organizational Chart:** Bar and donut charts for attendance (*Kehadiran*), line charts for monthly activity trends, and a hierarchical tree diagram for *Bagan Kepengurusan* (Pembina to Anggota).