const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
const source = fs.readFileSync('src/app/cv/pdf.model.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const model = new Module('pdf-policy'); model._compile(compiled, 'pdf-policy.cjs');
const { isOwner, validatePdf, PDF_LIMIT, PDF_VERSIONS } = model.exports;
const { mergeRules } = require('../scripts/merge-firebase-rules.cjs');
const fragment = JSON.parse(fs.readFileSync('firebase/cv.rules.fragment.json'));
const owner = { email:'morbargig@gmail.com', emailVerified:true, providerData:[{ providerId:'google.com' }] };
test('owner access requires the verified owner and Google provider', () => {
 assert.equal(isOwner(owner),true);
 for (const user of [null,{...owner,email:'other@gmail.com'},{...owner,emailVerified:false},{...owner,providerData:[{providerId:'password'}]}]) assert.equal(isOwner(user),false);
});
test('PDF upload rejects renamed non-PDF files and oversized content', () => {
 assert.throws(() => validatePdf(new TextEncoder().encode('<html>fake.pdf</html>')));
 assert.throws(() => validatePdf(new Uint8Array(PDF_LIMIT + 1)));
 assert.doesNotThrow(() => validatePdf(new TextEncoder().encode('%PDF-1.7\n')));
 assert.deepEqual(PDF_VERSIONS.map(x=>x.id),['english','hebrew','linkedin']);
});
test('merging rules preserves unrelated data policies', () => {
 const existing = {rules:{'.read':false,'.write':false, CV:{'.read':true}, unrelated:{'.read':'auth != null'}}};
 const next = mergeRules(existing,fragment);
 assert.deepEqual(next.rules.CV,existing.rules.CV);
 assert.deepEqual(next.rules.unrelated,existing.rules.unrelated);
 assert.equal(existing.rules.publicCv,undefined);
 assert.equal(next.rules.publicCv.v1.files['.read'],true);
});
test('inherited write grants cannot silently bypass owner restrictions', () => {
 for (const rules of [{'.write':true},{'.write':'auth != null'},{publicCv:{'.write':true}},{publicCv:{v1:{'.write':true}}},{publicCv:{v1:{files:{'.write':true}}}}]) assert.throws(()=>mergeRules({rules},fragment),/requires review/);
});

test('saved PDF decoding rejects malformed and oversized data before display', () => {
 const {decodePdfDocument} = model.exports;
 for (const doc of [null, {}, {content:123}, {content:'JVBERi0<script>'}, {content:'aGVsbG8='}, {content:'A'.repeat(4 * Math.ceil(PDF_LIMIT / 3) + 4)}]) assert.throws(()=>decodePdfDocument(doc));
 const bytes = Buffer.alloc(PDF_LIMIT,32); bytes.write('%PDF-1.7\n');
 assert.equal(decodePdfDocument({content:bytes.toString('base64')}).length,PDF_LIMIT);
});

test('wildcard ancestor grants and existing slot grants require review', () => {
 for (const rules of [{$app:{'.write':true}}, {publicCv:{$version:{'.write':'auth != null'}}}, {publicCv:{v1:{files:{$slot:{'.write':true}}}}}]) assert.throws(()=>mergeRules({rules},fragment),/requires review/);
});
