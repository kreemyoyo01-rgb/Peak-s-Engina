/* Peak's Engine v3.6.0 — Old symbol bar removed (replaced by built-in keyboard) */
(() => {
  "use strict";
  const style = document.createElement("style");
  style.textContent = [
    "#peakSymBar{display:none!important}",
    "#mathSynthFab{bottom:78px!important;left:10px!important;z-index:9975!important}",
    "#peakLabLangFab{bottom:78px!important;right:10px!important;z-index:9975!important}"
  ].join("\n");
  document.head.appendChild(style);
})();