# Deployment

The app is deployed to **GitHub Pages** by the workflow
[`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml).

URL: <https://riddles.niedermaier.bayern/>

## One-time setup

1. Push the initial history to `main`.
2. Apply the repository configuration (Pages via Actions, environment restricted to release tags,
   security features, Actions policy, rulesets – see [security §4](security.md#4-repository-configuration)):

   ```bash
   scripts/github/configure-repo.sh
   ```

   The script is idempotent; rerun it after changing `.github/rulesets/*.json`.
3. SonarQube Cloud (jobs *Unit test coverage* and *SonarQube Cloud*, required checks and
   deploy gate) – **before** step 2 adds them to the ruleset, or no pull request can merge:
   - On [sonarcloud.io](https://sonarcloud.io), import the repository (GitHub integration: the
     project is bound to the repository; organization and project key come from there).
   - Organization settings → *Analysis*: turn on **secretless analysis for GitHub Actions**. CI
     exchanges the job's GitHub OIDC token for a short-lived token of this project – no
     `SONAR_TOKEN` secret.
   - In the project: *Administration → Analysis Method* → switch **Automatic Analysis off** (the
     CI analysis with coverage replaces it; both at once fail).
   - Optional: set the quality gate and the new code definition (e.g. *previous version*).

   The source code goes to SonarQube Cloud for the analysis; the repository is public anyway.
4. From now on every change goes through a pull request with signed commits.

## Workflow

Deployments are driven by the **version number**: only a signed tag `vX.Y.Z` deploys.

```
pull request:  dependency-review + all checks below                 (no deploy)
push to main:  repo-lint, secret-scan, supply-chain, codeql,       (no deploy)
               coverage, sonar, verify, e2e
weekly (Mon):  same as push to main – catches new advisories       (no deploy)

tag vX.Y.Z:    release-check ──┐
               repo-lint ──────┤
               secret-scan ────┤
               supply-chain ───┼──▶ deploy (GitHub Pages) ──▶ release (GitHub Release + SBOM)
               codeql ─────────┤    only if all nine succeed
               coverage ───────┤
               sonar ──────────┤
               verify ─────────┤
               e2e ────────────┘
```

| Job                 | When        | Checks                                                                                       |
| ------------------- | ----------- | -------------------------------------------------------------------------------------------- |
| `dependency-review` | PRs         | New/updated packages (npm and the Go modules of the CI tools): no known vulnerability ≥ moderate, license on the allow list (a few CI-only Go packages exempted by name, see `deploy.yml`), OpenSSF Scorecard warning |
| `repo-lint`         | always      | [actionlint](https://github.com/rhysd/actionlint) (workflow syntax, expressions, embedded shell scripts via shellcheck), [zizmor](https://docs.zizmor.sh) (workflow security: injection, permissions, cache poisoning, impostor commits, vulnerable actions), [editorconfig-checker](https://editorconfig-checker.github.io) |
| `secret-scan`       | always      | [gitleaks](https://github.com/gitleaks/gitleaks) over the full git history (complements GitHub secret scanning, also for fork PRs) |
| `supply-chain`      | always      | `scripts/check-dependencies.mjs` (see below), `npm ci --ignore-scripts`, `npm audit signatures`, `npm audit` (runtime: no vulnerability ≥ moderate; all: none ≥ high), [OSV-Scanner](https://google.github.io/osv-scanner/) on the lockfile (osv.dev incl. malicious-package advisories) |
| `codeql`            | always      | CodeQL `security-extended` analysis of the TypeScript/Vue code and the workflow files        |
| `coverage`          | always¹     | Unit tests with coverage (`npm run test:coverage`); hands `coverage/lcov.info` to `sonar`. Read-only token: it runs the code of pull requests |
| `sonar`             | always¹     | [SonarQube Cloud](https://sonarcloud.io), secretless (OIDC → short-lived project token): analysis with the coverage report; fails when the quality gate fails (`sonar.qualitygate.wait`). Runs no code of the repository (it holds `id-token: write`). A release tag is analysed as `main`. ¹ Not for pull requests from forks (no OIDC token). |
| `release-check`     | tags        | tag = `package.json`/lockfile version, `CHANGELOG.md` section exists, tagged commit is on `main`, tag is annotated and its signature verified |
| `verify`            | always      | lint, type-check, unit tests, [knip](https://knip.dev) (unused files/dependencies), production build, `scripts/check-dist.mjs` (CSP, no source maps/`eval`, PWA files, gzip size budgets), clean working tree, SBOM; on tags also attestations and upload of `dist/` |
| `e2e`               | always      | Playwright against the production build (Chromium desktop + mobile, light + dark): every page renders without console errors, CSP violations or third-party requests, no WCAG 2.2 A/AA violations (axe), navigation, offline start via service worker; report uploaded on failure |
| `deploy`            | tags only   | publishes the uploaded artifact – needs all jobs above except `dependency-review` |
| `release`           | tags only   | creates the GitHub Release with the changelog section as notes and the SBOM attached      |

## Releasing a new version

1. In a pull request: bump the version and move the changelog entries from *Unreleased* to a
   new section `## [X.Y.Z] – YYYY-MM-DD`. Add a short, player-facing entry for `X.Y.Z` in
   English and German to `src/core/releaseNotes.ts` – installed apps show it in the
   *What's new* dialog after updating (empty lists for a release without news):

   ```bash
   npm version X.Y.Z --no-git-tag-version   # updates package.json + package-lock.json
   # edit CHANGELOG.md, then
   npm run release:check                    # tag/version/changelog/release notes consistency
   ```

2. Merge the PR (all checks green).
3. Tag the merged commit on `main` with a **signed, annotated** tag and push it:

   ```bash
   git switch main && git pull --ff-only
   git tag -s vX.Y.Z -m "Riddles vX.Y.Z"
   git push origin vX.Y.Z
   ```

4. The workflow deploys and publishes the release. Installed apps show the update banner and, after
   updating, the *What's new* dialog.

Tags are protected by the `release-tags` ruleset (signed, cannot be moved or deleted). A
failed release is fixed with a new patch version, never by moving a tag.

### Supply-chain safeguards

| Safeguard                         | Where                               | Protects against                                                  |
| --------------------------------- | ----------------------------------- | ----------------------------------------------------------------- |
| Lockfile check                    | `npm run check:deps`                | packages from other registries, git/URL/file dependencies, missing sha512 integrity, non-permissive licenses in shipped code |
| `npm ci --ignore-scripts`         | CI                                  | exact lockfile versions only; no install scripts executed         |
| `npm audit signatures`            | CI, `npm run audit:ci`              | tampered packages (registry signatures, Sigstore provenance)      |
| `npm audit`                       | CI, `npm run audit:ci`              | known vulnerabilities                                             |
| Dependency review                 | PRs                                 | vulnerable or unexpectedly licensed new dependencies              |
| CodeQL                            | CI                                  | security bugs in our own code and workflows                       |
| SonarQube Cloud (quality gate)    | CI (`sonar-project.properties`)     | bugs, code smells, security hotspots, coverage of new code        |
| OSV-Scanner                       | CI                                  | known vulnerabilities and malicious packages missing from `npm audit` |
| actionlint + zizmor               | CI (`repo-lint`)                    | broken or insecure workflows (injection, over-privileged tokens, cache poisoning, impostor commits) |
| gitleaks                          | CI (`secret-scan`)                  | committed secrets anywhere in the history                         |
| No dependency caches              | `deploy.yml`                        | cache poisoning of release builds                                 |
| CI tools pinned with checksums    | `.github/tools/`                    | tampered linters/scanners (Go checksum database, pip `--require-hashes`) |
| Actions pinned to commit SHAs     | `deploy.yml`                        | moved/compromised action tags                                     |
| SBOM + signed attestations        | `deploy.yml` (`verify`)             | undocumented components, tampered deployments (verify with `gh attestation verify`) |
| Content-Security-Policy           | `vite.config.ts`                    | injected or third-party scripts in the deployed app               |
| Least-privilege permissions       | `deploy.yml`                        | token misuse (`contents: read` by default, `persist-credentials: false`) |
| `min-release-age=7`               | `.npmrc`                            | freshly published malicious versions when installing/updating locally |
| Dependabot with cooldown          | `.github/dependabot.yml`            | outdated dependencies, action pins and CI tools; waits 7 (major: 14) days after a release |
| Weekly scheduled run              | `deploy.yml`                        | new advisories for dependencies that did not change               |
| `engine-strict`                   | `.npmrc`, CI                        | installing with an unsupported Node.js version                    |

Run the same checks locally with `npm run check:deps` and `npm run audit:ci`.

> CodeQL and dependency review are free for public repositories. For a private repository
> they require GitHub Advanced Security (Code Security); otherwise remove these jobs from
> `needs` of `deploy`.

## Domain and base path

The app runs at the root of its own domain, <https://riddles.niedermaier.bayern/>
(`base: '/'` in `vite.config.ts`, manifest `id: '/'`, relative `start_url` and `scope`).
The domain is set as the *custom domain* of GitHub Pages (repository settings → Pages, with
*Enforce HTTPS*); its DNS has a `CNAME` record `riddles` → `stefanniedermaier.github.io`.
The site is deployed via GitHub Actions, so no `CNAME` file is needed in the build.
GitHub redirects the former address `https://stefanniedermaier.github.io/riddles/…` to the
same path on the custom domain, so old links keep working.

The own domain is also a security boundary: browser storage is per origin, so no other
GitHub Pages site of the account can read the app's data (see [security](security.md)).
The public address is configured in three places – `SITE_ORIGIN` in `src/core/site.ts` and
`scripts/seo.ts`, `SITE` in `scripts/check-dist.mjs` – and in `public/robots.txt`.

> **Moving data from the old address:** storage does not move with the domain. Players
> who used the app at `stefanniedermaier.github.io/riddles/` find their saves and statistics
> only there: an installed app or a tab with the service worker keeps running the old
> version from its cache – *Settings → Export backup* there, *Import backup* on the new
> domain.

Routing uses real paths (`/sudoku/`). Every public page exists as a prerendered
file (`npm run build-only` runs `scripts/prerender.ts` after `vite build`); any other path –
e.g. a reload in a play view – gets `404.html`, which is the app shell, so the app opens it
(GitHub Pages answers with status 404, which keeps such URLs out of search engines). Once
installed, the service worker serves the shell for every path. See
[architecture](architecture.md#addresses-and-search-engines).

## Search engines

- The Google Search Console property `https://riddles.niedermaier.bayern/` is
  verified with the `google-site-verification` meta tag in `index.html` – keep it.
- Submit `https://riddles.niedermaier.bayern/sitemap.xml` there once (Sitemaps);
  it is regenerated by every build. `public/robots.txt` also points to it.
- After adding a game or changing a logo, run `npm run og-images` and commit `public/og/`.
- `npm run check:dist` fails on missing titles/descriptions, a canonical URL that is not the
  page's own address, duplicate titles, invalid JSON-LD, missing preview images or a sitemap
  that does not list exactly the indexable pages.

## Updates and caching

- Each build produces content-hashed assets and a new service worker with an updated
  precache manifest.
- Installed apps check for updates on start and every hour. When a new version is found,
  an *Update* banner appears; tapping it activates the new service worker and reloads.
- *Settings → About → Check for updates* checks immediately and, if a new version is found,
  downloads and activates it right away (logic in `src/core/update.ts`).
- Old caches are cleaned up automatically (`cleanupOutdatedCaches`).

## Release checklist

Bump `version` in `package.json` (shown in Settings → About), update the
[changelog](../CHANGELOG.md) and add the player-facing entry for the version (English and
German) to `src/core/releaseNotes.ts` – the *What's new* dialog. `npm run release:check`
(`scripts/check-release.mjs`, also run by CI for tag builds) fails if the tag, `package.json`,
`package-lock.json`, the changelog section or the release notes entry disagree.

### Manual QA before a release

Automated checks cover a lot (unit and e2e tests, accessibility scans, build output). By hand,
before larger releases – a hotfix needs only the part it touches:

- [ ] Android Chrome: install banner / "Add to home screen", standalone launch, icon.
- [ ] iOS Safari: Share → "Add to Home Screen", standalone launch, status bar, safe areas.
- [ ] Offline: airplane mode → the app and every game open; new puzzles generate.
- [ ] Update: deploy a new version → update banner appears → reload keeps running games;
      *What's new* shows the release notes.
- [ ] Each changed game: new game per difficulty/mode, resume after reload, win/finish dialog,
      statistics updated; sensor games (Tilt Maze) on a real phone.
- [ ] Settings: language, theme, motion, show/hide and order of games; export → reset → import.
- [ ] 360 px width, landscape on a tablet, dark mode contrast.

## Troubleshooting

| Symptom                                   | Fix                                                                          |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| Blank page, 404 for assets                | `base` in `vite.config.ts` does not match the Pages path                     |
| Deploy job fails with "Pages not enabled" | Set *Pages → Source* to **GitHub Actions**                                   |
| Phone still shows the old version         | Close and reopen the app; tap *Update* when the banner appears               |
| iOS lost saved games                      | Safari may evict data of sites not opened for weeks – install to the home screen and use the backup export |
