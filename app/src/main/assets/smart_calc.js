(function(){
"use strict";
if(window.__PE_SMART_CALC__)return;
window.__PE_SMART_CALC__=true;

var NOTES=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
var S_CHIPS="pe_calc_chips_v1",S_HIST="pe_calc_hist_v1",S_FPS="pe_calc_fps_v1";
function lJ(k,fb){try{var v=localStorage.getItem(k);return v?JSON.parse(v):fb;}catch(e){return fb;}}
function sJ(k,o){try{localStorage.setItem(k,JSON.stringify(o));}catch(e){}}
function fmt(n,d){if(typeof n!=="number"||!isFinite(n))return"—";if(Math.abs(n)<1e-10)return"0";var p=Math.pow(10,typeof d==="number"?d:4);return String(Math.round(n*p)/p);}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function normHex(s){if(!s)return null;s=String(s).trim().replace(/^#/,"");if(/^[0-9a-fA-F]{3}$/.test(s))s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];return/^[0-9a-fA-F]{6}$/.test(s)?"#"+s.toLowerCase():null;}
function hex2rgb(h){h=normHex(h);return h?{r:parseInt(h.slice(1,3),16),g:parseInt(h.slice(3,5),16),b:parseInt(h.slice(5,7),16)}:null;}
function rgb2hex(r,g,b){function x(v){var s=clamp(Math.round(v),0,255).toString(16);return s.length<2?"0"+s:s;}return"#"+x(r)+x(g)+x(b);}

var st={
  open:false,tab:"canvas",insMode:"val",kpOpen:false,alpha:false,expr:"",res:null,
  W:600,H:400,FPS:Number(lJ(S_FPS,60))||60,chips:lJ(S_CHIPS,{}),hist:lJ(S_HIST,[]),
  ed:null,ss:0,se:0,pick:null,addOpen:false,posSet:false,
  cvW:600,cvIW:120,cvCols:4,cvGap:10,deg:90,colHex:"#38bdf8",colA:0.8,
  gmSec:2,gmSpd:220,x1:100,y1:100,x2:340,y2:260,bpm:120,midi:69,
  seqMode:"step",seqStart:20,seqStep:55,seqEnd:300,seqCnt:6,
  lpMode:"num",lpA:0,lpB:100,lpT:0.5,lpV:50,lpCA:"#38bdf8",lpCB:"#f43f5e",
  sx:240,sy:180,sw:120,sh:80,bVal:"255",pA:25,pB:200,zVal:1,zUnit:"MB"
};

function detectTab(){
  var v=document.querySelector(".view.active");
  if(v&&v.id){if(v.id==="view-canvas")return"canvas";if(v.id==="view-game")return"game";if(v.id==="view-music")return"music";}
  var nb=document.querySelector(".nav button.active");
  var t=nb&&nb.dataset?nb.dataset.tab:"";
  return(t==="canvas"||t==="game"||t==="music")?t:"general";
}
function projKey(){
  var t=detectTab(),id=t==="canvas"?"cvProj":t==="game"?"gmProj":t==="music"?"muProj":"";
  var s=id?document.getElementById(id):null;
  return(s&&s.value)?t+":"+s.value:"global";
}
function getChips(){var k=projKey();if(!Array.isArray(st.chips[k]))st.chips[k]=[];return st.chips[k];}
function setChips(a){st.chips[projKey()]=a;sJ(S_CHIPS,st.chips);}
function visCanvases(){
  var ls=document.querySelectorAll("canvas"),out=[];
  for(var i=0;i<ls.length;i++){var c=ls[i],r=c.getBoundingClientRect(),cs=getComputedStyle(c);if(r.width>12&&r.height>12&&cs.display!=="none"&&cs.visibility!=="hidden"&&Number(cs.opacity)>0)out.push(c);}
  return out;
}
function syncDim(){
  var cv=visCanvases();if(!cv.length)return false;
  cv.sort(function(a,b){var x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return y.width*y.height-x.width*x.height;});
  if(cv[0].width>0&&cv[0].height>0){st.W=Math.round(cv[0].width);st.H=Math.round(cv[0].height);st.cvW=st.W;return true;}
  return false;
}

var FNS={
  sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,
  atan2:function(y,x){return Math.atan2(y,x);},
  sind:function(d){return Math.sin(d*Math.PI/180);},cosd:function(d){return Math.cos(d*Math.PI/180);},tand:function(d){return Math.tan(d*Math.PI/180);},
  rad:function(d){return d*Math.PI/180;},deg:function(r){return r*180/Math.PI;},
  sqrt:Math.sqrt,abs:Math.abs,floor:Math.floor,ceil:Math.ceil,round:Math.round,
  min:Math.min,max:Math.max,pow:Math.pow,log:Math.log,ln:Math.log,exp:Math.exp,
  clamp:clamp,lerp:function(a,b,t){return a+(b-a)*t;}
};
function evalExpr(raw){
  if(!raw||!String(raw).trim())return null;
  var ex=String(raw).replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/π/g,"PI"),pos=0,L=ex.length;
  var vs={pi:Math.PI,tau:Math.PI*2,e:Math.E,w:Number(st.W)||0,h:Number(st.H)||0,fps:Number(st.FPS)||60};
  getChips().forEach(function(c){if(c&&c.name){vs[c.name]=Number(c.val)||0;vs[c.name.toLowerCase()]=Number(c.val)||0;}});
  function ws(){while(pos<L&&/\s/.test(ex[pos]))pos++;}
  function pk(){ws();return ex[pos];}
  function pE(){var v=pT();while(true){var c=pk();if(c==="+"){pos++;v+=pT();}else if(c==="-"){pos++;v-=pT();}else break;}return v;}
  function pT(){var v=pU();while(true){var c=pk();if(c==="*"&&ex[pos+1]!=="*"){pos++;v*=pU();}else if(c==="/"){pos++;v/=pU();}else if(c==="%"){pos++;v%=pU();}else break;}return v;}
  function pU(){var c=pk();if(c==="+"){pos++;return pU();}if(c==="-"){pos++;return-pU();}return pP();}
  function pP(){var v=pA();ws();if(pk()==="^"){pos++;return Math.pow(v,pU());}if(pk()==="*"&&ex[pos+1]==="*"){pos+=2;return Math.pow(v,pU());}return v;}
  function pA(){
    ws();var c=ex[pos];
    if(c==="("){pos++;var x=pE();if(pk()!==")")throw 1;pos++;return x;}
    if((c>="0"&&c<="9")||c==="."){var a=pos;while(pos<L&&((ex[pos]>="0"&&ex[pos]<="9")||ex[pos]==="."))pos++;var s=ex.slice(a,pos);if(s===".")throw 1;return Number(s);}
    if(/[A-Za-z_]/.test(c)){
      var b=pos;while(pos<L&&/[A-Za-z0-9_]/.test(ex[pos]))pos++;
      var nm=ex.slice(b,pos);ws();
      if(pk()==="("){
        var fn=FNS[nm.toLowerCase()];if(!fn)throw 1;pos++;var ar=[];
        if(pk()!==")"){ar.push(pE());while(pk()===","){pos++;ar.push(pE());}}
        if(pk()!==")")throw 1;pos++;return fn.apply(null,ar);
      }
      if(Object.prototype.hasOwnProperty.call(vs,nm))return vs[nm];
      if(Object.prototype.hasOwnProperty.call(vs,nm.toLowerCase()))return vs[nm.toLowerCase()];
      throw 1;
    }
    throw 1;
  }
  try{var r=pE();ws();return(pos===L&&typeof r==="number"&&!isNaN(r))?r:null;}catch(e){return null;}
}

var css=document.createElement("style");css.id="peCalcStyle";
css.textContent=[
  "#peCalcTriggerBtn{display:inline-flex;align-items:center;justify-content:center;background:#0f2942;color:#e0f2fe;border:1px solid #38bdf8;border-radius:999px;padding:3px 9px;font-size:12px;font-weight:700;cursor:pointer;flex-shrink:0;line-height:1.2;margin-inline-start:6px;white-space:nowrap}",
  "#peCalcTriggerBtn:active{background:#0284c7;color:#020617}",
  "#peCalcTriggerBtn.floating-fb{position:fixed;top:10px;left:118px;z-index:9980;margin:0}",
  "#peCalcWin{position:fixed;top:56px;left:12px;width:min(352px,calc(100vw - 16px));max-height:calc(100vh - 78px);z-index:2147483100;background:#0b1222;color:#e2e8f0;border:1px solid #38bdf8;border-radius:14px;box-shadow:0 16px 42px rgba(0,0,0,.72);display:none;flex-direction:column;overflow:hidden;direction:rtl;font-family:system-ui,-apple-system,sans-serif;font-size:12px}",
  "#peCalcWin.open{display:flex}",
  "#peCalcWin.translucent{background:rgba(11,18,34,.74);backdrop-filter:blur(5px)}",
  ".pec-hdr{display:flex;align-items:center;justify-content:space-between;padding:7px 9px;background:#111a2e;border-bottom:1px solid #26354f;cursor:move;touch-action:none;user-select:none;flex-shrink:0}",
  ".pec-title{font-weight:800;font-size:12.5px;color:#38bdf8}",
  ".pec-hb{display:flex;gap:5px}",
  ".pec-ib{background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:7px;padding:3px 7px;font-size:11px;font-weight:700;cursor:pointer}",
  ".pec-ib.on{background:#0284c7;color:#020617;border-color:#38bdf8}",
  ".pec-tabs{display:flex;gap:4px;padding:5px 7px;background:#0f172a;border-bottom:1px solid #1e293b;flex-shrink:0}",
  ".pec-tab{flex:1;background:#111a2e;color:#94a3b8;border:1px solid #26354f;border-radius:8px;padding:5px 2px;font-size:11px;font-weight:700;cursor:pointer;text-align:center}",
  ".pec-tab.active{background:#0f2942;color:#e0f2fe;border-color:#38bdf8}",
  ".pec-body{padding:7px 8px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:7px;min-height:0}",
  ".pec-chips{display:flex;align-items:center;gap:4px;overflow-x:auto;padding-bottom:2px;flex-shrink:0}",
  ".pec-chips::-webkit-scrollbar{display:none}",
  ".pec-chip{display:inline-flex;align-items:center;gap:3px;background:#16223a;color:#cbd5e1;border:1px solid #2b3c5c;border-radius:999px;padding:3px 7px;font-size:10.5px;font-weight:700;white-space:nowrap;cursor:pointer;flex-shrink:0;direction:ltr}",
  ".pec-chip.var{border-color:#0ea5e9;color:#7dd3fc}",
  ".pec-chip-x{color:#fca5a5;margin-left:2px;padding:0 2px;font-weight:900}",
  ".pec-box{background:#070c18;border:1px solid #26354f;border-radius:10px;padding:6px;display:flex;flex-direction:column;gap:5px}",
  ".pec-row{display:flex;align-items:center;gap:4px;flex-wrap:wrap}",
  ".pec-inp{width:100%;box-sizing:border-box;background:#0f172a;color:#f1f5f9;border:1px solid #334155;border-radius:7px;padding:5px 7px;font-size:12px;direction:ltr;text-align:left;font-family:ui-monospace,monospace}",
  ".pec-res{font-size:16px;font-weight:900;color:#38bdf8;direction:ltr;font-family:ui-monospace,monospace;word-break:break-all;flex:1;min-width:60px}",
  ".pec-btn{background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:7px;padding:4px 8px;font-size:10.5px;font-weight:700;cursor:pointer;white-space:nowrap}",
  ".pec-btn.pri{background:#0284c7;color:#020617;border-color:#38bdf8}",
  ".pec-kp{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;direction:ltr}",
  ".pec-kp button{background:#16223a;color:#e2e8f0;border:1px solid #26354f;border-radius:6px;padding:6px 0;font-size:11.5px;font-weight:700;cursor:pointer}",
  ".pec-card{background:#111a2e;border:1px solid #22304a;border-radius:10px;padding:7px;display:flex;flex-direction:column;gap:5px}",
  ".pec-ct{font-size:11px;font-weight:800;color:#7dd3fc;display:flex;align-items:center;justify-content:space-between;gap:4px}",
  ".pec-g2{display:grid;grid-template-columns:1fr 1fr;gap:5px}",
  ".pec-g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px}",
  ".pec-g4{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}",
  ".pec-lbl{display:flex;flex-direction:column;gap:2px;font-size:10px;color:#94a3b8;font-weight:700}",
  ".pec-out{background:#070c18;border:1px solid #1e293b;border-radius:7px;padding:5px 7px;direction:ltr;text-align:left;font-family:ui-monospace,monospace;font-size:11px;color:#e0f2fe;word-break:break-all;white-space:pre-wrap}",
  ".pec-bg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;direction:ltr}",
  ".pec-bc{background:#070c18;border:1px solid #26354f;border-radius:7px;padding:4px 5px;cursor:pointer;text-align:center}",
  ".pec-bk{font-size:9.5px;color:#94a3b8;font-weight:700}.pec-bv{font-size:11px;color:#38bdf8;font-weight:800;font-family:ui-monospace,monospace}",
  ".pec-sw{width:28px;height:28px;border-radius:7px;border:1px solid #475569;flex-shrink:0}",
  ".pec-toast{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);background:#059669;color:#fff;padding:4px 12px;border-radius:999px;font-size:11px;font-weight:800;pointer-events:none;opacity:0;transition:opacity .18s;z-index:50}",
  ".pec-toast.show{opacity:1}",
  "#peCalcPickBar{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483200;background:#0f172a;color:#e0f2fe;border:2px solid #38bdf8;border-radius:999px;padding:7px 14px;display:none;align-items:center;gap:10px;font-size:12px;font-weight:800;direction:rtl;box-shadow:0 10px 30px rgba(0,0,0,.75);white-space:nowrap}",
  "#peCalcPickBar.open{display:flex}",
  "#peCalcPingDot{position:fixed;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:2px solid #38bdf8;background:rgba(56,189,248,.28);pointer-events:none;z-index:2147483250;display:none;box-shadow:0 0 12px #38bdf8}",
  ".pec-add{display:flex;gap:4px;align-items:center;background:#070c18;padding:5px;border-radius:8px;border:1px solid #26354f}"
].join("\n");
document.head.appendChild(css);

var win=document.createElement("div");win.id="peCalcWin";
win.innerHTML=
  '<div class="pec-hdr" id="peCalcHdr"><div class="pec-title">🧮 حاسبة المطوّر</div><div class="pec-hb">'+
  '<button class="pec-ib" id="peCalcPick1Btn" type="button">🎯</button>'+
  '<button class="pec-ib" id="peCalcPick2Btn" type="button">📏</button>'+
  '<button class="pec-ib" id="peCalcAlphaBtn" type="button">◐</button>'+
  '<button class="pec-ib" id="peCalcCloseBtn" type="button">×</button></div></div>'+
  '<div class="pec-tabs" id="peCalcTabs">'+
  '<button class="pec-tab" data-pt="canvas" type="button">رسم</button>'+
  '<button class="pec-tab" data-pt="game" type="button">ألعاب</button>'+
  '<button class="pec-tab" data-pt="music" type="button">صوت</button>'+
  '<button class="pec-tab" data-pt="tools" type="button">أدوات</button>'+
  '<button class="pec-tab" data-pt="general" type="button">عام</button></div>'+
  '<div class="pec-body"><div class="pec-chips" id="peCalcVarsBar"></div>'+
  '<div id="peCalcAddChipBox" class="pec-add" style="display:none">'+
  '<input id="peChipName" class="pec-inp" placeholder="tile" style="flex:1">'+
  '<input id="peChipVal" class="pec-inp" type="number" step="any" placeholder="48" style="width:70px">'+
  '<button id="peChipSave" class="pec-btn pri" type="button">حفظ</button></div>'+
  '<div class="pec-box"><div class="pec-row" style="flex-wrap:nowrap">'+
  '<input id="peCalcExpr" class="pec-inp" placeholder="W/2 - 40 | sind(45)*100" style="flex:1">'+
  '<button id="peCalcKpToggle" class="pec-btn" type="button">⌨</button></div>'+
  '<div class="pec-row"><div id="peCalcRes" class="pec-res">—</div>'+
  '<button id="peCalcModeBtn" class="pec-btn" type="button">النتيجة</button>'+
  '<button id="peCalcCopyBtn" class="pec-btn" type="button">نسخ</button>'+
  '<button id="peCalcInsBtn" class="pec-btn pri" type="button">إدراج</button></div>'+
  '<div id="peCalcKp" class="pec-kp" style="display:none"></div>'+
  '<div id="peCalcHist" class="pec-chips"></div></div>'+
  '<div id="peCalcPanel"></div></div><div id="peCalcToast" class="pec-toast"></div>';
document.body.appendChild(win);

var pickBar=document.createElement("div");pickBar.id="peCalcPickBar";
pickBar.innerHTML='<span id="peCalcPickMsg">المس المعاينة</span><button id="peCalcPickCancel" class="pec-btn" type="button">إلغاء</button>';
document.body.appendChild(pickBar);
var pingDot=document.createElement("div");pingDot.id="peCalcPingDot";document.body.appendChild(pingDot);

function $(id){return document.getElementById(id);}
var tmr=null;
function toast(m,w){var e=$("peCalcToast");e.textContent=m;e.style.background=w?"#b45309":"#059669";e.classList.add("show");clearTimeout(tmr);tmr=setTimeout(function(){e.classList.remove("show");},1400);}
function copyTxt(t,q){var s=String(t);if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(function(){if(!q)toast("تم النسخ ✓");}).catch(function(){fbCopy(s,q);});}else fbCopy(s,q);}
function fbCopy(s,q){var a=document.createElement("textarea");a.value=s;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();try{document.execCommand("copy");}catch(e){}document.body.removeChild(a);if(!q)toast("تم النسخ ✓");}
function trk(el){if(!el||win.contains(el)||pickBar.contains(el))return;var tg=(el.tagName||"").toUpperCase();if(tg==="TEXTAREA"||(tg==="INPUT"&&(!el.type||/text|search|url|number|code/i.test(el.type)))||el.isContentEditable){st.ed=el;try{if(typeof el.selectionStart==="number"){st.ss=el.selectionStart;st.se=el.selectionEnd;}}catch(e){}}}
document.addEventListener("focusin",function(e){trk(e.target);},true);
["keyup","click","select","input"].forEach(function(ev){document.addEventListener(ev,function(e){if(st.ed&&e.target===st.ed)trk(e.target);},true);});
function findEd(){if(st.ed&&document.body.contains(st.ed)){var r=st.ed.getBoundingClientRect();if(r.width>0&&r.height>0)return st.ed;}var v=document.querySelector(".view.active");if(v){var ts=v.querySelectorAll("textarea");for(var i=0;i<ts.length;i++){var q=ts[i].getBoundingClientRect();if(q.width>0&&q.height>0)return ts[i];}}return null;}
function insEd(t){
  var s=String(t),ed=findEd();if(!ed){copyTxt(s,true);toast("اتنسخ (افتح محرر كود)",true);return;}
  try{ed.focus();if(ed.isContentEditable)document.execCommand("insertText",false,s);else{
    var a=(ed===st.ed&&typeof st.ss==="number")?st.ss:ed.value.length,b=(ed===st.ed&&typeof st.se==="number")?st.se:a;
    a=clamp(a,0,ed.value.length);b=clamp(b,a,ed.value.length);
    if(ed.setRangeText)ed.setRangeText(s,a,b,"end");else ed.value=ed.value.slice(0,a)+s+ed.value.slice(b);
    st.ss=st.se=a+s.length;try{ed.setSelectionRange(st.ss,st.se);}catch(e2){}
    ed.dispatchEvent(new Event("input",{bubbles:true}));ed.dispatchEvent(new Event("change",{bubbles:true}));
  }toast("تم الإدراج ✓");}catch(e){copyTxt(s,true);toast("اتنسخ فقط",true);}
}


function mkBtn(p,t,c,fn){var b=document.createElement("button");b.type="button";b.className="pec-btn"+(c?" "+c:"");b.textContent=t;b.addEventListener("click",fn);p.appendChild(b);}
function pushHist(e,r){if(!e||r===null||!isFinite(r))return;var cl=String(e).trim();st.hist=st.hist.filter(function(h){return h.e!==cl;});st.hist.unshift({e:cl,r:fmt(r,4)});if(st.hist.length>6)st.hist=st.hist.slice(0,6);sJ(S_HIST,st.hist);renderHist();}
function insTok(tok){var i=$("peCalcExpr"),a=typeof i.selectionStart==="number"?i.selectionStart:i.value.length,b=typeof i.selectionEnd==="number"?i.selectionEnd:a;i.value=i.value.slice(0,a)+tok+i.value.slice(b);st.expr=i.value;updEval();try{i.focus();i.setSelectionRange(a+tok.length,a+tok.length);}catch(e){}}
function renderVars(){
  var bar=$("peCalcVarsBar");bar.innerHTML="";
  function mkC(lbl,tok,isV,onDel){
    var b=document.createElement("button");b.type="button";b.className="pec-chip"+(isV?" var":"");
    var sp=document.createElement("span");sp.textContent=lbl;b.appendChild(sp);
    b.addEventListener("click",function(){insTok(tok);});
    if(onDel){var x=document.createElement("span");x.className="pec-chip-x";x.textContent="×";x.addEventListener("click",function(e){e.stopPropagation();onDel();});b.appendChild(x);}
    bar.appendChild(b);
  }
  var sy=document.createElement("button");sy.type="button";sy.className="pec-chip";sy.textContent="↻";
  sy.addEventListener("click",function(){var ok=syncDim();renderVars();updEval();if(st.tab==="canvas")renderPanel();toast(ok?"W="+st.W+" H="+st.H:"لا توجد لوحة ظاهرة",!ok);});
  bar.appendChild(sy);
  mkC("W="+st.W,"W",true);mkC("H="+st.H,"H",true);mkC("FPS="+st.FPS,"FPS",true);mkC("PI","PI",true);mkC("TAU","TAU",true);
  getChips().forEach(function(ch,idx){mkC(ch.name+"="+ch.val,ch.name,false,function(){var a=getChips();a.splice(idx,1);setChips(a);renderVars();updEval();});});
  var ad=document.createElement("button");ad.type="button";ad.className="pec-chip";ad.style.borderStyle="dashed";ad.textContent="+ متغير";
  ad.addEventListener("click",function(){st.addOpen=!st.addOpen;$("peCalcAddChipBox").style.display=st.addOpen?"flex":"none";});
  bar.appendChild(ad);
}
function renderHist(){
  var bx=$("peCalcHist");bx.innerHTML="";
  st.hist.forEach(function(h){var b=document.createElement("button");b.type="button";b.className="pec-chip";b.textContent=h.e+" = "+h.r;b.addEventListener("click",function(){$("peCalcExpr").value=h.e;st.expr=h.e;updEval();});bx.appendChild(b);});
}
function updEval(){var r=evalExpr(st.expr);st.res=r;$("peCalcRes").textContent=(r===null)?(st.expr.trim()?"...":"—"):(!isFinite(r)?"غير معرّف":"= "+fmt(r,4));}

["7","8","9","/","⌫","4","5","6","*","C","1","2","3","-","^","0",".","(",")","+","sin(","cos(","sqrt(","%","atan2("].forEach(function(k){
  var b=document.createElement("button");b.type="button";b.textContent=k;
  b.addEventListener("click",function(){var i=$("peCalcExpr");if(k==="C"){i.value="";st.expr="";updEval();}else if(k==="⌫"){i.value=i.value.slice(0,-1);st.expr=i.value;updEval();}else insTok(k);});
  $("peCalcKp").appendChild(b);
});

function renderPanel(){
  var p=$("peCalcPanel");p.innerHTML="";
  var bs=document.querySelectorAll("#peCalcTabs .pec-tab");
  for(var i=0;i<bs.length;i++)bs[i].classList.toggle("active",bs[i].dataset.pt===st.tab);
  if(st.tab==="canvas")cvPanel(p);else if(st.tab==="game")gmPanel(p);else if(st.tab==="music")muPanel(p);else if(st.tab==="tools")tlPanel(p);else gnPanel(p);
}
function mkCard(root,html){var d=document.createElement("div");d.className="pec-card";d.innerHTML=html;root.appendChild(d);return d;}

function cvPanel(root){
  mkCard(root,'<div class="pec-ct"><span>التوسيط والتقسيم</span><span style="color:#64748b;font-size:10px">W/H</span></div>'+
    '<div class="pec-g2"><label class="pec-lbl">عرض اللوحة W<input id="pcCvW" class="pec-inp" type="number" value="'+st.cvW+'"></label>'+
    '<label class="pec-lbl">عرض العنصر<input id="pcIW" class="pec-inp" type="number" value="'+st.cvIW+'"></label>'+
    '<label class="pec-lbl">الأعمدة<input id="pcCols" class="pec-inp" type="number" min="1" value="'+st.cvCols+'"></label>'+
    '<label class="pec-lbl">المسافة gap<input id="pcGap" class="pec-inp" type="number" value="'+st.cvGap+'"></label></div>'+
    '<div id="pcDivOut" class="pec-out"></div><div class="pec-row">'+
    '<button id="pcInsC" class="pec-btn pri" type="button">إدراج x الوسط</button>'+
    '<button id="pcInsX" class="pec-btn" type="button">إدراج المصفوفة</button>'+
    '<button id="pcCopyW" class="pec-btn" type="button">نسخ العرض</button></div>');
  function cDiv(){
    var W=+$("pcCvW").value||0,iw=+$("pcIW").value||0,n=Math.max(1,Math.round(+$("pcCols").value||1)),g=+$("pcGap").value||0;
    st.cvW=W;st.cvIW=iw;st.cvCols=n;st.cvGap=g;
    var cx=(W-iw)/2,cw=(W-g*(n-1))/n,xs=[];for(var i=0;i<n;i++)xs.push(+fmt(i*(cw+g),1));
    $("pcDivOut").textContent="center x = "+fmt(cx,2)+" (H="+st.H+" -> y="+fmt(st.H/2,1)+")\ncolW = "+fmt(cw,2)+"\nxs = ["+xs.join(", ")+"]";
    return{cx:fmt(cx,2),cw:fmt(cw,2),xs:"["+xs.join(", ")+"]"};
  }
  ["pcCvW","pcIW","pcCols","pcGap"].forEach(function(id){$(id).addEventListener("input",cDiv);});
  $("pcInsC").addEventListener("click",function(){insEd(cDiv().cx);});
  $("pcInsX").addEventListener("click",function(){insEd(cDiv().xs);});
  $("pcCopyW").addEventListener("click",function(){copyTxt(cDiv().cw);});cDiv();

  var c2=mkCard(root,'<div class="pec-ct"><span>الدرجات ↔ الراديان</span></div>'+
    '<div class="pec-g2"><label class="pec-lbl">درجات (°)<input id="pcDeg" class="pec-inp" type="number" step="any" value="'+st.deg+'"></label>'+
    '<label class="pec-lbl">راديان (rad)<input id="pcRad" class="pec-inp" type="number" step="any" value="'+fmt(st.deg*Math.PI/180,4)+'"></label></div>'+
    '<div class="pec-row"><button class="pec-btn" data-dg="45" type="button">45°</button><button class="pec-btn" data-dg="90" type="button">90°</button>'+
    '<button class="pec-btn" data-dg="180" type="button">180°</button><button class="pec-btn" data-dg="270" type="button">270°</button>'+
    '<button class="pec-btn" data-dg="360" type="button">360°</button><button id="pcInsR" class="pec-btn pri" type="button">إدراج rad</button></div>');
  $("pcDeg").addEventListener("input",function(){st.deg=+this.value||0;$("pcRad").value=fmt(st.deg*Math.PI/180,4);});
  $("pcRad").addEventListener("input",function(){st.deg=(+this.value||0)*180/Math.PI;$("pcDeg").value=fmt(st.deg,2);});
  var db=c2.querySelectorAll("[data-dg]");for(var i=0;i<db.length;i++)db[i].addEventListener("click",function(){st.deg=+this.dataset.dg;$("pcDeg").value=st.deg;$("pcRad").value=fmt(st.deg*Math.PI/180,4);});
  $("pcInsR").addEventListener("click",function(){insEd($("pcRad").value);});

  mkCard(root,'<div class="pec-ct"><span>محوّل الألوان HEX ↔ RGBA</span><span id="pcSw" class="pec-sw"></span></div>'+
    '<div class="pec-row"><input id="pcCP" type="color" value="'+st.colHex+'" style="width:40px;height:30px;border:none;background:none">'+
    '<input id="pcCH" class="pec-inp" value="'+st.colHex+'" style="flex:1">'+
    '<label class="pec-lbl" style="width:88px">Alpha <span id="pcAL">'+st.colA+'</span><input id="pcCA" type="range" min="0" max="1" step="0.05" value="'+st.colA+'"></label></div>'+
    '<div id="pcCO" class="pec-out"></div><div class="pec-row">'+
    '<button id="pcIH" class="pec-btn" type="button">HEX</button><button id="pcIR" class="pec-btn" type="button">RGB</button><button id="pcIA" class="pec-btn pri" type="button">إدراج RGBA</button></div>');
  function uC(){
    var h=normHex($("pcCH").value)||"#38bdf8",a=clamp(+$("pcCA").value,0,1);st.colHex=h;st.colA=a;
    $("pcCP").value=h;$("pcAL").textContent=fmt(a,2);var q=hex2rgb(h);
    var rgb="rgb("+q.r+", "+q.g+", "+q.b+")",rgba="rgba("+q.r+", "+q.g+", "+q.b+", "+fmt(a,2)+")";
    $("pcSw").style.background=rgba;$("pcCO").textContent=h+" | "+rgb+"\n"+rgba;return{hx:h,rgb:rgb,rgba:rgba};
  }
  $("pcCP").addEventListener("input",function(){$("pcCH").value=this.value;uC();});
  $("pcCH").addEventListener("input",uC);$("pcCA").addEventListener("input",uC);
  $("pcIH").addEventListener("click",function(){insEd(uC().hx);});$("pcIR").addEventListener("click",function(){insEd(uC().rgb);});$("pcIA").addEventListener("click",function(){insEd(uC().rgba);});uC();
}

function gmPanel(root){
  mkCard(root,'<div class="pec-ct"><span>الفريمات والوقت والسرعة</span></div>'+
    '<div class="pec-g3"><label class="pec-lbl">FPS<input id="pgF" class="pec-inp" type="number" value="'+st.FPS+'"></label>'+
    '<label class="pec-lbl">ثوانٍ<input id="pgS" class="pec-inp" type="number" step="any" value="'+st.gmSec+'"></label>'+
    '<label class="pec-lbl">سرعة px/s<input id="pgV" class="pec-inp" type="number" step="any" value="'+st.gmSpd+'"></label></div>'+
    '<div id="pgO" class="pec-out"></div><div class="pec-row">'+
    '<button id="pgIF" class="pec-btn pri" type="button">إدراج الفريمات</button>'+
    '<button id="pgIP" class="pec-btn" type="button">px/فريم</button><button id="pgCD" class="pec-btn" type="button">نسخ المسافة</button></div>');
  function cG(){
    var f=Math.max(1,+$("pgF").value||60),s=+$("pgS").value||0,v=+$("pgV").value||0;st.FPS=f;st.gmSec=s;st.gmSpd=v;sJ(S_FPS,f);
    var fr=s*f,pf=v/f,d=v*s;$("pgO").textContent="Frames="+fmt(fr,1)+" ("+fmt(s*1000,0)+"ms)\n1f="+fmt(1000/f,2)+"ms | "+fmt(pf,2)+" px/f | dist="+fmt(d,2);
    return{f:fmt(fr,1),pf:fmt(pf,2),d:fmt(d,2)};
  }
  ["pgF","pgS","pgV"].forEach(function(id){$(id).addEventListener("input",function(){cG();renderVars();});});
  $("pgIF").addEventListener("click",function(){insEd(cG().f);});$("pgIP").addEventListener("click",function(){insEd(cG().pf);});$("pgCD").addEventListener("click",function(){copyTxt(cG().d);});cG();

  mkCard(root,'<div class="pec-ct"><span>المسافة والزاوية بين نقطتين</span><button id="pgP2" class="pec-btn pri" type="button">📏 التقاط نقطتين</button></div>'+
    '<div class="pec-g4"><label class="pec-lbl">x1<input id="pgX1" class="pec-inp" type="number" value="'+st.x1+'"></label>'+
    '<label class="pec-lbl">y1<input id="pgY1" class="pec-inp" type="number" value="'+st.y1+'"></label>'+
    '<label class="pec-lbl">x2<input id="pgX2" class="pec-inp" type="number" value="'+st.x2+'"></label>'+
    '<label class="pec-lbl">y2<input id="pgY2" class="pec-inp" type="number" value="'+st.y2+'"></label></div>'+
    '<div id="pgPO" class="pec-out"></div><div class="pec-row">'+
    '<button id="pgID" class="pec-btn pri" type="button">إدراج المسافة</button>'+
    '<button id="pgIA" class="pec-btn" type="button">إدراج rad</button><button id="pgCO" class="pec-btn" type="button">نسخ {dx,dy}</button></div>');
  function cP(){
    var x1=+$("pgX1").value||0,y1=+$("pgY1").value||0,x2=+$("pgX2").value||0,y2=+$("pgY2").value||0;
    st.x1=x1;st.y1=y1;st.x2=x2;st.y2=y2;var dx=x2-x1,dy=y2-y1,ds=Math.hypot(dx,dy),r=Math.atan2(dy,dx);
    $("pgPO").textContent="dx="+fmt(dx,1)+" | dy="+fmt(dy,1)+"\ndist="+fmt(ds,2)+" | "+fmt(r*180/Math.PI,2)+"° ("+fmt(r,4)+" rad)";
    return{d:fmt(ds,2),r:fmt(r,4),o:"{dx:"+fmt(dx,1)+", dy:"+fmt(dy,1)+"}"};
  }
  ["pgX1","pgY1","pgX2","pgY2"].forEach(function(id){$(id).addEventListener("input",cP);});
  $("pgP2").addEventListener("click",function(){startPick(2);});
  $("pgID").addEventListener("click",function(){insEd(cP().d);});$("pgIA").addEventListener("click",function(){insEd(cP().r);});$("pgCO").addEventListener("click",function(){copyTxt(cP().o);});cP();
}

function muPanel(root){
  var c1=mkCard(root,'<div class="pec-ct"><span>BPM → ms (اضغط خانة للإدراج)</span></div>'+
    '<div class="pec-row"><input id="pmB" class="pec-inp" type="number" min="20" max="400" value="'+st.bpm+'" style="width:74px">'+
    '<button class="pec-btn" data-bpm="90" type="button">90</button><button class="pec-btn" data-bpm="110" type="button">110</button>'+
    '<button class="pec-btn" data-bpm="120" type="button">120</button><button class="pec-btn" data-bpm="128" type="button">128</button>'+
    '<button class="pec-btn" data-bpm="140" type="button">140</button><button class="pec-btn" data-bpm="160" type="button">160</button></div><div id="pmG" class="pec-bg"></div>');
  function rB(){
    var b=Math.max(1,+$("pmB").value||120);st.bpm=b;var q=60000/b,g=$("pmG");g.innerHTML="";
    [["1/1",q*4],["1/2",q*2],["1/4",q],["1/8",q/2],["1/16",q/4],["1/4.",q*1.5],["1/4T",q*2/3],["1/8T",q/3],["1/4 s",q/1000]].forEach(function(it,i){
      var v=i===8?fmt(it[1],3):fmt(it[1],1),el=document.createElement("div");el.className="pec-bc";
      el.innerHTML='<div class="pec-bk">'+it[0]+'</div><div class="pec-bv">'+v+(i===8?"s":"ms")+'</div>';
      el.addEventListener("click",function(){insEd(v);});g.appendChild(el);
    });
  }
  $("pmB").addEventListener("input",rB);
  var bb=c1.querySelectorAll("[data-bpm]");for(var i=0;i<bb.length;i++)bb[i].addEventListener("click",function(){$("pmB").value=this.dataset.bpm;rB();});rB();

  var opts="";for(var m=24;m<=107;m++)opts+='<option value="'+m+'"'+(m===st.midi?" selected":"")+'>'+NOTES[m%12]+(Math.floor(m/12)-1)+'</option>';
  var h0=fmt(440*Math.pow(2,(st.midi-69)/12),2);
  mkCard(root,'<div class="pec-ct"><span>النغمة ↔ التردد (Hz)</span></div>'+
    '<div class="pec-g2"><label class="pec-lbl">النغمة<select id="pmN" class="pec-inp">'+opts+'</select></label>'+
    '<label class="pec-lbl">Hz<input id="pmH" class="pec-inp" type="number" step="any" value="'+h0+'"></label></div>'+
    '<div id="pmO" class="pec-out"></div><div class="pec-row"><button id="pmCH" class="pec-btn" type="button">نسخ Hz</button><button id="pmIH" class="pec-btn pri" type="button">إدراج Hz</button></div>');
  function sH(hz){
    if(!(hz>0)){$("pmO").textContent="—";return;}
    var mf=69+12*Math.log(hz/440)/Math.LN2,mi=clamp(Math.round(mf),24,107),ct=Math.round((mf-mi)*100);
    $("pmO").textContent=NOTES[mi%12]+(Math.floor(mi/12)-1)+" | exact: "+fmt(440*Math.pow(2,(mi-69)/12),2)+" Hz | "+(ct>=0?"+":"")+ct+" cents";
  }
  $("pmN").addEventListener("change",function(){st.midi=+this.value;var hz=440*Math.pow(2,(st.midi-69)/12);$("pmH").value=fmt(hz,2);sH(hz);});
  $("pmH").addEventListener("input",function(){var hz=+this.value;if(hz>0){var mi=clamp(Math.round(69+12*Math.log(hz/440)/Math.LN2),24,107);st.midi=mi;$("pmN").value=String(mi);sH(hz);}});
  $("pmCH").addEventListener("click",function(){copyTxt($("pmH").value);});$("pmIH").addEventListener("click",function(){insEd($("pmH").value);});sH(+h0);
}

function tlPanel(root){
  mkCard(root,'<div class="pec-ct"><span>مولّد المتتابعات</span><button id="ptSM" class="pec-btn" type="button">'+(st.seqMode==="step"?"خطوة ثابتة":"توزيع متساوٍ")+'</button></div>'+
    '<div class="pec-g3"><label class="pec-lbl">البداية<input id="ptSt" class="pec-inp" type="number" step="any" value="'+st.seqStart+'"></label>'+
    '<label class="pec-lbl">'+(st.seqMode==="step"?"الخطوة":"النهاية")+'<input id="ptMd" class="pec-inp" type="number" step="any" value="'+(st.seqMode==="step"?st.seqStep:st.seqEnd)+'"></label>'+
    '<label class="pec-lbl">العدد<input id="ptCn" class="pec-inp" type="number" min="2" max="50" value="'+st.seqCnt+'"></label></div>'+
    '<div id="ptSO" class="pec-out"></div><div class="pec-row">'+
    '<button id="ptIA" class="pec-btn pri" type="button">إدراج [...]</button><button id="ptIC" class="pec-btn" type="button">نسخ فواصل</button><button id="ptIL" class="pec-btn" type="button">نسخ أسطر</button></div>');
  function cSq(){
    var a=+$("ptSt").value||0,m=+$("ptMd").value||0,n=clamp(Math.round(+$("ptCn").value||2),2,50);
    st.seqStart=a;st.seqCnt=n;if(st.seqMode==="step")st.seqStep=m;else st.seqEnd=m;
    var ar=[];for(var i=0;i<n;i++)ar.push(fmt(st.seqMode==="step"?(a+i*m):(a+(m-a)*i/(n-1)),2));
    var s="["+ar.join(", ")+"]";$("ptSO").textContent=s;return{arr:s,csv:ar.join(", "),ln:ar.join("\n")};
  }
  $("ptSM").addEventListener("click",function(){st.seqMode=st.seqMode==="step"?"even":"step";renderPanel();});
  ["ptSt","ptMd","ptCn"].forEach(function(id){$(id).addEventListener("input",cSq);});
  $("ptIA").addEventListener("click",function(){insEd(cSq().arr);});$("ptIC").addEventListener("click",function(){copyTxt(cSq().csv);});$("ptIL").addEventListener("click",function(){copyTxt(cSq().ln);});cSq();

  mkCard(root,'<div class="pec-ct"><span>حاسبة التدرّج والـ Lerp</span><button id="ptLM" class="pec-btn" type="button">'+(st.lpMode==="num"?"أرقام":"ألوان")+'</button></div>'+
    (st.lpMode==="num"
      ?'<div class="pec-g3"><label class="pec-lbl">من a<input id="ptLA" class="pec-inp" type="number" step="any" value="'+st.lpA+'"></label><label class="pec-lbl">إلى b<input id="ptLB" class="pec-inp" type="number" step="any" value="'+st.lpB+'"></label><label class="pec-lbl">قيمة عكسية<input id="ptLV" class="pec-inp" type="number" step="any" value="'+st.lpV+'"></label></div>'
      :'<div class="pec-g2"><label class="pec-lbl">لون 1<input id="ptLCA" class="pec-inp" value="'+st.lpCA+'"></label><label class="pec-lbl">لون 2<input id="ptLCB" class="pec-inp" value="'+st.lpCB+'"></label></div>')+
    '<div class="pec-row"><span style="font-size:10.5px;color:#94a3b8;font-weight:700">t=<span id="ptTL">'+fmt(st.lpT,2)+'</span></span>'+
    '<input id="ptTR" type="range" min="0" max="1" step="0.01" value="'+st.lpT+'" style="flex:1">'+(st.lpMode==="col"?'<span id="ptLSw" class="pec-sw"></span>':'')+'</div>'+
    '<div id="ptLO" class="pec-out"></div><div id="ptLBts" class="pec-row"></div>');
  function cLp(){
    var t=clamp(+$("ptTR").value,0,1);st.lpT=t;$("ptTL").textContent=fmt(t,2);
    if(st.lpMode==="num"){
      var a=+$("ptLA").value||0,b=+$("ptLB").value||0,v=+$("ptLV").value||0;st.lpA=a;st.lpB=b;st.lpV=v;
      var r=a+(b-a)*t,iv=b!==a?(v-a)/(b-a):0;$("ptLO").textContent="lerp="+fmt(r,3)+" | "+fmt(r,2)+"px | "+fmt(t*100,1)+"%\ninverseLerp("+v+") → t="+fmt(iv,4);
      return{m:fmt(r,3),px:fmt(r,2)+"px",pc:fmt(t*100,1)+"%"};
    }
    var ca=hex2rgb($("ptLCA").value)||{r:56,g:189,b:248},cb=hex2rgb($("ptLCB").value)||{r:244,g:63,b:94};
    var rr=Math.round(ca.r+(cb.r-ca.r)*t),gg=Math.round(ca.g+(cb.g-ca.g)*t),bb=Math.round(ca.b+(cb.b-ca.b)*t);
    var hx=rgb2hex(rr,gg,bb),rg="rgb("+rr+", "+gg+", "+bb+")";$("ptLSw").style.background=hx;$("ptLO").textContent=hx+" | "+rg;return{m:hx,rg:rg};
  }
  var lb=$("ptLBts");
  if(st.lpMode==="num"){["ptLA","ptLB","ptLV","ptTR"].forEach(function(id){$(id).addEventListener("input",cLp);});mkBtn(lb,"إدراج الرقم","pri",function(){insEd(cLp().m);});mkBtn(lb,"إدراج px","",function(){insEd(cLp().px);});mkBtn(lb,"نسخ %","",function(){copyTxt(cLp().pc);});}
  else{["ptLCA","ptLCB","ptTR"].forEach(function(id){$(id).addEventListener("input",cLp);});mkBtn(lb,"إدراج HEX","pri",function(){insEd(cLp().m);});mkBtn(lb,"إدراج RGB","",function(){insEd(cLp().rg);});}
  $("ptLM").addEventListener("click",function(){st.lpMode=st.lpMode==="num"?"col":"num";renderPanel();});cLp();

  mkCard(root,'<div class="pec-ct"><span>مخرجات كود جاهزة</span><button id="ptSP" class="pec-btn" type="button">🎯 التقاط</button></div>'+
    '<div class="pec-g4"><label class="pec-lbl">x<input id="psX" class="pec-inp" type="number" value="'+st.sx+'"></label>'+
    '<label class="pec-lbl">y<input id="psY" class="pec-inp" type="number" value="'+st.sy+'"></label>'+
    '<label class="pec-lbl">w<input id="psW" class="pec-inp" type="number" value="'+st.sw+'"></label>'+
    '<label class="pec-lbl">h/r<input id="psH" class="pec-inp" type="number" value="'+st.sh+'"></label></div><div id="psB" class="pec-row"></div>');
  function gS(){st.sx=+$("psX").value||0;st.sy=+$("psY").value||0;st.sw=+$("psW").value||0;st.sh=+$("psH").value||0;return{o:"{x:"+st.sx+", y:"+st.sy+"}",f:"ctx.fillRect("+st.sx+", "+st.sy+", "+st.sw+", "+st.sh+");",s:"ctx.strokeRect("+st.sx+", "+st.sy+", "+st.sw+", "+st.sh+");",a:"ctx.arc("+st.sx+", "+st.sy+", "+st.sh+", 0, Math.PI*2);"};}
  var sb=$("psB");mkBtn(sb,"{x,y}","",function(){insEd(gS().o);});mkBtn(sb,"fillRect","pri",function(){insEd(gS().f);});mkBtn(sb,"strokeRect","",function(){insEd(gS().s);});mkBtn(sb,"arc","",function(){insEd(gS().a);});
  $("ptSP").addEventListener("click",function(){startPick(1);});
}

function gnPanel(root){
  mkCard(root,'<div class="pec-ct"><span>الأنظمة العددية</span></div>'+
    '<div class="pec-g2"><label class="pec-lbl">DEC<input id="pbD" class="pec-inp"></label><label class="pec-lbl">HEX<input id="pbH" class="pec-inp"></label>'+
    '<label class="pec-lbl">BIN<input id="pbB" class="pec-inp"></label><label class="pec-lbl">OCT<input id="pbO" class="pec-inp"></label></div>'+
    '<div class="pec-row"><button id="pbIH" class="pec-btn pri" type="button">إدراج 0xHEX</button><button id="pbIB" class="pec-btn" type="button">إدراج 0bBIN</button></div>');
  function sB(s,bs,rx){var w=s.trim().replace(/^0[xXbBoO]/,"");if(!w||!rx.test(w))return;var n=parseInt(w,bs);if(!isFinite(n)||Math.abs(n)>Number.MAX_SAFE_INTEGER)return;st.bVal=String(n);if(bs!==10)$("pbD").value=n.toString(10);if(bs!==16)$("pbH").value=n.toString(16).toUpperCase();if(bs!==2)$("pbB").value=n.toString(2);if(bs!==8)$("pbO").value=n.toString(8);}
  $("pbD").value=st.bVal;sB(st.bVal,10,/^-?[0-9]+$/);
  $("pbD").addEventListener("input",function(){sB(this.value,10,/^-?[0-9]+$/);});
  $("pbH").addEventListener("input",function(){sB(this.value,16,/^-?[0-9a-fA-F]+$/);});
  $("pbB").addEventListener("input",function(){sB(this.value,2,/^-?[01]+$/);});
  $("pbO").addEventListener("input",function(){sB(this.value,8,/^-?[0-7]+$/);});
  $("pbIH").addEventListener("click",function(){insEd("0x"+$("pbH").value);});
  $("pbIB").addEventListener("click",function(){insEd("0b"+$("pbB").value);});

  mkCard(root,'<div class="pec-ct"><span>النسب المئوية والأحجام (1024)</span></div>'+
    '<div class="pec-g2"><label class="pec-lbl">نسبة / جزء<input id="ppA" class="pec-inp" type="number" step="any" value="'+st.pA+'"></label><label class="pec-lbl">الكل<input id="ppB" class="pec-inp" type="number" step="any" value="'+st.pB+'"></label></div>'+
    '<div id="ppO" class="pec-out"></div><div class="pec-row"><input id="pzV" class="pec-inp" type="number" step="any" value="'+st.zVal+'" style="flex:1">'+
    '<select id="pzU" class="pec-inp" style="width:68px"><option value="B"'+(st.zUnit==="B"?" selected":"")+'>B</option><option value="KB"'+(st.zUnit==="KB"?" selected":"")+'>KB</option><option value="MB"'+(st.zUnit==="MB"?" selected":"")+'>MB</option><option value="GB"'+(st.zUnit==="GB"?" selected":"")+'>GB</option></select></div><div id="pzO" class="pec-out"></div>');
  function cGn(){
    var a=+$("ppA").value||0,b=+$("ppB").value||0;st.pA=a;st.pB=b;
    $("ppO").textContent=fmt(a,2)+"% of "+fmt(b,2)+" = "+fmt(a/100*b,3)+"\n"+fmt(a,2)+" / "+fmt(b,2)+" = "+fmt(b?a/b*100:0,2)+"%";
    var v=+$("pzV").value||0,u=$("pzU").value;st.zVal=v;st.zUnit=u;
    var by=v*(u==="B"?1:u==="KB"?1024:u==="MB"?1048576:1073741824);
    $("pzO").textContent=fmt(by,0)+" B | "+fmt(by/1024,2)+" KB\n"+fmt(by/1048576,3)+" MB | "+fmt(by/1073741824,4)+" GB";
  }
  ["ppA","ppB","pzV","pzU"].forEach(function(id){$(id).addEventListener("input",cGn);$(id).addEventListener("change",cGn);});cGn();
}

function stopPick(re){st.pick=null;pickBar.classList.remove("open");document.removeEventListener("pointerdown",onPick,true);if(re){win.classList.add("open");st.open=true;renderVars();renderPanel();}}
function onPick(e){
  if(!st.pick||(e.target&&e.target.closest&&e.target.closest("#peCalcPickBar")))return;
  var cx=e.clientX,cy=e.clientY,cv=visCanvases(),tg=e.target&&e.target.tagName==="CANVAS"?e.target:null;
  if(!tg)for(var i=0;i<cv.length;i++){var r=cv[i].getBoundingClientRect();if(cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom){tg=cv[i];break;}}
  if(!tg){$("peCalcPickMsg").textContent="المس داخل لوحة الرسم أو اللعبة!";return;}
  e.preventDefault();e.stopPropagation();
  function bk(ev){ev.preventDefault();ev.stopPropagation();}document.addEventListener("click",bk,true);setTimeout(function(){document.removeEventListener("click",bk,true);},350);
  var rc=tg.getBoundingClientRect(),px=Math.round((cx-rc.left)*((tg.width||rc.width)/(rc.width||1))),py=Math.round((cy-rc.top)*((tg.height||rc.height)/(rc.height||1)));
  if(tg.width>0&&tg.height>0){st.W=Math.round(tg.width);st.H=Math.round(tg.height);st.cvW=st.W;}
  pingDot.style.left=cx+"px";pingDot.style.top=cy+"px";pingDot.style.display="block";setTimeout(function(){pingDot.style.display="none";},750);
  st.pick.pts.push({x:px,y:py});
  if(st.pick.mode===1){st.sx=st.x1=px;st.sy=st.y1=py;st.tab="tools";stopPick(true);toast("تم الالتقاط: ("+px+", "+py+")");}
  else if(st.pick.pts.length<2)$("peCalcPickMsg").textContent="النقطة 1=("+px+","+py+") — المس 2";
  else{var p1=st.pick.pts[0],p2=st.pick.pts[1];st.x1=st.sx=p1.x;st.y1=st.sy=p1.y;st.x2=p2.x;st.y2=p2.y;st.tab="game";stopPick(true);toast("تم التقاط نقطتين ✓");}
}
function startPick(m){if(!visCanvases().length){toast("افتح معمل الرسم أو الألعاب أولاً",true);return;}st.pick={mode:m,pts:[]};win.classList.remove("open");$("peCalcPickMsg").textContent=m===1?"المس نقطة على المعاينة":"المس النقطة الأولى";pickBar.classList.add("open");document.addEventListener("pointerdown",onPick,true);}
$("peCalcPickCancel").addEventListener("click",function(){stopPick(true);});
$("peCalcCloseBtn").addEventListener("click",function(){win.classList.remove("open");st.open=false;});
$("peCalcAlphaBtn").addEventListener("click",function(){st.alpha=!st.alpha;win.classList.toggle("translucent",st.alpha);this.classList.toggle("on",st.alpha);});
$("peCalcPick1Btn").addEventListener("click",function(){startPick(1);});
$("peCalcPick2Btn").addEventListener("click",function(){startPick(2);});
$("peCalcExpr").addEventListener("input",function(){st.expr=this.value;updEval();});
$("peCalcExpr").addEventListener("keydown",function(e){if(e.key==="Enter"&&st.res!==null)pushHist(st.expr,st.res);});
$("peCalcKpToggle").addEventListener("click",function(){st.kpOpen=!st.kpOpen;$("peCalcKp").style.display=st.kpOpen?"grid":"none";});
$("peCalcModeBtn").addEventListener("click",function(){st.insMode=st.insMode==="val"?"expr":"val";this.textContent=st.insMode==="val"?"النتيجة":"المعادلة";});
function outTxt(){return st.insMode==="expr"?st.expr.trim():(st.res!==null&&isFinite(st.res)?fmt(st.res,4):st.expr.trim());}
$("peCalcCopyBtn").addEventListener("click",function(){var t=outTxt();if(!t)return;if(st.res!==null)pushHist(st.expr,st.res);copyTxt(t);});
$("peCalcInsBtn").addEventListener("click",function(){var t=outTxt();if(!t)return;if(st.res!==null)pushHist(st.expr,st.res);insEd(t);});
$("peChipSave").addEventListener("click",function(){
  var nm=$("peChipName").value.trim().replace(/[^A-Za-z0-9_]/g,""),v=Number($("peChipVal").value);
  if(!nm||!/^[A-Za-z_]/.test(nm)||isNaN(v)){toast("اسم إنجليزي وقيمة رقمية",true);return;}
  var a=getChips(),ix=-1;for(var i=0;i<a.length;i++)if(a[i].name.toLowerCase()===nm.toLowerCase())ix=i;
  if(ix>=0)a[ix].val=v;else a.push({name:nm,val:v});setChips(a);
  $("peChipName").value="";$("peChipVal").value="";st.addOpen=false;$("peCalcAddChipBox").style.display="none";renderVars();updEval();toast("تم حفظ "+nm+"="+v);
});
var tb=document.querySelectorAll("#peCalcTabs .pec-tab");for(var ti=0;ti<tb.length;ti++)tb[ti].addEventListener("click",function(){st.tab=this.dataset.pt;renderPanel();});

var hd=$("peCalcHdr"),dg=null;
function bD(x,y,t){if(t&&t.closest&&t.closest("button"))return;var r=win.getBoundingClientRect();win.style.left=r.left+"px";win.style.top=r.top+"px";win.style.right="auto";st.posSet=true;dg={sx:x,sy:y,ox:r.left,oy:r.top};}
function mD(x,y){if(!dg)return;var w=win.offsetWidth||340;win.style.left=clamp(dg.ox+x-dg.sx,4,Math.max(4,window.innerWidth-w-4))+"px";win.style.top=clamp(dg.oy+y-dg.sy,4,Math.max(4,window.innerHeight-120))+"px";}
hd.addEventListener("mousedown",function(e){bD(e.clientX,e.clientY,e.target);});document.addEventListener("mousemove",function(e){mD(e.clientX,e.clientY);});document.addEventListener("mouseup",function(){dg=null;});
hd.addEventListener("touchstart",function(e){if(e.touches&&e.touches[0])bD(e.touches[0].clientX,e.touches[0].clientY,e.target);},{passive:true});
document.addEventListener("touchmove",function(e){if(dg&&e.touches&&e.touches[0]){e.preventDefault();mD(e.touches[0].clientX,e.touches[0].clientY);}},{passive:false});document.addEventListener("touchend",function(){dg=null;});

function togWin(){
  if(st.pick){stopPick(true);return;}
  st.open=!st.open;
  if(st.open){syncDim();st.tab=detectTab();renderVars();renderHist();renderPanel();updEval();if(!st.posSet){win.style.left=Math.max(8,Math.round((window.innerWidth-Math.min(352,window.innerWidth-16))/2))+"px";win.style.top="56px";}win.classList.add("open");}
  else win.classList.remove("open");
}
function mountBtn(){
  if($("peCalcTriggerBtn"))return true;
  var b=document.createElement("button");b.id="peCalcTriggerBtn";b.type="button";b.textContent="🧮";b.title="حاسبة المطوّر";b.addEventListener("click",togWin);
  var es=document.querySelectorAll("span,div,button,a,small,b");
  for(var i=0;i<es.length;i++){var e=es[i];if(!e.children.length&&/^v\d+\.\d+\.\d+/.test((e.textContent||"").trim())){var r=e.getBoundingClientRect();if(r.height>0&&r.top<75&&e.parentElement){e.insertAdjacentElement("afterend",b);return true;}}}
  b.classList.add("floating-fb");document.body.appendChild(b);return false;
}
if(!mountBtn()){var tr=0,iv=setInterval(function(){tr++;var o=$("peCalcTriggerBtn");if(o&&o.classList.contains("floating-fb"))o.remove();if(mountBtn()||tr>=4)clearInterval(iv);},600);}
})();
