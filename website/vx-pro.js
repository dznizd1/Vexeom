(function(){var P=(location.pathname.split("/").pop()||"index").replace(".html","");
if(["survey","scan","instruments","caution","account","checkout","paid"].indexOf(P)>-1)return;
function go(){[].forEach.call(document.querySelectorAll("h1,h2"),function(h){if(h.children.length||h.querySelector(".vx-lt")||(h.closest&&h.closest("#vx-bar,.vx-ov,.vx-mod")))return;
var w=h.textContent.trim().replace(/\s+/g," ").split(" ");if(w.length<4||w.length>14)return;var n=w.length>=8?3:2;
h.textContent=w.slice(0,-n).join(" ")+" ";var s=document.createElement("span");s.className="vx-lt";s.textContent=w.slice(-n).join(" ");h.appendChild(s);});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();})();
