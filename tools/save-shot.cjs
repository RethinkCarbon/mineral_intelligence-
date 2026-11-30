const fs = require('fs');
const path = process.argv[2];
const out = process.argv[3] || 'screenshots/out.png';
const j = JSON.parse(fs.readFileSync(path, 'utf8'));
const b = j.result?.data || j.data;
if (!b) {
  console.error('no data', Object.keys(j));
  process.exit(1);
}
fs.mkdirSync(require('path').dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.from(b, 'base64'));
console.log('wrote', out, fs.statSync(out).size);
