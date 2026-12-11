# TekNix InfoSys Website Upgrade — Audit, Plan & TODO

Status: **Complete — bilingual upgrade shipped, owner inputs pending**
Date: 2026-12-11
Source brief: `/tmp/9remote-uploads/1796984531135_TekNix_InfoSys_Ltd__Website_Upgrade_Master_Brief.html`

## 1. Repository inspection

| Check | Result |
| --- | --- |
| Working directory | `/home/whoami/Desktop/projects/texWeb` |
| Existing files | **None** (directory was empty) |
| Existing framework / package scripts | **None** |
| Git repository | **None** |
| Existing tests | **None** |
| Design reference | Extracted programmatically from the brief to `/tmp/opencode/reference-design.html` (1,899 lines, 131 KB) |

### Key finding

The brief asks to preserve an existing architecture, but no repository or application exists in the
workspace. There is therefore nothing to upgrade, preserve, or avoid breaking. The embedded reference
design is the only implementation source available.

**Decision:** implement the upgraded site as a dependency-free static website:

- `index.html` — semantic content and section structure
- `assets/css/styles.css` — design tokens, responsive layout, both themes
- `assets/js/main.js` — progressive-enhancement interactions
- `assets/fonts/` — self-hosted webfonts, if download succeeds (avoids Google Fonts runtime dependency)
- `assets/brand/` — favicon and app icon
- `scripts/check-site.mjs` — zero-dependency structural checks
- No framework, no CDN runtime dependency, no build step required.

This preserves the reference's information architecture and visual identity while allowing the
required truthfulness, accessibility, responsive, and performance fixes.

Git was initialised for incremental checkpoints. No user files existed to overwrite.

## 2. Reference inspection

The reference is a single-page dark/light marketing site with these sections:

1. Sticky header, desktop nav, mobile drawer, theme toggle, primary CTA
2. Hero with dual-track positioning and interactive SaaS/custom preview tabs
3. Engineering standards / credibility section
4. SaaS suite with product filter, three product cards, product modal, tier strip
5. Custom engineering services (4 cards)
6. Workflow automation with interactive pipeline simulator
7. Portfolio with filters and six illustrative preview cards
8. Contact section with inquiry form, topic pre-selection, WhatsApp launcher
9. Footer, product modal, toast

It uses:
- Tailwind CSS from `cdn.tailwindcss.com`
- Google Fonts (Inter, Plus Jakarta Sans, JetBrains Mono)
- Vanilla JavaScript with inline `onclick` handlers
- A local success message for the inquiry form (no delivery integration)

## 3. Audit findings

Legend: **C** = confirmed bug/defect, **U** = UX/accessibility opportunity, **T** = content/truthfulness issue, **E** = optional enhancement.
Priority considers impact / effort / risk.

### 3.1 Confirmed bugs and truthfulness issues

| ID | Type | Finding | Impact | Effort | Risk | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| C1 | C/T | Inquiry form only creates random reference ID and shows local success. It never sends or stores the inquiry. | High | M | High | Replace with honest email-draft workflow + visible "nothing is sent until you send it" note; direct email fallback. |
| C2 | C | Mobile drawer does not close on Escape, does not return focus, and lacks outside-click handling. | Medium | S | Low | Implement accessible disclosure: Escape, resize, link click, outside click, focus return. |
| C3 | C | Product modal has no focus trap, no focus return, no focus management, and background remains focusable. | High | M | Medium | Accessible dialog: focus trap, Escape, backdrop, restore trigger, `inert` page content. |
| C4 | C | Filter and tab button states are visual only (no `aria-selected` / `aria-pressed` updates); filters use `role="tablist"` without tab roles/panels. | Medium | S | Low | Use proper tab pattern for hero; `aria-pressed` filter buttons for products/portfolio/automation; announce changes. |
| C5 | C | Theme preference is applied at end of body, causing a flash of the wrong theme; toggle has no state announcement. | Medium | S | Low | Inline early theme boot script, `data-theme`, `aria-pressed`, dynamic label, meta theme-color. |
| C6 | C | Form success message injects user-provided name/topic/contact with `innerHTML` (DOM XSS). | High | S | Low | Never inject user input as HTML; use `textContent`/DOM APIs. |
| C7 | C | Form has `novalidate` but only checks three required fields; email format, field-level errors, focus to first error, and `aria-invalid` are absent. | Medium | M | Low | Full client validation with inline errors, focus management, and `aria-describedby`. |
| C8 | C | Missing label target `for="inq-engagement"` (no element with that ID); radio group is unlabelled. | Medium | S | Low | Use `<fieldset><legend>` for engagement group. |
| C9 | C | Several claims are not verifiable from a repository: "Production SaaS", "99+ Lighthouse", "Live Logic", "zero-touch", "zero friction", "live sandbox", fake product URLs. | High | S | Low | Remove or relabel as product, illustrative preview, or interactive simulation. |
| C10 | C | Portfolio presents blueprints as deployments ("production deployments", fake domains). | High | S | Low | Relabel as "solution patterns" and "illustrative preview" unless a verified deployment is provided. |
| C11 | C | WhatsApp launcher uses `https://wa.me/?text=...` with no destination number. It opens a generic chooser, not a TekNix channel. | Medium | S | Low | Remove until a verified number is supplied; keep direct email. |
| C12 | C | External Tailwind CDN compiles CSS at runtime; requires network and produces console warning; typography CDN dependency. | High | M | Medium | Replace with authored local CSS; self-host fonts if available; no runtime CDN. |
| C13 | C | Unverified location/contact details are the only contact path. | Medium | S | Low | Retain the owner-supplied reference details, centralise them in one JS/README config point, and flag for owner confirmation. |

### 3.2 UX / accessibility opportunities

| ID | Finding | Priority | Decision |
| --- | --- | --- | --- |
| U1 | No skip link; landmarks are present but navigation lacks current-section indication. | High | Add skip link, `aria-current` scrollspy for desktop nav. |
| U2 | Hero tabs do not support arrow keys/Home/End and panels lack `role="tabpanel"` / `aria-labelledby`. | High | Full keyboard tab pattern. |
| U3 | Modal close relies on small button; clickable backdrop is a non-semantic `div`. | Medium | Backdrop button semantics/aria-hidden; close button + Esc; focus trap. |
| U4 | Tap targets (copy, filters, footer links) are often under 44px. | Medium | Enforce min 44px targets for interactive controls. |
| U5 | `animate-pulse-line` ignores reduced-motion; smooth scrolling always enabled. | Medium | `prefers-reduced-motion` overrides; no essential motion. |
| U6 | Long email address can crowd/overflow the contact channel row on narrow screens. | Medium | Stack channel rows; `overflow-wrap:anywhere`. |
| U7 | Product filter row is a single inline-flex strip with four buttons; likely overflow at 320–360px. | High | Wrap filters; full-width scroll-safe layout. |
| U8 | Filter result changes are not announced. | Medium | Visually hidden live region; update result count. |
| U9 | Copy-email uses deprecated `execCommand` only. | Low | Clipboard API with fallback + live status. |
| U10 | Two theme icon SVGs are toggled by CSS only; accessible name is static. | Medium | Dynamic label/state. |
| U11 | Modal content is injected with `innerHTML`; features are static but still better as DOM nodes. | Medium | Build DOM nodes with `textContent`. |
| U12 | Header CTA disappears entirely below `sm`; only drawer CTA remains. | Low | Keep a compact header CTA on mobile? Space is tight; drawer CTA plus hero CTA is sufficient. |

### 3.3 Responsive risks

- Product filter strip, hero tab labels, contact channel row, and modal footer are the main narrow-width
  overflow risks.
- Test widths required by the brief: **320, 360, 390, 430, 768, 1024, 1280, 1440**.
- Desktop navigation breakpoint: **920px** (5 nav links + CTA + theme toggle need room). Mobile drawer below.
- Grids: single column under 760–980, 2 columns mid-range, 3 columns at desktop; `minmax(0, 1fr)`
  and `min-width: 0` to prevent grid blowout.
- Buttons/fields full width under 520px where appropriate.
- No horizontal scrolling at 320px.

### 3.4 Engineering / SEO / performance

| ID | Finding | Decision |
| --- | --- | --- |
| E1 | Reference has no canonical URL, OG metadata, favicon, or manifest. | Add title/description, OG/Twitter basics, favicon, manifest. No canonical/absolute domain until owner confirms. |
| E2 | Google Fonts runtime dependency. | Self-host WOFF2 subsets if download succeeds; fallback stacks otherwise. |
| E3 | Inline `onclick` handlers make CSP harder and mix markup/behaviour. | Move all behaviour to `main.js`, use `data-*` hooks. |
| E4 | No build/lint/test tooling. | Provide dependency-free `npm run check`, local server script, and Playwright verification harness in `/tmp` (not shipped). |
| E5 | No images; visual previews are CSS/HTML. | Keep them vector/CSS, mark illustrative previews, `aria-hidden` decorative mockups. |
| E6 | No favicon/assets. | Create inline SVG favicon and generated PNG icons. |
| E7 | Heading order in reference is mostly correct but trust/portfolio cards use h3 directly under h2, fine. | Maintain one h1, section h2s, card h3s, footer h2/h3 semantics. |
| E8 | No structured data. | Omit unless verified business/legal details are supplied. |

## 4. Content policy and verified/unverified facts

### Retained from the owner-provided reference

- Company name: **TekNix InfoSys Ltd.**
- Products: **TexRP** (retail/business operations ERP), **RenTEX** (rental/property/asset operations),
  **StoreConnect** (storefront & catalog solution)
- Service lines: websites/storefronts, web applications/portals, custom SaaS/product engineering,
  internal business systems, workflow/API automation
- Email: `hello@teknixinfosys.com`
- Location: Dhaka, Bangladesh
- Product feature descriptions and engagement tiers (no prices)

### Deliberately removed / softened because unverified

- Any "production / live" status badges
- Fake product domains (`app.texrp.cloud`, `portal.rentex.io`, etc.)
- "99+ Lighthouse", "zero friction", "zero-touch", "zero manual entry", "live sandbox" claims
- Client names, testimonials, logos, metrics, awards, certifications, uptime/SLA claims
- WhatsApp destination (no number supplied)
- Specific tech-stack claims (React/Next.js/Node) not verifiable from a repository

### Owner inputs still needed before launch

1. Confirm public contact email, location, and phone/WhatsApp number (if desired).
2. Confirm product availability/status and any real product/demo URLs.
3. Provide a real form endpoint (Formspree/API/CRM) if email-draft behaviour is not desired.
4. Confirm legal/company registration details for the footer, if they must be published.
5. Provide approved screenshots/client references for the work section.
6. Confirm canonical production domain for SEO/OG absolute URLs.

## 5. Section mapping (reference → implementation)

| Reference section | New section | Notes |
| --- | --- | --- |
| Sticky header/hero | Header + hero | Same dual-track positioning; accessible tabs; no fake status. |
| Engineering standards | "How we build" principles | No metrics/certifications; principles only. |
| Products + tiers | SaaS suite + engagement models | Filters as pressed buttons; product modal; no fixed prices. |
| Services | Custom engineering | Four outcome-focused service cards; automation gets its own section. |
| Automation simulator | Automation | Interactive preset preview clearly labelled illustrative. |
| Portfolio | Products & solution patterns | Products vs illustrative patterns; no fake deployments. |
| Contact form | Contact | Email-draft form, validation, direct email, copy fallback. |
| Footer | Footer | Verified-from-reference details only; no legal placeholders. |
| Product modal/toast | Modal/toast | Focus trap, restore focus, safe DOM updates. |

## 6. Build waves and TODO

Each wave is implemented, verified, and committed separately. No blind full rewrite.

### Wave 1 — Foundation + shared system
- [x] Audit repository and reference
- [x] Create plan
- [x] Initialise git repository
- [x] Design tokens (colour, type, spacing, radius, shadow, focus ring, container, dark/light)
- [x] Base reset, typography, buttons, badges, links, focus-visible
- [x] Theme boot script and theme toggle persistence
- [x] Self-hosted fonts / fallback
- [x] Favicon + app icon
- [x] Verify no console errors, theme persistence, contrast spot checks
  - Fixture verified at 1280 and 320: no overflow, fonts loaded, light/dark persisted across reload.
  - Only console request was the fixture's missing `favicon.ico`; final page links a local favicon.

### Wave 2 — Header, navigation, hero
- [x] Sticky header, desktop nav, mobile drawer (Escape/outside/link/resize/focus return)
- [x] Primary CTA, skip link, active nav
- [x] Hero copy, dual-track pillars, accessible ecosystem tabs
- [x] Responsive hero at 320–1440
- [x] Verify keyboard tab pattern and no overflow
  - Playwright: no console/page errors; menu Escape closed with focus returned to toggle;
    ArrowLeft changed tab selection/focus; no horizontal overflow at 320/360/390/430/768/1024/1280/1440.
  - Scrollspy waits for later sections; active-section state wired via IntersectionObserver.

### Wave 3 — SaaS product suite
- [x] Product filters with `aria-pressed` and live announcement
- [x] Product cards, status labels, verified-safe copy
- [x] Accessible product modal (focus trap, Escape, restore focus, `inert` background)
- [x] Engagement model strip, no prices
- [x] Verify filters/modal on desktop and mobile
  - Playwright: all four filter states, live status text, six modal features, `inert` page,
    scroll lock, Escape close, focus restoration; hero detail anchors open the dialog without navigating.
  - No console errors or overflow at required widths.

### Wave 4 — Custom development services
- [x] Four service cards (websites, web apps/portals, SaaS engineering, internal systems)
- [x] Outcome-focused copy, CTAs pre-select inquiry topic
- [x] Responsive card grid
- [x] Verify topic selection
  - Wave 4 check: 4 cards, 5 topic triggers, 2-column desktop, 1-column at 390/320, no overflow or console errors.
  - Topic wiring is confirmed end-to-end in Wave 7 once the form exists.

### Wave 5 — Automation section
- [x] Capability content, honest copy
- [x] Pipeline simulator with presets, `aria-pressed`, live summary, reduced-motion handling
- [x] "Illustrative preview" label
- [x] Verify presets and keyboard access
  - Playwright: all three presets update nodes, summary live region, and pressed states;
    static fallback flow exists in HTML for no-JS readers; no console errors or 320px overflow.

### Wave 6 — Work showcase
- [x] Filters with `aria-pressed`, live count
- [x] Product cards + solution patterns with accurate status labels
- [x] Illustrative CSS previews, no fake URLs/metrics
- [x] Verify filtering/responsive grid
  - Playwright: Products (3), Web & commerce (2), Automation (2), All (6); `aria-pressed`
    and live status text update; work cards reopen the product dialog; no console errors or overflow.
  - Previews use the `Illustrative` label; the policy line states client work is shared privately.

### Wave 7 — Contact, form, footer
- [x] Honest email-draft form; no fake success/reference ID
- [x] Validation, inline errors, focus management, XSS-safe output
- [x] Topic pre-selection from every CTA
- [x] Copy email, copy inquiry fallback, direct email
- [x] Footer, copyright, no unverified legal details
- [x] Verify form states and mailto composition
  - Playwright: empty submit flagged name/email/topic/message and focused the first invalid field;
    partial submit kept errors in sync; valid submit produced a `mailto:` draft with the correct
    recipient, subject, and encoded body while explicitly stating nothing was sent.
  - Clipboard: draft text and email address copy successfully; editing after draft invalidates it.
  - 14 CTA topics all map to real `<option>` values; modal CTA and hero CTA preselect and focus the name field.
  - No console errors; no horizontal overflow at 320–1440.

### Wave 8 — Responsive + accessibility pass
- [x] Test all eight required widths
- [x] Fix overflow, wrapping, tap targets
- [x] Keyboard-only path, visible focus, Escape behaviour, ARIA states
- [x] Light/dark contrast
- [x] Reduced motion
- [x] Playwright + axe audit
  - 320, 360, 390, 430, 768, 1024, 1280, and 1440 px: `scrollWidth === clientWidth`,
    no console/page errors, no content overflow (the clipped `.hero__ambient` is decorative
    and stays inside the hero's `overflow: hidden`). Hero title stays on its 288 px column at 320 px.
  - Mobile menu opens at every width below 920 px, fits the viewport, and scrolls in short
    landscape (568×320). Menu closes on Escape, outside click, and link selection; the target
    section heading receives focus after link selection.
  - Keyboard: skip link is first, becomes visible on focus, and moves focus to `#main`;
    focus ring is 3 px; modal traps Tab/Shift+Tab, Escape closes and restores focus; hero tabs
    support arrows/Home/End; scrollspy follows the active section.
  - Standalone controls are at least 24 px tall (contact email and footer links fixed).
    The only smaller target is the inline email link inside a sentence, covered by the
    WCAG 2.5.8 inline exception.
  - axe-core 4.10.2: **0 violations** in desktop light, desktop dark, mobile light, and
    product-modal states. Remaining `color-contrast` results are `incomplete` because of
    gradients/pseudo-elements; 32 manual token pairs were calculated in both themes, minimum
    ratio 4.63:1.
  - Reduced motion: smooth scrolling disabled, hero/modal/flow animations `none`,
    transitions ≈0 ms.
  - Progressive enhancement: with JavaScript disabled, navigation and native `mailto`
    form fallback remain usable; theme/menu JS-only controls are hidden.

### Wave 9 — SEO, performance, final polish
- [x] Title/description/OG/Twitter/favicon/manifest
- [x] Heading order, landmarks, alt/decorative handling
- [x] Font loading, no runtime CDN, asset sizes
- [x] Console errors, anchor/link audit
- [x] Production-like smoke test
- [x] Lighthouse run if available
- [x] Update this plan and final report
  - Metadata: title (57 chars), description (151 chars), OG/Twitter title and description,
    theme-color, favicon, apple-touch-icon, and a valid install manifest (`start_url`/`scope`, 192/512 PNG
    icons verified against their dimensions). Canonical/`og:url` and `og:image` remain omitted
    because no domain or social image has been approved.
  - Structure: one `<h1>`, 48 headings with no skipped levels, unique IDs, all in-page anchors
    and ARIA references resolve, all form controls labelled, no images without `alt`, no inline
    handlers, and all buttons declare a type.
  - Assets: 7 HTTP requests total (document, CSS, JS, three WOFF2 fonts, favicon), 0 external
    or CDN requests, 0 failed/4xx responses, 95.3 KiB fonts, 70.9 KiB CSS, 31.1 KiB JS.
    Inter and Plus Jakarta Sans are preloaded; all fonts use `font-display: swap`.
  - `npm run check`: **PASS — 51 checks, 0 failures, 5 owner-input warnings**.
  - Lighthouse 12.8.2 against the local static server:
    mobile **96 / 100 / 100 / 100** (performance / accessibility / best practices / SEO),
    desktop **100 / 100 / 100 / 100**; LCP 2.6 s mobile / 0.6 s desktop, CLS 0, TBT 70 ms mobile.
  - Browser suites from `/tmp/opencode/verify` (waves 2–8, keyboard, no-JS, network, axe):
    0 console errors, 0 failed requests, 0 axe violations. These checks are evidence, not a
    WCAG certification.
  - Added `README.md`, font OFL license files, and `scripts/check-site.mjs`; no runtime
    dependency was added to the site.

### Wave 10 — Bilingual English/Bangla
- [x] Static Bangla page at `bn/index.html` with `lang="bn"`, localized title, description,
      Open Graph/Twitter metadata, and `og:locale=bn_BD` (`en_US` alternate on both pages).
- [x] Language control beside the theme toggle: **BN** on English, **EN** on Bangla, with a
      plain-link fallback that works without JavaScript.
- [x] Language persistence in `teknix-lang`; explicit `?lang=bn` / `?lang=en`; Bangladesh
      detection via `Asia/Dhaka` or `bn-BD`; bfcache-aware back/forward handling.
- [x] Bilingual runtime UI: product catalogue, automation flows, filter statuses, product
      modal, simulator, selected-topic badge, validation, draft preview/mailto, copy toasts,
      and Bangla numerals.
- [x] Self-hosted Noto Sans Bengali under the OFL, scoped to `html[lang="bn"]`; Latin faces
      still render product names, code, and email addresses. No runtime CDN.
- [x] Shared IDs, anchors, `data-topic` values, and form option values stay language-neutral,
      so routing, validation, and tests behave identically on both pages.
- [x] Canonical/`hreflang` tags are deliberately omitted: Lighthouse requires absolute URLs,
      and no production domain has been confirmed. Relative values would be invalid; the
      owner-input note covers adding them at launch.
- [x] Static checks extended for bilingual parity, Bangla asset paths, localized metadata,
      translated form honesty, UI string samples, and font scoping.
- [x] `README.md` and this plan document the language architecture, fallbacks, and limits.

Verification (2026-12-11):
- `npm run check`: **PASS — 82 checks, 0 failures, 5 owner-input warnings**.
- Bilingual Playwright suite: **74/74** checks. Covered English and Bangla routing, explicit
  `?lang`, stored-preference precedence, language switching, localized theme/menu labels,
  product modal, filters, simulator, topic preselection, form validation, mailto draft,
  clipboard toast, Bangla numerals, console cleanliness, and 8 viewport widths (320–1440)
  with no horizontal overflow.
- No-JS suite: **14/14** — both pages render with CSS, keep the `mailto:` fallback, hide the
  JS-only menu toggle, and the language link navigates normally.
- axe-core: **0 violations in 8 states** (English/Bangla × desktop light, desktop dark,
  mobile light, modal open).
- Network: English 7 requests, Bangla 8 (Bengali font only on the Bangla page); 0 external,
  0 failed, 0 4xx, 0 console errors.
- Lighthouse 12.8.2 (local static server, uncompressed):
  English mobile **95 / 100 / 100 / 100**, desktop **100 / 100 / 100 / 100**.
  Bangla mobile **88–89 / 100 / 100 / 100**, desktop **99 / 100 / 100 / 100**.
  Bangla mobile LCP 3.2–3.3 s under simulated slow 4G; this is the cost of the 107 KiB
  Bengali font. Runs vary under CPU throttling (one outlier measured 74); production
  compression and HTTP/2 should reduce the transfer delay. Subsetting further was rejected
  because visitors can type arbitrary Bangla text into the form, which must not lose glyphs.
- Visual review: Bangla hero, products, services, automation, work, contact, footer, modal,
  mobile, light, and dark states.

## 7. Test strategy

Structural / static:
- `npm run check` — required meta, exactly one h1, unique IDs, anchor targets, local asset references,
  no inline event handlers, no `target="_blank"` without `rel`, required form labels, image alt check.
- Bilingual parity — both documents exist with the right `lang`, localized title/description/OG/Twitter
  metadata, canonical/hreflang tags that are absent or absolute, shared IDs, identical topic/option
  values, resolvable `bn/` asset paths, Bangla form honesty, translated UI samples, and language
  persistence.

Browser (Playwright, run from `/tmp/opencode`, not shipped):
- Viewports: 320×800, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900.
- Assert `scrollWidth <= clientWidth` at every width.
- Console/page errors collected on load and during interactions.
- Theme toggle: light/dark persistence after reload.
- Mobile menu: open, Escape close, focus return, link close.
- Hero tabs: click + ArrowRight/ArrowLeft/Home/End.
- Product filters, work filters, automation presets: state and visible result.
- Product modal: open, Escape close, focus trap, focus restored.
- Form: empty submit focuses first error; invalid email error; valid submit builds a `mailto:` draft
  and shows the honest "nothing sent" status; copy inquiry works.
- Topic CTAs pre-select the correct option.
- Keyboard-only tab path through header, hero, products, contact.

Accessibility:
- axe-core scan in light and dark themes at mobile and desktop widths.
- Manual contrast spot checks for key token pairs.
- Reduced-motion emulation: no pulse animation, no smooth scroll.

Performance / build:
- Static server smoke test (`python3 -m http.server`).
- No runtime CDN requests.
- Lighthouse (if the local install permits) on desktop + mobile.
- Report exact commands and results; do not claim untested passes.

## 8. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Empty repo means no baseline tests | Static check script + Playwright harness; document that no pre-existing tests existed. |
| Contact details may be stale | Centralise in one config object and README; flag for owner confirmation. |
| Mailto has client/URL-length limits | Cap field lengths, include visible copy fallback; document real endpoint as the production upgrade. |
| Removing Tailwind CDN could lose visual fidelity | Authored tokens/classes mirror the reference palette, type, spacing, and components; visual screenshot comparison. |
| Over-redesign could lose identity | Keep brand mark, section order, dark/light concept, indigo/cyan palette, product names, and key CTAs. |
| Large single-page CSS becomes unmaintainable | Organise by tokens, base, layout, components, sections, utilities; keep names semantic. |
| Unverified claims slip back in | Content policy above + final grep/review for banned terms/domains. |

## 9. Definition of done checklist

- [x] All reference sections represented and reachable
- [x] No broken anchors, dead buttons, invalid product links, console errors
- [x] Mobile menu, theme toggle, tabs, filters, simulator, topic selection, form all tested
- [x] No horizontal overflow at 320px or listed widths
- [x] Keyboard-only path works; visible focus; Escape for drawer/modal
- [x] Light/dark contrast legible
- [x] Contact form honest; no fake submission
- [x] No fabricated claims/testimonials/metrics/legal details
- [x] Static check + browser checks run and reported
- [x] Plan updated; final summary lists known limitations and owner inputs

## 10. Final verification and hand-off

Commands used:

```bash
npm run check
node /tmp/opencode/verify/wave2.mjs   # header, theme, tabs, drawer
node /tmp/opencode/verify/wave3.mjs   # approach, products, modal
node /tmp/opencode/verify/wave4.mjs   # services
node /tmp/opencode/verify/wave5.mjs   # automation simulator
node /tmp/opencode/verify/wave6.mjs   # work filters and previews
node /tmp/opencode/verify/wave7.mjs   # contact form and mailto draft
node /tmp/opencode/verify/wave8-interactions.mjs
node /tmp/opencode/verify/wave8-axe.mjs
node /tmp/opencode/verify/wave8-final.mjs
node /tmp/opencode/verify/network-audit.mjs
node /tmp/opencode/verify/bilingual-test.mjs   # routing, persistence, both languages
node /tmp/opencode/verify/bilingual-nojs.mjs   # no-JS fallback in both languages
node /tmp/opencode/verify/bilingual-axe.mjs    # 8 light/dark/mobile/modal states
CHROME_PATH=/usr/bin/chromium npx lighthouse http://127.0.0.1:4173/ --output=json
CHROME_PATH=/usr/bin/chromium npx lighthouse http://127.0.0.1:4173/ --preset=desktop --output=json
CHROME_PATH=/usr/bin/chromium npx lighthouse http://127.0.0.1:4173/bn/ --output=json
CHROME_PATH=/usr/bin/chromium npx lighthouse http://127.0.0.1:4173/bn/ --preset=desktop --output=json
```

Results are recorded in the Wave 8, Wave 9, and Wave 10 checklists above. The site ships as
plain static files; the only required deployment step is serving the repository root
over HTTPS (HTTPS is required for the clipboard API where supported, with a manual
fallback otherwise).

### Owner inputs still required

- Confirm `hello@teknixinfosys.com` and “Dhaka, Bangladesh” are current public details.
- Supply the production domain for absolute canonical/`hreflang` and `og:url` values, plus an
  approved 1200×630 social image. Relative canonical/hreflang would be invalid, so they are
  omitted until then.
- Confirm TexRP, RenTEX, and StoreConnect public status/URLs; links currently route to the
  on-page contact section instead of invented product domains.
- Optional: a real inquiry endpoint and the privacy wording that goes with it. Until then the
  form only prepares a local email draft and never claims delivery.
- Approve any client names, screenshots, testimonials, metrics, or legal/company details before
  they are added; none are currently published.
- Provide a verified WhatsApp number if that channel should return.
- Have a Bangla speaker review tone and terminology; the translation follows the English
  meaning and uses common SaaS/technical loanwords where appropriate.

### Known limitations

- `mailto:` depends on the visitor having a configured email app; the copy fallback covers
  visitors without one.
- Automated axe/Lighthouse checks cannot certify WCAG conformance; a manual assistive-technology
  review is still recommended.
- Language auto-detection uses the `Asia/Dhaka` timezone or a `bn-BD` browser locale. A Bangla
  speaker outside Bangladesh sees English until they use the language switch; an explicit choice
  is then remembered.
- Lighthouse mobile performance measured 95 for English and 88–89 for Bangla under the simulated
  slow-4G profile; the remaining cost is mainly the render-blocking stylesheet and the 107 KiB
  Bengali font. Desktop measured 100 and 99.
- No analytics, cookie banner, CMS, or backend is included because none was requested or supplied.
