(function () {
  const pageTitles = {
    th: "นโยบายและเงื่อนไขสำคัญก่อนสั่งซื้อ | ข้าวเม่าพรีเมี่ยม",
    en: "Privacy and Ordering Terms | Premium Khao Mao"
  };
  const pageDescriptions = {
    th: "นโยบายความเป็นส่วนตัวและเงื่อนไขการสั่งซื้อของข้าวเม่าพรีเมี่ยม",
    en: "Privacy policy and order terms for Premium Khao Mao."
  };
  const descriptionMeta = document.querySelector('meta[name="description"]');

  const applyLegalMeta = () => {
    const lang = typeof window.getCurrentLanguage === "function" ? window.getCurrentLanguage() : "th";
    document.title = pageTitles[lang] || pageTitles.th;
    descriptionMeta?.setAttribute("content", pageDescriptions[lang] || pageDescriptions.th);
  };

  document.addEventListener("DOMContentLoaded", applyLegalMeta);
  window.addEventListener("languagechange", applyLegalMeta);
})();
