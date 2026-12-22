/* Peak's Engine v3.6.2 — Full-Space Code Editor + Hide Output & Dead Gap While Typing */
(() => {
  "use strict";
  function initCodingKeyboard() {
    if (document.getElementById("peakCodeKb")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#peakCodeKb{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#070c18;border-top:2px solid #334155;padding:5px 3px 8px;display:none;flex-direction:column;gap:3px;user-select:none;-webkit-user-select:none;direction:ltr;box-shadow:0 -10px 28px rgba(0,0,0,.85);touch-action:none}",
      "#peakCodeKb.open{display:flex}",
      "#pkbGuard{position:fixed;left:0;right:0;bottom:0;height:280px;z-index:2147482990;display:none;background:transparent;pointer-events:auto}",
      "#pkbGuard.open{display:block}",
      ".pkb-row{display:flex;gap:2.5px;justify-content:center;align-items:center;flex-wrap:nowrap}",
      ".pkb-k{flex:1;min-width:0;height:34px;background:#1e293b;color:#f1f5f9;border:1px solid #334155;border-radius:5px;font-family:monospace;font-size:12.5px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0 1px;touch-action:manipulation}",
      ".pkb-k:active{background:#38bdf8;color:#020617}",
      ".pkb-sym{background:#0f172a;color:#7dd3fc;border-color:#1e3a5f;height:26px;font-size:11px;font-weight:700}",
      ".pkb-fn{background:#0f172a;color:#38bdf8;border-color:#0284c7;font-family:system-ui,sans-serif;font-size:10.5px;flex:1.25}",
      ".pkb-wide{flex:3.2}",
      ".pkb-ok{background:#059669;color:#ecfdf5;border-color:#10b981;flex:1.35}",
      ".pkb-del{background:#450a0a;color:#fca5a5;border-color:#7f1d1d;flex:1.35}",
      "#pkbToggleFab{position:fixed;right:10px;bottom:76px;z-index:2147483010;background:#0ea5e9;color:#020617;border:none;border-radius:999px;padding:7px 12px;font-size:11px;font-weight:800;display:none;box-shadow:0 4px 12px rgba(0,0,0,.5);cursor:pointer}",
      "#pkbToggleFab.show{display:block}",
      /* إلغاء المساحة الفاضية وتكبير مربع الكود لأقصى ارتفاع ممكن فوق الكيبورد */
      "body.pkb-active{padding-bottom:0!important;margin-bottom:0!important}",
      "body.pkb-active textarea{min-height:42vh!important;height:44vh!important;max-height:58vh!important;font-size:13.5px!important;line-height:1.5!important;margin-bottom:260px!important}",
      ".pkb-hidden-old{display:none!important}",
      ".pkb-hidden-nav{visibility:hidden!important;pointer-events:none!important}",
      ".pkb-hidden-out{display:none!important}"
    ].join("\n");
    document.head.appendChild(style);

    const guard = document.createElement("div");
    guard.id = "pkbGuard";
    ["pointerdown","pointerup","touchstart","touchend","mousedown","mouseup","click"].forEach(evt => {
      guard.addEventListener(evt, (ev) => { ev.preventDefault(); ev.stopPropagation(); }, true);
    });
    document.body.appendChild(guard);

    const kb = document.createElement("div");
    kb.id = "peakCodeKb";
    ["pointerdown","pointerup","touchstart","touchend","mousedown","mouseup","click"].forEach(evt => {
      kb.addEventListener(evt, (ev) => { ev.stopPropagation(); }, false);
    });
    document.body.appendChild(kb);

    const switchFab = document.createElement("button");
    switchFab.type = "button";
    switchFab.id = "pkbToggleFab";
    switchFab.textContent = "⌨ كود";
    document.body.appendChild(switchFab);

    let bottomNavEl = null;
    function findBottomNav() {
      if (bottomNavEl && document.body.contains(bottomNavEl)) return bottomNavEl;
      const els = document.querySelectorAll("div, nav, footer, section");
      for (const el of els) {
        const txt = (el.textContent || "").trim();
        if (txt.includes("الأكاديمية") && txt.includes("المحرر") && txt.includes("الرسم") && txt.includes("الصوت")) {
          const st = getComputedStyle(el);
          if (st.position === "fixed" || st.position === "sticky" || el.getBoundingClientRect().bottom > window.innerHeight - 10) {
            bottomNavEl = el;
            return el;
          }
        }
      }
      return null;
    }

    // إخفاء قسم "المخرجات (جاهز)" مؤقتاً وقت الكتابة حتى لا يحتل مساحة مربع الكود
    function toggleOutputPanels(hide) {
      const els = document.querySelectorAll("div, section");
      for (const el of els) {
        if (el.id === "peakCodeKb" || kb.contains(el)) continue;
        const txt = (el.textContent || "").trim();
        if ((txt.startsWith("المخرجات") || txt.includes("المخرجات (جاهز)")) && el.children.length <= 6 && txt.length < 300) {
          if (hide) el.classList.add("pkb-hidden-out");
          else el.classList.remove("pkb-hidden-out");
        }
      }
    }

    function hideOldSymbolBars() {
      const els = document.querySelectorAll("div");
      for (const el of els) {
        if (el.id === "peakCodeKb" || kb.contains(el)) continue;
        const txt = (el.textContent || "").replace(/\s+/g, "");
        if (txt.includes("{}()[]<>") || (txt.startsWith("{}()") && txt.includes(";:") && el.children.length >= 6)) {
          el.classList.add("pkb-hidden-old");
        }
      }
    }
    setTimeout(hideOldSymbolBars, 300);
    setTimeout(hideOldSymbolBars, 1200);

    let activeEl = null, isShift = false, preferSystem = false, blockGhostUntil = 0;
    const letterBtns = [];

    document.addEventListener("click", (ev) => {
      if (Date.now() < blockGhostUntil) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    }, true);

    function openCodeKb(el) {
      if (!el) return;
      activeEl = el; preferSystem = false;
      switchFab.classList.remove("show");
      el.setAttribute("inputmode", "none");
      kb.classList.add("open");
      guard.classList.add("open");
      document.body.classList.add("pkb-active");
      const nav = findBottomNav();
      if (nav) nav.classList.add("pkb-hidden-nav");
      hideOldSymbolBars();
      toggleOutputPanels(true);
    }

    function switchToSystemKb() {
      if (!activeEl) return;
      preferSystem = true;
      blockGhostUntil = Date.now() + 280;
      kb.classList.remove("open");
      guard.classList.remove("open");
      document.body.classList.remove("pkb-active");
      const nav = findBottomNav();
      if (nav) nav.classList.remove("pkb-hidden-nav");
      toggleOutputPanels(false);
      activeEl.setAttribute("inputmode", "text");
      activeEl.focus();
      switchFab.classList.add("show");
    }

    function closeAll() {
      blockGhostUntil = Date.now() + 320;
      kb.classList.remove("open");
      guard.classList.remove("open");
      document.body.classList.remove("pkb-active");
      switchFab.classList.remove("show");
      const nav = findBottomNav();
      if (nav) nav.classList.remove("pkb-hidden-nav");
      toggleOutputPanels(false);
      if (activeEl) activeEl.blur();
    }

    switchFab.addEventListener("pointerdown", (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      if (activeEl) { openCodeKb(activeEl); activeEl.focus(); }
    });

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
      const s = activeEl.selectionStart || 0, e = activeEl.selectionEnd || 0;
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
      activeEl.selectionStart = activeEl.selectionEnd = dir === "left" ? Math.max(0, p - 1) : Math.min(activeEl.value.length, p + 1);
    }
    function toggleShift(btn) {
      isShift = !isShift;
      btn.textContent = isShift ? "⬆" : "⇧";
      for (let i = 0; i < letterBtns.length; i++) {
        const item = letterBtns[i];
        item.el.textContent = isShift ? item.ch.toUpperCase() : item.ch;
      }
    }
    function makeBtn(label, cls, onPress) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pkb-k " + (cls || "");
      b.textContent = label;
      b.addEventListener("pointerdown", (ev) => { ev.preventDefault(); ev.stopPropagation(); onPress(); });
      b.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); });
      return b;
    }

    const symRow1 = document.createElement("div"); symRow1.className = "pkb-row";
    ["{","}","(",")","[","]","<",">",";",":","=","==","!="].forEach(s => symRow1.appendChild(makeBtn(s, "pkb-sym", () => insert(s))));
    kb.appendChild(symRow1);

    const symRow2 = document.createElement("div"); symRow2.className = "pkb-row";
    ["+","-","*","/","%","**","=>","\"","'","_","$","#","@",",",".","&","|","!"].forEach(s => symRow2.appendChild(makeBtn(s, "pkb-sym", () => insert(s))));
    kb.appendChild(symRow2);

    const rNum = document.createElement("div"); rNum.className = "pkb-row";
    ["1","2","3","4","5","6","7","8","9","0"].forEach(n => rNum.appendChild(makeBtn(n, "", () => insert(n))));
    rNum.appendChild(makeBtn("←", "pkb-fn", () => moveCursor("left")));
    rNum.appendChild(makeBtn("→", "pkb-fn", () => moveCursor("right")));
    kb.appendChild(rNum);

    let shiftBtn = null;
    [["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l"],["z","x","c","v","b","n","m"]].forEach((row, idx) => {
      const r = document.createElement("div"); r.className = "pkb-row";
      if (idx === 2) { shiftBtn = makeBtn("⇧", "pkb-fn", () => toggleShift(shiftBtn)); r.appendChild(shiftBtn); }
      row.forEach(ch => {
        const b = makeBtn(ch, "", () => { insert(isShift ? ch.toUpperCase() : ch); if (isShift && shiftBtn) toggleShift(shiftBtn); });
        letterBtns.push({ el: b, ch });
        r.appendChild(b);
      });
      if (idx === 2) r.appendChild(makeBtn("⌫", "pkb-del", backspace));
      kb.appendChild(r);
    });

    const rBot = document.createElement("div"); rBot.className = "pkb-row";
    rBot.appendChild(makeBtn("Tab", "pkb-fn", () => insert("  ")));
    rBot.appendChild(makeBtn("ع/En", "pkb-fn", switchToSystemKb));
    rBot.appendChild(makeBtn("Space", "pkb-wide", () => insert(" ")));
    rBot.appendChild(makeBtn("↵", "pkb-ok", () => insert("\n")));
    rBot.appendChild(makeBtn("✕", "pkb-fn", closeAll));
    kb.appendChild(rBot);

    document.addEventListener("focusin", (e) => {
      const t = e.target;
      if (t && t.tagName === "TEXTAREA" && !t.readOnly) {
        activeEl = t;
        if (!preferSystem) openCodeKb(t);
        else switchFab.classList.add("show");
      }
    }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initCodingKeyboard);
  else initCodingKeyboard();
})();