# TekNix InfoSys Ltd. — website

A static, dependency-free company website for **TekNix InfoSys Ltd.** It presents
the TexRP, RenTEX, and StoreConnect products, custom engineering services,
automation capabilities, and a contact path for project inquiries.

There is no framework, package install, build step, or runtime CDN. The site is
plain HTML, CSS, JavaScript, self-hosted WOFF2 fonts, and local brand assets.

## Run locally

```bash
npm run serve
# http://127.0.0.1:4173
```

Any static file server works. Serve the repository root so `index.html`,
`assets/`, and the manifest keep their relative paths.

## Checks

```bash
npm run check
```

`scripts/check-site.mjs` verifies metadata, landmarks, heading order, unique IDs,
in-page anchors, ARIA references, local asset and font paths, the web manifest and
icon dimensions, form labels, contact-form honesty, banned unverified claims,
JavaScript syntax, CSS brace balance, and asset sizes. It exits non-zero on a
failure and prints owner-input notes separately.

Browser checks were run separately with Playwright + axe-core against the static
server at eight viewport widths, in light and dark themes, with keyboard-only
navigation, reduced-motion emulation, and JavaScript disabled. Automated checks
support accessibility work but do not certify WCAG conformance.

## Structure

```text
index.html                     Single-page site and inline SVG artwork
assets/css/styles.css          Design tokens, themes, layout, components
assets/js/main.js              Navigation, tabs, filters, modal, simulator, form
assets/fonts/                  Self-hosted WOFF2 subsets
assets/fonts/licenses/         SIL Open Font License texts
assets/brand/                  Favicon, app icons, web manifest
scripts/check-site.mjs         Static verification (npm run check)
WEBSITE_UPGRADE_PLAN.md        Audit, plan, wave log, verification notes
```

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
  and primary information architecture.

## Owner inputs before launch

| Item | Current state | Needed |
| --- | --- | --- |
| Contact email / location | `hello@teknixinfosys.com`, “Dhaka, Bangladesh” | Confirm both are current and public |
| Canonical URL / `og:url` | Omitted | Production domain |
| Social image / `og:image` | Omitted | Approved 1200×630 image |
| Product status and URLs | Descriptions only; links return to this page | Confirm live status, public URLs, or keep them as non-links |
| Inquiry delivery | `mailto:` draft only | Optional real endpoint + privacy wording |
| Legal pages | Not invented | Privacy/terms text if required by the business or host |
| Client evidence | Not used | Approved screenshots, names, or references |
| WhatsApp | Removed | A verified destination number |

## Fonts

Inter, Plus Jakarta Sans, and JetBrains Mono are self-hosted under the SIL Open
Font License 1.1. License texts are in `assets/fonts/licenses/`.
