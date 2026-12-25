/* Peak's Engine v3.5.5 — Language Switcher for Audio, Games & Draw Labs */
(() => {
  "use strict";
  function initLabsLang() {
    if (document.getElementById("peakLabLangFab")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "peakLabLangFab";
    btn.style.cssText = "position:fixed;right:12px;bottom:78px;z-index:9990;background:#1e293b;color:#38bdf8;border:1px solid #0ea5e9;border-radius:999px;padding:7px 11px;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)";
    btn.textContent = "🌐 اللغة: JS";
    document.body.appendChild(btn);

    const langs = [
      { id: "js", label: "JS" },
      { id: "python", label: "Python" },
      { id: "lua", label: "Lua" }
    ];
    let cur = 0;

    btn.onclick = () => {
      cur = (cur + 1) % langs.length;
      const chosen = langs[cur];
      btn.textContent = "🌐 اللغة: " + chosen.label;
      window.__peakLabLang = chosen.id;
      // تحديث أي قائمة اختيار لغة موجودة في الصفحة تلقائياً
      (document.querySelector(".view.active")?document.querySelector(".view.active").querySelectorAll("select"):[]).forEach(sel => {
        const hasOpt = Array.from(sel.options).some(o => o.value.toLowerCase().includes(chosen.id));
        if (hasOpt) {
          const match = Array.from(sel.options).find(o => o.value.toLowerCase().includes(chosen.id));
          if (match) {
            sel.value = match.value;
            sel.dispatchEvent(new Event("change", { bubbles: true }));
          }
        }
      });
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initLabsLang);
  else initLabsLang();
})();