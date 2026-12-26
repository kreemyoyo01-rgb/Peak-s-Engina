/* Peak's Engine v3.9.0 — Organized Offline Study Notebook */
(function () {
  if (window.__peNotebookInit) return;
  window.__peNotebookInit = true;

  const STORE_KEY = "pe_study_notebook_v1";
  const CATEGORIES = ["الكل", "JS Canvas 2D", "الألعاب", "الصوت", "Python", "الرياضيات"];

  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return [
      {
        id: Date.now(),
        cat: "JS Canvas 2D",
        title: "توسيط مربع في لوحة 512×512",
        desc: "نطرح نص العرض ونص الطول من منتصف اللوحة (256).",
        code: "ctx.fillStyle = \"#fbbf24\";\nctx.fillRect(256 - 50, 256 - 50, 100, 100);"
      }
    ];
  }

  function saveNotes(notes) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(notes)); } catch (_) {}
  }

  let notes = loadNotes();
  let activeCat = "الكل";
  let searchQ = "";
  let editingId = null;

  const css = `
    #peNoteFab {
      position: fixed;
      left: 12px;
      bottom: 88px;
      z-index: var(--z-fab, 9975);
      background: linear-gradient(135deg, #f59e0b, #ea580c);
      color: #fff;
      border: 1px solid rgba(255,255,255,.22);
      border-radius: 999px;
      padding: 7px 12px;
      font-size: 12px;
      font-weight: 800;
      box-shadow: 0 4px 14px rgba(0,0,0,.45);
      cursor: pointer;
    }
    #peNoteModal {
      display: none;
      position: fixed;
      inset: 0;
      z-index: var(--z-modal, 10250);
      background: #020617;
      color: #f8fafc;
      flex-direction: column;
      direction: rtl;
    }
    #peNoteModal.open { display: flex; }
    .pen-hdr {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      background: #0f172a;
      border-bottom: 1px solid #334155;
      font-weight: 800;
      font-size: 14px;
    }
    .pen-btn {
      background: #1e293b;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .pen-btn.primary { background: #10b981; color: #022c22; border-color: #34d399; }
    .pen-btn.danger { background: #450a0a; color: #fca5a5; border-color: #7f1d1d; }
    .pen-bar {
      display: flex;
      gap: 6px;
      padding: 8px 12px;
      overflow-x: auto;
      background: #0b1220;
      border-bottom: 1px solid #1e293b;
    }
    .pen-cat {
      flex-shrink: 0;
      background: #1e293b;
      color: #cbd5e1;
      border: 1px solid #334155;
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .pen-cat.active { background: #f59e0b; color: #020617; border-color: #fbbf24; }
    .pen-search-wrap { padding: 8px 12px; background: #020617; }
    .pen-input, .pen-select, .pen-ta {
      width: 100%;
      box-sizing: border-box;
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 8px 10px;
      font-size: 13px;
    }
    .pen-ta { min-height: 76px; resize: vertical; line-height: 1.5; }
    .pen-ta.code {
      direction: ltr;
      text-align: left;
      font-family: ui-monospace, monospace;
      background: #050a14;
      color: #7dd3fc;
    }
    .pen-body { flex: 1; overflow-y: auto; padding: 8px 12px 24px; }
    .pen-card {
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 10px;
      margin-bottom: 10px;
    }
    .pen-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      margin-bottom: 6px;
    }
    .pen-badge {
      font-size: 10px;
      background: #1e293b;
      color: #fbbf24;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid #334155;
    }
    .pen-title { font-weight: 800; font-size: 13px; color: #f8fafc; }
    .pen-desc { font-size: 12px; color: #cbd5e1; white-space: pre-wrap; margin: 6px 0; line-height: 1.5; }
    .pen-code {
      direction: ltr;
      text-align: left;
      background: #020617;
      color: #7dd3fc;
      border: 1px solid #1e293b;
      border-radius: 8px;
      padding: 8px;
      font-family: ui-monospace, monospace;
      font-size: 12px;
      white-space: pre-wrap;
      overflow-x: auto;
      margin: 6px 0;
    }
    .pen-card-actions { display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; }
    .pen-form {
      background: #0f172a;
      border: 1px solid #f59e0b;
      border-radius: 12px;
      padding: 10px;
      margin-bottom: 12px;
      display: none;
      flex-direction: column;
      gap: 8px;
    }
    .pen-form.open { display: flex; }
  `;

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function init() {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    const fab = document.createElement("button");
    fab.id = "peNoteFab";
    fab.type = "button";
    fab.textContent = "📓 كتابي";
    document.body.appendChild(fab);

    const modal = document.createElement("div");
    modal.id = "peNoteModal";
    modal.innerHTML = `
      <div class="pen-hdr">
        <span>📓 كتابي — ملاحظات التعلّم</span>
        <div style="display:flex;gap:6px">
          <button type="button" class="pen-btn primary" id="penNewBtn">+ ملاحظة</button>
          <button type="button" class="pen-btn" id="penCloseBtn">إغلاق</button>
        </div>
      </div>
      <div class="pen-bar" id="penCats"></div>
      <div class="pen-search-wrap">
        <input type="text" id="penSearch" class="pen-input" placeholder="🔍 ابحث في العناوين أو الشرح أو الكود...">
      </div>
      <div class="pen-body">
        <div class="pen-form" id="penForm">
          <select id="penFCat" class="pen-select">
            ${CATEGORIES.filter((c) => c !== "الكل").map((c) => `<option value="${c}">${c}</option>`).join("")}
          </select>
          <textarea id="penFTitle" class="pen-ta" style="min-height:42px" placeholder="عنوان الملاحظة (مثال: رسم دائرة بـ ctx.arc)"></textarea>
          <textarea id="penFDesc" class="pen-ta" placeholder="اكتب الشرح بطريقتك (يستخدم كيبورد التطبيق العربي/الإنجليزي)"></textarea>
          <textarea id="penFCode" class="pen-ta code" placeholder="// مثال كود (اختياري - اتجاه LTR)"></textarea>
          <div style="display:flex;gap:8px">
            <button type="button" class="pen-btn primary" id="penSaveBtn" style="flex:1">💾 حفظ</button>
            <button type="button" class="pen-btn" id="penCancelBtn" style="flex:1">إلغاء</button>
          </div>
        </div>
        <div id="penList"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const catsEl = modal.querySelector("#penCats");
    const listEl = modal.querySelector("#penList");
    const formEl = modal.querySelector("#penForm");
    const fCat = modal.querySelector("#penFCat");
    const fTitle = modal.querySelector("#penFTitle");
    const fDesc = modal.querySelector("#penFDesc");
    const fCode = modal.querySelector("#penFCode");

    function renderCats() {
      catsEl.innerHTML = "";
      CATEGORIES.forEach((c) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pen-cat" + (activeCat === c ? " active" : "");
        b.textContent = c;
        b.onclick = () => { activeCat = c; renderCats(); renderList(); };
        catsEl.appendChild(b);
      });
    }

    function renderList() {
      const q = searchQ.trim().toLowerCase();
      const filtered = notes.filter((n) => {
        const catOk = activeCat === "الكل" || n.cat === activeCat;
        if (!catOk) return false;
        if (!q) return true;
        return (n.title + " " + n.desc + " " + (n.code || "")).toLowerCase().includes(q);
      });

      if (!filtered.length) {
        listEl.innerHTML = `<div style="text-align:center;color:#94a3b8;padding:24px">لا توجد ملاحظات هنا بعد. اضغط «+ ملاحظة» لإضافة أول معلومة!</div>`;
        return;
      }

      listEl.innerHTML = filtered.map((n) => `
        <div class="pen-card">
          <div class="pen-card-top">
            <span class="pen-title">${esc(n.title)}</span>
            <span class="pen-badge">${esc(n.cat)}</span>
          </div>
          ${n.desc ? `<div class="pen-desc">${esc(n.desc)}</div>` : ""}
          ${n.code ? `<pre class="pen-code">${esc(n.code)}</pre>` : ""}
          <div class="pen-card-actions">
            ${n.code ? `<button type="button" class="pen-btn" data-act="copy" data-id="${n.id}">📋 نسخ الكود</button>` : ""}
            <button type="button" class="pen-btn" data-act="edit" data-id="${n.id}">✏️ تعديل</button>
            <button type="button" class="pen-btn danger" data-act="del" data-id="${n.id}">🗑 حذف</button>
          </div>
        </div>
      `).join("");

      listEl.querySelectorAll("button[data-act]").forEach((btn) => {
        const id = Number(btn.dataset.id);
        const act = btn.dataset.act;
        btn.onclick = () => {
          const item = notes.find((x) => x.id === id);
          if (!item) return;
          if (act === "copy" && item.code) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(item.code).catch(() => {});
            }
            btn.textContent = "✅ تم النسخ";
            setTimeout(() => { btn.textContent = "📋 نسخ الكود"; }, 1200);
          } else if (act === "edit") {
            editingId = id;
            fCat.value = item.cat;
            fTitle.value = item.title;
            fDesc.value = item.desc || "";
            fCode.value = item.code || "";
            formEl.classList.add("open");
          } else if (act === "del") {
            notes = notes.filter((x) => x.id !== id);
            saveNotes(notes);
            renderList();
          }
        };
      });
    }

    modal.querySelector("#penSearch").addEventListener("input", (e) => {
      searchQ = e.target.value;
      renderList();
    });

    modal.querySelector("#penNewBtn").addEventListener("click", () => {
      editingId = null;
      fCat.value = activeCat === "الكل" ? "JS Canvas 2D" : activeCat;
      fTitle.value = "";
      fDesc.value = "";
      fCode.value = "";
      formEl.classList.add("open");
    });

    modal.querySelector("#penCancelBtn").addEventListener("click", () => {
      editingId = null;
      formEl.classList.remove("open");
    });

    modal.querySelector("#penSaveBtn").addEventListener("click", () => {
      const title = fTitle.value.trim();
      const desc = fDesc.value.trim();
      const code = fCode.value;
      if (!title && !desc && !code) return;
      if (editingId) {
        const idx = notes.findIndex((x) => x.id === editingId);
        if (idx >= 0) notes[idx] = { id: editingId, cat: fCat.value, title: title || "بدون عنوان", desc, code };
      } else {
        notes.unshift({ id: Date.now(), cat: fCat.value, title: title || "بدون عنوان", desc, code });
      }
      saveNotes(notes);
      editingId = null;
      formEl.classList.remove("open");
      renderList();
    });

    fab.addEventListener("click", () => { renderCats(); renderList(); modal.classList.add("open"); });
    modal.querySelector("#penCloseBtn").addEventListener("click", () => modal.classList.remove("open"));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
