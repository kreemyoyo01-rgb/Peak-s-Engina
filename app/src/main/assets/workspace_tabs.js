/* Peak's Engine v3.6.6 — Multi-Page Workspace Tabs (Canvas, Game, Music) */
(() => {
  "use strict";
  function initWorkspaceTabs() {
    if (document.getElementById("peWsStyle")) return;

    const style = document.createElement("style");
    style.id = "peWsStyle";
    style.textContent = [
      ".pe-ws-strip{display:flex;align-items:center;gap:5px;padding:5px 7px;background:#0b1222;border-bottom:1px solid #1e293b;overflow-x:auto;-webkit-overflow-scrolling:touch;flex-shrink:0;direction:rtl;scrollbar-width:none}",
      ".pe-ws-strip::-webkit-scrollbar{display:none}",
      ".pe-ws-label{font-size:10.5px;color:#64748b;font-weight:700;white-space:nowrap;flex-shrink:0;padding-left:2px}",
      ".pe-ws-tab{display:inline-flex;align-items:center;gap:5px;background:#111a2e;color:#cbd5e1;border:1px solid #26354f;border-radius:8px;padding:4px 8px;font-size:11.5px;font-weight:600;white-space:nowrap;flex-shrink:0;cursor:pointer;transition:background .15s,border-color .15s}",
      ".pe-ws-tab.active{background:#0f2942;color:#e0f2fe;border-color:#38bdf8;box-shadow:0 0 0 1px rgba(56,189,248,.22)}",
      ".pe-ws-name{unicode-bidi:plaintext;max-width:125px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".pe-ws-x{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:rgba(239,68,68,.14);color:#fca5a5;font-size:11px;line-height:1;font-weight:800}",
      ".pe-ws-x:active{background:#ef4444;color:#fff}",
      ".pe-ws-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;border-radius:8px;padding:4px 9px;font-size:11.5px;font-weight:700;white-space:nowrap;flex-shrink:0;cursor:pointer;border:1px solid #0284c7;background:#082f49;color:#7dd3fc}",
      ".pe-ws-btn:active{background:#0284c7;color:#020617}",
      ".pe-ws-dup{border-color:#475569;background:#1e293b;color:#e2e8f0}"
    ].join("\n");
    document.head.appendChild(style);

    function flushEditor(editorHostSel) {
      try {
        const ta = document.querySelector(editorHostSel + " textarea");
        if (ta) ta.dispatchEvent(new Event("input", { bubbles: true }));
      } catch (_) {}
    }

    function genId() {
      try {
        if (typeof uid === "function") return uid();
      } catch (_) {}
      return "p_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    }

    const CONFIGS = [
      {
        id: "peWsCanvas",
        viewSel: "#view-canvas",
        selectId: "cvProj",
        editorHostSel: "#cvEditorHost",
        label: "صفحات الرسم:",
        addText: "+ صفحة",
        newFn: () => { if (typeof cvNewProj === "function") cvNewProj(); },
        delFn: () => { if (typeof cvDelProj === "function") cvDelProj(); },
        dupFn: () => {
          flushEditor("#cvEditorHost");
          try {
            if (typeof cvProjs !== "undefined" && typeof getCvProj === "function" && typeof saveCv === "function") {
              const cur = getCvProj();
              if (!cur) return;
              const name = prompt("اسم النسخة الجديدة من الرسم:", cur.name + "_نسخة");
              if (!name) return;
              const copy = JSON.parse(JSON.stringify(cur));
              copy.id = genId();
              copy.name = name.trim();
              cvProjs.push(copy);
              cvActiveId = copy.id;
              saveCv();
              renderCvProjs();
              syncCvUI();
              return;
            }
          } catch (_) {}
          const oldTa = document.querySelector("#cvEditorHost textarea");
          const oldCode = oldTa ? oldTa.value : "";
          const beforeLen = (document.getElementById("cvProj") || { options: [] }).options.length;
          if (typeof cvNewProj === "function") cvNewProj();
          const sel = document.getElementById("cvProj");
          if (sel && sel.options.length > beforeLen) {
            const newTa = document.querySelector("#cvEditorHost textarea");
            if (newTa) { newTa.value = oldCode; newTa.dispatchEvent(new Event("input", { bubbles: true })); }
          }
        }
      },
      {
        id: "peWsGame",
        viewSel: "#view-game",
        selectId: "gmProj",
        editorHostSel: "#gmEditorHost",
        label: "الألعاب:",
        addText: "+ لعبة",
        newFn: () => { if (typeof gmNewProj === "function") gmNewProj(); },
        delFn: () => { if (typeof gmDelProj === "function") gmDelProj(); },
        dupFn: () => {
          flushEditor("#gmEditorHost");
          try {
            if (typeof games !== "undefined" && typeof getGame === "function" && typeof saveGames === "function") {
              const cur = getGame();
              if (!cur) return;
              const name = prompt("اسم النسخة الجديدة من اللعبة:", cur.name + "_نسخة");
              if (!name) return;
              const copy = JSON.parse(JSON.stringify(cur));
              copy.id = genId();
              copy.name = name.trim();
              if (Array.isArray(copy.files)) {
                copy.files.forEach((f, idx) => { f.id = genId() + "_" + idx; });
              }
              games.push(copy);
              gmActiveId = copy.id;
              gmActiveFileId = (copy.files && copy.files[0]) ? copy.files[0].id : "";
              saveGames();
              renderGmProjs();
              syncGmUI();
              return;
            }
          } catch (_) {}
          if (typeof gmNewProj === "function") gmNewProj();
        }
      },
      {
        id: "peWsMusic",
        viewSel: "#view-music",
        selectId: "muProj",
        editorHostSel: "#muEditorHost",
        label: "صفحات الصوت:",
        addText: "+ تراك",
        newFn: () => { if (typeof muNewProj === "function") muNewProj(); },
        delFn: () => { if (typeof muDelProj === "function") muDelProj(); },
        dupFn: () => {
          flushEditor("#muEditorHost");
          try {
            if (typeof muProjs !== "undefined" && typeof getMuProj === "function" && typeof saveMu === "function") {
              const cur = getMuProj();
              if (!cur) return;
              const name = prompt("اسم النسخة الجديدة من التراك:", cur.name + "_نسخة");
              if (!name) return;
              const copy = JSON.parse(JSON.stringify(cur));
              copy.id = genId();
              copy.name = name.trim();
              muProjs.push(copy);
              muActiveId = copy.id;
              saveMu();
              renderMuProjs();
              const ta = document.querySelector("#muEditorHost textarea");
              if (typeof muEditor !== "undefined" && muEditor) muEditor.value = copy.code || "";
              else if (ta) ta.value = copy.code || "";
              return;
            }
          } catch (_) {}
          const oldTa = document.querySelector("#muEditorHost textarea");
          const oldCode = oldTa ? oldTa.value : "";
          const beforeLen = (document.getElementById("muProj") || { options: [] }).options.length;
          if (typeof muNewProj === "function") muNewProj();
          const sel = document.getElementById("muProj");
          if (sel && sel.options.length > beforeLen) {
            const newTa = document.querySelector("#muEditorHost textarea");
            if (newTa) { newTa.value = oldCode; newTa.dispatchEvent(new Event("input", { bubbles: true })); }
          }
        }
      }
    ];

    const mounted = [];

    function selectProject(cfg, targetId) {
      const sel = document.getElementById(cfg.selectId);
      if (!sel || sel.value === targetId) return;
      flushEditor(cfg.editorHostSel);
      sel.value = targetId;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      renderStrip(cfg, true);
    }

    function getSignature(sel) {
      const parts = [sel.value];
      for (let i = 0; i < sel.options.length; i++) {
        parts.push(sel.options[i].value + ":" + sel.options[i].textContent);
      }
      return parts.join("|");
    }

    function renderStrip(cfg, force) {
      const sel = document.getElementById(cfg.selectId);
      const strip = document.getElementById(cfg.id);
      if (!sel || !strip) return;

      const sig = getSignature(sel);
      if (!force && strip.dataset.sig === sig) return;
      strip.dataset.sig = sig;

      strip.innerHTML = "";

      const lbl = document.createElement("span");
      lbl.className = "pe-ws-label";
      lbl.textContent = cfg.label;
      strip.appendChild(lbl);

      const total = sel.options.length;
      for (let i = 0; i < total; i++) {
        const opt = sel.options[i];
        const tab = document.createElement("div");
        tab.className = "pe-ws-tab" + (opt.value === sel.value ? " active" : "");
        tab.setAttribute("role", "button");

        const nameSpan = document.createElement("span");
        nameSpan.className = "pe-ws-name";
        nameSpan.textContent = opt.textContent || ("صفحة " + (i + 1));
        tab.appendChild(nameSpan);

        if (total > 1) {
          const xBtn = document.createElement("span");
          xBtn.className = "pe-ws-x";
          xBtn.textContent = "×";
          xBtn.title = "حذف هذه الصفحة";
          xBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (sel.value !== opt.value) selectProject(cfg, opt.value);
            cfg.delFn();
            setTimeout(() => renderStrip(cfg, true), 30);
          });
          tab.appendChild(xBtn);
        }

        tab.addEventListener("click", () => selectProject(cfg, opt.value));
        strip.appendChild(tab);
      }

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "pe-ws-btn";
      addBtn.textContent = cfg.addText;
      addBtn.title = "فتح صفحة جديدة مع بقاء الحالية";
      addBtn.addEventListener("click", () => {
        flushEditor(cfg.editorHostSel);
        cfg.newFn();
        setTimeout(() => {
          renderStrip(cfg, true);
          const act = strip.querySelector(".pe-ws-tab.active");
          if (act && act.scrollIntoView) act.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }, 30);
      });
      strip.appendChild(addBtn);

      const dupBtn = document.createElement("button");
      dupBtn.type = "button";
      dupBtn.className = "pe-ws-btn pe-ws-dup";
      dupBtn.textContent = "⧉ نسخ";
      dupBtn.title = "عمل نسخة من الصفحة الحالية والتعديل عليها";
      dupBtn.addEventListener("click", () => {
        cfg.dupFn();
        setTimeout(() => {
          renderStrip(cfg, true);
          const act = strip.querySelector(".pe-ws-tab.active");
          if (act && act.scrollIntoView) act.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }, 30);
      });
      strip.appendChild(dupBtn);
    }

    CONFIGS.forEach((cfg) => {
      const view = document.querySelector(cfg.viewSel);
      const sel = document.getElementById(cfg.selectId);
      if (!view || !sel) return;

      const strip = document.createElement("div");
      strip.id = cfg.id;
      strip.className = "pe-ws-strip";

      const firstBar = view.querySelector(".bar");
      if (firstBar && firstBar.parentNode === view) {
        firstBar.insertAdjacentElement("afterend", strip);
      } else {
        view.insertBefore(strip, view.firstChild);
      }

      sel.addEventListener("change", () => setTimeout(() => renderStrip(cfg, true), 10));

      const obs = new MutationObserver(() => setTimeout(() => renderStrip(cfg, false), 15));
      obs.observe(sel, { childList: true, subtree: true, characterData: true });

      renderStrip(cfg, true);
      mounted.push(cfg);
    });

    if (mounted.length) {
      setInterval(() => {
        for (let i = 0; i < mounted.length; i++) renderStrip(mounted[i], false);
      }, 800);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initWorkspaceTabs);
  else initWorkspaceTabs();
})();