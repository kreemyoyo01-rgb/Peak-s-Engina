/* Peak's Engine v3.9.0 — Universal Color Picker (HEX / RGB / RGBA / HSL / Name) */
(function () {
  if (window.__peColorPickerInit) return;
  window.__peColorPickerInit = true;

  const CSS_NAMES = [
    ["black", 0, 0, 0], ["white", 255, 255, 255], ["red", 255, 0, 0], ["lime", 0, 255, 0],
    ["blue", 0, 0, 255], ["yellow", 255, 255, 0], ["cyan", 0, 255, 255], ["magenta", 255, 0, 255],
    ["silver", 192, 192, 192], ["gray", 128, 128, 128], ["maroon", 128, 0, 0], ["olive", 128, 128, 0],
    ["green", 0, 128, 0], ["purple", 128, 0, 128], ["teal", 0, 128, 128], ["navy", 0, 0, 128],
    ["orange", 255, 165, 0], ["gold", 255, 215, 0], ["crimson", 220, 20, 60], ["coral", 255, 127, 80],
    ["salmon", 250, 128, 114], ["pink", 255, 192, 203], ["hotpink", 255, 105, 180], ["violet", 238, 130, 238],
    ["indigo", 75, 0, 130], ["royalblue", 65, 105, 225], ["dodgerblue", 30, 144, 255], ["deepskyblue", 0, 191, 255],
    ["skyblue", 135, 206, 235], ["turquoise", 64, 224, 208], ["springgreen", 0, 255, 127], ["chartreuse", 127, 255, 0],
    ["khaki", 240, 230, 140], ["amber", 251, 191, 36], ["chocolate", 210, 105, 30], ["brown", 165, 42, 42]
  ];

  const st = { h: 43, s: 96, l: 56, a: 1, fmt: "hex", lastTextarea: null };

  const css = `
    #peColorFab {
      position: fixed;
      left: 12px;
      bottom: 132px;
      z-index: var(--z-fab, 9975);
      background: linear-gradient(135deg, #0ea5e9, #6366f1);
      color: #fff;
      border: 1px solid rgba(255,255,255,.22);
      border-radius: 999px;
      padding: 7px 12px;
      font-size: 12px;
      font-weight: 800;
      box-shadow: 0 4px 14px rgba(0,0,0,.45);
      cursor: pointer;
    }
    body[data-active-tab="academy"] #peColorFab { display: none !important; }
    #peColorModal {
      display: none;
      position: fixed;
      inset: 0;
      z-index: var(--z-panel, 10150);
      background: rgba(2,6,23,.72);
      align-items: center;
      justify-content: center;
      padding: 14px;
      direction: rtl;
    }
    #peColorModal.open { display: flex; }
    .pec-card {
      width: 100%;
      max-width: 360px;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 14px;
      color: #f8fafc;
      box-shadow: 0 18px 40px rgba(0,0,0,.6);
    }
    .pec-hdr {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      font-weight: 800;
      font-size: 14px;
    }
    .pec-close {
      background: #1e293b;
      color: #e2e8f0;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 4px 10px;
      cursor: pointer;
    }
    .pec-preview-wrap {
      height: 54px;
      border-radius: 10px;
      border: 1px solid #334155;
      overflow: hidden;
      margin-bottom: 10px;
      background-image:
        linear-gradient(45deg, #334155 25%, transparent 25%),
        linear-gradient(-45deg, #334155 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #334155 75%),
        linear-gradient(-45deg, transparent 75%, #334155 75%);
      background-size: 16px 16px;
      background-position: 0 0, 0 8px, 8px -8px, -8px 0;
    }
    .pec-preview { width: 100%; height: 100%; }
    .pec-row { margin-bottom: 8px; }
    .pec-row label {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #cbd5e1;
      margin-bottom: 3px;
    }
    .pec-row input[type="range"] { width: 100%; accent-color: #38bdf8; }
    .pec-hue {
      -webkit-appearance: none;
      height: 12px;
      border-radius: 999px;
      background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);
    }
    .pec-tabs {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 4px;
      margin: 10px 0 8px;
    }
    .pec-tab {
      background: #1e293b;
      color: #cbd5e1;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 6px 2px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }
    .pec-tab.active {
      background: #0ea5e9;
      color: #020617;
      border-color: #38bdf8;
    }
    .pec-out {
      width: 100%;
      box-sizing: border-box;
      direction: ltr;
      text-align: center;
      font-family: ui-monospace, monospace;
      font-size: 13px;
      font-weight: 800;
      background: #020617;
      color: #fde68a;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 8px;
      margin-bottom: 10px;
    }
    .pec-actions { display: flex; gap: 8px; }
    .pec-btn {
      flex: 1;
      border: none;
      border-radius: 10px;
      padding: 9px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }
    .pec-copy { background: #1e293b; color: #f8fafc; border: 1px solid #334155; }
    .pec-ins { background: #10b981; color: #022c22; }
    .pec-hint { font-size: 10px; color: #94a3b8; text-align: center; margin-top: 6px; }
  `;

  function hslToRgb(h, s, l) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
  }

  function toHex(n) { return n.toString(16).padStart(2, "0"); }

  function nearestName(r, g, b) {
    let best = CSS_NAMES[0][0], bestD = Infinity;
    for (const [name, nr, ng, nb] of CSS_NAMES) {
      const d = (r - nr) ** 2 + (g - ng) ** 2 + (b - nb) ** 2;
      if (d < bestD) { bestD = d; best = name; }
    }
    return best;
  }

  function getValue() {
    const [r, g, b] = hslToRgb(st.h, st.s, st.l);
    const aStr = Number(st.a).toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
    if (st.fmt === "hex") return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    if (st.fmt === "rgb") return `rgb(${r}, ${g}, ${b})`;
    if (st.fmt === "rgba") return `rgba(${r}, ${g}, ${b}, ${aStr})`;
    if (st.fmt === "hsl") return `hsl(${st.h}, ${st.s}%, ${st.l}%)`;
    return nearestName(r, g, b);
  }

  function findTargetTextarea() {
    if (st.lastTextarea && document.body.contains(st.lastTextarea) && !st.lastTextarea.readOnly) {
      return st.lastTextarea;
    }
    const active = document.querySelector(".view.active textarea:not([readonly])");
    return active || document.querySelector("textarea:not([readonly])");
  }

  function init() {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    document.addEventListener("focusin", (e) => {
      if (e.target && e.target.tagName === "TEXTAREA" && !e.target.readOnly) {
        st.lastTextarea = e.target;
      }
    }, true);

    const fab = document.createElement("button");
    fab.id = "peColorFab";
    fab.type = "button";
    fab.textContent = "🎨 ألوان";
    document.body.appendChild(fab);

    const modal = document.createElement("div");
    modal.id = "peColorModal";
    modal.innerHTML = `
      <div class="pec-card">
        <div class="pec-hdr">
          <span>🎨 منتقي الألوان (5 أنظمة)</span>
          <button type="button" class="pec-close" id="pecClose">إغلاق</button>
        </div>
        <div class="pec-preview-wrap"><div class="pec-preview" id="pecPrev"></div></div>
        <div class="pec-row">
          <label><span>درجة اللون (Hue)</span><span id="pecHVal">${st.h}°</span></label>
          <input type="range" id="pecH" class="pec-hue" min="0" max="360" value="${st.h}">
        </div>
        <div class="pec-row">
          <label><span>التشبّع (Saturation)</span><span id="pecSVal">${st.s}%</span></label>
          <input type="range" id="pecS" min="0" max="100" value="${st.s}">
        </div>
        <div class="pec-row">
          <label><span>الإضاءة (Lightness)</span><span id="pecLVal">${st.l}%</span></label>
          <input type="range" id="pecL" min="0" max="100" value="${st.l}">
        </div>
        <div class="pec-row">
          <label><span>الشفافية (Alpha)</span><span id="pecAVal">${st.a}</span></label>
          <input type="range" id="pecA" min="0" max="1" step="0.05" value="${st.a}">
        </div>
        <div class="pec-tabs">
          <button type="button" class="pec-tab active" data-fmt="hex">HEX</button>
          <button type="button" class="pec-tab" data-fmt="rgb">RGB</button>
          <button type="button" class="pec-tab" data-fmt="rgba">RGBA</button>
          <button type="button" class="pec-tab" data-fmt="hsl">HSL</button>
          <button type="button" class="pec-tab" data-fmt="name">Name</button>
        </div>
        <input type="text" id="pecOut" class="pec-out" readonly>
        <div class="pec-actions">
          <button type="button" class="pec-btn pec-copy" id="pecCopy">📋 نسخ</button>
          <button type="button" class="pec-btn pec-ins" id="pecIns">↵ إدراج في الكود</button>
        </div>
        <div class="pec-hint" id="pecHint">يُدرج اللون داخل علامتي تنصيص "..." مكان المؤشر</div>
      </div>
    `;
    document.body.appendChild(modal);

    const prev = modal.querySelector("#pecPrev");
    const out = modal.querySelector("#pecOut");
    const hint = modal.querySelector("#pecHint");

    function render() {
      const [r, g, b] = hslToRgb(st.h, st.s, st.l);
      prev.style.background = `rgba(${r}, ${g}, ${b}, ${st.a})`;
      modal.querySelector("#pecHVal").textContent = `${st.h}°`;
      modal.querySelector("#pecSVal").textContent = `${st.s}%`;
      modal.querySelector("#pecLVal").textContent = `${st.l}%`;
      modal.querySelector("#pecAVal").textContent = Number(st.a).toFixed(2).replace(/\.00$/, "");
      out.value = getValue();
    }

    [["#pecH", "h"], ["#pecS", "s"], ["#pecL", "l"], ["#pecA", "a"]].forEach(([sel, key]) => {
      modal.querySelector(sel).addEventListener("input", (e) => {
        st[key] = Number(e.target.value);
        render();
      });
    });

    modal.querySelectorAll(".pec-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.fmt = btn.dataset.fmt;
        modal.querySelectorAll(".pec-tab").forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    });

    modal.querySelector("#pecCopy").addEventListener("click", () => {
      const val = getValue();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).catch(() => {});
      }
      out.select();
      hint.textContent = `تم نسخ: ${val}`;
    });

    modal.querySelector("#pecIns").addEventListener("click", () => {
      const ta = findTargetTextarea();
      if (!ta) { hint.textContent = "افتح محرر كود أولاً"; return; }
      const val = `"${getValue()}"`;
      const s = ta.selectionStart ?? ta.value.length;
      const e = ta.selectionEnd ?? ta.value.length;
      ta.value = ta.value.slice(0, s) + val + ta.value.slice(e);
      ta.selectionStart = ta.selectionEnd = s + val.length;
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      modal.classList.remove("open");
      ta.focus();
    });

    fab.addEventListener("click", () => { render(); modal.classList.add("open"); });
    modal.querySelector("#pecClose").addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });

    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
