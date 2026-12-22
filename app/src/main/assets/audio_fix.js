/* Peak's Engine v3.5.1 — Anti-Stutter Audio Stabilizer */
(() => {
  "use strict";
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  // إجبار إنشاء AudioContext بأولوية سلاسة التشغيل (playback) بدل latency الضيق
  const OrigAC = AC;
  window.AudioContext = function(opts) {
    const safeOpts = Object.assign({ latencyHint: "playback" }, opts || {});
    const ctx = new OrigAC(safeOpts);
    try {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.005;
      comp.release.value = 0.14;
      comp.connect(ctx.destination);
      ctx.__peakComp = comp;
    } catch (_) {}
    return ctx;
  };
  window.AudioContext.prototype = OrigAC.prototype;
  window.webkitAudioContext = window.AudioContext;

  // إعادة تفعيل الصوت عند أول لمسة على الشاشة
  const unlock = () => {
    try {
      if (typeof audioCtx !== "undefined" && audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
    } catch (_) {}
  };
  document.addEventListener("touchstart", unlock, { passive: true });
  document.addEventListener("pointerdown", unlock, { passive: true });

  // منع تكدس الأصوات المتزامنة (Voice Limiter خفيف للموبايل)
  window.__peakCanPlayVoice = (() => {
    const stamps = [];
    return function(maxPerWindow = 10, windowMs = 95) {
      const now = Date.now();
      while (stamps.length && stamps[0] < now - windowMs) stamps.shift();
      if (stamps.length >= maxPerWindow) return false;
      stamps.push(now);
      return true;
    };
  })();
})();