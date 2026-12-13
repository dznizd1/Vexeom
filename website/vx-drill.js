/* vx-drill: private baseline and trend for Vexeom drills */
(function(){
if(window.__vxd)return;window.__vxd=1;
var P=(location.pathname.split("/").pop()||"").replace(".html","");
var CFG={scan:{k:"vxscan",f:"i",u:"",lo:false,n:"Awareness Index"},instruments:{k:"vxinst",f:"i",u:"",lo:false,n:"Monitoring Index"},caution:{k:"vxcaut",f:"ms",u:" ms",lo:true,n:"Average reaction"}};
var TAGS=[["r","RESTED","#2BC4E8"],["n","NORMAL","#9AB0C6"],["t","TIRED","#F59E42"]];
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"[]")||[];localStorage.setItem(k,JSON.stringify(v));}catch(e){return [];}}
function med(a){if(!a.length)return null;var s=a.slice().sort(function(x,y){return x-y;}),m=s.length>>1;return s.length%2?s[m]:Math.round((s[m-1]+s[m])/2);}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
var css=document.createElement("style");css.textContent=
".vxd{background:#0F2136;border:1px solid #1F3854;border-top:2px solid #2BC4E8;padding:22px 24px;margin:0 0 22px;max-width:760px}"+
".vxd h4{font:11px 'IBM Plex Mono',monospace;letter-spacing:3px;color:#2BC4E8;font-weight:400;margin:0 0 14px}"+
".vxd-q{font-size:15px;color:#C3D0DD;margin-bottom:10px}"+
".vxd-t{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}"+
".vxd-t button{background:none;border:1px solid #1F3854;color:#C3D0DD;font:11px 'IBM Plex Mono',monospace;letter-spacing:2px;padding:10px 16px;cursor:pointer}"+
".vxd-t button.on{color:#0C1B2E;border-color:currentColor}"+
".vxd-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:#1F3854;border:1px solid #1F3854;margin-bottom:16px}"+
".vxd-k div{background:#11243B;padding:12px 14px}.vxd-k small{display:block;font:10px 'IBM Plex Mono',monospace;letter-spacing:1.5px;color:#9AB0C6}"+
".vxd-k b{display:block;font-weight:300;font-size:24px;margin-top:2px;color:#EEF3F8}.vxd-k b em{font-style:normal;font-size:12px;color:#9AB0C6;margin-left:4px}"+
".vxd svg{display:block;width:100%;height:auto}"+
".vxd-l{display:flex;flex-wrap:wrap;gap:14px;font:10px 'IBM Plex Mono',monospace;letter-spacing:1.5px;color:#9AB0C6;margin-top:8px}.vxd-l i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}"+
".vxd-f{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #1F3854;font:11px/1.7 'IBM Plex Mono',monospace;color:#9AB0C6}"+
".vxd-f button{background:none;border:0;color:#9AB0C6;font:inherit;text-decoration:underline;cursor:pointer;padding:0}"+
".vxd-hint{font:11px/1.8 'IBM Plex Mono',monospace;letter-spacing:1px;color:#9AB0C6;margin:-8px 0 22px;max-width:660px}"+
"@media(max-width:560px){.vxd{padding:18px 16px}.vxd-k{grid-template-columns:1fr}.vxd-k div{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.vxd-k b{font-size:20px;margin:0}}";
document.head.appendChild(css);

function fmt(c,v){return v==null?"\u2014":String(v)+c.u;}
function diffTxt(c,v,base){if(v==null||base==null)return "\u2014";var d=v-base;if(!d)return "level";if(c.lo)return Math.abs(d)+" ms "+(d>0?"slower":"faster");return Math.abs(d)+" pts "+(d>0?"higher":"lower");}

function chart(c,h,cw){
  var pts=h.slice(-12),W=Math.max(300,Math.round(cw||700)),H=W<500?170:150,L=44,R=12,T=12,B=26;
  var vals=pts.map(function(z){return z[c.f];}).filter(function(v){return typeof v==="number";});
  if(vals.length<2)return null;
  var mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);if(mx===mn){mx+=1;mn-=1;}var pad=(mx-mn)*.15;mn-=pad;mx+=pad;
  function X(i){return L+(pts.length===1?0:(W-L-R)*i/(pts.length-1));}
  function Y(v){var r=(v-mn)/(mx-mn);if(c.lo)r=1-r;return T+(H-T-B)*(1-r);}
  var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Your last '+pts.length+' runs">';
  s+='<line x1="'+L+'" y1="'+(H-B)+'" x2="'+(W-R)+'" y2="'+(H-B)+'" stroke="#1F3854"/>';
  var top=c.lo?Math.round(mn):Math.round(mx),bot=c.lo?Math.round(mx):Math.round(mn);
  s+='<text x="'+(L-8)+'" y="'+(T+10)+'" fill="#6F8399" font-size="11" font-family="IBM Plex Mono,monospace" text-anchor="end">'+top+'</text>';
  s+='<text x="'+(L-8)+'" y="'+(H-B)+'" fill="#6F8399" font-size="11" font-family="IBM Plex Mono,monospace" text-anchor="end">'+bot+'</text>';
  var rb=med(h.filter(function(z){return z.c==="r";}).map(function(z){return z[c.f];}));
  if(rb!=null){var yb=Y(rb);s+='<line x1="'+L+'" y1="'+yb+'" x2="'+(W-R)+'" y2="'+yb+'" stroke="#2BC4E8" stroke-dasharray="4 5" opacity=".6"/><text x="'+(W-R)+'" y="'+(yb-6)+'" fill="#2BC4E8" font-size="10" font-family="IBM Plex Mono,monospace" text-anchor="end" letter-spacing="1.5">RESTED BASELINE</text>';}
  var d="";pts.forEach(function(z,i){if(typeof z[c.f]!=="number")return;d+=(d?"L":"M")+X(i).toFixed(1)+" "+Y(z[c.f]).toFixed(1);});
  s+='<path d="'+d+'" fill="none" stroke="#3A5878" stroke-width="1.5"/>';
  pts.forEach(function(z,i){if(typeof z[c.f]!=="number")return;var col=z.c==="r"?"#2BC4E8":z.c==="t"?"#F59E42":z.c==="n"?"#9AB0C6":"#3A5878",last=i===pts.length-1;
    s+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(z[c.f]).toFixed(1)+'" r="'+(last?6:4)+'" fill="'+(z.c?col:"#0F2136")+'" stroke="'+col+'" stroke-width="1.5"/>';});
  s+='<text x="'+L+'" y="'+(H-6)+'" fill="#6F8399" font-size="10" font-family="IBM Plex Mono,monospace" letter-spacing="1.5">OLDER</text><text x="'+(W-R)+'" y="'+(H-6)+'" fill="#6F8399" font-size="10" font-family="IBM Plex Mono,monospace" text-anchor="end" letter-spacing="1.5">THIS RUN</text>';
  return s+'</svg>';
}

function render(c,box){
  var h=ls(c.k);box.textContent="";if(!h.length)return;
  var cur=h[h.length-1];
  box.appendChild(el("h4",null,"YOUR BASELINE \u00b7 PRIVATE TO THIS DEVICE"));
  box.appendChild(el("div","vxd-q","How were you for this run?"));
  var tg=el("div","vxd-t");
  TAGS.forEach(function(t){var b=el("button",cur.c===t[0]?"on":null,t[1]);b.type="button";if(cur.c===t[0]){b.style.background=t[2];b.style.color="#0C1B2E";}
    b.onclick=function(){var hh=ls(c.k);if(!hh.length)return;hh[hh.length-1].c=t[0];ls(c.k,hh);render(c,box);};tg.appendChild(b);});
  box.appendChild(tg);
  var by=function(tag){return h.filter(function(z){return z.c===tag;}).map(function(z){return z[c.f];}).filter(function(v){return typeof v==="number";});};
  var rb=med(by("r")),tb=med(by("t")),nr=by("r").length;
  var k=el("div","vxd-k");
  [["THIS RUN",fmt(c,cur[c.f]),""],["RESTED BASELINE",nr>=2?fmt(c,rb):"\u2014",nr>=2?nr+" runs":"tag 2+ rested"],["VS BASELINE",nr>=2?diffTxt(c,cur[c.f],rb):"\u2014",""]].forEach(function(x){var d=el("div");d.appendChild(el("small",null,x[0]));var b=el("b",null,x[1]);if(x[2]){b.appendChild(el("em",null,x[2]));}d.appendChild(b);k.appendChild(d);});
  box.appendChild(k);
  var sv=chart(c,h,box.clientWidth-(window.innerWidth<560?32:48));if(sv){var w=el("div");w.innerHTML=sv;box.appendChild(w);
    var lg=el("div","vxd-l");TAGS.forEach(function(t){var s=el("span");var i=el("i");i.style.background=t[2];s.appendChild(i);s.appendChild(document.createTextNode(t[1]));lg.appendChild(s);});
    var s2=el("span");var i2=el("i");i2.style.border="1.5px solid #3A5878";i2.style.background="none";s2.appendChild(i2);s2.appendChild(document.createTextNode("UNTAGGED"));lg.appendChild(s2);
    if(c.lo)lg.appendChild(el("span",null,"HIGHER ON CHART = FASTER"));box.appendChild(lg);}
  var ins;
  if(rb!=null&&tb!=null&&by("t").length>=2&&nr>=2){var gap=tb-rb,worse=c.lo?gap>0:gap<0;ins=worse?"Tired, your median is "+Math.abs(gap)+c.u+(c.lo?" slower":" points lower")+" than rested. That gap is what fatigue costs you on this drill.":"So far, tired runs are no worse than rested ones. Keep tagging: the pattern firms up after a few more runs.";}
  else ins="Tag each run. After two rested and two tired runs, you will see what fatigue costs you on this drill.";
  var f=el("div","vxd-f");f.appendChild(el("span",null,ins));
  var clr=el("button",null,"Clear history");clr.type="button";var armed=false;
  clr.onclick=function(){if(!armed){armed=true;clr.textContent="Tap again to clear";setTimeout(function(){armed=false;clr.textContent="Clear history";},3000);return;}ls(c.k,[]);box.textContent="";};
  f.appendChild(clr);box.appendChild(f);
}

function drill(c){
  var res=document.getElementById("res"),intro=document.getElementById("intro");if(!res)return;
  if(intro&&!document.getElementById("vxd-hint")){var sb=intro.querySelector(".sub");if(sb){var hn=el("p","vxd-hint","Tag each run rested, normal or tired. Vexeom builds your own baseline on this device, so you can see what fatigue costs you.");hn.id="vxd-hint";sb.parentNode.insertBefore(hn,sb.nextSibling);}}
  var box=el("div","vxd");box.id="vxd";var anchor=res.querySelector(".ins2");if(anchor&&anchor.nextSibling)res.insertBefore(box,anchor.nextSibling);else res.appendChild(box);
  var shown=false;
  new MutationObserver(function(){var vis=res.style.display==="block";if(vis&&!shown)render(c,box);shown=vis;}).observe(res,{attributes:true,attributeFilter:["style"]});
}

function hub(){
  [].forEach.call(document.querySelectorAll(".pb[data-k]"),function(e){var k=e.getAttribute("data-k"),c=null;for(var p in CFG)if(CFG[p].k===k)c=CFG[p];if(!c)return;
    var h=ls(k);if(!h.length)return;var r=h.filter(function(z){return z.c==="r";}).map(function(z){return z[c.f];}).filter(function(v){return typeof v==="number";});
    var last=h[h.length-1][c.f];e.textContent="LAST "+fmt(c,last)+(r.length>=2?" \u00b7 RESTED BASELINE "+fmt(c,med(r)):" \u00b7 "+h.length+" RUN"+(h.length>1?"S":""));});
}
function go(){if(CFG[P])drill(CFG[P]);else if(P==="games")hub();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
