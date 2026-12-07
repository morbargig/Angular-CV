const fs = require('node:fs');
function mergeRules(existing, fragment) {
  const next = structuredClone(existing);
  if (!next.rules || typeof next.rules !== 'object') throw new Error('Expected an exported Firebase rules object.');
  // An inherited grant cannot be restricted by child rules. Do not pretend otherwise.
  function check(node, path, remaining) {
    const grant = node?.['.write'];
    if (grant !== undefined && grant !== false && grant !== 'false') throw new Error(`Existing write grant at /${path.join('/')} requires review before adding owner-only rules.`);
    if (!remaining.length || !node || typeof node !== 'object') return;
    for (const key of Object.keys(node)) {
      if (key === remaining[0] || key.startsWith('$') || (remaining[0] === '*' && !key.startsWith('.'))) check(node[key], [...path, key], remaining.slice(1));
    }
  }
  check(next.rules, [], ['publicCv', 'v1', 'files', '*']);
  const branch = fragment.publicCv.v1.files;
  next.rules.publicCv = { ...(next.rules.publicCv || {}), v1: { ...(next.rules.publicCv?.v1 || {}), files: branch } };
  return next;
}
module.exports = { mergeRules };
if (require.main === module) {
  if (!process.argv[2]) throw new Error('Provide the existing rules JSON file.');
  const current = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const fragment = JSON.parse(fs.readFileSync('firebase/cv.rules.fragment.json', 'utf8'));
  fs.writeFileSync('database.rules.generated.json', JSON.stringify(mergeRules(current, fragment), null, 2) + '\n');
  console.log('Merged CV rules; unrelated branches preserved. Review database.rules.generated.json before deployment.');
}
