const fs = require('fs'), { execSync } = require('child_process');
let bad = 0;
const fail = m => { console.error('✗ ' + m); bad++; }, ok = m => console.log('✓ ' + m);
const api = fs.readdirSync('api').filter(f => f.endsWith('.js'));
const os = require('os'), path = require('path');
api.forEach(f => { const t = path.join(os.tmpdir(), 'vx-check-' + f.replace(/\.js$/, '.mjs')); fs.copyFileSync('api/' + f, t); try { execSync('node --check ' + JSON.stringify(t), { stdio: 'pipe' }); } catch (e) { fail('syntax error in api/' + f + ': ' + String(e.stderr || '').split('\n').slice(0, 4).join(' ')); } finally { fs.unlinkSync(t); } });
try { execSync('node --check site.js', { stdio: 'pipe' }); } catch (e) { fail('syntax error in site.js'); }
ok('syntax checked');
api.length > 12 ? fail('too many functions: ' + api.length + ' (limit 12)') : ok('functions ' + api.length + '/12');
try { JSON.parse(fs.readFileSync('vercel.json', 'utf8')); ok('vercel.json valid'); } catch (e) { fail('vercel.json invalid'); }
const files = [...fs.readdirSync('.').filter(f => /\.(html|js|css|svg)$/.test(f)), ...api.map(f => 'api/' + f)];
const SEC = /(sk_live_|rk_live_|whsec_|sb_secret_|gsk_[A-Za-z0-9]{20}|re_[A-Za-z0-9]{24,}|eyJ[A-Za-z0-9_-]{30,}\.[A-Za-z0-9_-]{20,}\.)/;
files.forEach(f => {
  const s = fs.readFileSync(f, 'utf8');
  if (/price_REAL|price_YOUR|pk_live_REPLACE_ME/.test(s)) fail('placeholder left in ' + f);
  if (SEC.test(s)) fail('possible secret in ' + f);
  if (s.includes('https://<a href')) fail('broken meta markup in ' + f);
});
if (/\[\[/.test(fs.readFileSync('privacy.html', 'utf8'))) console.log('! privacy.html still has [[placeholders]]');
fs.readdirSync('.').filter(f => f.endsWith('.html')).forEach(f => {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/(?:href|src)="([^"#?:]+\.(?:html|css|js|svg|png|jpg|webp|xml|txt))(?:[?#][^"]*)?"/g)) {
    const t = m[1]; if (t.startsWith('/') || /^(https?:)?\/\//.test(t)) continue;
    if (!fs.existsSync(t)) fail(f + ' links to missing ' + t);
  }
});
for (const m of fs.readFileSync('site.js', 'utf8').matchAll(/"([a-z0-9-]+\.html)"/g)) if (!fs.existsSync(m[1])) fail('site.js links to missing ' + m[1]);
if (process.env.LAUNCH && /\[\[/.test(fs.readFileSync('privacy.html', 'utf8'))) fail('LAUNCH: privacy.html still has [[placeholders]]');
files.forEach(f => { if (fs.existsSync(f) && /generate-report/.test(fs.readFileSync(f, 'utf8'))) fail('stale reference to generate-report in ' + f); });
if (bad) { console.error('\nPREFLIGHT FAILED: ' + bad + ' problem(s).'); process.exit(1); }
console.log('\nPREFLIGHT PASSED');
