const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("pages use generated CSS and contain no executable inline JavaScript", () => {
  for (const page of ["index.html", "legal.html"]) {
    const html = read(page);
    assert.match(html, /assets\/css\/generated\/tailwind\.css/);
    assert.doesNotMatch(html, /tailwind-cdn\.js/);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/i);
    assert.doesNotMatch(html, /\son[a-z]+\s*=/i);
  }
});

test("translation policy permits only the supported presentation markup", () => {
  const policy = require(path.join(root, "assets/js/i18n/html-policy.js"));

  assert.equal(policy.isAllowedHtmlTranslation('<span class="text-gold">safe</span><br>'), true);
  assert.equal(policy.isAllowedHtmlTranslation('<a href="legal.html#privacy-policy" class="underline">safe</a>'), true);
  assert.equal(policy.isAllowedHtmlTranslation('<img src=x onerror="alert(1)">'), false);
  assert.equal(policy.isAllowedHtmlTranslation('<a href="https://evil.example">unsafe</a>'), false);
});

test("quick order warns before sending details to LINE", () => {
  assert.match(read("index.html"), /data-i18n="quick_order_privacy_notice"/);
});

test("generated CSS retains utility classes used only by the legal page", () => {
  assert.match(read("assets/css/generated/tailwind.css"), /\.max-w-6xl\{max-width:72rem\}/);
});

test("pages enforce a CSP that blocks inline and third-party scripts", () => {
  for (const page of ["index.html", "legal.html"]) {
    const csp = read(page).match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
    assert.ok(csp, `${page} has no CSP`);
    assert.match(csp, /script-src 'self'(;|$)/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /base-uri 'self'/);
  }
});
