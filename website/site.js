(function(){
if(window.__vx)return;window.__vx=1;
var P=(location.pathname.split("/").pop()||"index").replace(".html","");
var skipPop=["checkout","paid","get-started","account","survey","scan","games","instruments","caution"].indexOf(P)>-1;
function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function ic(p){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6">'+p+'</svg>';}
var SI=ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>'),UI=ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'),MI=ic('<path d="M3 7h18M3 12h18M3 17h18"/>');
[].forEach.call(document.querySelectorAll("body>nav,body>header,.nav,.navbar,#nav"),function(n){n.style.display="none";});
var bar=h("div");bar.id="vx-bar";
bar.innerHTML='<a class="vx-logo" href="index.html">VEX<span>E</span>OM</a><div class="vx-r"><button id="vx-s" aria-label="Search">'+SI+'</button><a href="account.html" aria-label="Sign in or account">'+UI+'</a><button id="vx-m" aria-label="Menu">'+MI+'</button></div>';
document.body.insertBefore(bar,document.body.firstChild);
var overlays=[];
function overlay(inner){var o=h("div","vx-ov"),x=h("button","vx-x","×");x.setAttribute("aria-label","Close");x.onclick=function(){o.classList.remove("on");};o.appendChild(x);o.appendChild(inner);document.body.appendChild(o);overlays.push(o);return o;}
document.addEventListener("keydown",function(e){if(e.key==="Escape")overlays.forEach(function(o){o.classList.remove("on");});});
var G=[["Platform",[["How it works","platform.html"],["The nine indicators","intelligence.html"],["Methodology","methodology.html"]]],["Individuals",[["Pressure survey","survey.html"],["Membership","access.html"]]],["Mini games",[["All mini games","games.html"],["Vexeom Scan","scan.html"],["Instrument Check","instruments.html"],["Master Caution","caution.html"]]],["Organisations",[["Command","command.html"],["Enquire","command-apply.html"]]],["Resources",[["Research","blog-pilot-dropout.html"],["Sources","sources.html"]]]];
var menu=h("div","vx-m vx-m2"),cols=h("div","vx-cols");
G.forEach(function(g){var c=h("div","vx-col");c.appendChild(h("div","vx-lab",g[0]));g[1].forEach(function(l){var a=h("a",null,l[0]);a.href=l[1];if(l[1]===P+".html")a.className="cur";c.appendChild(a);});cols.appendChild(c);});menu.appendChild(cols);
var cta=h("div","vx-cta"),a1=h("a","vx-p","Take the survey"),a2=h("a","vx-o","For organisations");a1.href="survey.html";a2.href="command.html";cta.appendChild(a1);cta.appendChild(a2);menu.appendChild(cta);
var ut=h("div","vx-ut");[["Account","account.html"],["Privacy","privacy.html"],["Terms","terms.html"]].forEach(function(l){var a=h("a",null,l[0]);a.href=l[1];ut.appendChild(a);});
var ck=h("a",null,"Cookie settings");ck.href="#";ck.onclick=function(e){e.preventDefault();mo.classList.remove("on");cookieModal();};ut.appendChild(ck);menu.appendChild(ut);
var mo=overlay(menu);document.getElementById("vx-m").onclick=function(){mo.classList.add("on");};
var IDX=[["Pilot survey","survey.html","pilot survey snapshot free career risk pressure fatigue workload questions assessment quiz test","Free 4-question snapshot, or the full 24-question survey."],["Membership","access.html","membership pricing price atlas citadel monthly one-time payment buy subscribe plans cost","Atlas monthly, Citadel one-time."],["Methodology","methodology.html","method methodology scoring indicators how it works calculated bands score","How scoring works."],["How it works","platform.html","platform how it works overview vexeom about","What Vexeom is and how it works."],["The nine indicators","intelligence.html","intelligence indicators nine pressure fatigue workload finance security morale voice balance retention","The nine indicators."],["Command","command.html","command enterprise airline flight school firm firms organisation team seats group results business","Anonymous group results for flight schools and airlines."],["Enquire about Command","command-apply.html","enquire enquiry contact apply command enterprise firm","Start an enterprise conversation."],["Daily brief","news.html","daily brief news aviation aerospace drones space defence sector headlines","Sector news with context."],["Why pilot training ends in dropout","blog-pilot-dropout.html","dropout attrition training research article blog","Research article."],["Sources","sources.html","sources references citations evidence regulation support help chirp moneyhelper samaritans further information","Sources cited across Vexeom, and where to find support."],["My account","account.html","account sign in login billing invoices password membership results settings","Sign in and manage your membership."],["Get the daily brief","get-started.html","subscribe newsletter email daily brief sign up updates","Subscribe by email."],["Privacy policy","privacy.html","privacy data gdpr cookies rights","How we handle your data."],["Terms and conditions","terms.html","terms conditions legal refund cancel","Terms of use."],["Vexeom","index.html","vexeom home about career intelligence aviation","Home."],["Vexeom Scan","scan.html","scan simulation game mini games awareness reaction speed radar traffic","90-second awareness simulation."],["Mini games","games.html","mini games games play training awareness","Short awareness simulations."],["Instrument Check","instruments.html","instrument check monitoring gauges game","Spot the drifting instrument."],["Master Caution","caution.html","master caution reaction time test speed game share","How fast do you react?"]];
var POP=[0,1,2,5,3];
var news=null,sw=h("div","vx-s"),si=h("input"),sr=h("div","vx-res");si.placeholder="Search Vexeom and aviation news";si.setAttribute("aria-label","Search");sw.appendChild(si);sw.appendChild(sr);
var so=overlay(sw);
function words(s){return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);}
function hit(q,t){var w=words(t);return q.every(function(x){return w.some(function(y){return y.indexOf(x)===0;});});}
function row(title,sub,url,ext){var a=h("a",null,title);a.href=url;if(ext){a.target="_blank";a.rel="noopener noreferrer";}a.appendChild(h("small",null,sub));return a;}
function render(){var q=words(si.value);sr.textContent="";var out=[];
if(!q.length){sr.appendChild(h("small",null,"Popular"));POP.forEach(function(i){out.push(IDX[i]);});}
else{IDX.forEach(function(p){if(hit(q,p[0]+" "+p[2]))out.push(p);});}
out.forEach(function(p){sr.appendChild(row(p[0],p[3],p[1],false));});
if(q.length){var n=0;(news||[]).forEach(function(i){if(n<5&&/^https:/.test(i.url||"")&&hit(q,(i.title||"")+" "+(i.summary||""))){sr.appendChild(row(i.title,i.source+" — news",i.url,true));n++;}});if(!out.length&&!n){sr.appendChild(h("p",null,"No results for that. Try pilot, survey, pricing or news."));}}}
si.oninput=render;
si.onkeydown=function(e){if(e.key==="Enter"){var a=sr.querySelector("a");if(a)a.click();}};
document.getElementById("vx-s").onclick=function(){so.classList.add("on");si.value="";render();si.focus();if(news===null){news=[];fetch("/api/news").then(function(r){return r.json();}).then(function(d){news=d.items||[];if(si.value)render();}).catch(function(){});}};
function cget(){try{return JSON.parse(localStorage.getItem("vx_consent"));}catch(e){return null;}}
function cset(o){o.t=Date.now();try{localStorage.setItem("vx_consent",JSON.stringify(o));}catch(e){}var b=document.getElementById("vx-ck");if(b)b.remove();}
function cookieModal(){var c=cget()||{a:false,m:false},m=h("div","vx-mod on"),b=h("div","vx-box");b.appendChild(h("h3",null,"Cookie settings"));
b.appendChild(h("p",null,"Choose which cookies Vexeom may use. Essential cookies keep the site and checkout working and cannot be switched off."));
var st={a:c.a,m:c.m};[["Essential","Required for security, sign-in and payments.",null],["Analytics","Helps us understand how the site is used.","a"],["Marketing","Used to measure and improve our outreach.","m"]].forEach(function(r){var row2=h("div","vx-row"),l=h("div");l.appendChild(h("div",null,r[0]));l.appendChild(h("small",null,r[1]));row2.appendChild(l);var i=h("input");i.type="checkbox";i.setAttribute("aria-label",r[0]);if(!r[2]){i.checked=true;i.disabled=true;}else{i.checked=!!st[r[2]];i.onchange=function(){st[r[2]]=i.checked;};}row2.appendChild(i);b.appendChild(row2);});
var s=h("button","vx-b p","SAVE CHOICES");s.style.marginTop="16px";s.onclick=function(){cset(st);m.remove();};b.appendChild(s);m.appendChild(b);document.body.appendChild(m);}
window.vxCookieSettings=cookieModal;
if(!cget()){var cb=h("div");cb.id="vx-ck";cb.setAttribute("role","dialog");cb.setAttribute("aria-label","Cookies");var cp=h("p",null,"We use essential cookies to run this site. With your permission we also use analytics and marketing cookies to improve it. ");var pl=h("a",null,"Privacy policy");pl.href="privacy.html";pl.style.color="#2BC4E8";cp.appendChild(pl);cb.appendChild(cp);
[["ACCEPT ALL","p",function(){cset({a:true,m:true});}],["REJECT NON-ESSENTIAL","",function(){cset({a:false,m:false});}],["SETTINGS","",cookieModal]].forEach(function(x){var b=h("button","vx-b "+x[1],x[0]);b.onclick=x[2];cb.appendChild(b);});document.body.appendChild(cb);}
function popup(){var m=h("div","vx-mod on"),b=h("div","vx-box"),x=h("button","vx-x","×");x.style.cssText="position:absolute;top:10px;right:10px;width:36px;height:36px";
function close(){try{localStorage.setItem("vx_nl",String(Date.now()));}catch(e){}m.remove();}x.onclick=close;b.appendChild(x);
b.appendChild(h("h3",null,"The Vexeom daily brief."));b.appendChild(h("p",null,"One short email a day on aviation and aerospace, with context for pilot careers."));
var e=h("input");e.type="email";e.placeholder="Email address";e.setAttribute("aria-label","Email address");b.appendChild(e);
var l=h("label"),c=h("input");c.type="checkbox";l.appendChild(c);l.appendChild(document.createTextNode(" I agree to receive daily emails from Vexeom. I can unsubscribe at any time."));b.appendChild(l);
var s=h("button","vx-b p","SUBSCRIBE"),g=h("div","vx-msg");s.onclick=function(){if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.value.trim())){g.textContent="Enter a valid email address.";return;}if(!c.checked){g.textContent="Please tick the consent box.";return;}s.disabled=true;
fetch("/api/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:e.value.trim(),consent:true,source:"popup"})}).then(function(r){return r.json().then(function(j){return[r.ok,j];});}).then(function(a){if(a[0]){g.textContent="You are subscribed. Check your inbox.";try{localStorage.setItem("vx_nl","sub");}catch(z){}setTimeout(function(){m.remove();},2200);}else{s.disabled=false;g.textContent=a[1].error||"Something went wrong.";}}).catch(function(){s.disabled=false;g.textContent="Something went wrong.";});};
b.appendChild(s);b.appendChild(g);m.appendChild(b);document.body.appendChild(m);}
if(!skipPop){var seen=null;try{seen=localStorage.getItem("vx_nl");}catch(e){}
if(seen!=="sub"&&!(seen&&Date.now()-Number(seen)<2592000000)){setTimeout(function tryPop(){if(cget()&&!document.querySelector(".vx-mod.on"))popup();else setTimeout(tryPop,1500);},6000);}}
if(["survey","methodology","account","platform","intelligence","news"].indexOf(P)>-1){var dn=h("p",null,"Vexeom provides informational indicators to support reflection. It is not a clinical, psychological or medical assessment and does not replace professional advice.");dn.style.cssText="max-width:900px;margin:24px auto;padding:0 5vw;font:12px/1.6 'IBM Plex Mono',monospace;color:#8296AB";document.body.appendChild(dn);}
var SH=["index","platform","intelligence","news","methodology","blog-pilot-dropout","access","command"];
function vxShare(o){o=o||{};var url=o.url||location.origin+location.pathname,text=o.text||document.title,eu=encodeURIComponent(url),et=encodeURIComponent(text);
var w=h("div","vx-sh"),b=h("button","vx-shb"),m=h("div","vx-shm");b.type="button";b.setAttribute("aria-haspopup","true");b.setAttribute("aria-expanded","false");b.innerHTML=ic('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>');b.appendChild(h("span",null,o.label||"SHARE"));m.hidden=true;
var cp=h("button",null,"Copy link");cp.type="button";cp.onclick=function(){var ok=function(){cp.textContent="Link copied";setTimeout(function(){cp.textContent="Copy link";},1800);};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(ok,function(){fb();});}else fb();function fb(){var t=h("textarea");t.value=url;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();try{document.execCommand("copy");ok();}catch(e){}document.body.removeChild(t);}};m.appendChild(cp);
[["LinkedIn","https://www.linkedin.com/sharing/share-offsite/?url="+eu],["X","https://twitter.com/intent/tweet?text="+et+"&url="+eu],["WhatsApp","https://wa.me/?text="+et+"%20"+eu],["Email","mailto:?subject="+et+"&body="+et+"%0A%0A"+eu]].forEach(function(x){var l=h("a",null,x[0]);l.href=x[1];if(x[0]!=="Email"){l.target="_blank";l.rel="noopener noreferrer";}m.appendChild(l);});
function close(){m.hidden=true;b.setAttribute("aria-expanded","false");}
b.onclick=function(e){e.stopPropagation();if(navigator.share&&matchMedia("(pointer:coarse)").matches){navigator.share({title:document.title,text:text,url:url}).catch(function(){});return;}m.hidden=!m.hidden;b.setAttribute("aria-expanded",String(!m.hidden));};
document.addEventListener("click",function(e){if(!w.contains(e.target))close();});document.addEventListener("keydown",function(e){if(e.key==="Escape")close();});
w.appendChild(b);w.appendChild(m);return w;}
window.vxShare=vxShare;
if(SH.indexOf(P)>-1){var sr=h("div","vx-shr");sr.appendChild(vxShare({label:"SHARE THIS PAGE"}));var ft=document.querySelector("main footer");if(ft)ft.parentNode.insertBefore(sr,ft);else document.body.appendChild(sr);}
})();

(function(){if(window.__vxc)return;window.__vxc=1;
if(!window.matchMedia||!matchMedia("(pointer:fine)").matches||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var d=document,H=d.documentElement,dot=d.createElement("div"),ring=d.createElement("div");dot.className="vx-cd";ring.className="vx-cr";dot.setAttribute("aria-hidden","true");ring.setAttribute("aria-hidden","true");
function init(){d.body.appendChild(ring);d.body.appendChild(dot);H.classList.add("vx-cur");}
if(d.body)init();else d.addEventListener("DOMContentLoaded",init);
var x=0,y=0,rx=0,ry=0,on=false,raf=0;
function put(el,px,py){el.style.transform="translate3d("+px+"px,"+py+"px,0) translate(-50%,-50%)";}
function loop(){rx+=(x-rx)*.2;ry+=(y-ry)*.2;put(ring,rx,ry);raf=(Math.abs(x-rx)>.2||Math.abs(y-ry)>.2)?requestAnimationFrame(loop):0;}
d.addEventListener("mousemove",function(e){x=e.clientX;y=e.clientY;put(dot,x,y);if(!on){on=true;rx=x;ry=y;put(ring,x,y);}
var t=e.target,nat=!!(t&&t.closest&&t.closest("input,textarea,select,iframe,[contenteditable],.vx-nocur"));H.classList.toggle("vx-cur-native",nat);ring.classList.toggle("hov",!nat&&!!(t&&t.closest&&t.closest("a,button,label,summary,[role=button]")));if(!raf)raf=requestAnimationFrame(loop);},{passive:true});
d.addEventListener("mouseover",function(e){if(e.target&&e.target.tagName==="IFRAME")H.classList.add("vx-cur-native");},{passive:true});
H.addEventListener("mouseleave",function(){on=false;H.classList.remove("vx-cur-on");});
d.addEventListener("mousedown",function(){ring.classList.add("dn");});d.addEventListener("mouseup",function(){ring.classList.remove("dn");});
})();

/* vx-no-cursor-guard */
(function(){function k(){[].forEach.call(document.querySelectorAll(".vx-cd,.vx-cr"),function(e){if(e.parentNode)e.parentNode.removeChild(e);});document.documentElement.classList.remove("vx-cur-on");}k();document.addEventListener("DOMContentLoaded",k);try{new MutationObserver(k).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});if(document.body)new MutationObserver(k).observe(document.body,{childList:true});}catch(e){}})();
