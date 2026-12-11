# AGENTS.md — start here

TekNix InfoSys Ltd. marketing site. Static HTML, CSS, and JavaScript; English
and Bangla; no framework, package install, build step, or runtime CDN.

**Read order:** this file → `docs/BUSINESS_CONTEXT.md` for who the business
serves and what it may claim → `docs/CODE_MAP.md` for a symbol/line lookup →
`docs/ARCHITECTURE.md` only for cross-cutting changes. `WEBSITE_UPGRADE_PLAN.md`
is project history, not the current source of truth.

## Commands

```bash
npm run serve   # http://127.0.0.1:4173 (repository root must be the server root)
npm run check   # metadata, structure, a11y, bilingual parity, assets, sizes
```

Playwright/axe/Lighthouse are not project dependencies. Use them only when the
task needs real-browser evidence; `npm run check` is the required gate.

## Source of truth

| File | Role | Rule |
| --- | --- | --- |
| `index.html` | English page, inline SVG artwork | Edit markup and English copy here |
| `bn/index.html` | Bangla page, same DOM contract | Mirror structure/IDs; translate visible copy |
| `assets/css/styles.css` | Shared design system and responsive layout | One global stylesheet; no CSS modules |
| `assets/js/main.js` | Shared progressive enhancement | One IIFE; no imports or exports |
| `scripts/check-site.mjs` | Dependency-free static verification | Extend checks when contracts change |
| `site.webmanifest` | Shared install manifest | Keep icon files in sync |
| `README.md` | Human overview and owner inputs | Keep public-facing facts accurate |
| `docs/BUSINESS_CONTEXT.md` | Positioning, products, services, buying model, claims | Keep evidence-based; mark unverified facts |
| `docs/` | Architecture, business context, and code lookup | Update when facts, structure, or symbols move |

## Non-negotiables

1. **No framework, Tailwind, bundler, package install, or remote asset.** Plain
   CSS and vanilla JS only. Fonts and icons are self-hosted.
2. **English and Bangla pages are one product.** Keep the same IDs, anchors,
   `aria-*` references, `data-topic` values, `data-product` keys, and form
   option values. Translate only visible copy.
3. **No network requests.** The contact form creates a local `mailto:` draft.
   Never describe it as sent, stored, delivered, or submitted.
4. **No unverified claims.** Do not add client names, testimonials, metrics,
   awards, uptime/SLA claims, invented URLs, or social proof.
5. **Accessibility is structural.** Preserve one `<h1>`, ordered headings,
   landmarks, skip link, visible focus, labelled controls, tab semantics,
   dialog focus trap, `aria-pressed` states, and reduced-motion handling.
6. **Progressive enhancement.** Core links, anchors, language switch, and the
   `mailto:` form must work without JavaScript.
7. **Use the 8px rhythm.** Spacing tokens are `--space-1/2/3/4/6/8` (8/16/24/
   32/48/64px). Do not introduce arbitrary vertical pixel values.
8. Run `npm run check` before committing.

## Find it fast

| Need | English markup | Bangla markup | CSS | JS |
| --- | --- | --- | --- | --- |
| Header, nav, theme, language | `index.html:111` | `bn/index.html:83` | `styles.css:891` | `main.js:124`, `main.js:180` |
| Hero, tabs, preview card | `index.html:185` | `bn/index.html:157` | `styles.css:1127` | `main.js:252` |
| Approach / principles | `index.html:365` | `bn/index.html:338` | `styles.css:1698` | — |
| Products, filters, tiers | `index.html:412` | `bn/index.html:385` | `styles.css:1812` | `main.js:558` |
| Product dialog | `index.html:1259` | `bn/index.html:1232` | `styles.css:2067` | `main.js:293` |
| Services | `index.html:624` | `bn/index.html:597` | `styles.css:2302` | — |
| Automation simulator | `index.html:756` | `bn/index.html:729` | `styles.css:2484` | `main.js:593` |
| Work filters / previews | `index.html:850` | `bn/index.html:823` | `styles.css:2817` | `main.js:710` |
| Contact / draft form | `index.html:1036` | `bn/index.html:1009` | `styles.css:3347` | `main.js:854` |
| Footer / toast | `index.html:1203` | `bn/index.html:1176` | `styles.css:3758` | `main.js:863` |
| Static checks | — | — | — | `scripts/check-site.mjs` |

Line numbers are current landmarks, not a contract. If they drift, search the
section ID, selector, or function name.

## Change recipes

- **Copy:** update both pages; keep English product names, anchor IDs,
  `data-topic` values, and option values unchanged.
- **New section:** add `<section class="section" id="...">` with
  `aria-labelledby`, add nav/footer links in both pages, add a named CSS wave
  block, and extend `scripts/check-site.mjs` if a new contract is introduced.
- **New product:** add the card to both pages, add modal data to both
  `productCatalog` languages in `main.js`, add filter key/button to both pages,
  then run checks.
- **Theme/color:** change `:root` and `[data-theme="dark"]` tokens in
  `styles.css`; check contrast and both pages.
- **Spacing:** use `--space-*` and `--section-space`; adjust the three
  breakpoint values (`base`, `max-width: 1024px`, `max-width: 640px`) together.
- **Form:** preserve `action="mailto:hello@teknixinfosys.com"`, field IDs/error
  IDs, `aria-describedby`, validation, and the “nothing has been sent” states.

## Gotchas

- `/` may redirect to `/bn/` based on stored choice, `bn-BD` locale, or
  `Asia/Dhaka` timezone. Force English with `/?lang=en`.
- Bangla assets use `../` paths because the page lives in `bn/`.
- `main.js` is one IIFE with local state; only `window.TekNix.selectInquiryTopic`
  and `window.TekNix.setTheme` are exposed.
- CSS wave comments are approximate feature boundaries. Shared tokens,
  controls, and utilities live in Wave 1.
- Root `scroll-padding-top` assumes the sticky header; changing
  `--header-height` requires checking anchor offsets.
- Canonical/`hreflang`/`og:image` are intentionally absent until the owner
  supplies a production domain and approved image.

## Verify

```bash
npm run check
```

For browser work, check at least 320, 390, 768, 1024, 1280, and 1440px; light
and dark themes; English and Bangla; keyboard-only; reduced motion; JavaScript
disabled. Do not claim WCAG conformance from automated checks alone.

Deep references: [`docs/BUSINESS_CONTEXT.md`](docs/BUSINESS_CONTEXT.md) ·
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) ·
[`docs/CODE_MAP.md`](docs/CODE_MAP.md)
