const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { ref, set, get, update, remove, serverTimestamp } = require('firebase/database');
const { mergeRules } = require('../scripts/merge-firebase-rules.cjs');
const fragment = JSON.parse(fs.readFileSync('firebase/cv.rules.fragment.json'));
const owner = { email: 'morbargig@gmail.com', email_verified: true, firebase: { sign_in_provider: 'google.com' } };
const path = 'publicCv/v1/files';
const document = () => ({ name: 'CV.pdf', content: Buffer.from('%PDF-1.7\n').toString('base64'), updatedAt: serverTimestamp() });
let env;
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-angular-cv', database: { host: '127.0.0.1', port: 9000, rules: JSON.stringify(mergeRules({ rules: { '.read': false, '.write': false, unrelated: { '.read': true } } }, fragment)) } });
  await env.withSecurityRulesDisabled(async context => {
    const database = context.database();
    for (const version of ['english', 'hebrew', 'linkedin']) await set(ref(database, `${path}/${version}`), { ...document(), updatedAt: Date.now() });
  });
});
after(async () => { await env?.cleanup(); });
const db = claims => claims === null ? env.unauthenticatedContext().database() : env.authenticatedContext('test-user', claims).database();
for (const [label, claims] of Object.entries({ anonymous: null, stranger: { ...owner, email: 'other@gmail.com' }, unverified: { ...owner, email_verified: false }, password: { ...owner, firebase: { sign_in_provider: 'password' } }, missingClaims: {} })) {
  test(`${label} cannot create, replace, patch, delete, or multi-path write`, async () => {
    const database = db(claims);
    await assertFails(set(ref(database, `${path}/english`), document()));
    await assertFails(update(ref(database, `${path}/english`), { name: 'changed.pdf' }));
    await assertFails(remove(ref(database, `${path}/english`)));
    await assertFails(update(ref(database), { [`${path}/english`]: document(), [`${path}/hebrew`]: document() }));
    const original = await get(ref(db(null), `${path}/english`));
    assert.equal(original.val().name, 'CV.pdf');
    assert.equal(original.val().content, document().content);
  });
}
test('owner publishes and replaces independent slots; anonymous visitors read them', async () => {
  for (const version of ['english', 'hebrew', 'linkedin']) {
    await assertSucceeds(set(ref(db(owner), `${path}/${version}`), document()));
    await assertSucceeds(set(ref(db(owner), `${path}/${version}`), { ...document(), name: `${version}.pdf` }));
    const snapshot = await assertSucceeds(get(ref(db(null), `${path}/${version}`)));
    assert.equal(snapshot.val().name, `${version}.pdf`);
  }
});
test('owner cannot delete slots, use other slots, add fields, or write unrelated data', async () => {
  for (const version of ['english', 'hebrew', 'linkedin']) await assertFails(remove(ref(db(owner), `${path}/${version}`)));
  await assertFails(set(ref(db(owner), `${path}/other`), document()));
  await assertFails(set(ref(db(owner), `${path}/english`), { ...document(), extra: true }));
  await assertFails(set(ref(db(owner), 'unrelated'), 'changed'));
  await assertSucceeds(get(ref(db(null), 'unrelated')));
});
test('rules reject missing fields, malformed PDF/base64, invalid names and timestamps', async () => {
  const invalid = [
    { ...document(), name: '' }, { ...document(), name: 'x'.repeat(201) },
    { ...document(), content: 'JVBERi0<script>' }, { ...document(), content: 'aGVsbG8=' },
    { ...document(), content: 123 }, { ...document(), updatedAt: 0 },
    { ...document(), updatedAt: Date.now() + 3600000 }, { name: 'CV.pdf' },
  ];
  for (const value of invalid) await assertFails(set(ref(db(owner), `${path}/english`), value));
  await assertFails(remove(ref(db(owner), `${path}/english/content`)));
});
test('5 MiB boundary is enforced server-side on decoded payload size', async () => {
  for (const size of [5 * 1024 * 1024, 5 * 1024 * 1024 + 1]) {
    const bytes = Buffer.alloc(size, 32); bytes.write('%PDF-1.7\n');
    const write = set(ref(db(owner), `${path}/english`), { ...document(), content: bytes.toString('base64') });
    if (size === 5 * 1024 * 1024) await assertSucceeds(write); else await assertFails(write);
  }
});
