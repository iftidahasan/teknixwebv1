# Architecture

TekNix InfoSys Ltd. is a two-page static marketing site. There is no application
server, runtime framework, database, build step, or external asset dependency.
The browser receives hand-authored HTML, one shared CSS file, one shared JS file,
self-hosted fonts, and local icons.

For rules and change recipes see [`AGENTS.md`](../AGENTS.md); for line-level
section, selector, and function lookups see [`CODE_MAP.md`](CODE_MAP.md).

```
Browser
├── index.html                 English page
├── bn/index.html              Bangla page
├── assets/css/styles.css      shared design system, themes, responsive layout
├── assets/js/main.js          shared progressive enhancement
├── assets/fonts/*.woff2       self-hosted Inter, Plus Jakarta Sans,
│                              JetBrains Mono, Noto Sans Bengali
├── assets/brand/*             favicon, touch icon, manifest icons
├── site.webmanifest           install metadata (shared)
└── scripts/check-site.mjs     dependency-free static verification
```

## 1. Runtime model

Both pages are fully baked. There is no client-side templating: changing visible
copy means editing both HTML documents. JavaScript only enhances already-usable
markup.

The JavaScript file is one strict-mode IIFE. It caches elements at startup,
wires delegated and direct listeners, and exposes only two helpers on
`window.TekNix`:

```js
window.TekNix.selectInquiryTopic(topic)
window.TekNix.setTheme(theme, persist)
```

No `fetch`, `XMLHttpRequest`, `sendBeacon`, analytics, or third-party runtime
request exists in the shipped files.

## 2. Routing, language, and theme

### Paths

| Path | Page | Notes |
| --- | --- | --- |
| `/` | English | May redirect to `/bn/` on a first visit |
| `/bn/` | Bangla | Never auto-redirects to English |
| `/?lang=en` | English | Forces English and stores the choice |
| `/?lang=bn` | Bangla | Forces Bangla and stores the choice |
| `/bn/?lang=en` | English | Redirects to `/` and stores the choice |

Each page has an inline `<head>` boot script. It runs before CSS paints to:

1. Read `?lang=` and persist `localStorage["teknix-lang"]`.
2. On `/` only, choose Bangla when there is no stored choice and the browser
   locale is `bn-BD` or the timezone is `Asia/Dhaka`; a stored choice wins.
3. Skip automatic routing when navigation came from the back-forward cache.
4. Resolve `localStorage["teknix-theme"]` or `prefers-color-scheme` and set
   `document.documentElement.dataset.theme` before first paint.

`main.js` reads `document.documentElement.lang` once (`LANG`) and selects
English/Bangla UI strings, product-dialog data, and simulator data. Visible UI
copy is translated; product names, anchor IDs, form option values, `data-topic`
values, and `data-product` keys stay language-neutral.

Language links use `data-lang-switch="bn|en"`. A delegated listener stores the
choice before navigation; the links work without JavaScript.

### Theme

CSS uses `html[data-theme="light|dark"]`. Tokens live in `:root` and
`[data-theme="dark"]` at the top of `styles.css`. The boot script prevents a
wrong-theme flash. The toggle updates `aria-pressed`, label/title, and the
`theme-color` meta. The preference is stored under `teknix-theme`.

## 3. Page structure

Both documents share the same IDs and section order:

| Section | ID | English line | Bangla line |
| --- | --- | ---: | ---: |
| Header / nav | `top` | 111 | 83 |
| Hero | — (`hero-title`) | 185 | 157 |
| Approach / principles | `approach` | 365 | 338 |
| Products / engagement | `products` | 412 | 385 |
| Services | `services` | 624 | 597 |
| Automation simulator | `automation` | 756 | 729 |
| Work showcase | `work` | 850 | 823 |
| Contact / inquiry | `contact` | 1036 | 1009 |
| Footer | — | 1203 | 1176 |
| Product dialog | `product-modal` | 1259 | 1232 |
| Toast | `toast` | 1294 | 1267 |

`main#main` has `tabindex="-1"` for the skip link. The page uses one `<h1>` in
the hero and ordered `<h2>`/`<h3>`/`<h4>` headings below.

## 4. CSS architecture

`assets/css/styles.css` is intentionally global and ordered. Wave comments mark
feature areas:

| Wave | Area | Approx. lines |
| --- | --- | ---: |
| 1 | Tokens, reset, type, controls, utilities | 1–886 |
| 2 | Header, navigation, hero | 887–1691 |
| 3 | Approach, products, engagement, dialog | 1692–2282 |
| 4 | Custom engineering services | 2283–2479 |
| 5 | Automation and simulator | 2480–2790 |
| 6 | Work showcase and mock previews | 2791–3342 |
| 7 | Contact, draft form, footer | 3343–3966 |

### Layout primitives

- `--container: 1200px`
- `--gutter: clamp(1rem, 4vw, 2rem)`
- `.container` = `min(100% - 2 × gutter, container)` with auto inline margins
- `.section` = `padding-block: var(--section-space)` plus a bottom border
- `.section--muted`, `.section--deep`, `.section--grid` add backgrounds

### Vertical rhythm

Base-8 tokens:

| Token | Value | Use |
| --- | ---: | --- |
| `--space-1` | 8px | icon/text, tight stacks |
| `--space-2` | 16px | component internals |
| `--space-3` | 24px | button groups, sub-blocks |
| `--space-4` | 32px | block rhythm, grid gaps |
| `--space-6` | 48px | sub-section separation |
| `--space-8` | 64px | hero bottom / large separation |

`--section-space` is 64px by default, 48px at `max-width: 1024px`, and 32px at
`max-width: 640px`. `--header-height` is 72px, 64px below 640px. The navbar-to-
hero gap is 32px at every viewport.

### Responsive breakpoints

| Width | Main changes |
| ---: | --- |
| 1100px | Products/approach to 2 columns; work to 2 columns |
| 1024px | Section spacing 48px |
| 999px | Header CTA hidden |
| 980px | Automation and contact stack to one column |
| 919px | Desktop nav hidden; menu toggle shown |
| 900px | Footer stacks |
| 760px | Approach/products/tiers/services to one column |
| 720px | Work to one column |
| 640px | Header 64px; section spacing 32px; hero one column; form one column; footer nav 2 columns |
| 560px | Dialog bottom-sheet layout; simulator controls stack |
| 420px | Hero CTAs stack; brand tagline hidden; smaller controls |
| 400px | Footer nav one column; compact contact rows |

Breakpoints are intentionally feature-specific. Verify all changed areas at
320, 390, 768, 1024, 1280, and 1440px.

### Themes and typography

Theme tokens cover background, surface, text, border, accent, status colors,
focus, header background, grid lines, glow, selection, and shadows. Both themes
must be checked when changing tokens. Fonts are local: Inter for body, Plus
Jakarta Sans for display, JetBrains Mono for labels, and Noto Sans Bengali when
`html[lang="bn"]`.

## 5. JavaScript architecture

`main.js` is a single IIFE with local state. Feature groups run in this order:

1. Theme sync and toggle
2. Language-choice persistence
3. Accessible mobile navigation
4. Hero tablist
5. Product catalogue, dialog, and filters
6. Automation simulator
7. Work filters
8. Header scroll state and desktop scrollspy
9. CTA topic pre-selection
10. Contact draft form, clipboard, toast

| Feature | Main symbols | Key DOM contract |
| --- | --- | --- |
| Theme | `setTheme`, `syncThemeState` | `#theme-toggle`, `#theme-color`, `data-theme` |
| Mobile nav | `openMenu`, `closeMenu` | `#menu-toggle`, `#mobile-menu`, `[hidden]`, `aria-expanded` |
| Hero tabs | `activateTab` | `#preview-tabs`, `[role="tab"]`, `aria-controls` |
| Product dialog | `openProductModal`, `closeProductModal` | `[data-product-open]`, `#product-modal`, `inert`, focus trap |
| Product filter | `filterProducts` | `[data-product-filter]`, `.product-card[data-product]`, `#product-filter-status` |
| Simulator | `renderAutomationFlow`, `setAutomationFlow` | `[data-automation-flow]`, `#automation-flow`, `#automation-summary` |
| Work filter | `filterWork` | `[data-work-filter]`, `.work-card[data-work-cat]`, `#work-filter-status` |
| Scrollspy | `setCurrentSection` | `.desktop-nav .nav-link`, section IDs |
| Topic routing | `selectInquiryTopic` | `[data-topic]`, `#inq-topic`, `#form-selected-badge` |
| Draft form | `validateInquiry`, submit handler | `#inquiry-form`, `#inq-*`, `#draft-*`, `#form-status` |
| Clipboard | `copyText`, `legacyCopy`, `showToast` | `[data-copy-email]`, `#toast` |

State is held in DOM attributes/classes and a few local variables
(`currentProduct`, `lastProductTrigger`, `draftReady`, `currentDraftText`,
`toastTimer`). There is no data store.

### Dialog behavior

Opening the product dialog fills text from `productCatalog[LANG]`, unhides
`#product-modal`, adds `.no-scroll` to `body`, sets `#page.inert = true`, and
focuses the close button. Escape and `[data-modal-close]` close it, restore
focus to the trigger, remove inert, and unlock scrolling. Tab is trapped inside
`.modal__dialog`. The dialog CTA closes the dialog and pre-selects a matching
inquiry topic.

### Contact draft flow

1. User submits `#inquiry-form`; JS sets `noValidate` so it owns validation.
2. `validateInquiry()` checks name (2+ chars), email format/length, company
   length, topic, and message (20–2000 chars), writes field-level errors, and
   focuses the first invalid field.
3. Valid values build a subject/body in the current language.
4. The page sets `#draft-open.href` to a `mailto:hello@teknixinfosys.com` URL,
   fills `#draft-preview`, reveals `#draft-panel`, and announces
   “Draft ready — nothing has been sent.”
5. Editing any field clears errors and invalidates the previous draft.
6. “Copy email text” uses the Clipboard API with a `textarea` fallback.

No message leaves the page until the visitor presses Send in their email app.

## 6. Accessibility model

- Skip link targets `#main`.
- Sticky header, one `main`, one `footer`, one `h1`, ordered headings.
- Language and theme controls have accessible names and persisted state.
- Mobile menu: `aria-expanded`, Escape, outside click, link-close, focus return.
- Hero tabs: roving `tabindex`, arrow/Home/End keys, `aria-selected`, hidden
  panels.
- Product dialog: `role="dialog"`, `aria-modal`, labelled title/description,
  focus trap, Escape, backdrop close, focus restore, inert background.
- Filters use `aria-pressed`; results are announced in visually hidden status
  regions.
- Visible `:focus-visible` outline; reduced-motion disables entrance/flow
  animation.
- Form errors use `aria-invalid`, `aria-describedby`, and focus management.
- No-JS fallback: mobile menu visible, theme control hidden, language links and
  mailto form still work.

Automated checks support this work but do not certify WCAG conformance.

## 7. Content and truthfulness

The shipped content deliberately avoids unverified claims. Do not add client
names, testimonials, case studies, metrics, awards, uptime/SLA promises, fake
product domains, or “production” claims without owner evidence. Work previews
are labelled **Illustrative**. The form is a draft composer, not a delivery
system. The check script bans several of these patterns.

## 8. Performance and deployment

- No runtime CDN, CSS `@import`, or third-party script.
- Fonts are preloaded and self-hosted; Bangla adds the Noto Sans Bengali subset.
- `styles.css` and `main.js` are render-blocking/shared, not bundled.
- `scripts/check-site.mjs` enforces file-size budgets and local asset paths.
- Deploy by serving the repository root over HTTPS. HTTPS is required for the
  Clipboard API where available; the page has a legacy fallback.
- `mailto:` depends on a configured email app; copy fallbacks cover visitors
  without one.

## 9. Extension checklist

For any change:

1. Update both language pages when visible structure/copy changes.
2. Preserve IDs, `aria-*` references, `data-topic`, `data-product`, and option
   values.
3. Keep the 8px spacing scale and both themes intact.
4. Add or update a static check when introducing a new contract.
5. Run `npm run check`.
6. Spot-check responsive widths, keyboard use, reduced motion, both languages,
   both themes, and JavaScript disabled.
