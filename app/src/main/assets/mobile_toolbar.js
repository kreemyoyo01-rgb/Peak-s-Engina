/* Peak's Engine v3.5.8 — Clean Non-Overlapping Coding Bar + Auto-Scroll Editor */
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
      ".ps-key-act{background:#0f172a;color:#38bdf8;border-color:#0ea5e9;font-size:11px;font-family:system-ui,sans-serif}",
      "#mathSynthFab{bottom:112px!important;left:10px!important;z-index:9975!important}",
      "#peakLabLangFab{bottom:112px!important;right:10px!important;z-index:9975!important}",
      "body.kb-open #mathSynthFab,body.kb-open #peakLabLangFab{opacity:0!important;pointer-events:none!important}",
      "body.kb-open textarea{min-height:140px!important;max-height:42vh!important;scroll-margin-bottom:130px!important}"
    ].join("\n");
    document.head.appendChild(style);

    const bar = document.createElement("div");
    bar.id = "peakSymBar";
    let lastInput = null;

    function focusEditorScroll(el) {
      if (!el) return;
      setTimeout(() => { try { el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {} }, 180);
    }

    document.addEventListener("focusin", (e) => {
      const t = e.target;
      if (t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && ["text","search","url","number"].includes(t.type)))) {
        lastInput = t;
        document.body.classList.add("kb-open");
        focusEditorScroll(t);
      }
    }, true);

    document.addEventListener("focusout", () => {
      setTimeout(() => {
        const ae = document.activeElement;
        if (!ae || (ae.tagName !== "TEXTAREA" && ae.tagName !== "INPUT")) document.body.classList.remove("kb-open");
      }, 150);
    }, true);

    function insertText(txt) {
      const el = lastInput || document.querySelector("textarea:not([readonly])");
      if (!el) return;
      el.focus();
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
      b.onmousedown = (ev) => ev.preventDefault(); b.onclick = a.fn;
      bar.appendChild(b);
    });

    ["{","}","(",")","[","]","<",">",";",":","=","==","!=","===","+","-","*","/","%","**","=>","->","&","&&","|","||","!","\"","'","`",",",".","_","$","#","@","\\","^","~","?"].forEach(sym => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ps-key"; b.textContent = sym;
      b.onmousedown = (ev) => ev.preventDefault(); b.onclick = () => insertText(sym);
      bar.appendChild(b);
    });

    document.body.appendChild(bar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initBar);
  else initBar();
})();