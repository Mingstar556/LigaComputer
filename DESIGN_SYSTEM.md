# Liga computer — Design System & Architecture

## 1. Three-Layer Token Architecture (`src/app/globals.css`)

| Layer | Light Mode | Dark Mode | Purpose |
| --- | --- | --- | --- |
| **Primitive** | `#fafafa`, `#ffffff`, `#09090b`, `#f97316` | `#050507`, `#171721`, `#ffffff`, `#f97316 → #fb923c` | Raw palette values |
| **Semantic** | `--bg`, `--surface-elevated`, `--ink`, `--accent` | `--bg`, `--surface-elevated`, `--ink`, `--accent-bg` | Theme-adaptive roles |
| **Component** | `.surface-card`, `.glass-chrome`, `.accent-gradient-btn`, `.liquid-nav-pill` | Same tokens, auto-swapped via `[data-theme="dark"]` | Shared UI primitives |

## 2. Mobile-First Layout & Motion
- **Bottom Nav**: Fixed `bottom-0`, icon-only `Shop` / center `Liga computer` crest (tap refreshes) / `Cart`, with `.liquid-nav-pill` (`380ms cubic-bezier(0.32, 0.72, 0, 1)`).
- **Search & Categories**: `h-12` search bar above `grid-cols-4` rounded category tiles (`All`, `New`, `Accessories`, `Software licenses`, `Network Sector`, `Printer`, `PC`, `Computer part`) with liquid moving indicator.
- **3×3 Taobao Showcase**: 3 staggered vertical columns (`taobao-col-middle`, `taobao-col-right`), compact cards with `+Cart` and `Buy Now`.
- **Directional Product Transitions**: Left column enters from left, middle upward, right from right, folding back on `Back`.
- **Touch & A11y**: `16px` inputs (no iOS zoom), `env(safe-area-inset-bottom)`, `prefers-reduced-motion` respected.

## 3. Admin-to-Storefront Contract
- **Shared DB**: `liga_store_state` in Neon Postgres (`DATABASE_URL`) or local `data/db.json`.
- **Security**: `HttpOnly` HMAC-signed admin cookie with `12h` TTL (`src/lib/auth.ts`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and server-enforced Cambodia `Phnom Penh` COD vs provincial `KHQR` payment rules.
