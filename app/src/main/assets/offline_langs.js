/* Peak's Engine v3.5.1 — Offline Python (Skulpt) & Lua (Fengari) */
(() => {
  "use strict";

  window.runOfflinePython = function(code, onOutput) {
    return new Promise((resolve) => {
      let out = "";
      const push = (txt) => { out += txt; if (onOutput) onOutput(out); };
      if (typeof Sk === "undefined") {
        const msg = "❌ مكتبة Skulpt غير محمّلة.";
        if (onOutput) onOutput(msg);
        return resolve({ output: msg, error: true });
      }
      Sk.configure({
        output: push,
        read: (x) => {
          if (!Sk.builtinFiles || !Sk.builtinFiles.files[x]) throw "File not found: '" + x + "'";
          return Sk.builtinFiles.files[x];
        }
      });
      Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, code, true))
        .then(() => resolve({ output: out || "تم التنفيذ (Python أوفلاين) ✓", error: false }))
        .catch((err) => {
          const msg = out + "\n❌ خطأ Python:\n" + err.toString();
          if (onOutput) onOutput(msg);
          resolve({ output: msg, error: true });
        });
    });
  };

  window.runOfflineLua = function(code, onOutput) {
    let out = "";
    if (typeof fengari === "undefined") {
      const msg = "❌ مكتبة Fengari (Lua) غير محمّلة.";
      if (onOutput) onOutput(msg);
      return { output: msg, error: true };
    }
    const origLog = console.log;
    console.log = function() {
      out += Array.from(arguments).join(" ") + "\n";
      if (onOutput) onOutput(out);
      origLog.apply(console, arguments);
    };
    try {
      fengari.load(code)();
      console.log = origLog;
      const finalOut = out || "تم التنفيذ (Lua أوفلاين) ✓";
      if (onOutput) onOutput(finalOut);
      return { output: finalOut, error: false };
    } catch (err) {
      console.log = origLog;
      const msg = out + "\n❌ خطأ Lua:\n" + (err && err.message ? err.message : String(err));
      if (onOutput) onOutput(msg);
      return { output: msg, error: true };
    }
  };

  // ربط أي استدعاء سحابي لـ Python أو Lua بالوضع الأوفلاين تلقائياً
  const origCloud = window.runCloudCode;
  window.runCloudCode = async function(langId, code, outEl) {
    const id = String(langId || "").toLowerCase();
    if (id === "python" || id === "py") {
      if (outEl) outEl.textContent = "⏳ تشغيل Python أوفلاين...";
      await window.runOfflinePython(code, (t) => { if (outEl) outEl.textContent = t; });
      return true;
    }
    if (id === "lua" || id === "luau") {
      if (outEl) outEl.textContent = "⏳ تشغيل Lua أوفلاين...";
      window.runOfflineLua(code, (t) => { if (outEl) outEl.textContent = t; });
      return true;
    }
    if (typeof origCloud === "function") return origCloud(langId, code, outEl);
    return false;
  };
})();