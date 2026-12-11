# TekNix InfoSys Ltd. — website

A static, dependency-free company website for **TekNix InfoSys Ltd.** It presents
the TexRP, RenTEX, and StoreConnect products, custom engineering services,
automation capabilities, and a contact path for project inquiries.

The site ships in **English** (`index.html`) and **Bangla** (`bn/index.html`) as
fully baked static pages, each with its own `lang` attribute, title, description,
and Open Graph/Twitter metadata. Bangla is the default for visitors detected in
Bangladesh; English is the default elsewhere. Canonical and `hreflang` links are
intentionally withheld until a production domain is confirmed, because those
values must be absolute URLs.

There is no framework, package install, build step, or runtime CDN. The site is
plain HTML, CSS, JavaScript, self-hosted WOFF2 fonts, and local brand assets.

## Run locally

```bash
npm run serve
# http://127.0.0.1:4173
```

Any static file server works. Serve the repository root so `index.html`,
`bn/index.html`, `assets/`, and the manifest keep their relative paths.

## Languages and routing

- The header language control sits beside the dark/light toggle: **BN** on the
  English page, **EN** on the Bangla page.
- A language choice is stored in `localStorage` under `teknix-lang` and wins on
  later visits. The theme preference is unchanged and stored under
  `teknix-theme`.
- A first visit to `/` with no stored choice redirects to `/bn/` when the
  browser locale is `bn-BD` or the timezone is `Asia/Dhaka`; all other visitors
  stay on the English page.
- `?lang=bn` on the root and `?lang=en` on the Bangla page force the requested
  language. The Bangla page never auto-redirects by itself.
- Back/forward navigation skips automatic detection when the page is restored
  from the bfcache, so history navigation is not hijacked.
- Both pages work without JavaScript: links, anchors, and the `mailto:` form
  stay usable, and the language switch is a plain link.
- Product names, anchor IDs, `data-topic` values, and form `option` values stay
  in English on both pages so routing and validation remain language-neutral.
  Only visible copy is translated.
- The install manifest is shared and launches from the site root. Its own
  metadata is English; after launch, the stored language preference or detection
  chooses the page.

## Checks

```bash
npm run check
```

`scripts/check-site.mjs` verifies metadata, landmarks, heading order, unique IDs,
in-page anchors, ARIA references, local asset and font paths, the web manifest and
icon dimensions, form labels, contact-form honesty, banned unverified claims,
JavaScript syntax, CSS brace balance, and asset sizes. It also checks bilingual
parity: both documents, `lang` attributes, localized title/description/OG/Twitter
metadata, absence or absolute validity of canonical/hreflang URLs, shared IDs,
language-neutral topic and option values, matching local asset paths under `bn/`,
Bangla form honesty, translated interface copy, and language persistence. It
exits non-zero on a failure and prints owner-input notes separately.

Browser checks were run separately with Playwright + axe-core against the static
server at eight viewport widths, in light and dark themes, in both languages, with
keyboard-only navigation, reduced-motion emulation, and JavaScript disabled.
Automated checks support accessibility work but do not certify WCAG conformance.

## Structure

```text
index.html                     English single-page site and inline SVG artwork
bn/index.html                  Bangla translation of the same page
assets/css/styles.css          Design tokens, themes, layout, components
assets/js/main.js              Bilingual UI strings, navigation, tabs, filters,
                               modal, simulator, form
assets/fonts/                  Self-hosted WOFF2 subsets (Latin + Bengali)
assets/fonts/licenses/         SIL Open Font License texts
assets/brand/                  Favicon and app icons
site.webmanifest               Install manifest (shared by both languages)
scripts/check-site.mjs         Static verification (npm run check)
AGENTS.md                      Agent entrypoint: rules, recipes, verification
docs/BUSINESS_CONTEXT.md       Positioning, products, services, buying model, claims
docs/ARCHITECTURE.md           Runtime, routing, CSS/JS architecture, a11y
docs/CODE_MAP.md               Compact section, selector, symbol and data lookup
WEBSITE_UPGRADE_PLAN.md        Audit, plan, wave log, verification notes
```

## Documentation for agents

Start with [`AGENTS.md`](AGENTS.md): it lists the source-of-truth files,
non-negotiables, change recipes, and the verification gate. [`docs/BUSINESS_CONTEXT.md`](docs/BUSINESS_CONTEXT.md)
explains the company, target segments, product portfolio, service lines, buying
model, tone, and which claims are verified. [`docs/CODE_MAP.md`](docs/CODE_MAP.md)
maps sections, CSS selectors, JavaScript symbols, and shared values to current
line landmarks so an agent can open only the relevant region. [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
covers the runtime model, language routing, responsive system, accessibility,
and deployment. `WEBSITE_UPGRADE_PLAN.md` is historical context, not the
current source of truth.

## Contact form behaviour

The page has no backend and makes no network request for inquiries.

- With JavaScript, **Prepare email draft** validates the fields and builds a
  `mailto:` draft in the visitor's email app. The page explicitly says
  **Nothing has been sent** and **Not sent**; only the visitor can send it.
- The draft can be copied as text, and the address can be copied independently.
- Without JavaScript, the form still falls back to a `mailto:` action with native
  browser validation. No success message is shown.
- Editing any field after a draft is prepared invalidates the previous draft.

Do not describe the form as delivered, submitted, or stored until a real endpoint
is integrated and tested.

## Content and accessibility notes

- Unverified metrics, client names, testimonials, awards, uptime/SLA claims,
  invented product domains, and the unnumbered WhatsApp launcher were removed.
- Work previews are labelled **Illustrative**; they are CSS mockups, not client
  screenshots or live products.
- The site supports light/dark themes with persistence, honours
  `prefers-reduced-motion`, has a skip link, visible focus, focus trapping in the
  product dialog, Escape handling for the dialog and mobile menu, keyboard tab
  semantics, and labelled form controls.
- The interface keeps the TekNix wordmark, indigo/cyan palette, product names,
  and primary information architecture in both languages.
- The Bangla page sets `lang="bn"` and uses self-hosted Noto Sans Bengali for
  Bangla text while Latin product names, code, and the email address keep the
  Latin font stack. Bangla numerals are used in counters, filters, and status
  messages.

## Owner inputs before launch

| Item | Current state | Needed |
| --- | --- | --- |
| Contact email / location | `hello@teknixinfosys.com`, “Dhaka, Bangladesh” | Confirm both are current and public |
| Canonical URL / `hreflang` | Omitted; relative URLs would be invalid | Production domain for absolute canonical and `hreflang` links |
| Social image / `og:image` | Omitted | Approved 1200×630 image |
| Product status and URLs | Descriptions only; links return to this page | Confirm live status, public URLs, or keep them as non-links |
| Inquiry delivery | `mailto:` draft only | Optional real endpoint + privacy wording |
| Legal pages | Not invented | Privacy/terms text if required by the business or host |
| Client evidence | Not used | Approved screenshots, names, or references |
| WhatsApp | Removed | A verified destination number |

## Fonts

Inter, Plus Jakarta Sans, JetBrains Mono, and Noto Sans Bengali are self-hosted
under the SIL Open Font License 1.1. License texts are in
`assets/fonts/licenses/`. The Bengali subset adds about 105 KiB and is only
requested by the Bangla page's font stack.
