/* Peak's Engine v3.5.5 — Free Multi-Line Math Synth Pro */
(() => {
  "use strict";
  function initMathSynth() {
    if (document.getElementById("mathSynthFab")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#mathSynthFab{position:fixed;left:12px;bottom:78px;z-index:9990;background:linear-gradient(135deg,#0ea5e9,#6366f1);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:7px 12px;font-size:11px;font-weight:700;box-shadow:0 4px 14px rgba(14,165,233,.35);cursor:pointer}",
      "#mathSynthModal{position:fixed;inset:0;z-index:10020;background:rgba(2,6,23,.96);display:none;flex-direction:column;padding:10px;box-sizing:border-box;overflow-y:auto;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;direction:rtl}",
      "#mathSynthModal.open{display:flex}",
      "#mathSynthModal:not(.open){display:none!important;pointer-events:none!important}",
      ".ms-card{background:#0f172a;border:1px solid #334155;border-radius:14px;padding:10px;margin-bottom:8px}",
      ".ms-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}",
      ".ms-title{font-size:14px;font-weight:800;color:#38bdf8}",
      ".ms-close{background:#1e293b;color:#f87171;border:1px solid #475569;border-radius:8px;padding:5px 10px;font-size:12px;cursor:pointer}",
      "#msCanvas{width:100%;height:190px;display:block;background:#020617;border:1px solid #1e293b;border-radius:10px}",
      ".ms-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}",
      "#msExpr{width:100%;min-height:115px;box-sizing:border-box;direction:ltr;text-align:left;background:#020617;color:#7dd3fc;border:1px solid #475569;border-radius:10px;padding:9px 10px;font-family:monospace;font-size:13px;line-height:1.45;resize:vertical}",
      ".ms-select,.ms-num{background:#020617;color:#e2e8f0;border:1px solid #475569;border-radius:8px;padding:6px 8px;font-size:12px}",
      ".ms-btn{border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer}",
      ".ms-btn-play{background:#10b981;color:#022c22}",
      ".ms-btn-stop{background:#ef4444;color:#fff}",
      ".ms-btn-draw{background:#3b82f6;color:#fff}",
      ".ms-preset{background:#1e293b;color:#cbd5e1;border:1px solid #334155;border-radius:7px;padding:4px 8px;font-size:11px;font-family:monospace;direction:ltr;cursor:pointer}",
      "#msStatus{font-size:11px;color:#94a3b8;margin-top:6px;direction:ltr;text-align:left;white-space:pre-wrap}"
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
        '<div class="ms-header"><div class="ms-title">📈 Math Synth — محرك معادلات حر (متعدد السطور)</div><button type="button" class="ms-close" id="msCloseBtn">إغلاق ✕</button></div>' +
        '<canvas id="msCanvas"></canvas>' +
        '<div class="ms-row">' +
          '<textarea id="msExpr" spellcheck="false" placeholder="اكتب أي عدد من المعادلات والمتغيرات بدلالة x أو t...\nمثال:\nv = mod(2 * x, 1)\nk = exp(-14 * v) * sin(2 * pi * 60 * v)\nm = sin(x * 2) * cos(x / 3)\nk + m"></textarea>' +
        '</div>' +
        '<div class="ms-row">' +
          '<button type="button" class="ms-btn ms-btn-draw" id="msDrawBtn">رسم</button>' +
          '<button type="button" class="ms-btn ms-btn-play" id="msPlayBtn">▶ تشغيل</button>' +
          '<button type="button" class="ms-btn ms-btn-stop" id="msStopBtn">■ إيقاف</button>' +
          '<select id="msMode" class="ms-select"><option value="buffer">توليد حر كامل (Buffer / Song)</option><option value="continuous">تردد مستمر (Wave)</option><option value="melody">نوتات على سلّم (BPM)</option></select>' +
        '</div>' +
        '<div class="ms-row">' +
          '<label style="font-size:11px;color:#94a3b8;">المدة (ث):</label>' +
          '<input id="msDur" class="ms-num" type="number" min="2" max="120" value="16" style="width:58px">' +
          '<label style="font-size:11px;color:#94a3b8;">BPM:</label>' +
          '<input id="msBpm" class="ms-num" type="number" min="40" max="220" value="96" style="width:58px">' +
          '<label style="font-size:11px;color:#94a3b8;">المدى X:</label>' +
          '<input id="msXMax" class="ms-num" type="number" min="2" max="120" value="16" style="width:56px">' +
          '<select id="msWave" class="ms-select"><option value="triangle">triangle</option><option value="sine">sine</option><option value="sawtooth">sawtooth</option><option value="square">square</option></select>' +
        '</div>' +
        '<div class="ms-row">' +
          '<button type="button" class="ms-preset" data-mode="buffer" data-id="beat">قالب أغنية (Kick+Bass+Melody)</button>' +
          '<button type="button" class="ms-preset" data-mode="continuous" data-id="tan">tan(x^3/9)/2</button>' +
          '<button type="button" class="ms-preset" data-mode="melody" data-id="mod">mod wave</button>' +
        '</div>' +
        '<div id="msStatus">جاهز — اكتب أي كم من السطور؛ آخر سطر (أو y = ...) هو الناتج.</div>' +
      '</div>';
    document.body.appendChild(modal);

    const canvas = document.getElementById("msCanvas");
    const ctx = canvas.getContext("2d");
    const exprInput = document.getElementById("msExpr");
    const modeSel = document.getElementById("msMode");
    const durInput = document.getElementById("msDur");
    const bpmInput = document.getElementById("msBpm");
    const xMaxInput = document.getElementById("msXMax");
    const waveSel = document.getElementById("msWave");
    const statusEl = document.getElementById("msStatus");

    const PRESETS = {
      beat: [
        "v = mod(x * (96/60), 1)",
        "v8 = mod(x * (96/30), 1)",
        "kick = sin(2 * pi * (50 + 110 * exp(-24 * v)) * v) * exp(-12 * v) * 0.6",
        "bass = tanh(sin(2 * pi * 55 * x) * 1.6) * 0.22",
        "mel = sin(2 * pi * (220 + 110 * floor(mod(x * 2, 4))) * x) * exp(-7 * v8) * 0.24",
        "tanh(kick + bass + mel)"
      ].join("\n"),
      tan: "tan(x^3 / 9) / 2",
      mod: "v = mod(x, 4) - 2\nv * sin(x)"
    };
    exprInput.value = PRESETS.beat;

    let msCtx = null, msOsc = null, msGain = null, msBufSrc = null, msRaf = null, msTimer = null, msRunning = false, msCompiled = null;
    const SCALE = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19];

    async function ensureAudio() {
      if (typeof audioCtx !== "undefined" && audioCtx && audioCtx.state !== "closed") msCtx = audioCtx;
      else if (!msCtx) msCtx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" });
      if (msCtx.state === "suspended") {
        try { await msCtx.resume(); } catch (_) {}
      }
      return msCtx;
    }

    // محلّل حر يدعم أي عدد من السطور والمتغيرات
    function compileMulti(raw) {
      const lines = String(raw || "")
        .split(/\r?\n/)
        .map(l => l.replace(/\/\/.*$/, "").replace(/#.*$/, "").trim())
        .filter(Boolean);
      if (!lines.length) throw new Error("المعادلة فارغة");

      const helperDefs =
        "const pi=Math.PI, e=Math.E, " +
        "sin=Math.sin, cos=Math.cos, tan=Math.tan, asin=Math.asin, acos=Math.acos, atan=Math.atan, " +
        "sinh=Math.sinh, cosh=Math.cosh, tanh=Math.tanh, abs=Math.abs, floor=Math.floor, ceil=Math.ceil, " +
        "round=Math.round, sqrt=Math.sqrt, pow=Math.pow, exp=Math.exp, log=Math.log, min=Math.min, max=Math.max, " +
        "sign=Math.sign, mod=(a,b)=>((a%b)+b)%b, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));\n";

      const declared = new Set(["x", "t", "y", "bpm"]);
      const body = [];

      for (let i = 0; i < lines.length; i++) {
        let line = lines[i].replace(/\^/g, "**");
        const isLast = i === lines.length - 1;
        const assignMatch = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
        if (assignMatch && !/^==/.test(line)) {
          const name = assignMatch[1];
          const rhs = assignMatch[2];
          if (name === "y" && isLast) {
            body.push("return Number(" + rhs + ");");
          } else if (declared.has(name)) {
            body.push(name + " = (" + rhs + ");");
          } else {
            declared.add(name);
            body.push("let " + name + " = (" + rhs + ");");
          }
          if (isLast && name !== "y") body.push("return Number(" + name + ");");
        } else {
          if (isLast) body.push("return Number(" + line + ");");
          else body.push(line + ";");
        }
      }

      const fn = new Function("x", "bpm", helperDefs + "let t=x, y=0;\n" + body.join("\n"));
      const test = fn(0.5, 96);
      if (Number.isNaN(test)) throw new Error("تأكد من صحة المعادلة في السطر الأخير");
      return fn;
    }

    function clampY(y) { return Number.isFinite(y) ? Math.max(-4, Math.min(4, y)) : 0; }

    function draw(activeX, customXMax) {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(260, Math.floor(r.width)), h = Math.max(160, Math.floor(r.height));
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const xMax = customXMax || Math.max(2, Math.min(120, Number(xMaxInput.value) || 16));
      const bpm = Math.max(40, Math.min(220, Number(bpmInput.value) || 96));
      const midY = h / 2, sy = (h * 0.42) / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(w, midY); ctx.stroke();
      if (!msCompiled) return;
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.8; ctx.beginPath();
      let st = false;
      for (let i = 0; i <= 320; i++) {
        const px = (i / 320) * w, x = (i / 320) * xMax;
        let y = 0; try { y = msCompiled(x, bpm); } catch (_) { y = 0; }
        if (!Number.isFinite(y) || Math.abs(y) > 12) { st = false; continue; }
        const py = midY - Math.max(-2, Math.min(2, y)) * sy;
        if (!st) { ctx.moveTo(px, py); st = true; } else ctx.lineTo(px, py);
      }
      ctx.stroke();
      if (activeX !== null) {
        const px = Math.max(0, Math.min(1, activeX / xMax)) * w;
        let y = 0; try { y = msCompiled(activeX, bpm); } catch (_) { y = 0; }
        const py = midY - Math.max(-2, Math.min(2, y)) * sy;
        ctx.strokeStyle = "rgba(250,204,21,0.5)"; ctx.lineWidth = 1.5;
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

    async function start() {
      stop();
      try { msCompiled = compileMulti(exprInput.value); } catch (e) { statusEl.textContent = "❌ " + e.message; return; }
      await ensureAudio();
      const bpm = Math.max(40, Math.min(220, Number(bpmInput.value) || 96));
      const xMax = Math.max(2, Math.min(120, Number(xMaxInput.value) || 16));
      const durSec = Math.max(2, Math.min(120, Number(durInput.value) || 16));
      const wave = waveSel.value;
      msRunning = true;

      if (modeSel.value === "buffer") {
        const sr = msCtx.sampleRate;
        const total = Math.floor(sr * durSec);
        const buf = msCtx.createBuffer(1, total, sr);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < total; i++) {
          const x = i / sr;
          let v = 0;
          try { v = msCompiled(x, bpm); } catch (_) { v = 0; }
          ch[i] = Number.isFinite(v) ? Math.tanh(v) : 0;
        }
        msBufSrc = msCtx.createBufferSource();
        msBufSrc.buffer = buf;
        msBufSrc.connect(msCtx.destination);
        msBufSrc.onended = () => { if (msRunning) stop(); };
        msBufSrc.start();
        const t0 = performance.now();
        const loop = (now) => {
          if (!msRunning) return;
          const elapsed = (now - t0) / 1000;
          if (elapsed >= durSec) return;
          draw(elapsed, durSec);
          statusEl.textContent = "▶ Buffer Song | " + elapsed.toFixed(1) + "s / " + durSec + "s";
          msRaf = requestAnimationFrame(loop);
        };
        msRaf = requestAnimationFrame(loop);
      } else if (modeSel.value === "continuous") {
        msOsc = msCtx.createOscillator();
        msGain = msCtx.createGain();
        msOsc.type = wave;
        msGain.gain.setValueAtTime(0.14, msCtx.currentTime);
        msOsc.connect(msGain); msGain.connect(msCtx.destination);
        msOsc.start();
        const t0 = performance.now(), durMs = Math.max(2500, (xMax / (bpm / 30)) * 1000);
        const loop = (now) => {
          if (!msRunning) return;
          const x = (((now - t0) % durMs) / durMs) * xMax;
          let y = 0; try { y = msCompiled(x, bpm); } catch (_) { y = 0; }
          const freq = Math.max(65, Math.min(1800, 320 + clampY(y) * 110));
          msOsc.frequency.setTargetAtTime(freq, msCtx.currentTime, 0.02);
          draw(x, xMax);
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
          let y = 0; try { y = msCompiled(x, bpm); } catch (_) { y = 0; }
          const nIdx = Math.max(0, Math.min(SCALE.length - 1, Math.floor(((clampY(y) + 4) / 8) * SCALE.length)));
          const midi = 57 + SCALE[nIdx];
          const freq = 440 * Math.pow(2, (midi - 69) / 12);
          const t = msCtx.currentTime, osc = msCtx.createOscillator(), g = msCtx.createGain();
          osc.type = wave; osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.20, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.06, stepMs / 1150));
          osc.connect(g); g.connect(msCtx.destination);
          osc.start(t); osc.stop(t + stepMs / 1000 + 0.02);
          draw(x, xMax);
          statusEl.textContent = "▶ Melody (" + bpm + " BPM) | x=" + x.toFixed(2) + " | MIDI=" + midi;
          idx++;
        };
        tick(); msTimer = setInterval(tick, stepMs);
      }
    }

    fab.onclick = () => { modal.classList.add("open"); try { msCompiled = compileMulti(exprInput.value); draw(null); } catch (_) {} };
    document.getElementById("msCloseBtn").onclick = () => { stop(); modal.classList.remove("open"); };
    document.getElementById("msDrawBtn").onclick = () => { try { msCompiled = compileMulti(exprInput.value); draw(null); statusEl.textContent = "تم الرسم ✓"; } catch (e) { statusEl.textContent = "❌ " + e.message; } };
    document.getElementById("msPlayBtn").onclick = start;
    document.getElementById("msStopBtn").onclick = stop;
    modal.querySelectorAll(".ms-preset").forEach(b => {
      b.onclick = () => {
        const id = b.getAttribute("data-id");
        exprInput.value = PRESETS[id] || PRESETS.tan;
        modeSel.value = b.getAttribute("data-mode") || "buffer";
        try { msCompiled = compileMulti(exprInput.value); draw(null); } catch (_) {}
      };
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMathSynth);
  else initMathSynth();
})();