/* Peak's Engine v3.5.5 — Universal Coding Symbol Bar Docked Above Keyboard */
(() => {
  "use strict";
  function initBar() {
    if (document.getElementById("peakSymBar")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#peakSymBar{position:fixed;left:0;right:0;bottom:62px;z-index:9980;background:#0b1120;border-top:1px solid #334155;border-bottom:1px solid #1e293b;padding:5px 6px;display:flex;gap:5px;overflow-x:auto;-webkit-overflow-scrolling:touch;align-items:center;direction:ltr;box-shadow:0 -4px 12px rgba(0,0,0,.45)}",
      "#peakSymBar::-webkit-scrollbar{display:none}",
      ".ps-key{flex:0 0 auto;min-width:34px;height:32px;padding:0 9px;background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:7px;font-family:monospace;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}",
      ".ps-key:active{background:#38bdf8;color:#020617}",
      ".ps-key-act{background:#0f172a;color:#38bdf8;border-color:#0ea5e9;font-size:11px;font-family:system-ui,sans-serif}"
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
      el.focus();
      const s = typeof el.selectionStart === "number" ? el.selectionStart : el.value.length;
      const e = typeof el.selectionEnd === "number" ? el.selectionEnd : el.value.length;
      el.value = el.value.slice(0, s) + txt + el.value.slice(e);
      const pos = s + txt.length;
      el.selectionStart = el.selectionEnd = pos;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }

    const actions = [
      { label: "Tab", fn: () => insertText("  ") },
      { label: "نسخ", fn: () => { if (lastInput) { navigator.clipboard && navigator.clipboard.writeText(lastInput.value).catch(()=>{}); } } },
      { label: "لصق", fn: async () => { try { const t = await navigator.clipboard.readText(); if (t) insertText(t); } catch (_) {} } },
      { label: "مسح", fn: () => { const el = lastInput; if (el) { el.value = ""; el.dispatchEvent(new Event("input", { bubbles: true })); } } }
    ];
    actions.forEach(a => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ps-key ps-key-act"; b.textContent = a.label;
      b.onmousedown = (ev) => ev.preventDefault();
      b.onclick = a.fn;
      bar.appendChild(b);
    });

    const symbols = [
      "{","}","(",")","[","]","<",">",";",":","=","==","!=","===",
      "+","-","*","/","%","**","=>","->","&","&&","|","||","!",
      "\"","'","`",",",".","_","$","#","@","\\","^","~","?"
    ];
    symbols.forEach(sym => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ps-key"; b.textContent = sym;
      b.onmousedown = (ev) => ev.preventDefault();
      b.onclick = () => insertText(sym);
      bar.appendChild(b);
    });

    document.body.appendChild(bar);

    // تثبيت الشريط فوق الكيبورد تلقائياً باستخدام visualViewport
    function syncPosition() {
      const vv = window.visualViewport;
      if (!vv) { bar.style.bottom = "62px"; return; }
      const kbHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      bar.style.bottom = kbHeight > 80 ? (kbHeight + 2) + "px" : "62px";
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", syncPosition);
      window.visualViewport.addEventListener("scroll", syncPosition);
    }
    window.addEventListener("resize", syncPosition);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initBar);
  else initBar();
})();