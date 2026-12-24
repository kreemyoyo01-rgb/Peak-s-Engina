/* Peak's Engine v3.5.8 — Open & Bright Multi-Layer Math Synth (Detune + HighShelf + Compressor) */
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
      "#msCanvas{width:100%;height:195px;display:block;background:#020617;border:1px solid #1e293b;border-radius:10px}",
      ".ms-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}",
      "#msExpr{width:100%;min-height:130px;box-sizing:border-box;direction:ltr;text-align:left;background:#020617;color:#7dd3fc;border:1px solid #475569;border-radius:10px;padding:9px 10px;font-family:monospace;font-size:12.5px;line-height:1.45;resize:vertical}",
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
        '<div class="ms-header"><div class="ms-title">📈 Math Synth v3.5.8 — صوت مفتوح وواضح</div><button type="button" class="ms-close" id="msCloseBtn">إغلاق ✕</button></div>' +
        '<canvas id="msCanvas"></canvas>' +
        '<div class="ms-row">' +
          '<textarea id="msExpr" spellcheck="false" placeholder="الصق أي معادلة متعددة السطور هنا (يدعم piecewise و M(i) و y, y2, y3...)"></textarea>' +
        '</div>' +
        '<div class="ms-row">' +
          '<button type="button" class="ms-btn ms-btn-draw" id="msDrawBtn">رسم</button>' +
          '<button type="button" class="ms-btn ms-btn-play" id="msPlayBtn">▶ تشغيل</button>' +
          '<button type="button" class="ms-btn ms-btn-stop" id="msStopBtn">■ إيقاف</button>' +
          '<select id="msMode" class="ms-select">' +
            '<option value="soundfunc">soundfunc (Smooth MIDI / BPM)</option>' +
            '<option value="buffer">توليد حر (Buffer / Song)</option>' +
            '<option value="continuous">تردد مستمر (Wave)</option>' +
          '</select>' +
        '</div>' +
        '<div class="ms-row">' +
          '<label style="font-size:11px;color:#94a3b8;">المدة (ث):</label>' +
          '<input id="msDur" class="ms-num" type="number" min="2" max="120" value="18" style="width:56px">' +
          '<label style="font-size:11px;color:#94a3b8;">BPM:</label>' +
          '<input id="msBpm" class="ms-num" type="number" min="40" max="240" value="140" style="width:56px">' +
          '<label style="font-size:11px;color:#94a3b8;">المدى X:</label>' +
          '<input id="msXMax" class="ms-num" type="number" min="2" max="120" value="16" style="width:54px">' +
          '<select id="msWave" class="ms-select"><option value="sawtooth">sawtooth</option><option value="square">square</option><option value="triangle">triangle</option><option value="sine">sine</option></select>' +
        '</div>' +
        '<div class="ms-row">' +
          '<button type="button" class="ms-preset" data-mode="soundfunc" data-bpm="140" data-wave="sawtooth" data-id="vid3">🎬 لحن الفيديو (y,y2,y3)</button>' +
          '<button type="button" class="ms-preset" data-mode="soundfunc" data-bpm="171" data-wave="sawtooth" data-id="vid1">⚡ ليزر الفيديو</button>' +
          '<button type="button" class="ms-preset" data-mode="soundfunc" data-bpm="88" data-wave="triangle" data-id="sf1">🎵 soundfunc (1)</button>' +
          '<button type="button" class="ms-preset" data-mode="buffer" data-bpm="128" data-wave="sine" data-id="beat">قالب أغنية Buffer</button>' +
        '</div>' +
        '<div id="msStatus">جاهز — v3.5.8 (صوت مفتوح + HighShelf + Dual Detune + Compressor)!</div>' +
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
      vid3: [
        "r = mod(4 * (x + 8), 16)",
        "b = mod(2 * (x + 8), 16)",
        "t = piecewise(b < 3, b - 0, b < 6, b - 3, b < 8, b - 6, b < 11, b - 8, b < 14, b - 11, b < 15, b - 14, b < 16, b - 15, 0)",
        "g = piecewise(b < 3, 2.64, b < 6, 2.64, b < 8, 1.76, b < 11, 2.64, b < 14, 2.64, b < 15, 0.88, b < 16, 0.88, 0)",
        "y = (piecewise(r < 1.6104, 87 + (-12) * piecewise(r < 0, 0, r < 1.75, (r - 0)/1.75, 1), r < 3, 0/0, r < 5.1648, 82, r < 6, 0/0, r < 7.628, 80, r < 8, 0/0, r < 9.76, 85, r < 10, 0/0, r < 11.76, 88, r < 12, 0/0, r < 13.76, 85, r < 14, 0/0, r < 15.76, 87, 0/0) - 53.27)/7.79",
        "y2 = piecewise(t < g, -14.27 + 22.27 * exp(-8 * t/g), 0/0)/7.79",
        "y3 = (piecewise(r < 1.6104, 82 + (-12) * piecewise(r < 0, 0, r < 1.75, (r - 0)/1.75, 1), r < 3, 0/0, r < 5.1648, 75, r < 6, 0/0, r < 7.628, 76, r < 10, 0/0, r < 11.76, 82, r < 14, 0/0, r < 15.76, 83, 0/0) - 53.27)/7.79"
      ].join("\n"),
      vid1: "y = tan(cosh(x / 2)) / 2",
      sf1: [
        "v = mod(2 * x, 1)",
        "k = floor(2 * x) + 16",
        "H(i) = mod(floor(piecewise(i < 8, 100000000, i < 16, 100000000, i < 24, 100000000, 100000000) / 10^(14 - 2 * mod(i, 8))), 100)",
        "M(i) = mod(floor(piecewise(i < 8, 1106141413110600, i < 16, 1106141413161400, i < 24, 702111109070200, 601101011100600) / 10^(14 - 2 * mod(i, 8))), 100)",
        "y = piecewise((M(k) > 0.5) * ((v < 0.86) + H(mod(k + 1, 32)) > 0.5) > 0.5, M(k) - 2.41 + (1 - H(k)) * 0.55 * exp(-18 * v) + (1 - H(k)) * (1.4 * sin(20 * pi * v) * exp(-9 * v) + (-0.38) * exp(-4 * v)), 0/0) / 7.79"
      ].join("\n"),
      beat: [
        "v = mod(x * (128/60), 1)",
        "v8 = mod(x * (128/30), 1)",
        "kick = sin(2 * pi * (48 + 120 * exp(-26 * v)) * v) * exp(-11 * v) * 0.65",
        "bass = tanh(sin(2 * pi * 55 * x) * 1.9) * 0.25",
        "mel = sin(2 * pi * (220 + 110 * floor(mod(x * 2, 4))) * x) * exp(-8 * v8) * 0.22",
        "y = tanh(kick + bass + mel)"
      ].join("\n")
    };
    exprInput.value = PRESETS.vid3;

    let msCtx = null, msOsc = null, msGain = null, msBufSrc = null, msRaf = null, msRunning = false, msCompiled = null;
    let msLayerNodes = [], msMasterNodes = [];
    const COLORS = ["#38bdf8", "#f472b6", "#facc15", "#4ade80", "#fb923c"];

    async function ensureAudio() {
      if (typeof audioCtx !== "undefined" && audioCtx && audioCtx.state !== "closed") msCtx = audioCtx;
      else if (!msCtx) msCtx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" });
      if (msCtx.state === "suspended") {
        try { await msCtx.resume(); } catch (_) {}
      }
      return msCtx;
    }

    // سلسلة الماستر لفتح الصوت: HighShelf (إشراق) + Compressor (حضور وثبات بدون تشويش)
    function createMasterChain() {
      const shelf = msCtx.createBiquadFilter();
      shelf.type = "highshelf";
      shelf.frequency.value = 2600;
      shelf.gain.value = 6;

      const comp = msCtx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.005;
      comp.release.value = 0.12;

      const masterGain = msCtx.createGain();
      masterGain.gain.value = 0.9;

      shelf.connect(comp);
      comp.connect(masterGain);
      masterGain.connect(msCtx.destination);
      msMasterNodes = [shelf, comp, masterGain];
      return shelf;
    }

    function normalizeMath(s) {
      return s
        .replace(/π/g, "pi")
        .replace(/·|×/g, "*")
        .replace(/−/g, "-")
        .replace(/\^/g, "**");
    }

    function compileSoundfunc(raw) {
      const lines = String(raw || "")
        .split(/\r?\n/)
        .map(l => normalizeMath(l.replace(/\/\/.*$/, "").replace(/#.*$/, "").trim()))
        .filter(Boolean);
      if (!lines.length) throw new Error("المعادلة فارغة");

      const helperDefs =
        "const pi=Math.PI, e=Math.E, " +
        "sin=Math.sin, cos=Math.cos, tan=Math.tan, asin=Math.asin, acos=Math.acos, atan=Math.atan, " +
        "sinh=Math.sinh, cosh=Math.cosh, tanh=Math.tanh, abs=Math.abs, floor=Math.floor, ceil=Math.ceil, " +
        "round=Math.round, sqrt=Math.sqrt, pow=Math.pow, exp=Math.exp, log=Math.log, min=Math.min, max=Math.max, " +
        "sign=Math.sign, mod=(a,b)=>((a%b)+b)%b, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), " +
        "piecewise=function(){for(let _i=0;_i<arguments.length-1;_i+=2){if(arguments[_i])return arguments[_i+1];}return arguments.length%2===1?arguments[arguments.length-1]:NaN;};\n";

      const fnDefs = [];
      const varDefs = [];
      const layerNames = [];

      for (const line of lines) {
        const fnMatch = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)\s*=\s*(.+)$/);
        if (fnMatch) {
          fnDefs.push("function " + fnMatch[1] + "(" + fnMatch[2] + "){ try { return (" + fnMatch[3] + "); } catch(_) { return NaN; } }");
        } else {
          const assignMatch = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
          if (assignMatch && !/^==/.test(line)) {
            const name = assignMatch[1];
            varDefs.push({ name, rhs: assignMatch[2] });
            if (/^y\d*$/.test(name) && !layerNames.includes(name)) layerNames.push(name);
          } else {
            varDefs.push({ name: "_last", rhs: line });
          }
        }
      }

      if (!layerNames.length) layerNames.push("_last");

      const varLines = varDefs.map(d => "var " + d.name + " = NaN;");
      const evalLines = varDefs.map(d => "try { " + d.name + " = (" + d.rhs + "); } catch(_) { " + d.name + " = NaN; }");

      const code =
        helperDefs +
        fnDefs.join("\n") + "\n" +
        "var t = x;\n" +
        varLines.join("\n") + "\n" +
        evalLines.join("\n") + "\n" +
        evalLines.join("\n") + "\n" +
        "return { " + layerNames.map(n => n + ":" + n).join(",") + " };";

      const fn = new Function("x", "bpm", code);
      const test = fn(0.5, 140);
      if (!test || typeof test !== "object") throw new Error("خطأ في ترجمة المعادلة");
      return { fn, layers: layerNames };
    }

    function draw(activeX, customXMax) {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(260, Math.floor(r.width)), h = Math.max(170, Math.floor(r.height));
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const xMax = customXMax || Math.max(2, Math.min(120, Number(xMaxInput.value) || 16));
      const bpm = Math.max(40, Math.min(240, Number(bpmInput.value) || 140));
      const midY = h * 0.52;
      const sy = h * 0.14;

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(w, midY); ctx.stroke();

      if (!msCompiled) return;
      msCompiled.layers.forEach((lname, li) => {
        ctx.strokeStyle = COLORS[li % COLORS.length];
        ctx.lineWidth = 2;
        ctx.beginPath();
        let st = false;
        const samples = 420;
        for (let i = 0; i <= samples; i++) {
          const px = (i / samples) * w;
          const x = (i / samples) * xMax;
          let obj; try { obj = msCompiled.fn(x, bpm); } catch (_) { obj = {}; }
          const v = obj[lname];
          if (!Number.isFinite(v) || Math.abs(v) > 20) { st = false; continue; }
          const py = midY - Math.max(-5, Math.min(5, v)) * sy;
          if (!st) { ctx.moveTo(px, py); st = true; } else ctx.lineTo(px, py);
        }
        ctx.stroke();
      });

      if (activeX !== null) {
        const px = Math.max(0, Math.min(1, activeX / xMax)) * w;
        ctx.strokeStyle = "rgba(250,204,21,0.7)"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
      }
    }

    function stop() {
      msRunning = false;
      if (msRaf) { cancelAnimationFrame(msRaf); msRaf = null; }
      msLayerNodes.forEach(n => {
        n.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch (_) {} });
        try { n.gain.disconnect(); } catch (_) {}
      });
      msLayerNodes = [];
      msMasterNodes.forEach(n => { try { n.disconnect(); } catch (_) {} });
      msMasterNodes = [];
      if (msOsc) { try { msOsc.stop(); msOsc.disconnect(); } catch (_) {} msOsc = null; }
      if (msGain) { try { msGain.disconnect(); } catch (_) {} msGain = null; }
      if (msBufSrc) { try { msBufSrc.stop(); msBufSrc.disconnect(); } catch (_) {} msBufSrc = null; }
      statusEl.textContent = "تم الإيقاف.";
    }

    async function start() {
      stop();
      try { msCompiled = compileSoundfunc(exprInput.value); } catch (e) { statusEl.textContent = "❌ " + e.message; return; }
      await ensureAudio();
      const bpm = Math.max(40, Math.min(240, Number(bpmInput.value) || 140));
      const xMax = Math.max(2, Math.min(120, Number(xMaxInput.value) || 16));
      const durSec = Math.max(2, Math.min(120, Number(durInput.value) || 18));
      const wave = waveSel.value;
      msRunning = true;

      if (modeSel.value === "soundfunc") {
        const masterIn = createMasterChain();

        msLayerNodes = msCompiled.layers.map((lname) => {
          const isBass = lname === "y2";
          const gain = msCtx.createGain();
          gain.gain.setValueAtTime(0.0001, msCtx.currentTime);
          gain.connect(masterIn);

          const osc1 = msCtx.createOscillator();
          osc1.type = isBass ? "sine" : wave;
          osc1.connect(gain);
          osc1.start();

          const oscs = [osc1];
          // أوسليتور ثاني بـ detune خفيف عشان يفتح صوت اللحن ويعطي عرض وحضور زي الفيديو
          if (!isBass) {
            const osc2 = msCtx.createOscillator();
            osc2.type = wave === "sine" ? "triangle" : wave;
            osc2.detune.value = 7;
            osc2.connect(gain);
            osc2.start();
            oscs.push(osc2);
          }

          return { lname, oscs, gain, baseVol: isBass ? 0.17 : 0.19 };
        });

        const t0 = performance.now();
        const xPerSec = bpm / 60;
        const loop = (now) => {
          if (!msRunning) return;
          const x = ((now - t0) / 1000 * xPerSec) % xMax;
          let obj = {};
          try { obj = msCompiled.fn(x, bpm); } catch (_) {}
          const nowT = msCtx.currentTime;
          const active = [];

          msLayerNodes.forEach((node) => {
            const v = obj[node.lname];
            if (!Number.isFinite(v) || Math.abs(v) > 25) {
              node.gain.gain.setTargetAtTime(0.0001, nowT, 0.004);
              return;
            }
            const midi = 53.27 + v * 7.79;
            const freq = Math.max(35, Math.min(4000, 440 * Math.pow(2, (midi - 69) / 12)));
            node.oscs.forEach(o => o.frequency.setTargetAtTime(freq, nowT, 0.003));
            node.gain.gain.setTargetAtTime(node.baseVol, nowT, 0.003);
            active.push(node.lname + ":" + Math.round(midi));
          });

          draw(x, xMax);
          statusEl.textContent = "🎵 Open (" + bpm + " BPM) | x=" + x.toFixed(2) + " | " + (active.length ? active.join(" ") : "سكتة (0/0)");
          msRaf = requestAnimationFrame(loop);
        };
        msRaf = requestAnimationFrame(loop);
      } else if (modeSel.value === "buffer") {
        const sr = msCtx.sampleRate;
        const total = Math.floor(sr * durSec);
        const buf = msCtx.createBuffer(1, total, sr);
        const ch = buf.getChannelData(0);
        const mainL = msCompiled.layers[0];
        for (let i = 0; i < total; i++) {
          const x = i / sr;
          let obj; try { obj = msCompiled.fn(x, bpm); } catch (_) { obj = {}; }
          const v = obj[mainL];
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
      } else {
        const masterIn = createMasterChain();
        msOsc = msCtx.createOscillator();
        msGain = msCtx.createGain();
        msOsc.type = wave;
        msGain.gain.setValueAtTime(0.18, msCtx.currentTime);
        msOsc.connect(msGain); msGain.connect(masterIn);
        msOsc.start();
        const mainL = msCompiled.layers[0];
        const t0 = performance.now(), durMs = Math.max(2500, (xMax / (bpm / 30)) * 1000);
        const loop = (now) => {
          if (!msRunning) return;
          const x = (((now - t0) % durMs) / durMs) * xMax;
          let obj; try { obj = msCompiled.fn(x, bpm); } catch (_) { obj = {}; }
          const ry = Number.isFinite(obj[mainL]) ? obj[mainL] : 0;
          const freq = Math.max(65, Math.min(2800, 320 + Math.max(-4, Math.min(4, ry)) * 110));
          msOsc.frequency.setTargetAtTime(freq, msCtx.currentTime, 0.01);
          draw(x, xMax);
          statusEl.textContent = "▶ Wave | x=" + x.toFixed(2) + " | " + Math.round(freq) + " Hz";
          msRaf = requestAnimationFrame(loop);
        };
        msRaf = requestAnimationFrame(loop);
      }
    }

    fab.onclick = () => { modal.classList.add("open"); try { msCompiled = compileSoundfunc(exprInput.value); draw(null); } catch (_) {} };
    document.getElementById("msCloseBtn").onclick = () => { stop(); modal.classList.remove("open"); };
    document.getElementById("msDrawBtn").onclick = () => { try { msCompiled = compileSoundfunc(exprInput.value); draw(null); statusEl.textContent = "تم الرسم ✓ (" + msCompiled.layers.length + " طبقات)"; } catch (e) { statusEl.textContent = "❌ " + e.message; } };
    document.getElementById("msPlayBtn").onclick = start;
    document.getElementById("msStopBtn").onclick = stop;
    modal.querySelectorAll(".ms-preset").forEach(b => {
      b.onclick = () => {
        const id = b.getAttribute("data-id");
        exprInput.value = PRESETS[id] || PRESETS.vid3;
        modeSel.value = b.getAttribute("data-mode") || "soundfunc";
        bpmInput.value = b.getAttribute("data-bpm") || "140";
        if (b.getAttribute("data-wave")) waveSel.value = b.getAttribute("data-wave");
        try { msCompiled = compileSoundfunc(exprInput.value); draw(null); } catch (_) {}
      };
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMathSynth);
  else initMathSynth();
})();