# Code map

Lookup index for agents. Use this before reading whole files: find the row,
then open only that region. Line numbers are landmarks, not a contract; if a
line drifts, search the ID, selector, or function name shown beside it.

Read order: [`AGENTS.md`](../AGENTS.md) → [`BUSINESS_CONTEXT.md`](BUSINESS_CONTEXT.md)
for business facts and claims → this file for code lookup → [`ARCHITECTURE.md`](ARCHITECTURE.md)
only for cross-cutting changes.

## Files

| File | Lines | Role |
| --- | ---: | --- |
| `index.html` | 1,296 | English page, inline SVG artwork |
| `bn/index.html` | 1,269 | Bangla page, same contract |
| `assets/css/styles.css` | 3,966 | Tokens, themes, layout, all components |
| `assets/js/main.js` | 1,144 | One IIFE, all progressive enhancement |
| `scripts/check-site.mjs` | 640 | Dependency-free static gate |
| `AGENTS.md` | 117 | Agent rules and recipes |
| `docs/BUSINESS_CONTEXT.md` | 242 | Positioning, offers, customers, claims |
| `docs/ARCHITECTURE.md` | 274 | Runtime, routing, a11y, deployment |
| `docs/CODE_MAP.md` | 214 | This lookup index |
| `README.md` | 153 | Human overview and owner inputs |

## Page sections

English and Bangla use the same IDs, order, and DOM shape. CSS line is the start
of the section's wave block; JS line is the feature entry point.

| Section | ID | English | Bangla | CSS | JS |
| --- | --- | ---: | ---: | ---: | ---: |
| Header / nav | `top` | 111 | 83 | 891 | 124 |
| Hero | `hero-title` | 185 | 157 | 1127 | 252 |
| Approach / principles | `approach` | 365 | 338 | 1698 | — |
| Products / tiers | `products` | 412 | 385 | 1812 | 558 |
| Product dialog | `product-modal` | 1259 | 1232 | 2067 | 293 |
| Services | `services` | 624 | 597 | 2302 | — |
| Automation simulator | `automation` | 756 | 729 | 2484 | 593 |
| Work showcase | `work` | 850 | 823 | 2817 | 710 |
| Contact / draft form | `contact` | 1036 | 1009 | 3347 | 854 |
| Footer | — | 1203 | 1176 | 3758 | — |
| Toast | `toast` | 1294 | 1267 | 1512 | 863 |

Page wrapper: `#page` at `index.html:110`, `bn/index.html:82`. Main landmark:
`#main` at `index.html:184`, `bn/index.html:156`.

## JavaScript index

`main.js` is one strict-mode IIFE. Feature blocks run top to bottom in this
order. State lives in local variables and DOM attributes; there is no store.

| Lines | Area | Main symbols | DOM contract |
| ---: | --- | --- | --- |
| 9–16 | Bootstrap | `root`, `LANG`, cached header/menu/theme | `documentElement.lang` |
| 18–24 | Number localisation | `localiseNumber` | Bangla digits in counters/status |
| 26–122 | UI strings | `ui` | `LANG` selects `en`/`bn` |
| 124–166 | Theme | `setTheme`, `syncThemeState` | `#theme-toggle`, `#theme-color`, `data-theme` |
| 168–178 | Language choice | delegated click listener | `[data-lang-switch]`, `teknix-lang` |
| 180–250 | Mobile nav | `openMenu`, `closeMenu` | `#menu-toggle`, `#mobile-menu`, `[hidden]` |
| 252–291 | Hero tabs | `activateTab` | `#preview-tabs`, `[role="tab"]`, `aria-controls` |
| 293–556 | Product catalog / dialog | `productCatalog`, `buildFeatureItem`, `openProductModal`, `closeProductModal` | `[data-product-open]`, `#product-modal`, focus trap, `inert` |
| 558–591 | Product filter | `filterProducts` | `[data-product-filter]`, `.product-card[data-product]`, `#product-filter-status` |
| 593–708 | Simulator | `automationFlows`, `renderAutomationFlow`, `setAutomationFlow` | `[data-automation-flow]`, `#automation-flow`, `#automation-summary` |
| 710–742 | Work filter | `filterWork` | `[data-work-filter]`, `.work-card[data-work-cat]`, `#work-filter-status` |
| 744–752 | Header scroll | `updateHeaderState` | `.site-header`, `.is-scrolled` |
| 754–783 | Scrollspy | `setCurrentSection`, `sectionObserver` | `.desktop-nav .nav-link`, `aria-current="location"` |
| 786–852 | Topic routing | `syncSelectedTopicBadge`, `selectInquiryTopic` | `[data-topic]`, `#inq-topic`, `#form-selected-badge` |
| 854–923 | Clipboard / toast | `showToast`, `legacyCopy`, `copyText` | `[data-copy-email]`, `#toast` |
| 925–1138 | Draft form | `validateInquiry`, `resetDraft`, `setFieldError` | `#inquiry-form`, `#inq-*`, `#draft-*`, `#form-status` |
| 1140–1143 | Public API | `window.TekNix` | `selectInquiryTopic`, `setTheme` |

Useful function starts: `setTheme` 124 · `closeMenu` 189 · `activateTab` 259 ·
`openProductModal` 453 · `closeProductModal` 487 · `filterProducts` 564 ·
`renderAutomationFlow` 656 · `filterWork` 716 · `selectInquiryTopic` 805 ·
`copyText` 903 · `validateInquiry` 1008.

## CSS index

One global stylesheet. Wave comments separate feature areas.

| Wave | Lines | Area | Key selectors (line) |
| ---: | ---: | --- | --- |
| 1 | 1–886 | Tokens, reset, type, controls, utilities | `:root` 39 · dark 112 · `.section` 343 · `.btn` 439 · `.badge` 543 · `.card` 613 · `.field` 639 · `.skip-link` 764 · `.icon-btn` 808 |
| 2 | 887–1691 | Header, navigation, hero | `.site-header` 891 · `.brand` 915 · `.desktop-nav` 977 · `.mobile-menu` 1080 · `.hero` 1127 · `.preview-card` 1261 · `.preview-tabs` 1330 · `.toast` 1512 |
| 3 | 1692–2282 | Approach, products, engagement, dialog | `.approach-grid` 1698 · `.track-band` 1738 · `.filter-btn` 1790 · `.product-grid` 1812 · `.engagement` 1947 · `.tier-grid` 1985 · `.modal` 2067 |
| 4 | 2283–2479 | Custom engineering services | `.service-grid` 2302 · `.service-card` 2309 · `.service-outcome` 2397 · `.service-foot` 2436 |
| 5 | 2480–2790 | Automation and simulator | `.automation__grid` 2484 · `.capability` 2501 · `.simulator` 2558 · `.preset-btn` 2606 · `.flow` 2631 |
| 6 | 2791–3342 | Work showcase and mock previews | `.work__policy` 2795 · `.work-grid` 2817 · `.work-card` 2824 · `.work-preview` 2914 · `.mock-*` 3002+ |
| 7 | 3343–3966 | Contact, draft form, footer | `.contact` 3347 · `.contact__grid` 3376 · `.inquiry-card` 3523 · `.inquiry-form` 3565 · `.draft` 3661 · `.site-footer` 3758 |

### Vertical rhythm

Tokens at `styles.css:39`. Base 8px scale: `--space-1/2/3/4/6/8` =
8/16/24/32/48/64px. `--section-space` = 64px, 48px at `max-width: 1024px`
(line 159), 32px at `max-width: 640px` (line 165). `--header-height` = 72px,
64px below 640px. Hero top gap is `--space-4` (32px) at every width.

Do not add arbitrary vertical pixel values; use the tokens.

### Breakpoints

| Width | Line | Main change |
| ---: | ---: | --- |
| 1100px | 2218, 3311 | Products/approach/work to 2 columns |
| 1024px | 159 | Section spacing 48px |
| 999px | 1531 | Header CTA hidden |
| 980px | 2747, 3876 | Automation/contact stack |
| 919px | 1537 | Desktop nav hidden, menu toggle shown |
| 920px | 1547 | Desktop nav layout |
| 900px | 3894 | Footer stacks |
| 760px | 2228, 2457 | Approach/products/tiers/services one column |
| 720px | 876, 3317 | Utility/work one column |
| 640px | 165, 1553, 3905 | Header 64px, section 32px, hero/form/footer one column |
| 560px | 2257, 2757 | Dialog bottom sheet, simulator controls stack |
| 520px | 2467 | Services compact |
| 420px | 1604, 3327 | Hero CTAs stack, brand tagline hidden |
| 400px | 3947 | Footer nav one column |

## Contracts and value registries

Changing any value here requires a matching change on both pages (and in
`main.js` when the catalog is involved).

### Storage and API

| Key / global | Values |
| --- | --- |
| `localStorage["teknix-theme"]` | `light`, `dark` |
| `localStorage["teknix-lang"]` | `en`, `bn` |
| `window.TekNix.setTheme` | `(theme, persist)` |
| `window.TekNix.selectInquiryTopic` | `(topic)` |

### Products

`productCatalog` starts at `main.js:295`. Keys: `texrp`, `rentex`,
`storeconnect`. Card attribute `data-product`; dialog trigger
`data-product-open`; filter button `data-product-filter`. Filter values:
`all`, `texrp`, `rentex`, `storeconnect`.

### Work filters

Filter values: `all`, `products`, `web`, `automation`. Cards use
`data-work-cat`; a card may carry multiple space-separated values, e.g.
`data-work-cat="products web"`.

### Simulator flows

Flow keys: `commerce`, `rental`, `ops`. Buttons use
`data-automation-flow`; copy lives in `automationFlows[LANG]` (`main.js:595`).

### Inquiry topics

Language-neutral `data-topic` and `<option value>` values:

```text
TexRP demo · RenTEX demo · StoreConnect demo
Website or storefront · Web application or portal
Custom SaaS product · Internal business system · Workflow automation
Custom software project · Product fit discussion
SaaS Starter plan · SaaS Business plan · SaaS Enterprise plan
```

The select also has an empty placeholder and `Something else`.

### Form element IDs

| Element | ID |
| --- | --- |
| Form | `inquiry-form` |
| Name / email / company | `inq-name` / `inq-email` / `inq-company` |
| Topic / message | `inq-topic` / `inq-message` |
| Field errors | `<field-id>-error` |
| Message hint | `inq-message-hint` |
| Status | `form-status` |
| Draft panel / link / copy / preview | `draft-panel` / `draft-open` / `draft-copy` / `draft-preview` |
| Selected-topic badge | `form-selected-badge` |

### ARIA / live regions

`#product-filter-status`, `#work-filter-status`, `#automation-summary`,
`#form-status`, `#form-selected-badge`, `#toast`.

## Static verification

`scripts/check-site.mjs` is the required gate: `npm run check`. It parses both
documents and checks metadata, landmarks, heading order, unique IDs, in-page
anchors, ARIA references, local assets/fonts, manifest icons, labels, form
honesty, banned claims, JS syntax, CSS brace balance, size budgets, and
bilingual parity. It prints owner-input notes as warnings; warnings are not
failures.

When adding a new structural contract, add a matching check near the relevant
group in `check-site.mjs` (checks start around line 146) and update this map.

## Search recipes

```bash
rg -n 'id="products"' index.html bn/index.html
rg -n '^\.product-grid' assets/css/styles.css
rg -n 'function (filterProducts|openProductModal)' assets/js/main.js
rg -n 'data-product-open' index.html bn/index.html
rg -n 'section|@media' docs/ARCHITECTURE.md
```

Prefer searching an ID, selector, data attribute, or function name over relying
on a line number. If you move a mapped block, update only the affected rows.

## Maintenance

Update this file when you add/remove a section, product key, filter value,
simulator flow, form field, storage key, CSS wave, or check group. Update
`BUSINESS_CONTEXT.md` when the offer, audience, buying model, or claim policy
changes. Keep `AGENTS.md` short; put detail here, not there.
