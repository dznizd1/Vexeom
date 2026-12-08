(function(){
if(window.__vx)return;window.__vx=1;
var P=location.pathname.split("/").pop()||"index.html";
var skipPop=["checkout.html","paid.html","get-started.html","account.html"].indexOf(P)>-1;
function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function ic(p){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6">'+p+'</svg>';}
var SI=ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>'),UI=ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'),MI=ic('<path d="M3 7h18M3 12h18M3 17h18"/>');
[].forEach.call(document.querySelectorAll("body>nav,body>header,.nav,.navbar,#nav"),function(n){n.style.display="none";});
var bar=h("div");bar.id="vx-bar";
bar.innerHTML='<a class="vx-logo" href="index.html">VEX<span>E</span>OM</a><div class="vx-r"><button id="vx-s" aria-label="Search">'+SI+'</button><a href="account.html" aria-label="Sign in or account">'+UI+'</a><button id="vx-m" aria-label="Menu">'+MI+'</button></div>';
document.body.insertBefore(bar,document.body.firstChild);
function overlay(inner){var o=h("div","vx-ov"),x=h("button","vx-x","×");x.setAttribute("aria-label","Close");x.onclick=function(){o.classList.remove("on");};o.appendChild(x);o.appendChild(inner);document.body.appendChild(o);return o;}
var G=[["Platform",[["Overview","platform.html"],["Intelligence","intelligence.html"],["Command","command.html"]]],["Solutions",[["Pilots and cadets","access.html"],["For organisations","organisations.html"],["Pilot survey","survey.html"]]],["Resources",[["Methodology","methodology.html"],["Daily brief","news.html"],["Research","blog-pilot-dropout.html"]]]];
var menu=h("div","vx-m");
G.forEach(function(g){var d=h("div"),b=h("button",null,g[0]),s=h("div","sub");g[1].forEach(function(l){var a=h("a",null,l[0]);a.href=l[1];s.appendChild(a);});b.onclick=function(){d.classList.toggle("open");};d.appendChild(b);d.appendChild(s);menu.appendChild(d);});
[["Membership","access.html"],["Account","account.html"],["Get started","get-started.html"]].forEach(function(l){var a=h("a",null,l[0]);a.href=l[1];menu.appendChild(a);});
var ck=h("a",null,"Cookie settings");ck.href="#";ck.onclick=function(e){e.preventDefault();mo.classList.remove("on");cookieModal();};menu.appendChild(ck);
var mo=overlay(menu);document.getElementById("vx-m").onclick=function(){mo.classList.add("on");};
var IDX=[["Platform","platform.html","operating system career risk platform"],["Intelligence","intelligence.html","indicators failure chain risk framework"],["Command","command.html","enterprise airline flight school organisation"],["Pilot survey","survey.html","assessment career risk score report pressure"],["Methodology","methodology.html","scoring how it works limits"],["Membership plans","access.html","atlas citadel pricing subscription"],["Daily brief","news.html","aviation aerospace news drones space defence"],["Why pilot training ends in dropout","blog-pilot-dropout.html","dropout attrition training research"],["My account","account.html","sign in billing membership settings"],["Get started","get-started.html","subscribe daily updates"]];
var news=null,sw=h("div","vx-s"),si=h("input"),sr=h("div","vx-res");si.placeholder="Search Vexeom and aerospace";si.setAttribute("aria-label","Search");sw.appendChild(si);sw.appendChild(sr);
var so=overlay(sw);
document.getElementById("vx-s").onclick=function(){so.classList.add("on");si.focus();if(news===null){news=[];fetch("/api/news").then(function(r){return r.json();}).then(function(d){news=d.items||[];}).catch(function(){});}};
si.oninput=function(){var q=si.value.toLowerCase().split(/\s+/).filter(Boolean);sr.textContent="";if(!q.length)return;var out=[];
IDX.forEach(function(p){var t=(p[0]+" "+p[2]).toLowerCase();if(q.every(function(w){return t.indexOf(w)>-1;}))out.push([p[0],"Vexeom",p[1]]);});
(news||[]).forEach(function(n){var t=((n.title||"")+" "+(n.summary||"")).toLowerCase();if(q.every(function(w){return t.indexOf(w)>-1;}))out.push([n.title,n.source,n.url]);});
if(!out.length){sr.appendChild(h("p",null,"No results. Try pilot, drone, airline or training."));return;}
out.slice(0,8).forEach(function(r){var a=h("a",null,r[0]);a.href=r[2];if(/^https:/.test(r[2])){a.target="_blank";a.rel="noopener noreferrer";}a.appendChild(h("small",null,r[1]));sr.appendChild(a);});};
function cget(){try{return JSON.parse(localStorage.getItem("vx_consent"));}catch(e){return null;}}
function cset(o){o.t=Date.now();try{localStorage.setItem("vx_consent",JSON.stringify(o));}catch(e){}var b=document.getElementById("vx-ck");if(b)b.remove();}
function cookieModal(){var c=cget()||{a:false,m:false},m=h("div","vx-mod on"),b=h("div","vx-box");b.appendChild(h("h3",null,"Cookie settings"));
b.appendChild(h("p",null,"Choose which cookies Vexeom may use. Essential cookies keep the site and checkout working and cannot be switched off."));
var st={a:c.a,m:c.m};[["Essential","Required for security, sign-in and payments.",null],["Analytics","Helps us understand how the site is used.","a"],["Marketing","Used to measure and improve our outreach.","m"]].forEach(function(r){var row=h("div","vx-row"),l=h("div");l.appendChild(h("div",null,r[0]));l.appendChild(h("small",null,r[1]));row.appendChild(l);var i=h("input");i.type="checkbox";i.setAttribute("aria-label",r[0]);if(!r[2]){i.checked=true;i.disabled=true;}else{i.checked=!!st[r[2]];i.onchange=function(){st[r[2]]=i.checked;};}row.appendChild(i);b.appendChild(row);});
var s=h("button","vx-b p","SAVE CHOICES");s.style.marginTop="16px";s.onclick=function(){cset(st);m.remove();};b.appendChild(s);m.appendChild(b);document.body.appendChild(m);}
window.vxCookieSettings=cookieModal;
if(!cget()){var cb=h("div");cb.id="vx-ck";cb.setAttribute("role","dialog");cb.setAttribute("aria-label","Cookies");var cp=h("p",null,"We use essential cookies to run this site. With your permission we also use analytics and marketing cookies to improve it. ");var pl=h("a",null,"Privacy policy");pl.href="privacy.html";pl.style.color="#2BC4E8";cp.appendChild(pl);cb.appendChild(cp);
[["ACCEPT ALL","p",function(){cset({a:true,m:true});}],["REJECT NON-ESSENTIAL","",function(){cset({a:false,m:false});}],["SETTINGS","",cookieModal]].forEach(function(x){var b=h("button","vx-b "+x[1],x[0]);b.onclick=x[2];cb.appendChild(b);});document.body.appendChild(cb);}
function popup(){var m=h("div","vx-mod on"),b=h("div","vx-box"),x=h("button","vx-x","×");x.style.cssText="position:absolute;top:10px;right:10px;width:36px;height:36px";
function close(){try{localStorage.setItem("vx_nl",String(Date.now()));}catch(e){}m.remove();}x.onclick=close;b.appendChild(x);
b.appendChild(h("h3",null,"Daily aerospace career intelligence."));b.appendChild(h("p",null,"One short email a day on aviation, aerospace and what it means for pilot careers."));
var e=h("input");e.type="email";e.placeholder="Email address";e.setAttribute("aria-label","Email address");b.appendChild(e);
var l=h("label"),c=h("input");c.type="checkbox";l.appendChild(c);l.appendChild(document.createTextNode(" I agree to receive daily emails from Vexeom. I can unsubscribe at any time."));b.appendChild(l);
var s=h("button","vx-b p","SUBSCRIBE"),g=h("div","vx-msg");s.onclick=function(){if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.value.trim())){g.textContent="Enter a valid email address.";return;}if(!c.checked){g.textContent="Please tick the consent box.";return;}s.disabled=true;
fetch("/api/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:e.value.trim(),consent:true,source:"popup"})}).then(function(r){return r.json().then(function(j){return[r.ok,j];});}).then(function(a){if(a[0]){g.textContent="You are subscribed. Check your inbox.";try{localStorage.setItem("vx_nl","sub");}catch(z){}setTimeout(function(){m.remove();},2200);}else{s.disabled=false;g.textContent=a[1].error||"Something went wrong.";}}).catch(function(){s.disabled=false;g.textContent="Something went wrong.";});};
b.appendChild(s);var d=h("a",null," More options");d.href="get-started.html";d.style.cssText="color:#2BC4E8;font-size:13px";b.appendChild(d);b.appendChild(g);m.appendChild(b);document.body.appendChild(m);}
if(!skipPop){var seen=null;try{seen=localStorage.getItem("vx_nl");}catch(e){}
if(seen!=="sub"&&!(seen&&Date.now()-Number(seen)<2592000000)){setTimeout(function tryPop(){if(cget()&&!document.querySelector(".vx-mod.on"))popup();else setTimeout(tryPop,1500);},6000);}}
var DIS=["assessment.html","full-assessment.html","platform.html","intelligence.html","news.html","account.html"];
if(DIS.indexOf(P)>-1){var dn=h("p",null,"Vexeom provides informational career-risk indicators. It is not a clinical, psychological or medical assessment, and scores are not validated diagnostic measures.");dn.style.cssText="max-width:900px;margin:24px auto;padding:0 5vw;font:12px/1.6 'IBM Plex Mono',monospace;color:#8296AB";document.body.appendChild(dn);}
fetch("company.json").then(function(r){return r.ok?r.json():null;}).then(function(c){if(!c||!c.name)return;var d=h("p",null,c.name+(c.number?" — "+c.number:"")+(c.address?" — "+c.address:"")+(c.ico?" — ICO: "+c.ico:""));d.style.cssText="max-width:900px;margin:0 auto;padding:24px 5vw 40px;font:11px/1.7 'IBM Plex Mono',monospace;color:#8296AB";document.body.appendChild(d);}).catch(function(){});
})();
