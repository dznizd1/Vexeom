(function(){
if(window.__vx)return;window.__vx=1;
var P=(location.pathname.split("/").pop()||"index").replace(".html","");
var skipPop=["checkout","paid","get-started","account","survey","scan","games","instruments","caution"].indexOf(P)>-1;
function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function ic(p){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6">'+p+'</svg>';}
var SI=ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>'),UI=ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'),MI=ic('<path d="M3 7h18M3 12h18M3 17h18"/>');
[].forEach.call(document.querySelectorAll("body>nav,body>header,.nav,.navbar,#nav"),function(n){n.style.display="none";});
var bar=h("div");bar.id="vx-bar";
bar.innerHTML='<a class="vx-logo" href="index.html">VEX<span>E</span>OM</a><div class="vx-r"><a href="account.html" aria-label="Member sign in" title="Member sign in">'+UI+'</a><button id="vx-m" aria-label="Menu">'+MI+'</button></div>';
document.body.insertBefore(bar,document.body.firstChild);
var overlays=[];
function overlay(inner){var o=h("div","vx-ov"),x=h("button","vx-x","×");x.setAttribute("aria-label","Close");x.onclick=function(){o.classList.remove("on");};o.appendChild(x);o.appendChild(inner);document.body.appendChild(o);overlays.push(o);return o;}
document.addEventListener("keydown",function(e){if(e.key==="Escape")overlays.forEach(function(o){o.classList.remove("on");});});
var G=[["Platform",[["How it works","platform.html"],["The nine indicators","intelligence.html"],["Methodology","methodology.html"]]],["Organisations",[["Command","command.html"],["Enquire","command-apply.html"]]],["Individuals",[["Pressure survey","survey.html"],["Membership","access.html"]]],["Drills",[["All drills","games.html"],["Vexeom Scan","scan.html"],["Instrument Check","instruments.html"],["Master Caution","caution.html"]]],["Resources",[["Insight","blog-pilot-dropout.html"],["Sources","sources.html"]]]];
var menu=h("div","vx-m vx-m2"),cols=h("div","vx-cols");
G.forEach(function(g){var c=h("div","vx-col");c.appendChild(h("div","vx-lab",g[0]));g[1].forEach(function(l){var a=h("a",null,l[0]);a.href=l[1];if(l[1]===P+".html")a.className="cur";c.appendChild(a);});cols.appendChild(c);});menu.appendChild(cols);
var cta=h("div","vx-cta"),a1=h("a","vx-p","Take the survey"),a2=h("a","vx-o","For organisations");a1.href="survey.html";a2.href="command.html";cta.appendChild(a1);cta.appendChild(a2);menu.appendChild(cta);
var ut=h("div","vx-ut");[["Account","account.html"],["Privacy","privacy.html"],["Terms","terms.html"]].forEach(function(l){var a=h("a",null,l[0]);a.href=l[1];ut.appendChild(a);});
var ck=h("a",null,"Cookie settings");ck.href="#";ck.onclick=function(e){e.preventDefault();mo.classList.remove("on");cookieModal();};menu.appendChild(ut);
menu=(function(){var m=h("div","vx-nm"),G=h("div","vx-nm-g"),L=h("div","vx-nm-l"),R=h("div","vx-nm-r");
[["Pressure survey","Four questions free. Twenty for the full picture.","survey.html"],["Membership","Atlas monthly. Citadel once.","access.html"],["Command","Anonymous group results for organisations.","command.html"],["How it works","The method behind every score.","platform.html"],["Drills","Scanning, monitoring, reaction. A minute each.","games.html"]].forEach(function(x,i){
var a=h("a","vx-nm-i"+(x[2]===P+".html"?" cur":""));a.href=x[2];a.style.setProperty("--d",(60+i*45)+"ms");a.appendChild(h("span","vx-nm-n","0"+(i+1)));a.appendChild(h("span","vx-nm-t",x[0]));a.appendChild(h("span","vx-nm-a","\u2192"));a.appendChild(h("span","vx-nm-s",x[1]));L.appendChild(a);});
function card(cls,lab,ttl,txt,btn,href){var c=h("div","vx-nm-c "+cls);c.appendChild(h("small",null,lab));c.appendChild(h("b",null,ttl));c.appendChild(h("p",null,txt));var b=h("a","vx-nm-b",btn);b.href=href;c.appendChild(b);return c;}
R.appendChild(card("ind","FOR INDIVIDUALS","Free snapshot","Four questions. One minute. A resilience score out of 100.","Take the snapshot","survey.html"));
R.appendChild(card("org","FOR ORGANISATIONS","Command","Anonymous group results for ten or more. Never individuals.","Enquire","command-apply.html"));
G.appendChild(L);G.appendChild(R);m.appendChild(G);
var S=h("div","vx-nm-sec");[["The nine indicators","intelligence.html"],["Methodology","methodology.html"],["Insight","blog-pilot-dropout.html"],["Sources","sources.html"],["Member sign in","account.html"],["Privacy","privacy.html"],["Terms","terms.html"]].forEach(function(x){var a=h("a",null,x[0]);a.href=x[1];S.appendChild(a);});
var em=h("a","vx-nm-em","info@vexeom.com");em.href="mailto:info@vexeom.com";S.appendChild(em);var lk=h("a",null,"LinkedIn");lk.href="https://www.linkedin.com/company/vexeom/";lk.target="_blank";lk.rel="noopener noreferrer";S.appendChild(lk);m.appendChild(S);return m;})();
var mo=overlay(menu);document.getElementById("vx-m").onclick=function(){mo.classList.add("on");};
var IDX=[["Pressure survey","survey.html","pilot survey snapshot free career risk pressure fatigue workload questions assessment quiz test","Free 4-question snapshot, or the full 20-question survey."],["Membership","access.html","membership pricing price atlas citadel monthly one-time payment buy subscribe plans cost","Atlas monthly, Citadel one-time."],["Methodology","methodology.html","method methodology scoring indicators how it works calculated bands score","How scoring works."],["How it works","platform.html","platform how it works overview vexeom about","What Vexeom is and how it works."],["The nine indicators","intelligence.html","intelligence indicators nine pressure fatigue workload finance security morale voice balance retention","The nine indicators."],["Command","command.html","command enterprise airline flight school firm firms organisation team seats group results business","Anonymous group results for flight schools and airlines."],["Enquire about Command","command-apply.html","enquire enquiry contact apply command enterprise firm","Start an enterprise conversation."],["Why pilot training ends in dropout","blog-pilot-dropout.html","dropout attrition training research article blog","Research article."],["Sources","sources.html","sources references citations evidence regulation support help chirp moneyhelper samaritans further information","Sources cited across Vexeom, and where to find support."],["My account","account.html","account sign in login billing invoices password membership results settings","Sign in and manage your membership."],["Privacy policy","privacy.html","privacy data gdpr cookies rights","How we handle your data."],["Terms and conditions","terms.html","terms conditions legal refund cancel","Terms of use."],["Vexeom","index.html","vexeom home about career intelligence aviation","Home."],["Vexeom Scan","scan.html","scan simulation game mini games awareness reaction speed radar traffic","90-second awareness simulation."],["Mini games","games.html","mini games games play training awareness","Short awareness simulations."],["Instrument Check","instruments.html","instrument check monitoring gauges game","Spot the drifting instrument."],["Master Caution","caution.html","master caution reaction time test speed game share","How fast do you react?"]];
var POP=IDX.map(function(x,i){return i;}).filter(function(i){return ["survey.html","access.html","command.html","methodology.html","games.html"].indexOf(IDX[i][1])>-1;});
var news=null,sw=h("div","vx-s"),si=h("input"),sr=h("div","vx-res");si.placeholder="Search Vexeom";si.setAttribute("aria-label","Search");sw.appendChild(si);sw.appendChild(sr);
var so=overlay(sw);
function words(s){return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);}
function hit(q,t){var w=words(t);return q.every(function(x){return w.some(function(y){return y.indexOf(x)===0;});});}
function row(title,sub,url,ext){var a=h("a",null,title);a.href=url;if(ext){a.target="_blank";a.rel="noopener noreferrer";}a.appendChild(h("small",null,sub));return a;}
function render(){var q=words(si.value);sr.textContent="";var out=[];
if(!q.length){sr.appendChild(h("small",null,"Popular"));POP.forEach(function(i){out.push(IDX[i]);});}
else{IDX.forEach(function(p){if(hit(q,p[0]+" "+p[2]))out.push(p);});}
out.forEach(function(p){sr.appendChild(row(p[0],p[3],p[1],false));});
if(q.length){var n=0;(news||[]).forEach(function(i){if(n<5&&/^https:/.test(i.url||"")&&hit(q,(i.title||"")+" "+(i.summary||""))){sr.appendChild(row(i.title,i.source+" — news",i.url,true));n++;}});if(!out.length&&!n){sr.appendChild(h("p",null,"No results. Try survey, pricing, methodology or Command."));}}}
si.oninput=render;
si.onkeydown=function(e){if(e.key==="Enter"){var a=sr.querySelector("a");if(a)a.click();}};
var vxs=document.getElementById("vx-s");if(vxs)vxs.onclick=function(){so.classList.add("on");si.value="";render();si.focus();news=[];};
function cget(){try{return JSON.parse(localStorage.getItem("vx_consent"));}catch(e){return null;}}
function cset(o){o.t=Date.now();try{localStorage.setItem("vx_consent",JSON.stringify(o));}catch(e){}var b=document.getElementById("vx-ck");if(b)b.remove();}
function cookieModal(){var c=cget()||{a:false,m:false},m=h("div","vx-mod on"),b=h("div","vx-box");b.appendChild(h("h3",null,"Cookie settings"));
b.appendChild(h("p",null,"Choose which cookies Vexeom may use. Essential cookies keep the site and checkout working and cannot be switched off."));
var st={a:c.a,m:c.m};[["Essential","Required for security, sign-in and payments.",null],["Analytics","Helps us understand how the site is used.","a"],["Marketing","Used to measure and improve our outreach.","m"]].forEach(function(r){var row2=h("div","vx-row"),l=h("div");l.appendChild(h("div",null,r[0]));l.appendChild(h("small",null,r[1]));row2.appendChild(l);var i=h("input");i.type="checkbox";i.setAttribute("aria-label",r[0]);if(!r[2]){i.checked=true;i.disabled=true;}else{i.checked=!!st[r[2]];i.onchange=function(){st[r[2]]=i.checked;};}row2.appendChild(i);b.appendChild(row2);});
var s=h("button","vx-b p","SAVE CHOICES");s.style.marginTop="16px";s.onclick=function(){cset(st);m.remove();};b.appendChild(s);m.appendChild(b);document.body.appendChild(m);}
window.vxCookieSettings=cookieModal;
if(!cget()){var cb=h("div");cb.id="vx-ck";cb.setAttribute("role","dialog");cb.setAttribute("aria-label","Cookies");var cp=h("p",null,"Vexeom uses essential cookies only. Visitor statistics are anonymous and cookie-free. ");var pl=h("a",null,"Privacy policy");pl.href="privacy.html";pl.style.color="#2BC4E8";cp.appendChild(pl);cb.appendChild(cp);
[["OK","p",function(){cset({a:false,m:false});}]].forEach(function(x){var b=h("button","vx-b "+x[1],x[0]);b.onclick=x[2];cb.appendChild(b);});document.body.appendChild(cb);}
function popup(){var m=h("div","vx-mod on"),b=h("div","vx-box"),x=h("button","vx-x","×");x.style.cssText="position:absolute;top:10px;right:10px;width:36px;height:36px";
function close(){try{localStorage.setItem("vx_nl",String(Date.now()));}catch(e){}m.remove();}x.onclick=close;b.appendChild(x);
b.appendChild(h("h3",null,"The Vexeom daily brief."));b.appendChild(h("p",null,"One short email a day on aviation and aerospace, with context for pilot careers."));
var e=h("input");e.type="email";e.placeholder="Email address";e.setAttribute("aria-label","Email address");b.appendChild(e);
var l=h("label"),c=h("input");c.type="checkbox";l.appendChild(c);l.appendChild(document.createTextNode(" I agree to receive daily emails from Vexeom. I can unsubscribe at any time."));b.appendChild(l);
var s=h("button","vx-b p","SUBSCRIBE"),g=h("div","vx-msg");s.onclick=function(){if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.value.trim())){g.textContent="Enter a valid email address.";return;}if(!c.checked){g.textContent="Please tick the consent box.";return;}s.disabled=true;
fetch("/api/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:e.value.trim(),consent:true,source:"popup"})}).then(function(r){return r.json().then(function(j){return[r.ok,j];});}).then(function(a){if(a[0]){g.textContent="You are subscribed. Check your inbox.";try{localStorage.setItem("vx_nl","sub");}catch(z){}setTimeout(function(){m.remove();},2200);}else{s.disabled=false;g.textContent=a[1].error||"Something went wrong.";}}).catch(function(){s.disabled=false;g.textContent="Something went wrong.";});};
b.appendChild(s);b.appendChild(g);m.appendChild(b);document.body.appendChild(m);}
if(false&&!skipPop){var seen=null;try{seen=localStorage.getItem("vx_nl");}catch(e){}
if(seen!=="sub"&&!(seen&&Date.now()-Number(seen)<2592000000)){setTimeout(function tryPop(){if(cget()&&!document.querySelector(".vx-mod.on"))popup();else setTimeout(tryPop,1500);},6000);}}
if(["survey","methodology","account","platform","intelligence","news"].indexOf(P)>-1){var dn=h("p",null,"Vexeom provides informational indicators to support reflection. It is not a clinical, psychological or medical assessment and does not replace professional advice.");dn.style.cssText="max-width:900px;margin:24px auto;padding:0 5vw;font:12px/1.6 'IBM Plex Mono',monospace;color:#8296AB";document.body.appendChild(dn);}
var SH=["methodology","blog-pilot-dropout"];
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

/* vx-cursor */
(function(){if(window.__vxc)return;window.__vxc=1;
if(!window.matchMedia||!matchMedia("(pointer:fine)").matches||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var d=document,H=d.documentElement,dot=d.createElement("div"),ring=d.createElement("div");dot.className="vx-cd";ring.className="vx-cr";dot.setAttribute("aria-hidden","true");ring.setAttribute("aria-hidden","true");
function init(){d.body.appendChild(ring);d.body.appendChild(dot);}
if(d.body)init();else d.addEventListener("DOMContentLoaded",init);
var x=0,y=0,rx=0,ry=0,on=false,raf=0,nat=null;
function put(el,px,py){el.style.transform="translate3d("+px+"px,"+py+"px,0) translate(-50%,-50%)";}
function loop(){rx+=(x-rx)*.2;ry+=(y-ry)*.2;put(ring,rx,ry);raf=(Math.abs(x-rx)>.2||Math.abs(y-ry)>.2)?requestAnimationFrame(loop):0;}
d.addEventListener("mousemove",function(e){x=e.clientX;y=e.clientY;put(dot,x,y);if(!on){on=true;rx=x;ry=y;put(ring,x,y);H.classList.add("vx-cur-on");}
var t=e.target,n=!!(t&&t.closest&&t.closest("input,textarea,select,iframe,[contenteditable],.vx-nocur"));if(n!==nat){nat=n;H.classList.toggle("vx-cur-native",n);}
ring.classList.toggle("hov",!n&&!!(t&&t.closest&&t.closest("a,button,label,summary,[role=button]")));if(!raf)raf=requestAnimationFrame(loop);},{passive:true});
H.addEventListener("mouseleave",function(){on=false;H.classList.remove("vx-cur-on");});d.addEventListener("mouseover",function(e){if(e.target&&e.target.tagName==="IFRAME"){on=false;H.classList.remove("vx-cur-on");}},{passive:true});
d.addEventListener("mousedown",function(){ring.classList.add("dn");});d.addEventListener("mouseup",function(){ring.classList.remove("dn");});
})();

/* vx-footer */
(function(){if(document.getElementById("vx-ft")||document.querySelector("footer"))return;
var P=(location.pathname.split("/").pop()||"index").replace(".html","");if(["scan","instruments","caution","checkout","paid"].indexOf(P)>-1)return;
var C=[["Platform",[["How it works","platform.html"],["The nine indicators","intelligence.html"],["Methodology","methodology.html"],["Sources","sources.html"]]],
["Organisations",[["Command","command.html"],["Enquire","command-apply.html"]]],
["Individuals",[["Pressure survey","survey.html"],["Membership","access.html"],["Member sign in","account.html"]]],
["Company",[["Privacy","privacy.html"],["Terms","terms.html"],["info@vexeom.com","mailto:info@vexeom.com"],["LinkedIn","https://www.linkedin.com/company/vexeom/"]]]];
var f=document.createElement("footer");f.id="vx-ft";var g=document.createElement("div");g.className="vx-ftg";
var b=document.createElement("div");b.className="vx-ftb";b.innerHTML='<a class="vx-logo" href="index.html">VEX<span>E</span>OM</a><p>Pressure intelligence for aviation.</p>';g.appendChild(b);
C.forEach(function(c){var d=document.createElement("div");var h=document.createElement("div");h.className="vx-lab";h.textContent=c[0];d.appendChild(h);c[1].forEach(function(l){var a=document.createElement("a");a.textContent=l[0];a.href=l[1];if(/^https:/.test(l[1])){a.target="_blank";a.rel="noopener noreferrer";}d.appendChild(a);});g.appendChild(d);});
f.appendChild(g);var z=document.createElement("div");z.className="vx-ftz";z.innerHTML="<span>© "+new Date().getFullYear()+" Vexeom</span><span>Not a clinical, psychological or aeromedical assessment.</span>";f.appendChild(z);
document.body.appendChild(f);document.body.classList.add("vx-has-ft");})();

/* vx-analytics */
(function(){if(document.getElementById("vx-va"))return;window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};var s=document.createElement("script");s.id="vx-va";s.defer=true;s.src="/_vercel/insights/script.js";document.head.appendChild(s);})();
