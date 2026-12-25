/* Peak's Engine v3.6.0 — Old symbol bar removed */
(() => {
  "use strict";
  const style = document.createElement("style");
  style.textContent = [
    "#peakSymBar{display:none!important}",
    "#mathSynthFab{bottom:78px!important;left:10px!important;z-index:9975!important}",
    "#mathSynthFab{bottom:74px!important;left:8px!important;z-index:9975!important;padding:4px 9px!important;font-size:10px!important;opacity:.92}",
    "#peakLabLangFab{bottom:114px!important;right:8px!important;z-index:9975!important;padding:4px 9px!important;font-size:10px!important;opacity:.92}"
  ].join("\n");
  document.head.appendChild(style);
})();