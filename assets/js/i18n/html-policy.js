(function (global, factory) {
  const api = factory();

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  global.PremiumKhaoMaoHtmlPolicy = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const CLASS_VALUE = "[A-Za-z0-9_\\-\\/:\\[\\] ]+";
  const allowedTag = new RegExp(
    `^(?:<br\\s*\\/?>|</span>|<span class="${CLASS_VALUE}">|</a>|<a href="legal\\.html#privacy-policy" class="${CLASS_VALUE}">)$`
  );

  const isAllowedHtmlTranslation = (value) => {
    if (typeof value !== "string") return false;

    const tagPattern = /<[^>]*>/g;
    let cursor = 0;
    let match;

    while ((match = tagPattern.exec(value))) {
      if (value.slice(cursor, match.index).includes("<") || !allowedTag.test(match[0])) {
        return false;
      }
      cursor = match.index + match[0].length;
    }

    return !value.slice(cursor).includes("<");
  };

  return { isAllowedHtmlTranslation };
});
