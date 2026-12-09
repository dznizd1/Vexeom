const fs = require('fs'), rl = require('readline').createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(r => rl.question(q, a => r(a.trim())));
(async () => {
  const name = await ask('Legal or trading name (e.g. Vexeom Ltd): ');
  const number = await ask("Company number (or type 'not a registered company'): ");
  const address = await ask('Business address: ');
  const ico = await ask("ICO registration number (or 'registration pending'): ");
  let ret = await ask('Retention text (press Enter for the default): ');
  if (!ret) ret = 'We keep account and billing records while your membership is active and for 6 years afterwards for legal and tax reasons. Saved survey results are kept until you delete them or close your account. Subscriber details are kept until you unsubscribe.';
  rl.close();
  fs.writeFileSync('company.json', JSON.stringify({ name, number, address, ico }, null, 2) + '\n');
  let p = fs.readFileSync('privacy.html', 'utf8');
  const d = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  [['[[DATE]]', d], ['[[COMPANY NAME]]', name], ['[[NUMBER]]', number], ['[[ADDRESS]]', address], ['[[ICO NUMBER]]', ico], ['[[RETENTION PERIODS]]', ret]].forEach(([a, b]) => { p = p.split(a).join(b); });
  fs.writeFileSync('privacy.html', p);
  console.log('Saved. Remaining placeholders: ' + (p.match(/\[\[/g) || []).length);
})();
