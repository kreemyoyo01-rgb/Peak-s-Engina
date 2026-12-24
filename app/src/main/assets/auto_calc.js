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
  slots:[],op:"+",res:null,exp:"",
  armed:false,replaceAll:false,cat:"basic",
  lerpT:0.5,splitVal:null,lastIdx:-1,flashTok:-1
};

var css=document.createElement("style");css.id="peAutoCalcStyle";
css.textContent=[
  "#peACBtn{display:inline-flex;align-items:center;justify-content:center;gap:3px;background:#0f2942;color:#7dd3fc;border:1px solid #38bdf8;border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800;cursor:pointer;flex-shrink:0;margin-inline-start:6px;white-space:nowrap}",
  "#peACBtn.on{background:#0284c7;color:#020617;border-color:#e0f2fe}",
  "#peACBtn.floating-fb{position:fixed;top:10px;left:118px;z-index:9980;margin:0}",
  "#peACOverlay{position:fixed;top:52px;left:0;right:0;bottom:238px;z-index:2147483050;background:#070d1a;border-top:1px solid #38bdf8;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 8px 18px;display:none;direction:ltr;font-family:ui-monospace,monospace;font-size:13px;line-height:1.9;color:#cbd5e1;white-space:pre}",
  "#peACOverlay.open{display:block}",
  ".peac-ln{display:inline-block;width:28px;color:#475569;user-select:none;text-align:right;margin-right:8px;font-size:11px}",
  ".peac-num{display:inline-block;padding:0 5px;margin:0 1px;border-radius:6px;background:rgba(56,189,248,.16);color:#7dd3fc;border:1px solid rgba(56,189,248,.45);font-weight:800;cursor:pointer;line-height:1.45}",
  ".peac-num.armed-hint{border-color:#fbbf24;background:rgba(251,191,36,.16);color:#fde68a}",
  ".peac-num.flash{background:#10b981!important;color:#020617!important;border-color:#6ee7b7!important;box-shadow:0 0 12px rgba(16,185,129,.7)}",
  "#peACBar{position:fixed;left:0;right:0;bottom:0;z-index:2147483100;background:#0b1222;border-top:2px solid #38bdf8;color:#e2e8f0;padding:8px 8px 10px;display:none;flex-direction:column;gap:6px;direction:rtl;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 -12px 32px rgba(0,0,0,.78);max-height:242px;overflow-y:auto}",
  "#peACBar.open{display:flex}",
  ".peac-top{display:flex;align-items:center;justify-content:space-between;gap:5px}",
  ".peac-title{font-size:12px;font-weight:800;color:#38bdf8;white-space:nowrap}",
  ".peac-row{display:flex;align-items:center;gap:4px;flex-wrap:wrap}",
  ".peac-scroll{display:flex;align-items:center;gap:4px;overflow-x:auto;padding-bottom:1px}",
  ".peac-scroll::-webkit-scrollbar{display:none}",
  ".peac-btn{background:#16223a;color:#e2e8f0;border:1px solid #2b3c5c;border-radius:8px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0}",
  ".peac-btn.on{background:#0284c7;color:#020617;border-color:#38bdf8}",
  ".peac-btn.warn{background:#451a03;color:#fde68a;border-color:#f59e0b}",
  ".peac-slot{display:inline-flex;align-items:center;gap:4px;background:#111a2e;border:1px solid #334155;border-radius:8px;padding:4px 8px;font-family:ui-monospace,monospace;font-size:13px;font-weight:800;color:#f8fafc;direction:ltr;cursor:pointer}",
  ".peac-slot.sel{border-color:#38bdf8;background:#0f2942}",
  ".peac-res{display:inline-flex;align-items:center;gap:4px;background:#0f2942;border:1.5px solid #38bdf8;border-radius:9px;padding:4px 10px;font-family:ui-monospace,monospace;font-size:14px;font-weight:900;color:#7dd3fc;direction:ltr;cursor:pointer;margin-inline-start:auto}",
  ".peac-res.armed{background:#451a03;border-color:#fbbf24;color:#fde68a;box-shadow:0 0 12px rgba(251,191,36,.45)}",
  ".peac-exp{font-size:11px;color:#94a3b8;font-family:ui-monospace,monospace;direction:ltr;text-align:left;background:#070c18;border:1px solid #1e293b;border-radius:7px;padding:3px 7px;min-height:18px}",
  ".peac-split{display:flex;align-items:center;gap:5px;background:#070c18;border:1px solid #334155;border-radius:8px;padding:4px 6px}"
].join("\n");
document.head.appendChild(css);

var ov=document.createElement("div");ov.id="peACOverlay";document.body.appendChild(ov);
var bar=document.createElement("div");bar.id="peACBar";
bar.innerHTML=
  '<div class="peac-top">'+
    '<span class="peac-title">⚡ الحساب التلقائي</span>'+
    '<div class="peac-row">'+
      '<button id="peACAll" class="peac-btn" type="button" title="استبدال كل التكرارات">الكل: لا</button>'+
      '<button id="peACUndo" class="peac-btn" type="button">↶ تراجع</button>'+
      '<button id="peACClose" class="peac-btn" type="button">×</button>'+
    '</div>'+
  '</div>'+
  '<div class="peac-row" id="peACStage"></div>'+
  '<div class="peac-exp" id="peACExp">اضغط على أي رقم في الكود بالأعلى للبدء</div>'+
  '<div class="peac-split" id="peACSplitBox" style="display:none"></div>'+
  '<div class="peac-scroll">'+
    '<button class="peac-btn" data-cat="basic" type="button">أساسي</button>'+
    '<button class="peac-btn" data-cat="2d" type="button">2D / رسم</button>'+
    '<button class="peac-btn" data-cat="3d" type="button">3D / ألعاب</button>'+
    '<button id="peACSplitBtn" class="peac-btn" type="button">✂ تقسيم</button>'+
    '<button id="peACClear" class="peac-btn" type="button">مسح</button>'+
  '</div>'+
  '<div class="peac-scroll" id="peACOps"></div>';
document.body.appendChild(bar);


var OPS={
  basic:[["+","+"],["-","−"],["*","×"],["/","÷"],["%","%"],["^","^"],["round","تقريب"],["floor","أرضية"]],
  "2d":[["mid","وسط"],["diff","|a−b|"],["d2r","deg→rad"],["r2d","rad→deg"],["half","×0.5"],["dbl","×2"],["neg","±"]],
  "3d":[["dist2","dist 2D"],["dist3","dist 3D"],["atan2","atan2"],["lerp","lerp"],["sqrt","√"],["sq","x²"],["sin","sin°"],["cos","cos°"]]
};

function findEditor(){
  var v=document.querySelector(".view.active");
  if(v){
    var ts=v.querySelectorAll("textarea");
    for(var i=0;i<ts.length;i++){var r=ts[i].getBoundingClientRect();if(r.width>20&&r.height>20)return ts[i];}
  }
  var all=document.querySelectorAll("textarea");
  for(var j=0;j<all.length;j++){var q=all[j].getBoundingClientRect();if(q.width>20&&q.height>20)return all[j];}
  return null;
}

var NUM_RE=/-?(?:\d+\.\d+|\d+)/g;
function parseCode(){
  var code=st.editor?st.editor.value:"";
  st.tokens=[];
  var html="",line=1,last=0,m;
  NUM_RE.lastIndex=0;
  function addText(t){
    var parts=t.split("\n");
    for(var i=0;i<parts.length;i++){
      if(i>0){html+="\n"+'<span class="peac-ln">'+(++line)+'</span>';}
      html+=esc(parts[i]);
    }
  }
  html+='<span class="peac-ln">1</span>';
  while((m=NUM_RE.exec(code))!==null){
    var s=m.index,val=m[0];
    if(val[0]==="-"&&s>0&&/[0-9A-Za-z_)\]]/.test(code[s-1])){val=val.slice(1);s++;}
    var prev=code[s-1]||"",next=code[s+val.length]||"";
    if(/[A-Za-z_]/.test(prev)&&/[A-Za-z_]/.test(next))continue;
    addText(code.slice(last,s));
    var idx=st.tokens.length;
    st.tokens.push({s:s,e:s+val.length,v:val});
    var cls="peac-num"+(st.armed?" armed-hint":"")+(st.flashTok===idx?" flash":"");
    html+='<span class="'+cls+'" data-i="'+idx+'">'+esc(val)+'</span>';
    last=s+val.length;
  }
  addText(code.slice(last));
  ov.innerHTML=html;
}

function calcNow(){
  var a=st.slots.map(Number),op=st.op,r=null,e="";
  if(!a.length){st.res=null;st.exp="اضغط على أي رقم في الكود بالأعلى للبدء";return;}
  var x=a[0],y=a[1],z=a[2];
  if(op==="round"){r=Math.round(x);e="round("+x+") = "+fmt(r);}
  else if(op==="floor"){r=Math.floor(x);e="floor("+x+") = "+fmt(r);}
  else if(op==="d2r"){r=x*Math.PI/180;e=x+"° × π/180 = "+fmt(r)+" rad";}
  else if(op==="r2d"){r=x*180/Math.PI;e=x+" × 180/π = "+fmt(r)+"°";}
  else if(op==="half"){r=x*0.5;e=x+" × 0.5 = "+fmt(r);}
  else if(op==="dbl"){r=x*2;e=x+" × 2 = "+fmt(r);}
  else if(op==="neg"){r=-x;e="−("+x+") = "+fmt(r);}
  else if(op==="sqrt"){r=x>=0?Math.sqrt(x):NaN;e="√"+x+" = "+fmt(r);}
  else if(op==="sq"){r=x*x;e=x+"² = "+fmt(r);}
  else if(op==="sin"){r=Math.sin(x*Math.PI/180);e="sin("+x+"°) = "+fmt(r);}
  else if(op==="cos"){r=Math.cos(x*Math.PI/180);e="cos("+x+"°) = "+fmt(r);}
  else if(op==="dist2"&&a.length>=4){r=Math.hypot(a[2]-a[0],a[3]-a[1]);e="hypot("+a[2]+"−"+a[0]+", "+a[3]+"−"+a[1]+") = "+fmt(r);}
  else if(op==="dist2"&&a.length>=2){r=Math.hypot(x,y);e="√("+x+"² + "+y+"²) = "+fmt(r);}
  else if(op==="dist3"&&a.length>=3){r=Math.hypot(x,y,z);e="√("+x+"² + "+y+"² + "+z+"²) = "+fmt(r);}
  else if(op==="atan2"&&a.length>=2){r=Math.atan2(y,x);e="atan2("+y+", "+x+") = "+fmt(r)+" rad ("+fmt(r*180/Math.PI,1)+"°)";}
  else if(op==="lerp"&&a.length>=2){r=x+(y-x)*st.lerpT;e=x+" + ("+y+" − "+x+") × "+st.lerpT+" = "+fmt(r);}
  else if(a.length>=2){
    if(op==="+"){r=x+y;e=x+" + "+y+" = "+fmt(r);}
    else if(op==="-"){r=x-y;e=x+" − "+y+" = "+fmt(r);}
    else if(op==="*"){r=x*y;e=x+" × "+y+" = "+fmt(r);}
    else if(op==="/"){r=y!==0?x/y:NaN;e=x+" ÷ "+y+" = "+fmt(r);}
    else if(op==="%"){r=y!==0?x%y:NaN;e=x+" % "+y+" = "+fmt(r);}
    else if(op==="^"){r=Math.pow(x,y);e=x+" ^ "+y+" = "+fmt(r);}
    else if(op==="mid"){r=(x+y)/2;e="("+x+" + "+y+") ÷ 2 = "+fmt(r);}
    else if(op==="diff"){r=Math.abs(x-y);e="|"+x+" − "+y+"| = "+fmt(r);}
  }else{
    r=x;e="اختر علامة واضغط رقماً آخر (أو استخدم عملية برقم واحد)";
  }
  st.res=(typeof r==="number"&&isFinite(r))?fmt(r,4):null;
  st.exp=e;
}

function renderBar(){
  calcNow();
  var sg=$("peACStage");sg.innerHTML="";
  st.slots.forEach(function(v,i){
    if(i>0&&st.op!=="dist2"&&st.op!=="dist3"&&st.op!=="lerp"&&st.op!=="atan2"&&st.op!=="mid"&&st.op!=="diff"){
      var os=document.createElement("span");os.style.cssText="color:#38bdf8;font-weight:900;font-size:13px";os.textContent=st.op;sg.appendChild(os);
    }
    var b=document.createElement("button");b.type="button";b.className="peac-slot"+(st.lastIdx===i?" sel":"");b.textContent=v;
    b.addEventListener("click",function(){st.lastIdx=i;st.splitVal=null;renderBar();});
    sg.appendChild(b);
  });
  if(st.op==="lerp"){
    [0.25,0.5,0.75].forEach(function(tv){
      var tb=document.createElement("button");tb.type="button";tb.className="peac-btn"+(st.lerpT===tv?" on":"");tb.textContent="t="+tv;
      tb.addEventListener("click",function(){st.lerpT=tv;renderBar();});sg.appendChild(tb);
    });
  }
  var rb=document.createElement("button");rb.type="button";rb.className="peac-res"+(st.armed?" armed":"");
  rb.textContent=st.armed?("جاهز: "+(st.res||"—")+" ✎"):("= "+(st.res||"—"));
  rb.addEventListener("click",function(){
    if(st.res===null)return;
    st.armed=!st.armed;
    parseCode();renderBar();
  });
  sg.appendChild(rb);

  $("peACExp").textContent=st.armed?"اضغط أي رقم في الكود لاستبداله بالناتج "+st.res:st.exp;
  $("peACAll").textContent="الكل: "+(st.replaceAll?"نعم":"لا");
  $("peACAll").classList.toggle("warn",st.replaceAll);
  $("peACUndo").disabled=!st.undo.length;

  var cb=bar.querySelectorAll("[data-cat]");
  for(var i=0;i<cb.length;i++)cb[i].classList.toggle("on",cb[i].dataset.cat===st.cat);

  var opBox=$("peACOps");opBox.innerHTML="";
  (OPS[st.cat]||OPS.basic).forEach(function(it){
    var b=document.createElement("button");b.type="button";b.className="peac-btn"+(st.op===it[0]?" on":"");b.textContent=it[1];
    b.addEventListener("click",function(){st.op=it[0];st.armed=false;renderBar();parseCode();});
    opBox.appendChild(b);
  });

  var sb=$("peACSplitBox");
  if(st.splitVal!==null){
    sb.style.display="flex";sb.innerHTML="";
    var n=Number(st.splitVal),p1=Number(fmt(n/2,4)),p2=Number(fmt(n-p1,4));
    var lbl=document.createElement("span");lbl.style.fontSize="11px";lbl.style.color="#7dd3fc";lbl.textContent="تقسيم "+n+":";sb.appendChild(lbl);
    [p1,p2].forEach(function(hv){
      var hb=document.createElement("button");hb.type="button";hb.className="peac-btn on";hb.textContent=String(hv);
      hb.addEventListener("click",function(){st.slots=[String(hv)];st.res=String(hv);st.armed=true;st.splitVal=null;parseCode();renderBar();});
      sb.appendChild(hb);
    });
    var inp=document.createElement("input");inp.type="number";inp.step="any";inp.placeholder="أول جزء";
    inp.style.cssText="width:74px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;padding:3px 6px;font-size:11px;direction:ltr";
    var go=document.createElement("button");go.type="button";go.className="peac-btn";go.textContent="قسّم";
    go.addEventListener("click",function(){
      var v=Number(inp.value);if(isNaN(v))return;
      var rem=Number(fmt(n-v,4));
      st.slots=[String(v),String(rem)];st.lastIdx=0;st.splitVal=null;renderBar();
    });
    sb.appendChild(inp);sb.appendChild(go);
  }else sb.style.display="none";
}

function applyReplace(tokIdx){
  if(!st.editor||st.res===null)return;
  var tk=st.tokens[tokIdx];if(!tk)return;
  var oldCode=st.editor.value;
  st.undo.push(oldCode);
  if(st.undo.length>30)st.undo.shift();
  var nv=st.res,nextCode="";
  if(st.replaceAll){
    for(var i=st.tokens.length-1;i>=0;i--){
      var t=st.tokens[i];
      if(t.v===tk.v){
        if(!nextCode)nextCode=oldCode;
        nextCode=nextCode.slice(0,t.s)+nv+nextCode.slice(t.e);
      }
    }
    if(!nextCode)nextCode=oldCode;
  }else{
    nextCode=oldCode.slice(0,tk.s)+nv+oldCode.slice(tk.e);
  }
  st.editor.value=nextCode;
  st.editor.dispatchEvent(new Event("input",{bubbles:true}));
  st.editor.dispatchEvent(new Event("change",{bubbles:true}));
  st.armed=false;st.flashTok=tokIdx;
  parseCode();renderBar();
  setTimeout(function(){st.flashTok=-1;if(st.open)parseCode();},900);
}

ov.addEventListener("click",function(e){
  var sp=e.target&&e.target.closest?e.target.closest(".peac-num"):null;
  if(!sp)return;
  var idx=Number(sp.dataset.i);
  if(st.armed&&st.res!==null){applyReplace(idx);return;}
  var tk=st.tokens[idx];if(!tk)return;
  if(st.slots.length>=4)st.slots=[tk.v];
  else st.slots.push(tk.v);
  st.lastIdx=st.slots.length-1;
  renderBar();
});

bar.querySelectorAll("[data-cat]").forEach(function(b){
  b.addEventListener("click",function(){st.cat=b.dataset.cat;renderBar();});
});
$("peACSplitBtn").addEventListener("click",function(){
  if(!st.slots.length)return;
  var i=st.lastIdx>=0&&st.lastIdx<st.slots.length?st.lastIdx:0;
  st.splitVal=(st.splitVal!==null)?null:st.slots[i];
  renderBar();
});
$("peACClear").addEventListener("click",function(){st.slots=[];st.res=null;st.armed=false;st.splitVal=null;parseCode();renderBar();});
$("peACAll").addEventListener("click",function(){st.replaceAll=!st.replaceAll;renderBar();});
$("peACUndo").addEventListener("click",function(){
  if(!st.undo.length||!st.editor)return;
  st.editor.value=st.undo.pop();
  st.editor.dispatchEvent(new Event("input",{bubbles:true}));
  st.editor.dispatchEvent(new Event("change",{bubbles:true}));
  parseCode();renderBar();
});
function closeAC(){st.open=false;st.armed=false;ov.classList.remove("open");bar.classList.remove("open");var b=$("peACBtn");if(b)b.classList.remove("on");}
$("peACClose").addEventListener("click",closeAC);

function togAC(){
  if(st.open){closeAC();return;}
  st.editor=findEditor();
  if(!st.editor){alert("افتح صفحة فيها محرر كود أولاً (مثل المحرر أو الرسم أو الألعاب).");return;}
  st.open=true;st.armed=false;st.splitVal=null;
  var b=$("peACBtn");if(b)b.classList.add("on");
  ov.classList.add("open");bar.classList.add("open");
  parseCode();renderBar();
}

function mountBtn(){
  if($("peACBtn"))return true;
  var b=document.createElement("button");b.id="peACBtn";b.type="button";b.textContent="⚡ حساب";b.title="وضع الحساب التلقائي";
  b.addEventListener("click",togAC);
  var es=document.querySelectorAll("span,div,button,a,small,b");
  for(var i=0;i<es.length;i++){
    var e=es[i];
    if(!e.children.length&&/^v\d+\.\d+\.\d+/.test((e.textContent||"").trim())){
      var r=e.getBoundingClientRect();
      if(r.height>0&&r.top<75&&e.parentElement){e.insertAdjacentElement("afterend",b);return true;}
    }
  }
  b.classList.add("floating-fb");document.body.appendChild(b);return false;
}
if(!mountBtn()){var tr=0,iv=setInterval(function(){tr++;var o=$("peACBtn");if(o&&o.classList.contains("floating-fb"))o.remove();if(mountBtn()||tr>=4)clearInterval(iv);},600);}
})();
