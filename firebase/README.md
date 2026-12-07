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
8. Publish the production build to the existing gh-pages branch. Hash routing
   lets admin links work on GitHub Pages without a server rewrite.

`node --test tests/admin.test.cjs` checks client owner policy, PDF validation, and
safe rule merging. These are not a substitute for deployed-rule/emulator tests.
The Firebase emulator needs Java, which is not installed in this workspace.
