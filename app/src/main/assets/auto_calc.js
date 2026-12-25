(function(){
"use strict";
if(window.__PE_AUTO_CALC__)return;
window.__PE_AUTO_CALC__=true;

function $(id){return document.getElementById(id);}
function fmt(n,d){
  if(typeof n!=="number"||!isFinite(n))return"—";
  if(Math.abs(n)<1e-10)return"0";
  var p=Math.pow(10,typeof d==="number"?d:4);
  return String(Math.round(n*p)/p);
}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}

var st={
  open:false,editor:null,tokens:[],undo:[],
  parts:[],selIdx:-1,res:null,exp:"",
  armed:false,replaceAll:false,cat:"basic",
  splitVal:null,flashTok:-1,rawMode:false
};

var css=document.createElement("style");css.id="peAutoCalcStyle";
css.textContent=[
  "#peACBtn{display:inline-flex;align-items:center;justify-content:center;gap:3px;background:#0f2942;color:#7dd3fc;border:1px solid #38bdf8;border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800;cursor:pointer;flex-shrink:0;margin-inline-start:6px;white-space:nowrap}",
  "#peACBtn.on{background:#0284c7;color:#020617;border-color:#e0f2fe}",
  "#peACBtn.floating-fb{position:fixed;top:10px;left:118px;z-index:9980;margin:0}",
  "#peACOverlay{position:fixed;top:52px;left:0;right:0;bottom:292px;z-index:2147483050;background:#070d1a;border-top:1px solid #38bdf8;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 8px 18px;display:none;direction:ltr;font-family:ui-monospace,monospace;font-size:13px;line-height:1.9;color:#cbd5e1;white-space:pre}",
  "#peACOverlay.open{display:block}",
  ".peac-ln{display:inline-block;width:28px;color:#475569;user-select:none;text-align:right;margin-right:8px;font-size:11px}",
  ".peac-num{display:inline-block;padding:0 5px;margin:0 1px;border-radius:6px;background:rgba(56,189,248,.16);color:#7dd3fc;border:1px solid rgba(56,189,248,.45);font-weight:800;cursor:pointer;line-height:1.45}",
  ".peac-num.armed-hint{border-color:#fbbf24;background:rgba(251,191,36,.16);color:#fde68a}",
  ".peac-num.flash{background:#10b981!important;color:#020617!important;border-color:#6ee7b7!important;box-shadow:0 0 12px rgba(16,185,129,.7)}",
  "#peACBar{position:fixed;left:0;right:0;bottom:0;z-index:2147483100;background:#0b1222;border-top:2px solid #38bdf8;color:#e2e8f0;padding:7px 8px 10px;display:none;flex-direction:column;gap:5px;direction:rtl;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 -12px 32px rgba(0,0,0,.78);max-height:296px;overflow-y:auto}",
  "#peACBar.open{display:flex}",
  ".peac-top{display:flex;align-items:center;justify-content:space-between;gap:5px}",
  ".peac-title{font-size:12px;font-weight:800;color:#38bdf8;white-space:nowrap}",
  ".peac-row{display:flex;align-items:center;gap:4px;flex-wrap:wrap}",
  ".peac-ltr{direction:ltr!important;text-align:left!important;unicode-bidi:isolate}",
  ".peac-scroll{display:flex;align-items:center;gap:4px;overflow-x:auto;padding-bottom:1px}",
  ".peac-scroll::-webkit-scrollbar{display:none}",
  ".peac-btn{background:#16223a;color:#e2e8f0;border:1px solid #2b3c5c;border-radius:8px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0}",
  ".peac-btn.on{background:#0284c7;color:#020617;border-color:#38bdf8}",
  ".peac-btn.warn{background:#451a03;color:#fde68a;border-color:#f59e0b}",
  ".peac-btn.del{background:#450a0a;color:#fca5a5;border-color:#ef4444}",
  ".peac-stage{display:flex;align-items:center;gap:4px;flex-wrap:nowrap;overflow-x:auto;direction:ltr!important;background:#070c18;border:1px solid #1e293b;border-radius:9px;padding:5px 6px;min-height:36px}",
  ".peac-stage::-webkit-scrollbar{display:none}",
  ".peac-tok{display:inline-flex;align-items:center;gap:3px;background:#111a2e;border:1px solid #334155;border-radius:7px;padding:3px 7px;font-family:ui-monospace,monospace;font-size:13px;font-weight:800;color:#f8fafc;direction:ltr;cursor:pointer;flex-shrink:0}",
  ".peac-tok.op{background:#0f2942;color:#38bdf8;border-color:#0ea5e9;padding:3px 6px}",
  ".peac-tok.sel{border-color:#fbbf24;background:#451a03;color:#fde68a}",
  ".peac-res{display:inline-flex;align-items:center;gap:4px;background:#0f2942;border:1.5px solid #38bdf8;border-radius:9px;padding:4px 10px;font-family:ui-monospace,monospace;font-size:14px;font-weight:900;color:#7dd3fc;direction:ltr;cursor:pointer;flex-shrink:0}",
  ".peac-res.armed{background:#451a03;border-color:#fbbf24;color:#fde68a;box-shadow:0 0 12px rgba(251,191,36,.45)}",
  ".peac-inp{background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:7px;padding:4px 7px;font-family:ui-monospace,monospace;font-size:12px;direction:ltr!important;text-align:left!important;box-sizing:border-box}",
  ".peac-inp:focus{outline:none;border-color:#38bdf8}",
  ".peac-exp{font-size:11px;color:#94a3b8;font-family:ui-monospace,monospace;direction:ltr!important;text-align:left!important;background:#070c18;border:1px solid #1e293b;border-radius:7px;padding:3px 7px;min-height:18px;white-space:nowrap;overflow-x:auto}",
  ".peac-sub{display:flex;align-items:center;gap:4px;background:#070c18;border:1px solid #334155;border-radius:8px;padding:4px 6px;flex-wrap:wrap}"
].join("\n");
document.head.appendChild(css);

var ov=document.createElement("div");ov.id="peACOverlay";document.body.appendChild(ov);
var bar=document.createElement("div");bar.id="peACBar";
bar.innerHTML=
  '<div class="peac-top">'+
    '<span class="peac-title">⚡ الحساب التلقائي v3.7</span>'+
    '<div class="peac-row">'+
      '<button id="peACAll" class="peac-btn" type="button">الكل: لا</button>'+
      '<button id="peACUndo" class="peac-btn" type="button">↶ تراجع</button>'+
      '<button id="peACClose" class="peac-btn" type="button">×</button>'+
    '</div>'+
  '</div>'+
  '<div class="peac-row" style="flex-wrap:nowrap">'+
    '<div class="peac-stage" id="peACStage" style="flex:1"></div>'+
    '<button id="peACResBtn" class="peac-res" type="button">= —</button>'+
  '</div>'+
  '<div class="peac-exp" id="peACExp">اضغط على أي رقم في الكود بالأعلى أو أضف رقماً يدوياً</div>'+
  '<div class="peac-sub" id="peACManualBox">'+
    '<input id="peACManualInp" class="peac-inp" type="number" step="any" placeholder="رقم يدوي" style="width:92px">'+
    '<button id="peACAddManual" class="peac-btn on" type="button">+ إضافة</button>'+
    '<button id="peACRawTog" class="peac-btn" type="button">✎ تعديل السطر</button>'+
    '<button id="peACBack" class="peac-btn" type="button">⌫</button>'+
    '<button id="peACClear" class="peac-btn del" type="button">مسح</button>'+
  '</div>'+
  '<div class="peac-sub" id="peACRawBox" style="display:none;flex-wrap:nowrap">'+
    '<input id="peACRawInp" class="peac-inp" type="text" placeholder="(156 + 200) / 2 - 40" style="flex:1">'+
    '<button id="peACRawApply" class="peac-btn on" type="button">تطبيق</button>'+
  '</div>'+
  '<div class="peac-sub" id="peACEditBox" style="display:none"></div>'+
  '<div class="peac-sub" id="peACSplitBox" style="display:none"></div>'+
  '<div class="peac-scroll">'+
    '<button class="peac-btn" data-cat="basic" type="button">أساسي</button>'+
    '<button class="peac-btn" data-cat="2d" type="button">2D / رسم</button>'+
    '<button class="peac-btn" data-cat="3d" type="button">3D / ألعاب</button>'+
    '<button id="peACSplitBtn" class="peac-btn" type="button">✂ تقسيم</button>'+
  '</div>'+
  '<div class="peac-scroll peac-ltr" id="peACOps"></div>';
document.body.appendChild(bar);


var OPS={
  basic:[["+","+"],["-","-"],["*","×"],["/","÷"],["%","%"],["^","^"],["(","("],[")",")"],["round","round"],["floor","floor"]],
  "2d":[["mid","mid"],["diff","diff"],["d2r","deg→rad"],["r2d","rad→deg"],["half","×0.5"],["dbl","×2"],["neg","±"]],
  "3d":[["dist2","dist2D"],["dist3","dist3D"],["atan2","atan2"],["lerp","lerp"],["sqrt","√"],["sq","x²"],["sin","sin°"],["cos","cos°"]]
};

var FNS={
  sin:function(d){return Math.sin(d*Math.PI/180);},cos:function(d){return Math.cos(d*Math.PI/180);},
  tan:function(d){return Math.tan(d*Math.PI/180);},sqrt:Math.sqrt,abs:Math.abs,
  round:Math.round,floor:Math.floor,ceil:Math.ceil,pow:Math.pow,
  min:Math.min,max:Math.max,
  d2r:function(d){return d*Math.PI/180;},r2d:function(r){return r*180/Math.PI;},
  half:function(x){return x*0.5;},dbl:function(x){return x*2;},
  neg:function(x){return -x;},sq:function(x){return x*x;},
  mid:function(a,b){return (a+b)/2;},diff:function(a,b){return Math.abs(a-b);},
  dist2:function(a,b,c,d){return arguments.length>=4?Math.hypot(c-a,d-b):Math.hypot(a,b);},
  dist3:function(x,y,z){return Math.hypot(x,y,z);},
  atan2:function(y,x){return Math.atan2(y,x);},
  lerp:function(a,b,t){return a+(b-a)*(typeof t==="number"?t:0.5);},
  asin:function(x){return Math.asin(x)*180/Math.PI;},
  acos:function(x){return Math.acos(x)*180/Math.PI;},
  atan:function(x){return Math.atan(x)*180/Math.PI;},
  clamp:function(x,a,b){return Math.max(a,Math.min(b,x));},
  norm:function(x,a,b){return (b-a)?(x-a)/(b-a):0;},
  map:function(x,a,b,c,d){return c+(d-c)*((b-a)?(x-a)/(b-a):0);},
  hypot:Math.hypot
};

function safeEval(raw){
  if(!raw||!String(raw).trim())return null;
  var ex=String(raw).replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/π/g,"3.141592653589793"),pos=0,L=ex.length;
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
      var nm=ex.slice(b,pos).toLowerCase();ws();
      if(pk()==="("){
        var fn=FNS[nm];if(!fn)throw 1;pos++;var ar=[];
        if(pk()!==")"){ar.push(pE());while(pk()===","){pos++;ar.push(pE());}}
        if(pk()!==")")throw 1;pos++;return fn.apply(null,ar);
      }
      if(nm==="pi")return Math.PI;
      throw 1;
    }
    throw 1;
  }
  try{var r=pE();ws();return(pos===L&&typeof r==="number"&&isFinite(r))?r:null;}catch(e){return null;}
}

function isOp(t){return t==="+"||t==="-"||t==="*"||t==="/"||t==="%"||t==="^"||t==="("||t===")";}
function isNum(t){return /^-?(?:\d+\.\d+|\d+|\.\d+)$/.test(String(t));}
function exprStr(){return st.parts.join(" ");}
function parseToParts(str){
  var out=[],re=/[A-Za-z_][A-Za-z0-9_]*|\d+\.\d+|\d+|\.\d+|[+\-*/%^(),]/g,m;
  var s=String(str).replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-");
  while((m=re.exec(s))!==null){
    var tk=m[0];
    if(tk==="-"&&(!out.length||isOp(out[out.length-1])&&out[out.length-1]!==")")){
      var nx=re.exec(s);
      if(nx&&isNum(nx[0])){out.push("-"+nx[0]);continue;}
      else if(nx){out.push(tk);out.push(nx[0]);continue;}
    }
    out.push(tk);
  }
  return out;
}

function findEditor(){
  var v=document.querySelector(".view.active");
  if(v){var ts=v.querySelectorAll("textarea");for(var i=0;i<ts.length;i++){var r=ts[i].getBoundingClientRect();if(r.width>20&&r.height>20)return ts[i];}}
  var all=document.querySelectorAll("textarea");
  for(var j=0;j<all.length;j++){var q=all[j].getBoundingClientRect();if(q.width>20&&q.height>20)return all[j];}
  return null;
}

var NUM_RE=/-?(?:\d+\.\d+|\d+)/g;
function parseCode(){
  var code=st.editor?st.editor.value:"";
  st.tokens=[];var html="",line=1,last=0,m;NUM_RE.lastIndex=0;
  function addText(t){var p=t.split("\n");for(var i=0;i<p.length;i++){if(i>0)html+='\n<span class="peac-ln">'+(++line)+'</span>';html+=esc(p[i]);}}
  html+='<span class="peac-ln">1</span>';
  while((m=NUM_RE.exec(code))!==null){
    var s=m.index,val=m[0];
    if(val[0]==="-"&&s>0&&/[0-9A-Za-z_)\]]/.test(code[s-1])){val=val.slice(1);s++;}
    var prev=code[s-1]||"",next=code[s+val.length]||"";
    if(/[A-Za-z_]/.test(prev)&&/[A-Za-z_]/.test(next))continue;
    addText(code.slice(last,s));
    var idx=st.tokens.length;st.tokens.push({s:s,e:s+val.length,v:val});
    html+='<span class="peac-num'+(st.armed?" armed-hint":"")+(st.flashTok===idx?" flash":"")+'" data-i="'+idx+'">'+esc(val)+'</span>';
    last=s+val.length;
  }
  addText(code.slice(last));ov.innerHTML=html;
}

function calcNow(){
  var s=exprStr().trim();
  if(!s){st.res=null;st.exp="اضغط على أي رقم في الكود بالأعلى أو أضف رقماً يدوياً";return;}
  var r=safeEval(s);
  if(r!==null){st.res=fmt(r,4);st.exp=s+" = "+st.res;}
  else{st.res=null;st.exp=s+"  (أكمل المعادلة)";}
}

function renderBar(){
  calcNow();
  var sg=$("peACStage");sg.innerHTML="";
  st.parts.forEach(function(tk,i){
    var b=document.createElement("button");b.type="button";
    b.className="peac-tok"+(isOp(tk)?" op":"")+(st.selIdx===i?" sel":"");
    b.textContent=(tk==="*"?"×":tk==="/"?"÷":tk);
    b.addEventListener("click",function(){
      st.selIdx=(st.selIdx===i?-1:i);st.splitVal=null;renderBar();
    });
    sg.appendChild(b);
  });

  var rb=$("peACResBtn");
  rb.className="peac-res"+(st.armed?" armed":"");
  rb.textContent=st.armed?("جاهز: "+(st.res||"—")+" ✎"):("= "+(st.res||"—"));

  var expEl=$("peACExp");var isAr=st.armed||/[؀-ۿ]/.test(st.exp);
  expEl.style.direction=isAr?"rtl":"ltr";
  expEl.style.textAlign=isAr?"right":"left";
  expEl.style.fontFamily=isAr?"system-ui,-apple-system,sans-serif":"ui-monospace,monospace";
  expEl.textContent=st.armed?"اضغط أي رقم في الكود لاستبداله بالناتج "+st.res:st.exp;
  if(st.open){ov.style.bottom=(bar.offsetHeight||210)+"px";}
  $("peACAll").textContent="الكل: "+(st.replaceAll?"نعم":"لا");
  $("peACAll").classList.toggle("warn",st.replaceAll);
  $("peACUndo").disabled=!st.undo.length;
  $("peACRawBox").style.display=st.rawMode?"flex":"none";
  $("peACRawTog").classList.toggle("on",st.rawMode);

  var cb=bar.querySelectorAll("[data-cat]");
  for(var i=0;i<cb.length;i++)cb[i].classList.toggle("on",cb[i].dataset.cat===st.cat);

  var opBox=$("peACOps");opBox.innerHTML="";
  (OPS[st.cat]||OPS.basic).forEach(function(it){
    var b=document.createElement("button");b.type="button";b.className="peac-btn";b.textContent=it[1];
    b.addEventListener("click",function(){applyOp(it[0]);});
    opBox.appendChild(b);
  });

  var eb=$("peACEditBox");
  if(st.selIdx>=0&&st.selIdx<st.parts.length){
    eb.style.display="flex";eb.innerHTML="";
    var cur=st.parts[st.selIdx];
    var inp=document.createElement("input");inp.className="peac-inp";inp.value=cur;inp.style.width="92px";
    inp.type=isNum(cur)?"number":"text";inp.step="any";
    var sv=document.createElement("button");sv.type="button";sv.className="peac-btn on";sv.textContent="حفظ التعديل";
    sv.addEventListener("click",function(){var nv=inp.value.trim();if(!nv)return;st.parts[st.selIdx]=nv;st.selIdx=-1;st.armed=false;renderBar();});
    var dl=document.createElement("button");dl.type="button";dl.className="peac-btn del";dl.textContent="حذف";
    dl.addEventListener("click",function(){st.parts.splice(st.selIdx,1);st.selIdx=-1;st.armed=false;renderBar();});
    var cl=document.createElement("button");cl.type="button";cl.className="peac-btn";cl.textContent="إلغاء";
    cl.addEventListener("click",function(){st.selIdx=-1;renderBar();});
    eb.appendChild(inp);eb.appendChild(sv);eb.appendChild(dl);eb.appendChild(cl);
  }else eb.style.display="none";

  var sb=$("peACSplitBox");
  if(st.splitVal!==null&&isNum(st.splitVal)){
    sb.style.display="flex";sb.innerHTML="";
    var n=Number(st.splitVal),p1=Number(fmt(n/2,4)),p2=Number(fmt(n-p1,4));
    var lbl=document.createElement("span");lbl.style.fontSize="11px";lbl.style.color="#7dd3fc";lbl.textContent="تقسيم "+n+":";sb.appendChild(lbl);
    [p1,p2].forEach(function(hv){
      var hb=document.createElement("button");hb.type="button";hb.className="peac-btn on";hb.textContent=String(hv);
      hb.addEventListener("click",function(){
        if(st.selIdx>=0&&st.selIdx<st.parts.length)st.parts[st.selIdx]=String(hv);
        else st.parts.push(String(hv));
        st.splitVal=null;st.selIdx=-1;renderBar();
      });
      sb.appendChild(hb);
    });
    var si=document.createElement("input");si.className="peac-inp";si.type="number";si.step="any";si.placeholder="أول جزء";si.style.width="74px";
    var go=document.createElement("button");go.type="button";go.className="peac-btn";go.textContent="قسّم";
    go.addEventListener("click",function(){
      var v=Number(si.value);if(isNaN(v))return;var rem=Number(fmt(n-v,4));
      if(st.selIdx>=0)st.parts.splice(st.selIdx,1,String(v),"+",String(rem));
      else st.parts=[String(v),"+",String(rem)];
      st.splitVal=null;st.selIdx=-1;renderBar();
    });
    sb.appendChild(si);sb.appendChild(go);
  }else sb.style.display="none";
}

function applyOp(op){
  st.armed=false;
  var unary={d2r:1,r2d:1,half:1,dbl:1,neg:1,sqrt:1,sq:1,sin:1,cos:1,round:1,floor:1};
  var multi={mid:1,diff:1,dist2:1,dist3:1,atan2:1,lerp:1};
  if(unary[op]){
    var cur=exprStr().trim();
    if(st.selIdx>=0&&isNum(st.parts[st.selIdx])){
      var v=safeEval(op+"("+st.parts[st.selIdx]+")");
      if(v!==null){st.parts[st.selIdx]=fmt(v,4);st.selIdx=-1;}
    }else if(cur){
      st.parts=parseToParts(op+"("+cur+")");
    }
    renderBar();return;
  }
  if(multi[op]){
    var nums=st.parts.filter(isNum);
    if(nums.length){
      var res=safeEval(op+"("+nums.join(",")+")");
      st.parts=res!==null?[op+"("+nums.join(",")+")"]:[op+"(",nums.join(","),")"];
      st.exp=op+"("+nums.join(", ")+")";
    }
    renderBar();return;
  }
  var last=st.parts[st.parts.length-1];
  if(isOp(op)&&op!=="("&&op!==")"&&last&&isOp(last)&&last!==")"){
    st.parts[st.parts.length-1]=op;
  }else{
    st.parts.push(op);
  }
  renderBar();
}

function applyReplace(tokIdx){
  if(!st.editor||st.res===null)return;
  var tk=st.tokens[tokIdx];if(!tk)return;
  var oldCode=st.editor.value;st.undo.push(oldCode);if(st.undo.length>30)st.undo.shift();
  var nv=st.res,nextCode="";
  if(st.replaceAll){
    nextCode=oldCode;
    for(var i=st.tokens.length-1;i>=0;i--){var t=st.tokens[i];if(t.v===tk.v)nextCode=nextCode.slice(0,t.s)+nv+nextCode.slice(t.e);}
  }else nextCode=oldCode.slice(0,tk.s)+nv+oldCode.slice(tk.e);
  st.editor.value=nextCode;
  st.editor.dispatchEvent(new Event("input",{bubbles:true}));
  st.editor.dispatchEvent(new Event("change",{bubbles:true}));
  st.armed=false;st.flashTok=tokIdx;parseCode();renderBar();
  setTimeout(function(){st.flashTok=-1;if(st.open)parseCode();},900);
}

ov.addEventListener("click",function(e){
  var sp=e.target&&e.target.closest?e.target.closest(".peac-num"):null;if(!sp)return;
  var idx=Number(sp.dataset.i);
  if(st.armed&&st.res!==null){applyReplace(idx);return;}
  var tk=st.tokens[idx];if(!tk)return;
  if(st.selIdx>=0&&isNum(st.parts[st.selIdx])){st.parts[st.selIdx]=tk.v;st.selIdx=-1;}
  else st.parts.push(tk.v);
  renderBar();
});

$("peACResBtn").addEventListener("click",function(){
  if(st.res===null)return;
  st.armed=!st.armed;parseCode();renderBar();
});
$("peACAddManual").addEventListener("click",function(){
  var v=$("peACManualInp").value.trim();if(!v||!isNum(v))return;
  if(st.selIdx>=0&&isNum(st.parts[st.selIdx])){st.parts[st.selIdx]=v;st.selIdx=-1;}
  else st.parts.push(v);
  $("peACManualInp").value="";renderBar();
});
$("peACRawTog").addEventListener("click",function(){
  st.rawMode=!st.rawMode;
  if(st.rawMode)$("peACRawInp").value=exprStr();
  renderBar();
});
$("peACRawApply").addEventListener("click",function(){
  var txt=$("peACRawInp").value.trim();
  st.parts=parseToParts(txt);st.selIdx=-1;st.rawMode=false;renderBar();
});
$("peACBack").addEventListener("click",function(){st.parts.pop();st.selIdx=-1;st.armed=false;renderBar();});
$("peACClear").addEventListener("click",function(){st.parts=[];st.selIdx=-1;st.res=null;st.armed=false;st.splitVal=null;parseCode();renderBar();});
$("peACAll").addEventListener("click",function(){st.replaceAll=!st.replaceAll;renderBar();});
$("peACUndo").addEventListener("click",function(){
  if(!st.undo.length||!st.editor)return;
  st.editor.value=st.undo.pop();
  st.editor.dispatchEvent(new Event("input",{bubbles:true}));
  st.editor.dispatchEvent(new Event("change",{bubbles:true}));
  parseCode();renderBar();
});
bar.querySelectorAll("[data-cat]").forEach(function(b){b.addEventListener("click",function(){st.cat=b.dataset.cat;renderBar();});});
$("peACSplitBtn").addEventListener("click",function(){
  var val=null;
  if(st.selIdx>=0&&isNum(st.parts[st.selIdx]))val=st.parts[st.selIdx];
  else{for(var i=st.parts.length-1;i>=0;i--)if(isNum(st.parts[i])){val=st.parts[i];st.selIdx=i;break;}}
  if(val===null)return;
  st.splitVal=(st.splitVal!==null?null:val);renderBar();
});

function closeAC(){st.open=false;st.armed=false;ov.classList.remove("open");bar.classList.remove("open");var b=$("peACBtn");if(b)b.classList.remove("on");}
$("peACClose").addEventListener("click",closeAC);
function togAC(){
  if(st.open){closeAC();return;}
  st.editor=findEditor();if(!st.editor){alert("افتح صفحة فيها محرر كود أولاً.");return;}
  st.open=true;st.armed=false;st.splitVal=null;
  var b=$("peACBtn");if(b)b.classList.add("on");
  ov.classList.add("open");bar.classList.add("open");
  parseCode();renderBar();
  setTimeout(function(){if(st.open)ov.style.bottom=(bar.offsetHeight||210)+"px";},20);
}
function mountBtn(){
  if($("peACBtn"))return true;
  var b=document.createElement("button");b.id="peACBtn";b.type="button";b.textContent="⚡ حساب";b.title="وضع الحساب التلقائي";
  b.addEventListener("click",togAC);
  var es=document.querySelectorAll("span,div,button,a,small,b");
  for(var i=0;i<es.length;i++){var e=es[i];if(!e.children.length&&/^v\d+\.\d+\.\d+/.test((e.textContent||"").trim())){var r=e.getBoundingClientRect();if(r.height>0&&r.top<75&&e.parentElement){e.insertAdjacentElement("afterend",b);return true;}}}
  b.classList.add("floating-fb");document.body.appendChild(b);return false;
}
if(!mountBtn()){var tr=0,iv=setInterval(function(){tr++;var o=$("peACBtn");if(o&&o.classList.contains("floating-fb"))o.remove();if(mountBtn()||tr>=4)clearInterval(iv);},600);}
})();
