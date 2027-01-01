# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Static, no-build-framework landing page for "ข้าวเม่าพรีเมียม" (Premium Khao Mao), a Thai dessert brand. Two HTML pages (`index.html`, `legal.html`), vanilla JS for interaction/i18n, Tailwind CSS. No bundler, no SPA framework, no backend — conversions happen via LINE/phone links.

## Commands

```bash
npm run build:tailwind    # compile Tailwind into assets/css/generated/tailwind.css (must be re-run and committed after changing classes or theme)
npm run watch:tailwind    # same, in watch mode
```

Run tests (there is no `npm test` script):

```bash
node --test tests/*.test.cjs                    # JS unit tests (Node built-in test runner)
powershell -File tests/corporate-visibility.test.ps1   # asserts corporate/B2B markup stays hidden
```

There is no dev server config in this repo — open `index.html`/`legal.html` directly in a browser, or serve the directory with any static file server.

## Architecture

### Tailwind is precompiled, and the generated CSS is committed

Both `index.html` and `legal.html` link `assets/css/generated/tailwind.css`, built by `npm run build:tailwind` from `assets/css/source/tailwind-input.css` with `config/tailwind.config.js`. The pages do not run Tailwind in the browser, and the CSP (`script-src 'self'`) forbids inline scripts.

- A new Tailwind class only takes effect after you rebuild and commit `tailwind.css`. The config scans `index.html`, `legal.html` and `assets/js/**/*.js`.
- Theme tokens (colors, fonts) live in `config/tailwind.config.js` only. There is no inline `tailwind.config` in the pages anymore.
- `assets/css/base/main.css` is the hand-written CSS (transitions/micro-animations) and is linked after the generated CSS.
- The vendored Tailwind browser build (`tailwind-cdn.js`) was removed; `tests/security-hardening.test.cjs` fails if a page references it again.

### Security guardrails (`tests/security-hardening.test.cjs`)

- Pages must have no executable inline `<script>` and no `on*=` attributes; JSON-LD is the only allowed inline script.
- Both pages carry a `Content-Security-Policy` meta tag.
- `data-i18n-html` values are only applied via `innerHTML` if `assets/js/i18n/html-policy.js` allows them (`<br>`, `<span class>`, and the privacy-policy `<a>`); anything else falls back to `textContent`.

### Script load order matters

`index.html` loads scripts in this order at the end of `<body>`:

```
assets/js/i18n/html-policy.js
assets/js/i18n/translations.js
assets/js/core/quick-order.js
assets/js/ui/custom-dropdown.js
assets/js/core/main.js
```

`legal.html` loads `html-policy.js`, `translations.js`, then `assets/js/core/legal-page.js`.

`quick-order.js` and `custom-dropdown.js` are UMD modules (`(function(global, factory) {...})`) so they work both as browser globals and via `require()` in the Node test suite with no build step.

### i18n is split across two places, not one

- `assets/js/i18n/translations.js` holds only **UI chrome strings** (nav labels, buttons, meta tags, CTAs) in `textTranslations.th` / `.en`, applied to elements via `data-i18n*` attributes. It exposes `window.setLanguage`, `window.getCurrentLanguage`, persists the choice to `localStorage["preferredLanguage"]`, and dispatches a `languagechange` window event on change.
- `assets/js/core/main.js` separately holds `LOCALIZED_CONTENT.th` / `.en` — the actual **products, customer reviews, and FAQ content** — and re-renders them (`renderProducts`, `renderReviews`, `renderFAQs`) on `DOMContentLoaded` and on the `languagechange` event.

When asked to edit copy, check both files depending on whether it's chrome text or product/review/FAQ content.

### Corporate/B2B section is intentionally hidden, not removed

The Corporate section, its Gift Set CTA, and its footer link are still fully implemented but hidden with Tailwind's `hidden` class (see `docs/superpowers/plans/2026-07-26-hide-corporate.md`). `tests/corporate-visibility.test.ps1` guards against accidentally un-hiding or deleting these entry points — do not remove the `hidden` class or the markup without checking with the user first.

### Quick order form (`quick-order.js`)

Pure, side-effect-free, unit-tested logic for the LINE quick-order form: `validateQuickOrder`, `buildLineMessage`, `buildLineUrl`, `formatDeliveryDate`. Wiring (DOM events, custom dropdown init) lives in `main.js` (`initQuickOrderForm` and friends). Keep new validation/message-building logic in `quick-order.js` so it stays testable without a DOM.

### `docs/superpowers/`

Past feature work in this repo was done via the Superpowers skill workflow — each feature has a plan under `docs/superpowers/plans/` and a design spec under `docs/superpowers/specs/`, named `YYYY-MM-DD-<feature>.md`. Check there for prior art/rationale before re-planning a feature that touches existing behavior (quick order form, custom dropdown, corporate hiding, Facebook placeholder, i18n).

### Content editing quick reference

- UI chrome copy (nav, buttons, meta): `assets/js/i18n/translations.js`
- Product/review/FAQ copy: `LOCALIZED_CONTENT` in `assets/js/core/main.js`
- Theme colors/fonts: `config/tailwind.config.js`, then `npm run build:tailwind`
- Product/brand images: `assets/images/` — keep existing naming convention and watch file size
