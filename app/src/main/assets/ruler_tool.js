(function(){
"use strict";
try{
if(window.__PE_RULER_TOOL__)return;
window.__PE_RULER_TOOL__=true;

function $(id){return document.getElementById(id);}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function round(n){return Math.round(n);}

var st={
  open:false,mode:"tri",snap:true,step:1,
  pts:[],sel:-1,targetCv:null,dragging:false,
  fillMode:"fill",showCode:false,pos:null
};

var css=document.createElement("style");css.id="peRulerStyle";
css.textContent=[
  "#peRulBtn{display:inline-flex;align-items:center;justify-content:center;gap:3px;background:#1e1b4b;color:#c4b5fd;border:1px solid #8b5cf6;border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800;cursor:pointer;flex-shrink:0;margin-inline-start:5px;white-space:nowrap}",
  "#peRulBtn.on{background:#7c3aed;color:#fff;border-color:#ddd6fe}",
  "#peRulBtn.floating-fb{position:fixed;top:10px;left:195px;z-index:9981;margin:0}",
  "#peRulOv{position:fixed;z-index:2147483080;pointer-events:auto;touch-action:none;display:none;background:transparent}",
  "#peRulOv.open{display:block}",
  "#peRulLoupe{position:fixed;width:104px;height:104px;border-radius:50%;border:2px solid #a78bfa;box-shadow:0 8px 26px rgba(0,0,0,.8);pointer-events:none;z-index:2147483200;display:none;background:#020617}",
  "#peRulPanel{position:fixed;left:0;right:0;bottom:0;z-index:2147483150;background:#0b1222;border-top:2px solid #8b5cf6;color:#e2e8f0;padding:7px 8px 10px;display:none;flex-direction:column;gap:5px;direction:rtl;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 -12px 32px rgba(0,0,0,.8);max-height:245px;overflow-y:auto}",
  "#peRulPanel.open{display:flex}",
  ".per-row{display:flex;align-items:center;gap:4px;flex-wrap:wrap}",
  ".per-top{display:flex;align-items:center;justify-content:space-between;gap:4px}",
  ".per-title{font-size:12px;font-weight:800;color:#a78bfa;white-space:nowrap}",
  ".per-btn{background:#16223a;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0}",
  ".per-btn.on{background:#7c3aed;color:#fff;border-color:#c4b5fd}",
  ".per-btn.pri{background:#0284c7;color:#020617;border-color:#38bdf8}",
  ".per-btn.ok{background:#059669;color:#fff;border-color:#10b981}",
  ".per-btn.del{background:#450a0a;color:#fca5a5;border-color:#ef4444}",
  ".per-info{background:#070c18;border:1px solid #1e293b;border-radius:8px;padding:4px 7px;font-family:ui-monospace,monospace;font-size:11px;color:#e0f2fe;direction:ltr;text-align:left;white-space:pre-wrap;word-break:break-all;max-height:76px;overflow:auto}",
  ".per-nudge{display:flex;align-items:center;gap:4px;direction:ltr}",
  ".per-nudge .per-btn{padding:4px 10px;font-size:12px;font-weight:900}",
  ".per-toast{position:fixed;top:62px;left:50%;transform:translateX(-50%);background:#059669;color:#fff;padding:5px 14px;border-radius:999px;font-size:11.5px;font-weight:800;z-index:2147483300;opacity:0;pointer-events:none;transition:opacity .18s}",
  ".per-toast.show{opacity:1}"
].join("\n");
document.head.appendChild(css);

var ov=document.createElement("canvas");ov.id="peRulOv";document.body.appendChild(ov);
var loupe=document.createElement("canvas");loupe.id="peRulLoupe";loupe.width=104;loupe.height=104;document.body.appendChild(loupe);
var toastEl=document.createElement("div");toastEl.className="per-toast";document.body.appendChild(toastEl);

var panel=document.createElement("div");panel.id="peRulPanel";
panel.innerHTML=
  '<div class="per-top">'+
    '<span class="per-title">📐 المسطرة بالبكسل</span>'+
    '<div class="per-row">'+
      '<button id="prSnap" class="per-btn on" type="button">مغناطيس: نعم</button>'+
      '<button id="prUndo" class="per-btn" type="button">↶ حذف نقطة</button>'+
      '<button id="prClose" class="per-btn" type="button">×</button>'+
    '</div>'+
  '</div>'+
  '<div class="per-row">'+
    '<button class="per-btn" data-md="line" type="button">خط</button>'+
    '<button class="per-btn on" data-md="tri" type="button">مثلث</button>'+
    '<button class="per-btn" data-md="poly" type="button">مضلع</button><button class="per-btn" data-md="circle" type="button">دائرة</button>'+
    '<button id="prEqY" class="per-btn" type="button">أفقياً =</button>'+
    '<button id="prCenter" class="per-btn" type="button">توسيط القمة</button>'+
    '<button id="prClear" class="per-btn del" type="button">مسح</button>'+
  '</div>'+
  '<div class="per-row" style="justify-content:space-between">'+
    '<div class="per-nudge">'+
      '<button class="per-btn" id="prL" type="button">◀</button>'+
      '<button class="per-btn" id="prU" type="button">▲</button>'+
      '<button class="per-btn" id="prD" type="button">▼</button>'+
      '<button class="per-btn" id="prR" type="button">▶</button>'+
      '<button class="per-btn on" id="prStep" type="button">1px</button>'+
    '</div>'+
    '<div class="per-row">'+
      '<button id="prFill" class="per-btn" type="button">fill</button>'+
      '<button id="prCopy" class="per-btn ok" type="button">نسخ الكود</button>'+
      '<button id="prIns" class="per-btn pri" type="button">إدراج</button>'+
    '</div>'+
  '</div>'+
  '<div id="prPtsRow" class="per-row"></div><div id="prInfo" class="per-info">المس المعاينة لوضع النقاط (العدسة تظهر فوق صباعك)</div>';
document.body.appendChild(panel);


var tTmr=null;
function toast(m,w){
  toastEl.textContent=m;toastEl.style.background=w?"#b45309":"#059669";
  toastEl.classList.add("show");clearTimeout(tTmr);
  tTmr=setTimeout(function(){toastEl.classList.remove("show");},1500);
}

function getWHFallback(rect){
  var w=Math.round(rect.width),h=Math.round(rect.height);
  var ins=document.querySelectorAll('input[type="number"],input[type="text"]');
  var nums=[];
  for(var i=0;i<ins.length;i++){
    var r=ins[i].getBoundingClientRect();
    if(r.width>0&&r.top>40&&r.top<280){
      var v=Number(ins[i].value);
      if(v>=64&&v<=4096)nums.push(Math.round(v));
    }
  }
  if(nums.length>=2){w=nums[0];h=nums[1];}
  return{w:w,h:h};
}
function findCanvas(){
  var best=null,bestA=0;
  function scan(doc,isTop){
    try{
      var ls=doc.querySelectorAll("canvas");
      for(var i=0;i<ls.length;i++){
        var c=ls[i];if(isTop&&(c===ov||c===loupe))continue;
        var r=c.getBoundingClientRect(),cs=doc.defaultView.getComputedStyle(c);
        if(r.width>30&&r.height>30&&cs.display!=="none"&&cs.visibility!=="hidden"&&Number(cs.opacity)>0){
          var a=r.width*r.height;if(a>bestA){bestA=a;best={el:c,isFrame:false,readable:true};}
        }
      }
    }catch(e){}
  }
  scan(document,true);
  if(best)return best;
  var ifs=document.querySelectorAll("iframe");
  for(var j=0;j<ifs.length;j++){
    var f=ifs[j],fr=f.getBoundingClientRect(),fcs=getComputedStyle(f);
    if(fr.width<40||fr.height<40||fcs.display==="none"||fcs.visibility==="hidden"||Number(fcs.opacity)<=0)continue;
    var foundInside=false;
    try{
      var fdoc=f.contentDocument||f.contentWindow.document;
      if(fdoc){
        var prev=best;scan(fdoc,false);
        if(best&&best!==prev){
          foundInside=true;
          best={el:f,innerCv:best.el,isFrame:true,readable:true};
        }
      }
    }catch(e){}
    if(!foundInside){
      var fa=fr.width*fr.height;
      if(fa>bestA){bestA=fa;best={el:f,innerCv:null,isFrame:true,readable:false};}
    }
  }
  return best;
}

function findEditor(){
  var v=document.querySelector(".view.active");
  if(v){var ts=v.querySelectorAll("textarea");for(var i=0;i<ts.length;i++){var r=ts[i].getBoundingClientRect();if(r.width>20&&r.height>20)return ts[i];}}
  var all=document.querySelectorAll("textarea");
  for(var j=0;j<all.length;j++){var q=all[j].getBoundingClientRect();if(q.width>20&&q.height>20)return all[j];}
  return null;
}

function syncOv(){
  var t=st.targetCv;if(!t||!t.el)return false;
  var r=t.el.getBoundingClientRect();
  if(r.width<20||r.height<20)return false;
  ov.style.left=r.left+"px";ov.style.top=r.top+"px";
  ov.style.width=r.width+"px";ov.style.height=r.height+"px";
  if(!t.isFrame&&t.el.width>0&&t.el.height>0){
    ov.width=t.el.width;ov.height=t.el.height;
  }else if(t.innerCv&&t.innerCv.width>0&&t.innerCv.height>0){
    ov.width=t.innerCv.width;ov.height=t.innerCv.height;
  }else{
    var wh=getWHFallback(r);ov.width=wh.w;ov.height=wh.h;
  }
  return true;
}

function snapToEdge(px,py){
  var t=st.targetCv;
  var c=(!t)?null:(t.isFrame?t.innerCv:t.el);
  if(!st.snap||!c)return{x:px,y:py,snapped:false};
  var ctx;try{ctx=c.getContext("2d");if(!ctx)return{x:px,y:py,snapped:false};}catch(e){return{x:px,y:py,snapped:false};}
  var rad=10,w=c.width,h=c.height;
  var x0=clamp(px-rad,0,w-1),y0=clamp(py-rad,0,h-1);
  var sw=clamp(px+rad,0,w-1)-x0+1,sh=clamp(py+rad,0,h-1)-y0+1;
  var data;
  try{data=ctx.getImageData(x0,y0,sw,sh).data;}catch(e){return{x:px,y:py,snapped:false};}
  function diff(i,j){
    return Math.abs(data[i]-data[j])+Math.abs(data[i+1]-data[j+1])+Math.abs(data[i+2]-data[j+2])+Math.abs(data[i+3]-data[j+3]);
  }
  var bestS=0,bestX=px,bestY=py,bestD=999;
  for(var yy=1;yy<sh-1;yy++){
    for(var xx=1;xx<sw-1;xx++){
      var idx=(yy*sw+xx)*4;
      var g=diff(idx,(yy*sw+xx-1)*4)+diff(idx,(yy*sw+xx+1)*4)+diff(idx,((yy-1)*sw+xx)*4)+diff(idx,((yy+1)*sw+xx)*4);
      var rx=x0+xx,ry=y0+yy,d=Math.hypot(rx-px,ry-py);
      if(g>140&&(g>bestS*1.15||(Math.abs(g-bestS)<40&&d<bestD))){
        bestS=g;bestX=rx;bestY=ry;bestD=d;
      }
    }
  }
  return bestS>140?{x:bestX,y:bestY,snapped:true}:{x:px,y:py,snapped:false};
}

function drawLoupe(clientX,clientY,px,py,snapped){
  var t=st.targetCv;if(!t)return;
  var srcCv=t.isFrame?t.innerCv:t.el;
  var lx=clamp(clientX-52,6,window.innerWidth-110);
  var ly=clamp(clientY-138,6,window.innerHeight-110);
  loupe.style.left=lx+"px";loupe.style.top=ly+"px";loupe.style.display="block";
  var lctx=loupe.getContext("2d");
  lctx.clearRect(0,0,104,104);
  lctx.save();
  lctx.beginPath();lctx.arc(52,52,50,0,Math.PI*2);lctx.clip();
  lctx.fillStyle="#020617";lctx.fillRect(0,0,104,104);
  var drew=false;
  if(srcCv){
    lctx.imageSmoothingEnabled=false;
    var z=4,src=104/z;
    try{lctx.drawImage(srcCv,px-src/2,py-src/2,src,src,0,0,104,104);drew=true;}catch(e){}
  }
  if(!drew){
    lctx.strokeStyle="rgba(148,163,184,.25)";lctx.lineWidth=1;
    for(var g=12;g<104;g+=16){lctx.beginPath();lctx.moveTo(g,0);lctx.lineTo(g,104);lctx.moveTo(0,g);lctx.lineTo(104,g);lctx.stroke();}
  }
  lctx.strokeStyle=snapped?"#34d399":"#a78bfa";lctx.lineWidth=1.5;
  lctx.beginPath();lctx.moveTo(52,0);lctx.lineTo(52,104);lctx.moveTo(0,52);lctx.lineTo(104,52);lctx.stroke();
  lctx.fillStyle="rgba(2,6,23,.82)";lctx.fillRect(14,78,76,18);
  lctx.fillStyle=snapped?"#34d399":"#f8fafc";lctx.font="bold 11px ui-monospace,monospace";
  lctx.textAlign="center";lctx.fillText(px+","+py,52,91);
  lctx.restore();
  loupe.style.borderColor=snapped?"#34d399":"#a78bfa";
}

function genCode(){
  var p=st.pts;if(!p.length)return"";
  if(st.mode==="circle"){
    if(p.length<2)return"ctx.arc("+p[0].x+", "+p[0].y+", /* ضع P2 */, 0, Math.PI * 2);";
    var r=Math.round(Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y));
    return"ctx.beginPath();
ctx.arc("+p[0].x+", "+p[0].y+", "+r+", 0, Math.PI * 2);
"+(st.fillMode==="fill"?"ctx.fill();":"ctx.stroke();");
  }
  if(p.length===1)return"ctx.moveTo("+p[0].x+", "+p[0].y+");";
  if(st.mode==="line"&&p.length>=2){
    var d=Math.round(Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)*10)/10;
    return"ctx.beginPath();
ctx.moveTo("+p[0].x+", "+p[0].y+");
ctx.lineTo("+p[1].x+", "+p[1].y+");
ctx.stroke(); // "+d+"px";
  }
  var lines=["ctx.beginPath();","ctx.moveTo("+p[0].x+", "+p[0].y+");"];
  for(var i=1;i<p.length;i++)lines.push("ctx.lineTo("+p[i].x+", "+p[i].y+");");
  lines.push("ctx.closePath();");
  lines.push(st.fillMode==="fill"?"ctx.fill();":"ctx.stroke();");
  return lines.join("
");
}

function drawOv(){
  var ctx=ov.getContext("2d");if(!ctx)return;
  ctx.clearRect(0,0,ov.width,ov.height);
  var p=st.pts;if(!p.length)return;
  ctx.save();
  function segTag(a,b,level){
    var len=Math.round(Math.hypot(b.x-a.x,b.y-a.y));
    var mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    var txt=len+"px"+(level?" ✓":"");
    ctx.font="bold 11px ui-monospace,monospace";
    ctx.textAlign="center";ctx.strokeStyle="#020617";ctx.lineWidth=3;
    ctx.strokeText(txt,mx,my-5);
    ctx.fillStyle=level?"#4ade80":"#f8fafc";
    ctx.fillText(txt,mx,my-5);
  }
  if(st.mode==="circle"&&p.length>=2){
    var r=Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y);
    var lvl=(p[0].y===p[1].y||p[0].x===p[1].x);
    ctx.beginPath();ctx.arc(p[0].x,p[0].y,r,0,Math.PI*2);
    ctx.strokeStyle=lvl?"#22c55e":"#a78bfa";ctx.lineWidth=2.2;
    ctx.setLineDash([6,4]);ctx.stroke();
    if(st.fillMode==="fill"){ctx.fillStyle="rgba(139,92,246,.22)";ctx.fill();}
    ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);ctx.lineTo(p[1].x,p[1].y);
    ctx.setLineDash([3,3]);ctx.strokeStyle=lvl?"#22c55e":"#38bdf8";ctx.stroke();
    ctx.setLineDash([]);
    segTag(p[0],p[1],lvl);
  }else{
    if(st.mode!=="line"&&p.length>=3&&st.fillMode==="fill"){
      ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);
      for(var f=1;f<p.length;f++)ctx.lineTo(p[f].x,p[f].y);
      ctx.closePath();ctx.fillStyle="rgba(139,92,246,.20)";ctx.fill();
    }
    var segCount=st.mode!=="line"&&p.length>=3?p.length:p.length-1;
    for(var i=0;i<segCount;i++){
      var a=p[i],b=p[(i+1)%p.length];
      var level=(a.y===b.y||a.x===b.x);
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
      ctx.strokeStyle=level?"#22c55e":"#a78bfa";
      ctx.lineWidth=level?2.8:2;
      ctx.setLineDash(level?[]:[6,4]);ctx.stroke();
      ctx.setLineDash([]);
      segTag(a,b,level);
    }
  }
  for(var j=0;j<p.length;j++){
    var sel=(j===st.sel);
    ctx.beginPath();ctx.arc(p[j].x,p[j].y,sel?7.5:5.5,0,Math.PI*2);
    ctx.fillStyle=sel?"#fbbf24":"#38bdf8";ctx.fill();
    ctx.strokeStyle="#020617";ctx.lineWidth=2;ctx.stroke();
    ctx.font="bold 11px ui-monospace,monospace";ctx.textAlign="left";
    var lbl="P"+(j+1)+"("+p[j].x+","+p[j].y+")";
    ctx.strokeStyle="#020617";ctx.lineWidth=3;ctx.strokeText(lbl,p[j].x+9,p[j].y-6);
    ctx.fillStyle=sel?"#fde68a":"#e0f2fe";ctx.fillText(lbl,p[j].x+9,p[j].y-6);
  }
  ctx.restore();
}

function updateUI(){
  drawOv();
  $("prSnap").textContent="مغناطيس: "+(st.snap?"نعم":"لا");
  $("prSnap").classList.toggle("on",st.snap);
  $("prStep").textContent=st.step+"px";
  $("prFill").textContent=st.fillMode;
  $("prUndo").disabled=!st.pts.length;
  var mbs=panel.querySelectorAll("[data-md]");
  for(var i=0;i<mbs.length;i++)mbs[i].classList.toggle("on",mbs[i].dataset.md===st.mode);
  var pr=$("prPtsRow");
  if(pr){
    pr.innerHTML="";
    st.pts.forEach(function(pt,idx){
      var pb=document.createElement("button");pb.type="button";
      pb.className="per-btn"+(st.sel===idx?" on":"");
      pb.textContent="P"+(idx+1)+" ("+pt.x+","+pt.y+")";
      pb.addEventListener("click",function(){st.sel=idx;updateUI();});
      pr.appendChild(pb);
    });
  }
  var info=$("prInfo");
  info.textContent=st.pts.length?genCode():"المس المعاينة لوضع النقاط (الخط المستوي ينوّر أخضر تلقائي)";
}

function ptFromEv(e){
  var r=ov.getBoundingClientRect();
  var sx=ov.width/(r.width||1),sy=ov.height/(r.height||1);
  return{
    x:clamp(round((e.clientX-r.left)*sx),0,ov.width),
    y:clamp(round((e.clientY-r.top)*sy),0,ov.height)
  };
}
function hitPt(px,py){
  var best=-1,bd=24;
  for(var i=0;i<st.pts.length;i++){
    var d=Math.hypot(st.pts[i].x-px,st.pts[i].y-py);
    if(d<bd){bd=d;best=i;}
  }
  return best;
}

ov.addEventListener("pointerdown",function(e){
  e.preventDefault();e.stopPropagation();
  try{ov.setPointerCapture(e.pointerId);}catch(err){}
  var raw=ptFromEv(e),hi=hitPt(raw.x,raw.y);
  var maxN=(st.mode==="line"||st.mode==="circle")?2:(st.mode==="tri"?3:20);
  if(hi>=0){
    st.sel=hi;st.dragging=true;
  }else if(st.pts.length<maxN){
    var sn=snapToEdge(raw.x,raw.y);
    st.pts.push({x:sn.x,y:sn.y});st.sel=st.pts.length-1;st.dragging=true;
    drawLoupe(e.clientX,e.clientY,sn.x,sn.y,sn.snapped);
  }else{
    var last=st.sel>=0?st.sel:st.pts.length-1;
    var sn2=snapToEdge(raw.x,raw.y);
    st.pts[last]={x:sn2.x,y:sn2.y};st.sel=last;st.dragging=true;
    drawLoupe(e.clientX,e.clientY,sn2.x,sn2.y,sn2.snapped);
  }
  updateUI();
});
ov.addEventListener("pointermove",function(e){
  if(!st.dragging||st.sel<0)return;
  e.preventDefault();
  var raw=ptFromEv(e),sn=snapToEdge(raw.x,raw.y);
  st.pts[st.sel]={x:sn.x,y:sn.y};
  drawLoupe(e.clientX,e.clientY,sn.x,sn.y,sn.snapped);
  updateUI();
});
function endDrag(){st.dragging=false;loupe.style.display="none";}
ov.addEventListener("pointerup",endDrag);
ov.addEventListener("pointercancel",endDrag);

function nudge(dx,dy){
  if(st.sel<0||!st.pts[st.sel])return;
  st.pts[st.sel].x=clamp(st.pts[st.sel].x+dx*st.step,0,ov.width);
  st.pts[st.sel].y=clamp(st.pts[st.sel].y+dy*st.step,0,ov.height);
  updateUI();
}
$("prL").addEventListener("click",function(){nudge(-1,0);});
$("prR").addEventListener("click",function(){nudge(1,0);});
$("prU").addEventListener("click",function(){nudge(0,-1);});
$("prD").addEventListener("click",function(){nudge(0,1);});
$("prStep").addEventListener("click",function(){st.step=st.step===1?5:(st.step===5?10:1);updateUI();});
$("prSnap").addEventListener("click",function(){st.snap=!st.snap;updateUI();});
$("prFill").addEventListener("click",function(){st.fillMode=st.fillMode==="fill"?"stroke":"fill";updateUI();});
$("prUndo").addEventListener("click",function(){st.pts.pop();st.sel=st.pts.length-1;updateUI();});
$("prClear").addEventListener("click",function(){st.pts=[];st.sel=-1;updateUI();});
$("prEqY").addEventListener("click",function(){
  if(st.pts.length<2){toast("ضع نقطتين على الأقل",true);return;}
  var y=st.pts[0].y;st.pts[1].y=y;updateUI();toast("تمت تسوية P1 و P2 على y="+y);
});
$("prCenter").addEventListener("click",function(){
  if(st.pts.length<3){toast("ضع 3 نقاط (قاعدة + قمة)",true);return;}
  var cx=round((st.pts[0].x+st.pts[1].x)/2);
  st.pts[2].x=cx;st.sel=2;updateUI();toast("تم توسيط القمة عند x="+cx);
});
panel.querySelectorAll("[data-md]").forEach(function(b){
  b.addEventListener("click",function(){st.mode=b.dataset.md;updateUI();});
});

function copyTxt(s){
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(s).then(function(){toast("تم نسخ الكود ✓");}).catch(function(){fbCopy(s);});
  }else fbCopy(s);
}
function fbCopy(s){
  var a=document.createElement("textarea");a.value=s;a.style.cssText="position:fixed;opacity:0";
  document.body.appendChild(a);a.select();try{document.execCommand("copy");}catch(e){}
  document.body.removeChild(a);toast("تم نسخ الكود ✓");
}
$("prCopy").addEventListener("click",function(){var c=genCode();if(c)copyTxt(c);});
$("prIns").addEventListener("click",function(){
  var code=genCode();if(!code)return;
  var ed=findEditor();
  if(!ed){copyTxt(code);toast("اتنسخ (افتح محرر كود للإدراج)",true);return;}
  var ins="\n"+code+"\n";
  var a=typeof ed.selectionStart==="number"?ed.selectionStart:ed.value.length;
  var b=typeof ed.selectionEnd==="number"?ed.selectionEnd:a;
  ed.value=ed.value.slice(0,a)+ins+ed.value.slice(b);
  ed.dispatchEvent(new Event("input",{bubbles:true}));
  ed.dispatchEvent(new Event("change",{bubbles:true}));
  toast("تم إدراج الكود في المحرر ✓");
});

function closeRul(){
  st.open=false;ov.classList.remove("open");panel.classList.remove("open");loupe.style.display="none";
  var b=$("peRulBtn");if(b)b.classList.remove("on");
}
$("prClose").addEventListener("click",closeRul);

function togRul(){
  if(st.open){closeRul();return;}
  var cv=findCanvas();
  if(!cv){toast("افتح معمل الرسم أو الألعاب أولاً",true);return;}
  st.targetCv=cv;
  if(!syncOv()){toast("تعذّر قراءة أبعاد المعاينة",true);return;}
  st.open=true;
  var b=$("peRulBtn");if(b)b.classList.add("on");
  ov.classList.add("open");panel.classList.add("open");updateUI();
}
window.addEventListener("resize",function(){if(st.open){syncOv();drawOv();}});

function mountBtn(){
  var existing=$("peRulBtn");
  if(existing && document.body.contains(existing)) return true;
  var b=document.createElement("button");
  b.id="peRulBtn";b.type="button";b.textContent="📐 مسطرة";b.title="مسطرة البكسل";
  b.addEventListener("click",togRul);
  var ac=$("peACBtn");
  if(ac && ac.parentElement){
    ac.insertAdjacentElement("afterend",b);
    return true;
  }
  var es=document.querySelectorAll("span,div,button,a,small,b");
  for(var i=0;i<es.length;i++){
    var e=es[i];
    if(!e.children.length && /^v\d+\.\d+\.\d+/.test((e.textContent||"").trim())){
      var r=e.getBoundingClientRect();
      if(r.height>0 && r.top<90 && e.parentElement){
        e.insertAdjacentElement("afterend",b);
        return true;
      }
    }
  }
  b.classList.add("floating-fb");
  document.body.appendChild(b);
  return false;
}
mountBtn();
var _peRulTries=0;
var _peRulIv=setInterval(function(){
  _peRulTries++;
  var o=$("peRulBtn");
  if(o && o.classList.contains("floating-fb")){
    var ac=$("peACBtn");
    if(ac && ac.parentElement){
      o.classList.remove("floating-fb");
      ac.insertAdjacentElement("afterend",o);
    }
  } else if(!o){
    mountBtn();
  }
  if(_peRulTries>=12) clearInterval(_peRulIv);
},500);
window.addEventListener("DOMContentLoaded", mountBtn);
window.addEventListener("load", mountBtn);
})}catch(__peErr){console.error("RulerError:",__peErr);setTimeout(function(){alert("خطأ في المسطرة: "+(__peErr.message||__peErr));},800);}
})();