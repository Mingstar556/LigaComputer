# Liga computer — Design System & Figma Integration Rules

This document defines the design system structure, tokens, component patterns, and engineering conventions for **Liga computer** (`src/`), to keep Figma designs and Next.js storefront code synchronized.

## 1. Token Definitions

- **Location**: `src/app/globals.css` (`:root` for light mode, `html[data-theme="dark"]` for dark mode).
- **Format**: CSS custom properties (`--*`) organized in three layers (primitive values → semantic roles → component utility classes). No external token transformer (Style Dictionary, etc.) is used; tokens are consumed directly via inline `style={{ ... }}` and Tailwind CSS v4 utility classes.
- **Theme Switching**: `StoreProvider` (`src/components/StoreProvider.tsx`) toggles `data-theme="light" | "dark"` on `<html>`.

| Token | Light Mode (`:root`) | Dark Mode (`html[data-theme="dark"]`) | Role |
| --- | --- | --- | --- |
| `--bg` | `#fafafa` | `#050507` | Page background |
| `--surface` | `#f1f2f6` | `#101016` | Secondary / pill / input surface |
| `--surface-elevated` | `#ffffff` | `#171721` | Card & modal surface |
| `--ink` | `#09090b` | `#ffffff` | Primary text |
| `--ink-muted` | `#52525b` | `#a1a1aa` | Secondary / helper text |
| `--border` | `rgba(9, 9, 11, 0.09)` | `rgba(255, 255, 255, 0.12)` | Hairline borders |
| `--accent` | `#f97316` | `#fb923c` | Primary brand accent (warm orange) |
| `--accent-strong` | `#ea580c` | `#f97316` | Hover / strong accent |
| `--accent-ink` | `#ffffff` | `#ffffff` | Text on accent fill |
| `--accent-bg` | `linear-gradient(135deg, #f97316 0%, #fb923c 55%, #ea580c 100%)` | `linear-gradient(135deg, #f97316 0%, #fb923c 55%, #ea580c 100%)` | Primary CTA gradient |
| `--accent-soft` | `rgba(249, 115, 22, 0.13)` | `rgba(249, 115, 22, 0.18)` | Tinted pill / active state bg |
| `--glass-bg` | `rgba(255, 255, 255, 0.9)` | `rgba(12, 12, 18, 0.9)` | Sticky header & bottom nav glass |
| `--shadow-card` | `0 12px 28px -8px rgba(9, 9, 11, 0.11)...` | `0 16px 36px -10px rgba(0, 0, 0, 0.85)...` | Elevated card shadow |
| `--shadow-float` | `0 22px 46px -12px rgba(9, 9, 11, 0.2)...` | `0 24px 52px -12px rgba(0, 0, 0, 0.92)...` | Hero & floating nav shadow |

### Typography & Motion Tokens
- **Font**: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`, `800`) loaded via `next/font/google` in `src/app/layout.tsx`.
- **Easing**:
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`

## 2. Component Library

- **Location**: `src/components/`
- **Architecture**: React 19 Client Components (`"use client"`) consuming shared state from `StoreProvider` (`useStore()`). No Storybook is configured.
- **Core Storefront Components**:
  - `StoreHeader.tsx`: Announcement bar + sticky `h-14` glass header with logo, offline badge, Account, Support, and Theme toggle.
  - `SearchAndCategories.tsx`: Full-width `h-12` / `sm:h-14` pill search bar + `grid-cols-4` category tiles with `.liquid-nav-pill` active indicator.
  - `TaobaoShowcaseGrid.tsx` & `ProductCard.tsx`: 3-column staggered masonry grid (`taobao-col-middle`, `taobao-col-right`) with GSAP entrance and `+Cart` / `Buy Now` actions.
  - `BottomNav.tsx`: Fixed mobile-friendly floating pill navigation (`Shop`, `History`, center `Liga computer` crest refresh button, `Cart` badge, `Account`).
  - `StoreFooter.tsx`, `KhqrModal.tsx`, `SplashIntro.tsx`.

## 3. Frameworks & Libraries

- **UI Framework**: Next.js `15.2.4` (App Router) with React `19.0.0` and TypeScript `5.8.2`.
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss` `^4.0.14`) + `src/app/globals.css`.
- **Animation**: `gsap` (`^3.12.7`) with `ScrollTrigger`, always guarded by `prefers-reduced-motion: reduce`.
- **Icons**: `lucide-react` (`^0.475.0`).
- **Database**: Neon Postgres (`@neondatabase/serverless`) with local JSON fallback (`data/db.json`).

## 4. Asset Management

- **Location**: `public/images/liga-logo.jpg` (brand crest) and `public/products/*.svg` (15 vector product illustrations).
- **Config**: `next.config.ts` sets `images: { unoptimized: true }`. Standard `<img>` tags with `loading="lazy"` on product cards are used rather than external CDNs.

## 5. Icon System

- **Library**: `lucide-react` imported per component (e.g., `Search`, `Cpu`, `Wifi`, `Printer`, `Monitor`, `Headphones`, `KeyRound`, `Truck`, `ShieldCheck`, `Sparkles`).
- **Sizing**: `w-3 h-3` / `w-3.5 h-3.5` for inline badges & buttons, `w-4 h-4` / `w-5 h-5` for header/nav/search controls.

## 6. Styling Approach & Responsive Rules

- **Methodology**: Tailwind CSS v4 utility classes combined with semantic CSS custom properties (`var(--surface-elevated)`, `var(--border)`, `var(--accent)`).
- **Shared Utility Classes** (`src/app/globals.css`): `.surface-card`, `.glass-chrome`, `.accent-gradient-btn`, `.accent-gradient-text`, `.pressable`, `.hover-lift`, `.hover-zoom-img`, `.liquid-nav-pill`.
- **Mobile-First Rules**:
  - `16px` minimum font-size on `input`, `textarea`, `select` to prevent iOS Safari auto-zoom.
  - `44px` minimum touch target height on interactive controls where possible, `touch-action: manipulation`.
  - Safe-area padding (`env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`) for notched mobile devices.
  - `overflow-x: hidden` on `body` to guarantee zero horizontal scroll at `320px` and `390px`.

## 7. Project Structure

```text
src/
  app/
    page.tsx              # Storefront landing page
    layout.tsx            # Root layout, Plus Jakarta Sans font, StoreProvider
    globals.css           # Three-layer design tokens & utility classes
    shop/, product/[id]/, cart/, checkout/, history/, account/, support/
    api/                  # Store, products, orders, discounts, auth endpoints
  components/             # Reusable storefront UI components
  lib/                    # DB, seed data, Cambodia delivery/KHQR rules, auth, types
public/
  images/                 # Brand logo
  products/               # Product SVG artwork
```
