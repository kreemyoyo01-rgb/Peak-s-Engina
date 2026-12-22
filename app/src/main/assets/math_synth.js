/* Peak's Engine v3.5.4 — Math Synth Pro + Full Video Track Recreation */
(() => {
  "use strict";
  function initMathSynth() {
    if (document.getElementById("mathSynthFab")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#mathSynthFab{position:fixed;left:12px;bottom:74px;z-index:9998;background:linear-gradient(135deg,#0ea5e9,#6366f1);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:8px 13px;font-size:12px;font-weight:700;box-shadow:0 6px 18px rgba(14,165,233,.35);cursor:pointer}",
      "#mathSynthModal{position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.94);display:none;flex-direction:column;padding:10px;box-sizing:border-box;overflow-y:auto;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;direction:rtl}",
      "#mathSynthModal.open{display:flex}",
      "#mathSynthModal:not(.open){display:none!important;pointer-events:none!important}",
      ".ms-card{background:#0f172a;border:1px solid #334155;border-radius:14px;padding:10px;margin-bottom:8px}",
      ".ms-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}",
      ".ms-title{font-size:14px;font-weight:800;color:#38bdf8}",
      ".ms-close{background:#1e293b;color:#f87171;border:1px solid #475569;border-radius:8px;padding:5px 10px;font-size:12px;cursor:pointer}",
      "#msCanvas{width:100%;height:220px;display:block;background:#020617;border:1px solid #1e293b;border-radius:10px}",
      ".ms-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}",
      ".ms-input{flex:1;min-width:155px;direction:ltr;text-align:left;background:#020617;color:#7dd3fc;border:1px solid #475569;border-radius:8px;padding:8px 10px;font-family:monospace;font-size:13px}",
      ".ms-select,.ms-num{background:#020617;color:#e2e8f0;border:1px solid #475569;border-radius:8px;padding:6px 8px;font-size:12px}",
      ".ms-btn{border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer}",
      ".ms-btn-play{background:#10b981;color:#022c22}",
      ".ms-btn-stop{background:#ef4444;color:#fff}",
      ".ms-btn-draw{background:#3b82f6;color:#fff}",
      ".ms-btn-video{background:linear-gradient(135deg,#f59e0b,#ec4899);color:#fff}",
      ".ms-preset{background:#1e293b;color:#cbd5e1;border:1px solid #334155;border-radius:7px;padding:4px 8px;font-size:11px;font-family:monospace;direction:ltr;cursor:pointer}",
      "#msStatus{font-size:11px;color:#94a3b8;margin-top:6px;direction:ltr;text-align:left}"
    ].join("\n");
    document.head.appendChild(style);

    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "mathSynthFab";
    fab.textContent = "f(x) Math Synth";
    document.body.appendChild(fab);

    const modal = document.createElement("div");
    modal.id = "mathSynthModal";
    modal.innerHTML =
      '<div class="ms-card">' +
        '<div class="ms-header"><div class="ms-title">📈 Math Synth — دوال رياضية تقدر تسمعها</div><button type="button" class="ms-close" id="msCloseBtn">إغلاق ✕</button></div>' +
        '<canvas id="msCanvas"></canvas>' +
        '<div class="ms-row">' +
          '<input id="msExpr" class="ms-input" type="text" value="tan(x^3 / 9) / 2">' +
          '<button type="button" class="ms-btn ms-btn-draw" id="msDrawBtn">رسم</button>' +
          '<button type="button" class="ms-btn ms-btn-play" id="msPlayBtn">▶ تشغيل</button>' +
          '<button type="button" class="ms-btn ms-btn-stop" id="msStopBtn">■ إيقاف</button>' +
        '</div>' +
        '<div class="ms-row">' +
          '<button type="button" class="ms-btn ms-btn-video" id="msVideoTrackBtn" style="flex:1">🎬 تشغيل تراك الفيديو كامل (22ث)</button>' +
        '</div>' +
        '<div class="ms-row">' +
          '<select id="msMode" class="ms-select"><option value="continuous">تردد مستمر (Wave)</option><option value="melody">نوتات على سلّم (BPM)</option></select>' +
          '<input id="msBpm" class="ms-num" type="number" min="40" max="220" value="88" style="width:62px">' +
          '<input id="msXMax" class="ms-num" type="number" min="4" max="60" value="12" style="width:54px">' +
          '<select id="msWave" class="ms-select"><option value="triangle">triangle</option><option value="sine">sine</option><option value="sawtooth">sawtooth</option><option value="square">square</option></select>' +
        '</div>' +
        '<div class="ms-row">' +
          '<button type="button" class="ms-preset" data-expr="tan(x^3 / 9) / 2" data-mode="continuous">tan(x^3/9)/2</button>' +
          '<button type="button" class="ms-preset" data-expr="sin(x) + 0.5*sin(3*x)" data-mode="melody">sin+3x</button>' +
          '<button type="button" class="ms-preset" data-expr="sin(x*2) * cos(x/3)" data-mode="continuous">sin*cos</button>' +
          '<button type="button" class="ms-preset" data-expr="((x % 4) - 2) * sin(x)" data-mode="melody">mod wave</button>' +
          '<button type="button" class="ms-preset" data-expr="sin(exp(x/4))" data-mode="continuous">chirp</button>' +
        '</div>' +
        '<div id="msStatus">جاهز — اكتب معادلة أو اضغط (تشغيل تراك الفيديو كامل).</div>' +
      '</div>';
    document.body.appendChild(modal);

    const canvas = document.getElementById("msCanvas");
    const ctx = canvas.getContext("2d");
    const exprInput = document.getElementById("msExpr");
    const modeSel = document.getElementById("msMode");
    const bpmInput = document.getElementById("msBpm");
    const xMaxInput = document.getElementById("msXMax");
    const waveSel = document.getElementById("msWave");
    const statusEl = document.getElementById("msStatus");

    let msCtx = null, msOsc = null, msGain = null, msBufSrc = null, msRaf = null, msTimer = null, msRunning = false, msCompiled = null;
    const SCALE = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19];

    function ensureAudio() {
      if (typeof audioCtx !== "undefined" && audioCtx && audioCtx.state !== "closed") msCtx = audioCtx;
      else if (!msCtx) msCtx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" });
      if (msCtx.state === "suspended") msCtx.resume().catch(() => {});
    }

    function compile(raw) {
      let s = String(raw || "").trim().replace(/\^/g, "**").replace(/\bmod\b/gi, "%");
      ["sin","cos","tan","abs","floor","ceil","round","sqrt","pow","exp","log","min","max"].forEach(fn => {
        s = s.replace(new RegExp("\\b" + fn + "\\b", "gi"), "Math." + fn);
      });
      s = s.replace(/\bpi\b/gi, "Math.PI");
      const fn = new Function("x", "return Number(" + s + ");");
      if (Number.isNaN(fn(1))) throw new Error("معادلة غير صالحة");
      return fn;
    }

    function clampY(y) { return Number.isFinite(y) ? Math.max(-4, Math.min(4, y)) : 0; }

    function draw(activeX, customFn, customXMax) {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(260, Math.floor(r.width)), h = Math.max(170, Math.floor(r.height));
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const xMax = customXMax || Math.max(4, Math.min(60, Number(xMaxInput.value) || 12));
      const fn = customFn || msCompiled;
      const midY = h / 2, sy = (h * 0.4) / 4;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(w, midY); ctx.stroke();
      if (!fn) return;
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.2; ctx.beginPath();
      let st = false;
      for (let i = 0; i <= 300; i++) {
        const px = (i / 300) * w, x = (i / 300) * xMax;
        let y = 0; try { y = fn(x); } catch (_) { y = 0; }
        if (!Number.isFinite(y) || Math.abs(y) > 12) { st = false; continue; }
        const py = midY - clampY(y) * sy;
        if (!st) { ctx.moveTo(px, py); st = true; } else ctx.lineTo(px, py);
      }
      ctx.stroke();
      if (activeX !== null) {
        const px = Math.max(0, Math.min(1, activeX / xMax)) * w;
        let y = 0; try { y = fn(activeX); } catch (_) { y = 0; }
        const py = midY - clampY(y) * sy;
        ctx.strokeStyle = "rgba(250,204,21,0.45)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
        ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    function stop() {
      msRunning = false;
      if (msRaf) { cancelAnimationFrame(msRaf); msRaf = null; }
      if (msTimer) { clearInterval(msTimer); msTimer = null; }
      if (msOsc) { try { msOsc.stop(); msOsc.disconnect(); } catch (_) {} msOsc = null; }
      if (msGain) { try { msGain.disconnect(); } catch (_) {} msGain = null; }
      if (msBufSrc) { try { msBufSrc.stop(); msBufSrc.disconnect(); } catch (_) {} msBufSrc = null; }
      statusEl.textContent = "تم الإيقاف.";
    }

    function startVideoTrack() {
      stop();
      ensureAudio();
      msRunning = true;

      const sampleRate = msCtx.sampleRate;
      const durationSec = 22;
      const totalSamples = Math.floor(sampleRate * durationSec);
      const buffer = msCtx.createBuffer(1, totalSamples, sampleRate);
      const data = buffer.getChannelData(0);

      const mod = (a, b) => ((a % b) + b) % b;
      const scale = [0, 3, 5, 7, 10, 12, 15, 17];
      const bassNotes = [55, 55, 48.99, 65.41];

      for (let i = 0; i < totalSamples; i++) {
        const t = i / sampleRate;
        let out = 0;
        if (t < 4.5) {
          const x = t * 2.2;
          const raw = Math.tan((x * x * x) / 9) / 2;
          const clamped = Math.max(-1, Math.min(1, Number.isFinite(raw) ? raw : 0));
          const freq = 260 + clamped * 210;
          out = Math.sin(2 * Math.PI * freq * t) * 0.28;
        } else {
          const beat = (t - 4.5) * (88 / 60);
          const step = Math.floor(beat * 2);
          const v = mod(beat * 2, 1);
          const vBeat = mod(beat, 1);
          const kick = Math.sin(2 * Math.PI * (52 + 120 * Math.exp(-26 * vBeat)) * vBeat) * Math.exp(-14 * vBeat) * 0.55;
          const hat = (Math.random() * 2 - 1) * Math.exp(-38 * v) * 0.14;
          const bf = bassNotes[Math.floor(beat / 4) % bassNotes.length];
          const bass = Math.tanh(Math.sin(2 * Math.PI * bf * t) * 1.8) * 0.22;
          const mVal = Math.sin(step * 1.3) + 0.5 * Math.cos(step * 0.7);
          const midi = 69 + scale[Math.floor(mod(Math.abs(mVal * 4), scale.length))];
          const melFreq = 440 * Math.pow(2, (midi - 69) / 12);
          const melody = Math.sin(2 * Math.PI * melFreq * t) * Math.exp(-8 * v) * 0.26;
          out = (kick + hat + bass + melody) * 0.85;
        }
        data[i] = Math.tanh(out);
      }

      msBufSrc = msCtx.createBufferSource();
      msBufSrc.buffer = buffer;
      msBufSrc.connect(msCtx.destination);
      msBufSrc.onended = () => { if (msRunning) stop(); };
      msBufSrc.start();

      const t0 = performance.now();
      const visualFn = (t) => {
        if (t < 4.5) {
          const x = t * 2.2;
          const raw = Math.tan((x * x * x) / 9) / 2;
          return Number.isFinite(raw) ? raw : 0;
        }
        const beat = (t - 4.5) * (88 / 60);
        return Math.sin(beat * 1.8) * 1.5 + Math.cos(beat * 3.1) * 0.9;
      };

      const loop = (now) => {
        if (!msRunning) return;
        const elapsed = (now - t0) / 1000;
        if (elapsed >= durationSec) return;
        draw(elapsed, visualFn, durationSec);
        const part = elapsed < 4.5 ? "Part 1: tan(x^3/9)/2" : "Part 2: 88 BPM Kick + Melody";
        statusEl.textContent = "🎬 " + part + " | " + elapsed.toFixed(1) + "s / " + durationSec + "s";
        msRaf = requestAnimationFrame(loop);
      };
      msRaf = requestAnimationFrame(loop);
    }

    function start() {
      stop();
      try { msCompiled = compile(exprInput.value); } catch (e) { statusEl.textContent = "❌ " + e.message; return; }
      ensureAudio();
      const xMax = Math.max(4, Math.min(60, Number(xMaxInput.value) || 12));
      const bpm = Math.max(40, Math.min(220, Number(bpmInput.value) || 88));
      const wave = waveSel.value;
      msRunning = true;

      if (modeSel.value === "continuous") {
        msOsc = msCtx.createOscillator();
        msGain = msCtx.createGain();
        msOsc.type = wave;
        msGain.gain.setValueAtTime(0.14, msCtx.currentTime);
        msOsc.connect(msGain); msGain.connect(msCtx.destination);
        msOsc.start();
        const t0 = performance.now(), durMs = Math.max(2600, (xMax / (bpm / 30)) * 1000);
        const loop = (now) => {
          if (!msRunning) return;
          const x = (((now - t0) % durMs) / durMs) * xMax;
          let y = 0; try { y = msCompiled(x); } catch (_) { y = 0; }
          const freq = Math.max(65, Math.min(1800, 320 + clampY(y) * 110));
          msOsc.frequency.setTargetAtTime(freq, msCtx.currentTime, 0.02);
          draw(x);
          statusEl.textContent = "▶ Wave | x=" + x.toFixed(2) + " | " + Math.round(freq) + " Hz";
          msRaf = requestAnimationFrame(loop);
        };
        msRaf = requestAnimationFrame(loop);
      } else {
        const stepMs = Math.round((60 / bpm / 2) * 1000);
        let idx = 0;
        const tick = () => {
          if (!msRunning) return;
          const x = ((idx % 32) / 32) * xMax;
          let y = 0; try { y = msCompiled(x); } catch (_) { y = 0; }
          const nIdx = Math.max(0, Math.min(SCALE.length - 1, Math.floor(((clampY(y) + 4) / 8) * SCALE.length)));
          const midi = 57 + SCALE[nIdx];
          const freq = 440 * Math.pow(2, (midi - 69) / 12);
          const t = msCtx.currentTime, osc = msCtx.createOscillator(), g = msCtx.createGain();
          osc.type = wave; osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.20, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.06, stepMs / 1150));
          osc.connect(g); g.connect(msCtx.destination);
          osc.start(t); osc.stop(t + stepMs / 1000 + 0.02);
          draw(x);
          statusEl.textContent = "▶ Melody (" + bpm + " BPM) | x=" + x.toFixed(2) + " | MIDI=" + midi;
          idx++;
        };
        tick(); msTimer = setInterval(tick, stepMs);
      }
    }

    fab.onclick = () => { modal.classList.add("open"); try { msCompiled = compile(exprInput.value); draw(null); } catch (_) {} };
    document.getElementById("msCloseBtn").onclick = () => { stop(); modal.classList.remove("open"); };
    document.getElementById("msDrawBtn").onclick = () => { try { msCompiled = compile(exprInput.value); draw(null); } catch (e) { statusEl.textContent = "❌ " + e.message; } };
    document.getElementById("msPlayBtn").onclick = start;
    document.getElementById("msStopBtn").onclick = stop;
    document.getElementById("msVideoTrackBtn").onclick = startVideoTrack;
    modal.querySelectorAll(".ms-preset").forEach(b => {
      b.onclick = () => {
        exprInput.value = b.getAttribute("data-expr");
        modeSel.value = b.getAttribute("data-mode");
        try { msCompiled = compile(exprInput.value); draw(null); if (msRunning) start(); } catch (_) {}
      };
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMathSynth);
  else initMathSynth();
})();