# Mor Bargig CV

[Live CV](https://morbargig.github.io/Angular-CV/) · [CI and deployment](https://github.com/morbargig/Angular-CV/actions/workflows/ci-pages.yml)

The public CV has independent English, Hebrew, and LinkedIn PDF tabs. Owner
editing is at `/#/admin`, using the verified Google account `morbargig@gmail.com`.
Both the admin area and editor are lazy-loaded. Owner restrictions must also be
enforced by deployed Firebase Database rules; the UI is not a security boundary.

## Development

Use Node.js 22 and Java 21 (for the Firebase Database emulator).

```sh
npm ci --legacy-peer-deps
npm start
```

The legacy codelyzer dependency requires `--legacy-peer-deps`. Commit changes to
`package-lock.json` whenever dependencies change. Firebase web configuration is
in `src/environments/`; never add passwords, service-account keys, or CLI tokens.

## Checks

```sh
npm run test:admin
npm run test:rules
npm run build.prod
```

The rule tests use only the local `demo-angular-cv` emulator, without production
credentials or production data. See [Firebase deployment notes](firebase/README.md)
for production rule merging and the remaining real-account verification steps.

## Continuous integration and deployment

`.github/workflows/ci-pages.yml` runs all checks above on pull requests targeting
`master`, pushes to `master` or `codex/**`, and manual workflow runs. A failed test
or build prevents deployment. PRs and feature branches cannot deploy the site.

Successful `master` runs publish the built `dist/ng-cv` artifact to GitHub Pages,
using GitHub's short-lived workflow token and OIDC. No deployment secret is
needed. Pages must use **GitHub Actions** as its publishing source. The deployment
job then verifies that the live `deployment.json` contains the exact commit SHA.
The existing `gh-pages` branch is retained but no longer used for publishing.

Firebase rules are tested in CI but are **not deployed by this workflow**. Their
deployment still requires authorized project access and a merge with exported
production rules to preserve unrelated applications. Publishing the frontend
does not establish that real owner sign-in or uploads work in production.

To roll back the website, revert the relevant commit on `master`; the same tests
and deployment pipeline will publish the resulting revision.
