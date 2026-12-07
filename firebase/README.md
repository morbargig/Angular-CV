# CV admin deployment

The public CV route has three independent versions: English, Hebrew, and LinkedIn.
`/#/admin` lazy-loads Google sign-in; the editor is a second lazy module protected by
both `canMatch` and `canActivate`. Only the verified Google account
`morbargig@gmail.com` is accepted. The server rules additionally require
`auth.token.firebase.sign_in_provider == 'google.com'`.

PDFs (maximum 5 MiB each) are stored as base64 under
`publicCv/v1/files/{english,hebrew,linkedin}` in Realtime Database. This is a small,
bounded CV store that avoids the existing Storage bucket's billing failure. File
replacement is atomic. Files in these three slots are public. No PDF is copied
from the old bucket automatically. The existing portfolio URL is an English-only
fallback until an English PDF is uploaded.

## Connect Firebase and deploy

1. Run `npx firebase-tools login`, using a Google account with project access.
2. Export existing rules, preserving all other application branches:
   `npx firebase-tools database:get /.settings/rules --project morbargig-a81d2 --output work/database.rules.original.json`
   Create `work/` first. If this CLI endpoint is unavailable, export the existing
   rules from Firebase Console → Realtime Database → Rules into that file.
3. Run `node scripts/merge-firebase-rules.cjs work/database.rules.original.json`.
   It refuses inherited write grants that could bypass the CV restrictions.
4. Review `database.rules.generated.json`; do not replace unrelated rules.
5. Deploy only database rules:
   `npx firebase-tools deploy --only database --project morbargig-a81d2`.
6. In Firebase Authentication enable Google and authorize `morbargig.github.io`.
   Local testing also needs `localhost` / `127.0.0.1` in authorized domains.
7. Verify anonymous reads succeed, anonymous and non-owner writes are denied,
   and the verified owner can upload all three versions. Do not test writes
   against existing PDFs with fixture data.
8. Push the tested frontend to `master`. The CI and Pages workflow runs client
   tests, Database emulator tests, and the production build before publishing.
   GitHub Pages must use GitHub Actions as its source. Hash routing lets admin
   links work without a server rewrite. This workflow does not deploy Firebase rules.

## Local verification

Install dependencies with `npm install --legacy-peer-deps` (the existing legacy
codelyzer peer dependency requires this). Run `npm run test:admin` for policy,
route guard, token change, public loading race/cache, and rule merge tests.
Run `npm run test:rules` with Java 21+ available on PATH for actual Firebase
Database emulator tests. This uses only the `demo-angular-cv` project and an
isolated emulator configuration; it cannot deploy rules to production.
The emulator tests load the production fragment via the same merge function,
verify three independent owner uploads/replacements and public reads, deny
anonymous/non-owner/unverified/non-Google writes, and check deletion, schema,
base64 and exact decoded 5 MiB boundaries. Emulator claims are simulated;
these tests do not prove real Google sign-in or production rule deployment.

## Storage decision

Realtime Database is retained as a temporary workaround for the closed Storage
billing account. Three full 5 MiB PDFs occupy about 20 MiB as base64 (33% overhead).
Each visitor now downloads only the selected version, with further selections
cached for that page visit. Reloading fetches the latest server copy. The editor
still reads all slots when opened. Database download quotas apply to every read;
this is unsuitable as a general document store or for heavy traffic. PDFs served
as blobs also lack normal HTTP range requests and CDN file caching.

Prefer Cloud Storage (or another object store) with owner-only writes and public
reads for durable hosting, retaining only metadata in the database. Reopening
billing or selecting a different provider requires an account/billing decision;
this patch does not change billing, migrate existing files, or enable Storage.
Header/base64 checks are format screening, not PDF parsing or malware scanning.

The merge script refuses overlapping exact or wildcard write grants that could
bypass the owner policy. It preserves unrelated branches; deployment must use an
export of the current production rules, never the emulator deny-all fixture.

## Verification status

Local production build, client tests, and Database emulator tests pass. Real
Google owner sign-in, production rule export/merge/deployment, owner uploads of
all three real CVs, non-owner denial against deployed rules, and GitHub Pages
publication/verification remain pending Firebase account access. Do not replace
real CVs with test fixtures during production checks.
