/* Peak's Engine v3.6.0 — Zero-Lag Coding Keyboard (No Click-Through + Large Editor) */
(() => {
  "use strict";
  function initCodingKeyboard() {
    if (document.getElementById("peakCodeKb")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#peakCodeKb{position:fixed;left:0;right:0;bottom:0;z-index:20000;background:#070c18;border-top:2px solid #334155;padding:5px 3px 8px;display:none;flex-direction:column;gap:3px;user-select:none;-webkit-user-select:none;direction:ltr;box-shadow:0 -10px 28px rgba(0,0,0,.78);touch-action:none}",
      "#peakCodeKb.open{display:flex}",
      ".pkb-row{display:flex;gap:2.5px;justify-content:center;align-items:center;flex-wrap:nowrap}",
      ".pkb-k{flex:1;min-width:0;height:33px;background:#1e293b;color:#f1f5f9;border:1px solid #334155;border-radius:5px;font-family:monospace;font-size:12.5px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0 1px;touch-action:manipulation}",
      ".pkb-k:active{background:#38bdf8;color:#020617}",
      ".pkb-sym{background:#0f172a;color:#7dd3fc;border-color:#1e3a5f;height:26px;font-size:11px;font-weight:700}",
      ".pkb-fn{background:#0f172a;color:#38bdf8;border-color:#0284c7;font-family:system-ui,sans-serif;font-size:10.5px;flex:1.25}",
      ".pkb-wide{flex:3.2}",
      ".pkb-ok{background:#059669;color:#ecfdf5;border-color:#10b981;flex:1.35}",
      ".pkb-del{background:#450a0a;color:#fca5a5;border-color:#7f1d1d;flex:1.35}",
      "#pkbToggleFab{position:fixed;right:10px;bottom:72px;z-index:20010;background:#0ea5e9;color:#020617;border:none;border-radius:999px;padding:7px 12px;font-size:11px;font-weight:800;display:none;box-shadow:0 4px 12px rgba(0,0,0,.5);cursor:pointer}",
      "#pkbToggleFab.show{display:block}",
      /* تكبير مربع الكود ومنع أي شريط من حجبه وقت الكتابة */
      "body.pkb-active{padding-bottom:275px!important}",
      "body.pkb-active textarea{min-height:215px!important;height:36vh!important;max-height:48vh!important;font-size:13.5px!important;line-height:1.5!important}",
      "body.pkb-active #mathSynthFab,body.pkb-active #peakLabLangFab,body.pkb-active #peakSymBar{display:none!important}",
      "body.pkb-active nav,body.pkb-active .bottom-nav,body.pkb-active [class*='tab-bar'],body.pkb-active [class*='bottomNav']{pointer-events:none!important;opacity:0!important}"
    ].join("\n");
    document.head.appendChild(style);

    const kb = document.createElement("div");
    kb.id = "peakCodeKb";
    // منع أي ضغطة على خلفية الكيبورد من الوصول للعناصر اللي تحته
    ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "click"].forEach(evt => {
      kb.addEventListener(evt, (ev) => {
        ev.stopPropagation();
      }, false);
    });
    document.body.appendChild(kb);

    const switchFab = document.createElement("button");
    switchFab.type = "button";
    switchFab.id = "pkbToggleFab";
    switchFab.textContent = "⌨ كود";
    document.body.appendChild(switchFab);

    let activeEl = null;
    let isShift = false;
    let preferSystem = false;
    const letterBtns = [];

    function openCodeKb(el) {
      if (!el) return;
      activeEl = el;
      preferSystem = false;
      switchFab.classList.remove("show");
      el.setAttribute("inputmode", "none");
      kb.classList.add("open");
      document.body.classList.add("pkb-active");
    }

    function switchToSystemKb() {
      if (!activeEl) return;
      preferSystem = true;
      kb.classList.remove("open");
      document.body.classList.remove("pkb-active");
      activeEl.setAttribute("inputmode", "text");
      activeEl.focus();
      switchFab.classList.add("show");
    }

    function closeAll() {
      kb.classList.remove("open");
      document.body.classList.remove("pkb-active");
      switchFab.classList.remove("show");
      if (activeEl) activeEl.blur();
    }

    switchFab.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (activeEl) {
        openCodeKb(activeEl);
        activeEl.focus();
      }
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
      activeEl.selectionStart = activeEl.selectionEnd = dir === "left"
        ? Math.max(0, p - 1)
        : Math.min(activeEl.value.length, p + 1);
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
      b.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        onPress();
      });
      b.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      return b;
    }

    // صفّان ثابتان لكل الرموز البرمجية (بدون سكرول)
    const symRow1 = document.createElement("div"); symRow1.className = "pkb-row";
    ["{","}","(",")","[","]","<",">",";",":","=","==","!="].forEach(s => {
      symRow1.appendChild(makeBtn(s, "pkb-sym", () => insert(s)));
    });
    kb.appendChild(symRow1);

    const symRow2 = document.createElement("div"); symRow2.className = "pkb-row";
    ["+","-","*","/","%","**","=>","\"","'","_","$","#","@",",",".","&","|","!"].forEach(s => {
      symRow2.appendChild(makeBtn(s, "pkb-sym", () => insert(s)));
    });
    kb.appendChild(symRow2);

    const rNum = document.createElement("div"); rNum.className = "pkb-row";
    ["1","2","3","4","5","6","7","8","9","0"].forEach(n => rNum.appendChild(makeBtn(n, "", () => insert(n))));
    rNum.appendChild(makeBtn("←", "pkb-fn", () => moveCursor("left")));
    rNum.appendChild(makeBtn("→", "pkb-fn", () => moveCursor("right")));
    kb.appendChild(rNum);

    let shiftBtn = null;
    const rows = [
      ["q","w","e","r","t","y","u","i","o","p"],
      ["a","s","d","f","g","h","j","k","l"],
      ["z","x","c","v","b","n","m"]
    ];
    rows.forEach((row, idx) => {
      const r = document.createElement("div"); r.className = "pkb-row";
      if (idx === 2) {
        shiftBtn = makeBtn("⇧", "pkb-fn", () => toggleShift(shiftBtn));
        r.appendChild(shiftBtn);
      }
      row.forEach(ch => {
        const b = makeBtn(ch, "", () => {
          insert(isShift ? ch.toUpperCase() : ch);
          if (isShift && shiftBtn) toggleShift(shiftBtn);
        });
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