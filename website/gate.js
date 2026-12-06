(function(){
document.documentElement.style.visibility="hidden";
function deny(){location.replace("account.html?next=full-assessment.html");}
var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.js";s.onerror=deny;
s.onload=function(){var sb=supabase.createClient("https://dxhxvfthfmxujtmjtslx.supabase.co","sb_publishable_gz-WbwTzjj7wRe5YAYy57g_QPYWEx_u");
sb.auth.getSession().then(function(x){var t=x.data.session&&x.data.session.access_token;if(!t)return deny();
fetch("/api/account",{headers:{Authorization:"Bearer "+t}}).then(function(r){return r.ok?r.json():null;}).then(function(d){
var ok=d&&d.memberships&&d.memberships.some(function(m){return m.status==="active"||m.status==="trialing";});
if(!ok){location.replace("access.html?need=membership");return;}
var of=window.fetch;window.fetch=function(u,o){if(typeof u==="string"&&/\/api\/(generate-report|save-assessment)/.test(u)){o=o||{};o.headers=Object.assign({},o.headers||{},{Authorization:"Bearer "+t});}return of.call(this,u,o);};
document.documentElement.style.visibility="visible";}).catch(deny);}).catch(deny);};
document.head.appendChild(s);
})();
