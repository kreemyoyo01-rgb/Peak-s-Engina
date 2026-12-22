/* Peak's Engine v3.5.9 — Lightweight Full-Visible Symbol Bar (No Scroll) */
(() => {
  "use strict";
  function initBar() {
    if (document.getElementById("peakSymBar")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#peakSymBar{position:fixed;left:0;right:0;bottom:62px;z-index:9980;background:#0b1120;border-top:1px solid #334155;border-bottom:1px solid #1e293b;padding:4px 4px;display:flex;flex-wrap:wrap;gap:3px;justify-content:center;align-items:center;direction:ltr}",
      ".ps-key{flex:0 0 auto;min-width:26px;height:25px;padding:0 6px;background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:5px;font-family:monospace;font-size:11.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}",
      ".ps-key:active{background:#38bdf8;color:#020617}",
      ".ps-key-act{background:#0f172a;color:#38bdf8;border-color:#0ea5e9;font-size:10px;font-family:system-ui,sans-serif}",
      "#mathSynthFab{bottom:124px!important;left:10px!important;z-index:9975!important}",
      "#peakLabLangFab{bottom:124px!important;right:10px!important;z-index:9975!important}"
    ].join("\n");
    document.head.appendChild(style);

    const bar = document.createElement("div");
    bar.id = "peakSymBar";
    let lastInput = null;

    document.addEventListener("focusin", (e) => {
      const t = e.target;
      if (t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && ["text","search","url","number"].includes(t.type)))) {
        lastInput = t;
      }
    }, true);

    function insertText(txt) {
      const el = lastInput || document.querySelector("textarea:not([readonly])");
      if (!el) return;
      const s = typeof el.selectionStart === "number" ? el.selectionStart : el.value.length;
      const e = typeof el.selectionEnd === "number" ? el.selectionEnd : el.value.length;
      el.value = el.value.slice(0, s) + txt + el.value.slice(e);
      el.selectionStart = el.selectionEnd = s + txt.length;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }

    [
      { label: "Tab", fn: () => insertText("  ") },
      { label: "نسخ", fn: () => { if (lastInput && navigator.clipboard) navigator.clipboard.writeText(lastInput.value).catch(()=>{}); } },
      { label: "لصق", fn: async () => { try { const t = await navigator.clipboard.readText(); if (t) insertText(t); } catch (_) {} } },
      { label: "مسح", fn: () => { if (lastInput) { lastInput.value = ""; lastInput.dispatchEvent(new Event("input", { bubbles: true })); } } }
    ].forEach(a => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ps-key ps-key-act"; b.textContent = a.label;
      b.addEventListener("pointerdown", (ev) => { ev.preventDefault(); a.fn(); });
      bar.appendChild(b);
    });

    ["{","}","(",")","[","]","<",">",";",":","=","==","!=","+","-","*","/","%","**","=>","&","|","!","\"","'",",",".","_","$","#","@","^","?"].forEach(sym => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ps-key"; b.textContent = sym;
      b.addEventListener("pointerdown", (ev) => { ev.preventDefault(); insertText(sym); });
      bar.appendChild(b);
    });

    document.body.appendChild(bar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initBar);
  else initBar();
})();