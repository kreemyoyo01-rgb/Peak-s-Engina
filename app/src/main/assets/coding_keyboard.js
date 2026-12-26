/* Peak's Engine v3.6.5 — Docked Focus-Editor Above Keyboard (Zero Black-Screen Risk) */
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

      /* شريط علوي صغير يظهر فوق مربع الكود فقط أثناء الكتابة */
      "#pkbFocusBar{position:fixed;left:6px;right:6px;height:30px;z-index:2147482998;display:none;align-items:center;justify-content:space-between;background:#0f172a;border:1px solid #38bdf8;border-bottom:none;border-radius:8px 8px 0 0;padding:0 8px;color:#e2e8f0;font-family:system-ui,sans-serif;font-size:11.5px;direction:rtl;box-shadow:0 -4px 14px rgba(0,0,0,.7)}",
      "#pkbFocusBar.open{display:flex}",
      "#pkbFocusBar button{background:#1e293b;color:#7dd3fc;border:1px solid #0284c7;border-radius:5px;padding:2px 8px;font-size:10.5px;font-weight:700;cursor:pointer}",
      "body.pkb-active #mathSynthFab,body.pkb-active #peakLabLangFab{display:none!important}",
      ".pkb-hidden-nav{visibility:hidden!important;pointer-events:none!important}"
    ].join("\n");
    document.head.appendChild(style);

    const guard = document.createElement("div");
    guard.id = "pkbGuard";
    ["pointerdown","pointerup","touchstart","touchend","mousedown","mouseup","click"].forEach(evt => {
      guard.addEventListener(evt, (ev) => { ev.preventDefault(); ev.stopPropagation(); }, true);
    });
    document.body.appendChild(guard);

    const focusBar = document.createElement("div");
    focusBar.id = "pkbFocusBar";
    const barTitle = document.createElement("span");
    barTitle.textContent = "⌨ وضع الكتابة";
    const barBtns = document.createElement("div");
    barBtns.style.cssText = "display:flex;gap:6px;align-items:center";
    const sizeBtn = document.createElement("button");
    sizeBtn.type = "button";
    sizeBtn.textContent = "▲ كامل";
    const closeBarBtn = document.createElement("button");
    closeBarBtn.type = "button";
    closeBarBtn.textContent = "✕ إغلاق";
    closeBarBtn.style.cssText = "background:#450a0a;color:#fca5a5;border-color:#7f1d1d";
    barBtns.appendChild(sizeBtn);
    barBtns.appendChild(closeBarBtn);
    focusBar.appendChild(barTitle);
    focusBar.appendChild(barBtns);
    document.body.appendChild(focusBar);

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
      const els = document.querySelectorAll("nav, footer, div");
      for (const el of els) {
        const rect = el.getBoundingClientRect();
        if (rect.height > 95 || rect.height < 35) continue;
        if (rect.bottom < window.innerHeight - 15) continue;
        const txt = (el.textContent || "");
        if (txt.includes("الأكاديمية") && txt.includes("المحرر") && txt.includes("الرسم") && txt.includes("الصوت")) {
          const st = getComputedStyle(el);
          if (st.position === "fixed" || st.position === "sticky") {
            bottomNavEl = el;
            return el;
          }
        }
      }
      return null;
    }

    let activeEl = null, isShift = false, isArabic = false, __peArModePatched = true, preferSystem = false, blockGhostUntil = 0;
    let dockedEl = null, savedCssText = "", isExpanded = false;
    const letterBtns = [];

    function applyDock() {
      if (!activeEl) return;
      if (dockedEl && dockedEl !== activeEl) undockEditor();
      if (!dockedEl) {
        savedCssText = activeEl.style.cssText || "";
        dockedEl = activeEl;
      }
      const kbH = kb.classList.contains("open") ? (kb.offsetHeight || 285) : 0;
      const barH = 30;
      const topGap = isExpanded ? 10 : Math.min(185, Math.max(120, Math.round(window.innerHeight * 0.22)));
      const bottomGap = kbH + 4;

      activeEl.style.setProperty("position", "fixed", "important");
      activeEl.style.setProperty("left", "6px", "important");
      activeEl.style.setProperty("right", "6px", "important");
      activeEl.style.setProperty("top", (topGap + barH) + "px", "important");
      activeEl.style.setProperty("bottom", bottomGap + "px", "important");
      activeEl.style.setProperty("width", "calc(100vw - 12px)", "important");
      activeEl.style.setProperty("height", "auto", "important");
      activeEl.style.setProperty("min-height", "120px", "important");
      activeEl.style.setProperty("max-height", "none", "important");
      activeEl.style.setProperty("z-index", "2147482995", "important");
      activeEl.style.setProperty("background", "#090f1d", "important");
      activeEl.style.setProperty("color", "#f8fafc", "important");
      activeEl.style.setProperty("border", "1px solid #38bdf8", "important");
      activeEl.style.setProperty("border-radius", "0 0 8px 8px", "important");
      activeEl.style.setProperty("padding", "10px", "important");
      activeEl.style.setProperty("font-size", "13.5px", "important");
      activeEl.style.setProperty("line-height", "1.55", "important");
      activeEl.style.setProperty("box-sizing", "border-box", "important");
      activeEl.style.setProperty("box-shadow", "0 12px 32px rgba(0,0,0,.9)", "important");
      activeEl.style.setProperty("margin", "0", "important");
      activeEl.style.setProperty("overflow-y", "auto", "important");

      focusBar.style.top = topGap + "px";
      focusBar.classList.add("open");
      sizeBtn.textContent = isExpanded ? "▼ معاينة" : "▲ كامل";
    }

    function undockEditor() {
      focusBar.classList.remove("open");
      if (dockedEl) {
        dockedEl.style.cssText = savedCssText;
        dockedEl = null;
        savedCssText = "";
      }
    }

    sizeBtn.addEventListener("pointerdown", (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      isExpanded = !isExpanded;
      applyDock();
    });
    closeBarBtn.addEventListener("pointerdown", (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      closeAll();
    });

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
      setTimeout(applyDock, 20);
    }

    function switchToSystemKb() {
      if (!activeEl) return;
      preferSystem = true;
      blockGhostUntil = Date.now() + 280;
      kb.classList.remove("open");
      guard.classList.remove("open");
      undockEditor();
      document.body.classList.remove("pkb-active");
      const nav = findBottomNav();
      if (nav) nav.classList.remove("pkb-hidden-nav");
      activeEl.setAttribute("inputmode", "text");
      activeEl.focus();
      switchFab.classList.add("show");
    }

    function closeAll() {
      blockGhostUntil = Date.now() + 320;
      kb.classList.remove("open");
      guard.classList.remove("open");
      undockEditor();
      document.body.classList.remove("pkb-active");
      switchFab.classList.remove("show");
      const nav = findBottomNav();
      if (nav) nav.classList.remove("pkb-hidden-nav");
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

    const EN_ROWS = [["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l"],["z","x","c","v","b","n","m"]];
  const AR_ROWS = [["ض","ص","ث","ق","ف","غ","ع","ه","خ","ح","ج"],["ش","س","ي","ب","ل","ا","ت","ن","م","ك","ط"],["ئ","ء","ؤ","ر","لا","ى","ة","و","ز","ظ"]];
  const letterZone = document.createElement("div");
  letterZone.style.display = "contents";
  kb.appendChild(letterZone);
  let shiftBtn = null;

  function makeHoldDelBtn() {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pkb-key pkb-del";
    b.textContent = "⌫";
    let tDelay = null, tRep = null;
    const stop = () => {
      if (tDelay) { clearTimeout(tDelay); tDelay = null; }
      if (tRep) { clearInterval(tRep); tRep = null; }
    };
    b.addEventListener("pointerdown", (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      backspace();
      stop();
      tDelay = setTimeout(() => { tRep = setInterval(backspace, 55); }, 350);
    });
    ["pointerup","pointercancel","pointerleave","touchend","touchcancel"].forEach((e) => b.addEventListener(e, stop));
    return b;
  }

  function renderLetterRows() {
    letterZone.innerHTML = "";
    if (typeof letterItems !== "undefined" && Array.isArray(letterItems)) letterItems.length = 0;
    const rows = isArabic ? AR_ROWS : EN_ROWS;
    rows.forEach((row, idx) => {
      const r = document.createElement("div"); r.className = "pkb-row";
      if (idx === 2 && !isArabic) {
        shiftBtn = makeBtn("⇧", "pkb-fn", () => toggleShift(shiftBtn));
        r.appendChild(shiftBtn);
      }
      row.forEach(ch => {
        const b = makeBtn(ch, "", () => {
          const out = (!isArabic && isShift) ? ch.toUpperCase() : ch;
          insert(out);
          if (!isArabic && isShift && shiftBtn) toggleShift(shiftBtn);
        });
        if (!isArabic && typeof letterItems !== "undefined" && Array.isArray(letterItems)) letterItems.push({ el: b, ch });
        r.appendChild(b);
      });
      if (idx === 2) r.appendChild(makeHoldDelBtn());
      letterZone.appendChild(r);
    });
  }
  renderLetterRows();

    const rBot = document.createElement("div"); rBot.className = "pkb-row";
  const langToggleBtn = makeBtn("ع / EN", "pkb-fn", () => { isArabic = !isArabic; isShift = false; langToggleBtn.textContent = isArabic ? "EN / ع" : "ع / EN"; renderLetterRows(); });
  rBot.appendChild(langToggleBtn);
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