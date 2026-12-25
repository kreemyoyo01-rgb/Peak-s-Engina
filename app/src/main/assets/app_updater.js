/* Peak's Engine v3.6.6 — Auto & Manual In-App Update Notifier */
(() => {
  "use strict";
  const CURRENT_VERSION_CODE = 377;
  const CURRENT_VERSION_NAME = "3.7.7";
  const UPDATE_URL = "https://raw.githubusercontent.com/kreemyoyo01-rgb/Peak-s-Engina/main/app/src/main/assets/version.json";
  const FALLBACK_RELEASES = "https://github.com/kreemyoyo01-rgb/Peak-s-Engina/releases/latest";
  const SKIP_KEY = "pe_skip_update_code";

  function openExternalUrl(url) {
    if (!url) return;
    try {
      if (window.PeakNative && typeof window.PeakNative.openExternal === "function") {
        window.PeakNative.openExternal(url);
        return;
      }
    } catch (_) {}
    try {
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (_) {
      window.location.href = url;
    }
  }

  function getSkipped() {
    try { return Number(localStorage.getItem(SKIP_KEY) || "0"); } catch (_) { return 0; }
  }
  function setSkipped(code) {
    try { localStorage.setItem(SKIP_KEY, String(code)); } catch (_) {}
  }

  function ensureUI() {
    if (document.getElementById("peUpdateModal")) return;

    const style = document.createElement("style");
    style.id = "peUpdateStyle";
    style.textContent = [
      "#peUpdateModal{position:fixed;inset:0;z-index:2147483500;background:rgba(2,6,23,.86);display:none;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;direction:rtl;font-family:system-ui,-apple-system,sans-serif}",
      "#peUpdateModal.open{display:flex}",
      "#peUpdateCard{width:100%;max-width:390px;background:#0f172a;border:1px solid #38bdf8;border-radius:16px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.85);color:#e2e8f0}",
      ".pe-upd-title{font-size:16px;font-weight:800;color:#38bdf8;margin:0 0 10px}",
      ".pe-upd-badges{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-size:12px}",
      ".pe-upd-pill{padding:3px 9px;border-radius:999px;font-family:monospace;font-weight:700}",
      ".pe-upd-old{background:#1e293b;color:#94a3b8;border:1px solid #334155}",
      ".pe-upd-new{background:#064e3b;color:#6ee7b7;border:1px solid #10b981}",
      ".pe-upd-notes{margin:0 0 14px;padding:10px 22px 10px 10px;background:#020617;border:1px solid #1e293b;border-radius:10px;font-size:12.5px;line-height:1.65;color:#cbd5e1;max-height:200px;overflow-y:auto}",
      ".pe-upd-notes li{margin-bottom:4px}",
      ".pe-upd-msg{font-size:13px;line-height:1.6;color:#cbd5e1;margin:0 0 14px}",
      ".pe-upd-actions{display:flex;gap:8px;flex-wrap:wrap}",
      ".pe-upd-btn{flex:1;min-width:110px;border:none;border-radius:10px;padding:10px 12px;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit}",
      ".pe-upd-primary{background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#fff}",
      ".pe-upd-secondary{background:#1e293b;color:#cbd5e1;border:1px solid #334155}",
      ".pe-upd-ghost{width:100%;margin-top:6px;background:transparent;color:#94a3b8;border:none;padding:6px;font-size:11.5px;cursor:pointer;font-family:inherit}"
    ].join("\n");
    document.head.appendChild(style);

    const modal = document.createElement("div");
    modal.id = "peUpdateModal";
    modal.innerHTML = '<div id="peUpdateCard"></div>';
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal && modal.dataset.force !== "1") modal.classList.remove("open");
    });
    document.body.appendChild(modal);
  }

  function showUpdateCard(data) {
    ensureUI();
    const modal = document.getElementById("peUpdateModal");
    const card = document.getElementById("peUpdateCard");
    card.innerHTML = "";

    const isForce = !!data.force || (Number(data.minSupported || 0) > CURRENT_VERSION_CODE);
    modal.dataset.force = isForce ? "1" : "0";

    const h = document.createElement("h3");
    h.className = "pe-upd-title";
    h.textContent = data.title || ("تحديث جديد متوفر — v" + (data.versionName || ""));
    card.appendChild(h);

    const badges = document.createElement("div");
    badges.className = "pe-upd-badges";
    const oldP = document.createElement("span");
    oldP.className = "pe-upd-pill pe-upd-old";
    oldP.textContent = "الحالي: v" + CURRENT_VERSION_NAME;
    const arrow = document.createElement("span");
    arrow.style.color = "#64748b";
    arrow.textContent = "←";
    const newP = document.createElement("span");
    newP.className = "pe-upd-pill pe-upd-new";
    newP.textContent = "الجديد: v" + (data.versionName || "?");
    badges.appendChild(oldP);
    badges.appendChild(arrow);
    badges.appendChild(newP);
    card.appendChild(badges);

    const notes = Array.isArray(data.notes)
      ? data.notes
      : (typeof data.notes === "string" && data.notes.trim() ? [data.notes.trim()] : []);
    if (notes.length) {
      const ul = document.createElement("ul");
      ul.className = "pe-upd-notes";
      notes.forEach((line) => {
        const li = document.createElement("li");
        li.textContent = String(line);
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }

    const actions = document.createElement("div");
    actions.className = "pe-upd-actions";

    const dlBtn = document.createElement("button");
    dlBtn.type = "button";
    dlBtn.className = "pe-upd-btn pe-upd-primary";
    dlBtn.textContent = "⬇ تحميل التحديث";
    dlBtn.onclick = () => openExternalUrl(data.downloadUrl || FALLBACK_RELEASES);
    actions.appendChild(dlBtn);

    if (!isForce) {
      const laterBtn = document.createElement("button");
      laterBtn.type = "button";
      laterBtn.className = "pe-upd-btn pe-upd-secondary";
      laterBtn.textContent = "لاحقاً";
      laterBtn.onclick = () => modal.classList.remove("open");
      actions.appendChild(laterBtn);
    }
    card.appendChild(actions);

    const relBtn = document.createElement("button");
    relBtn.type = "button";
    relBtn.className = "pe-upd-ghost";
    relBtn.textContent = "فتح صفحة الإصدارات على GitHub";
    relBtn.onclick = () => openExternalUrl(data.fallbackUrl || FALLBACK_RELEASES);
    card.appendChild(relBtn);

    if (!isForce) {
      const skipBtn = document.createElement("button");
      skipBtn.type = "button";
      skipBtn.className = "pe-upd-ghost";
      skipBtn.textContent = "تخطي هذا الإصدار";
      skipBtn.onclick = () => {
        setSkipped(Number(data.versionCode || 0));
        modal.classList.remove("open");
      };
      card.appendChild(skipBtn);
    }

    modal.classList.add("open");
  }

  function showInfoCard(title, message) {
    ensureUI();
    const modal = document.getElementById("peUpdateModal");
    const card = document.getElementById("peUpdateCard");
    modal.dataset.force = "0";
    card.innerHTML = "";

    const h = document.createElement("h3");
    h.className = "pe-upd-title";
    h.textContent = title;
    card.appendChild(h);

    const p = document.createElement("p");
    p.className = "pe-upd-msg";
    p.textContent = message;
    card.appendChild(p);

    const actions = document.createElement("div");
    actions.className = "pe-upd-actions";
    const okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = "pe-upd-btn pe-upd-secondary";
    okBtn.textContent = "حسناً";
    okBtn.onclick = () => modal.classList.remove("open");
    actions.appendChild(okBtn);
    card.appendChild(actions);

    modal.classList.add("open");
  }

  async function checkForUpdates(manual) {
    if (manual) showInfoCard("التحقق من التحديثات", "جاري فحص أحدث إصدار لـ Peak's Engine...");
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
    try {
      const res = await fetch(UPDATE_URL + "?t=" + Date.now(), {
        cache: "no-store",
        signal: ctrl ? ctrl.signal : undefined
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      const remoteCode = Number(data.versionCode || 0);
      const isForce = !!data.force || (Number(data.minSupported || 0) > CURRENT_VERSION_CODE);
      if (remoteCode > CURRENT_VERSION_CODE) {
        if (manual || isForce || remoteCode !== getSkipped()) {
          showUpdateCard(data);
        }
      } else if (manual) {
        showInfoCard("أنت على أحدث إصدار ✓", "إصدارك الحالي v" + CURRENT_VERSION_NAME + " هو الأحدث حالياً.");
      }
    } catch (_) {
      if (manual) {
        showInfoCard("تعذّر التحقق الآن", "تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى.");
      }
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function bindVersionBadge() {
    const els = document.querySelectorAll("span, div, button");
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (el.children.length > 0 || el.dataset.peUpdBound) continue;
      const txt = (el.textContent || "").trim();
      if (/^v\d+\.\d+\.\d+(?:\s*(?:Pro|Clean))?$/i.test(txt)) {
        el.dataset.peUpdBound = "1";
        el.style.cursor = "pointer";
        el.title = "اضغط للتحقق من التحديثات";
        el.addEventListener("click", (ev) => {
          ev.stopPropagation();
          checkForUpdates(true);
        });
      }
    }
  }

  window.peCheckUpdates = checkForUpdates;
  window.peShowUpdateDemo = () => showUpdateCard({
    versionName: CURRENT_VERSION_NAME,
    versionCode: CURRENT_VERSION_CODE + 1,
    title: "معاينة رسالة التحديث",
    notes: ["ده شكل الرسالة اللي هتظهرلك أنت وأصحابك لما ينزل إصدار جديد!"],
    downloadUrl: FALLBACK_RELEASES,
    fallbackUrl: FALLBACK_RELEASES,
    force: false
  });

  function init() {
    bindVersionBadge();
    setTimeout(() => checkForUpdates(false), 1800);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();