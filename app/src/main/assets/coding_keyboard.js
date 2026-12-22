/* Peak's Engine v3.5.8 — Built-in Coding Keyboard */
(() => {
  "use strict";
  function initCodingKeyboard() {
    if (document.getElementById("peakCodeKb")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#peakCodeKb{position:fixed;left:0;right:0;bottom:0;z-index:10050;background:#070c18;border-top:1px solid #334155;padding:5px 4px 8px;display:none;flex-direction:column;gap:4px;user-select:none;-webkit-user-select:none;direction:ltr;box-shadow:0 -8px 24px rgba(0,0,0,.65)}",
      "#peakCodeKb.open{display:flex}",
      ".pkb-row{display:flex;gap:3px;justify-content:center;align-items:center;overflow-x:auto}",
      ".pkb-row::-webkit-scrollbar{display:none}",
      ".pkb-k{flex:1;min-width:26px;height:36px;background:#1e293b;color:#f1f5f9;border:1px solid #334155;border-radius:6px;font-family:monospace;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0 4px}",
      ".pkb-k:active{background:#38bdf8;color:#020617}",
      ".pkb-sym{background:#0f172a;color:#7dd3fc;border-color:#1e3a5f;height:30px;font-size:12px;flex:0 0 auto;min-width:30px;padding:0 7px}",
      ".pkb-fn{background:#0f172a;color:#38bdf8;border-color:#0284c7;font-family:system-ui,sans-serif;font-size:11px;flex:1.3}",
      ".pkb-wide{flex:3.2}",
      ".pkb-ok{background:#059669;color:#ecfdf5;border-color:#10b981;flex:1.4}",
      ".pkb-del{background:#450a0a;color:#fca5a5;border-color:#7f1d1d;flex:1.4}",
      "body.pkb-active{padding-bottom:255px!important}",
      "body.pkb-active #mathSynthFab,body.pkb-active #peakLabLangFab,body.pkb-active #peakSymBar{display:none!important}"
    ].join("\n");
    document.head.appendChild(style);

    const kb = document.createElement("div");
    kb.id = "peakCodeKb";
    document.body.appendChild(kb);

    let activeEl = null;
    let isShift = false;
    let useSystemKb = false;

    function scrollTarget(el) {
      if (!el) return;
      setTimeout(() => {
        try { el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
      }, 60);
    }

    function openKb(el) {
      if (!el || useSystemKb) return;
      activeEl = el;
      el.setAttribute("inputmode", "none");
      kb.classList.add("open");
      document.body.classList.add("pkb-active");
      scrollTarget(el);
    }

    function closeKb() {
      kb.classList.remove("open");
      document.body.classList.remove("pkb-active");
    }

    function insert(txt) {
      if (!activeEl) return;
      const s = typeof activeEl.selectionStart === "number" ? activeEl.selectionStart : activeEl.value.length;
      const e = typeof activeEl.selectionEnd === "number" ? activeEl.selectionEnd : activeEl.value.length;
      activeEl.value = activeEl.value.slice(0, s) + txt + activeEl.value.slice(e);
      activeEl.selectionStart = activeEl.selectionEnd = s + txt.length;
      activeEl.dispatchEvent(new Event("input", { bubbles: true }));
    }

    function backspace() {
      if (!activeEl) return;
      const s = activeEl.selectionStart || 0;
      const e = activeEl.selectionEnd || 0;
      if (s === e && s > 0) {
        activeEl.value = activeEl.value.slice(0, s - 1) + activeEl.value.slice(e);
        activeEl.selectionStart = activeEl.selectionEnd = s - 1;
      } else if (s !== e) {
        activeEl.value = activeEl.value.slice(0, s) + activeEl.value.slice(e);
        activeEl.selectionStart = activeEl.selectionEnd = s;
      }
      activeEl.dispatchEvent(new Event("input", { bubbles: true }));
    }

    function moveCursor(dir) {
      if (!activeEl) return;
      const p = activeEl.selectionStart || 0;
      if (dir === "left") activeEl.selectionStart = activeEl.selectionEnd = Math.max(0, p - 1);
      if (dir === "right") activeEl.selectionStart = activeEl.selectionEnd = Math.min(activeEl.value.length, p + 1);
    }

    function makeBtn(label, cls, onClick) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pkb-k " + (cls || "");
      b.textContent = label;
      b.onmousedown = (ev) => ev.preventDefault();
      b.ontouchstart = (ev) => { ev.preventDefault(); onClick(); };
      b.onclick = (ev) => { ev.preventDefault(); };
      return b;
    }

    function render() {
      kb.innerHTML = "";
      // صف الرموز السريع
      const rSym = document.createElement("div"); rSym.className = "pkb-row";
      ["{","}","(",")","[","]","<",">",";",":","=","==","!=","+","-","*","/","%","**","=>","\"","'","_","$","#","@",".",",","&","|","!"].forEach(s => {
        rSym.appendChild(makeBtn(s, "pkb-sym", () => insert(s)));
      });
      kb.appendChild(rSym);

      // صف الأرقام + الأسهم
      const rNum = document.createElement("div"); rNum.className = "pkb-row";
      ["1","2","3","4","5","6","7","8","9","0"].forEach(n => rNum.appendChild(makeBtn(n, "", () => insert(n))));
      rNum.appendChild(makeBtn("←", "pkb-fn", () => moveCursor("left")));
      rNum.appendChild(makeBtn("→", "pkb-fn", () => moveCursor("right")));
      kb.appendChild(rNum);

      const letters = [
        ["q","w","e","r","t","y","u","i","o","p"],
        ["a","s","d","f","g","h","j","k","l"],
        ["z","x","c","v","b","n","m"]
      ];
      letters.forEach((row, idx) => {
        const r = document.createElement("div"); r.className = "pkb-row";
        if (idx === 2) r.appendChild(makeBtn(isShift ? "⬆" : "⇧", "pkb-fn", () => { isShift = !isShift; render(); }));
        row.forEach(ch => {
          const out = isShift ? ch.toUpperCase() : ch;
          r.appendChild(makeBtn(out, "", () => { insert(out); if (isShift) { isShift = false; render(); } }));
        });
        if (idx === 2) r.appendChild(makeBtn("⌫", "pkb-del", backspace));
        kb.appendChild(r);
      });

      // الصف السفلي: Tab + تبديل لكيبورد النظام + مسافة + Enter + إخفاء
      const rBot = document.createElement("div"); rBot.className = "pkb-row";
      rBot.appendChild(makeBtn("Tab", "pkb-fn", () => insert("  ")));
      rBot.appendChild(makeBtn("ع/En", "pkb-fn", () => {
        useSystemKb = true;
        closeKb();
        if (activeEl) {
          activeEl.setAttribute("inputmode", "text");
          activeEl.blur();
          setTimeout(() => { activeEl.focus(); useSystemKb = false; }, 120);
        }
      }));
      rBot.appendChild(makeBtn("Space", "pkb-wide", () => insert(" ")));
      rBot.appendChild(makeBtn("↵", "pkb-ok", () => insert("\n")));
      rBot.appendChild(makeBtn("✕", "pkb-fn", closeKb));
      kb.appendChild(rBot);
    }

    render();

    document.addEventListener("focusin", (e) => {
      const t = e.target;
      if (t && t.tagName === "TEXTAREA" && !t.readOnly) {
        openKb(t);
      }
    }, true);

    document.addEventListener("touchstart", (e) => {
      const t = e.target;
      if (kb.classList.contains("open") && !kb.contains(t) && t !== activeEl && t.tagName !== "TEXTAREA") {
        closeKb();
      }
    }, { passive: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initCodingKeyboard);
  else initCodingKeyboard();
})();