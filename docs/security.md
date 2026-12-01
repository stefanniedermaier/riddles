# Security

This document describes how Riddles is built and operated securely ("security first"),
how vulnerabilities are handled, and how the project relates to the EU Cyber Resilience
Act (CRA). For reporting a vulnerability see [SECURITY.md](../SECURITY.md).

## 1. Product overview and threat model

| Aspect            | Riddles                                                                       |
| ----------------- | ----------------------------------------------------------------------------- |
| What it is        | Static PWA (HTML/JS/CSS) with 19 offline puzzle, card and arcade games          |
| Backend           | none – no server-side code, no API, no accounts                                |
| Network           | only GitHub Pages (initial download, update checks); no third-party requests  |
| Data              | settings, saved games and statistics in `localStorage` on the device only     |
| Personal data     | none collected or transmitted (see [privacy](privacy.md))                     |
| Inputs            | taps/keys, and an optional user-selected backup JSON file (import)             |

Relevant threats and mitigations:

| Threat                                              | Mitigation                                                                                      |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Malicious/compromised npm package in the build      | lockfile from registry only with sha512, `npm ci --ignore-scripts`, registry signature + provenance check, `npm audit`, dependency review, Dependabot with cooldown, `min-release-age` |
| Compromised GitHub Action / CI token misuse         | actions pinned to commit SHAs, only GitHub-owned actions allowed (plus SonarQube Cloud's auth and scan action, by name), read-only default token, no persisted credentials, no caches in release builds, workflows audited by actionlint/zizmor, CI tools pinned with checksums |
| Tampered deployment                                 | deploy only from signed release tags on `main` after all checks; signed build-provenance and SBOM attestations, created in a tag-only job (the job that runs pull-request code has a read-only token) |
| Unreviewed or forged changes on `main`              | branch ruleset: pull request required, required status checks, signed commits, linear history, no force-push/deletion |
| Cross-site scripting / injected scripts             | Vue template escaping, no `v-html`, no `eval`; strict Content-Security-Policy (`script-src 'self'` + hash, `object-src 'none'`, `base-uri 'self'`) |
| Malicious backup file on import                     | size limit (5 MB, checked before reading), JSON parse only (no code), format/app-id validation, data must be an object with safe key names, values only written to own `riddles:*` keys and validated field by field when read, all-or-nothing import with rollback, explicit confirmation |
| Clickjacking (the app inside another site's frame)  | GitHub Pages cannot send `X-Frame-Options`/`frame-ancestors` (ignored in `<meta>`), so the app checks `window.top` itself and, when framed, does not start but shows a link to open it in its own window (`src/core/framing.ts`, no inline script) |
| Other sites on the same origin                      | the app has its own origin `riddles.niedermaier.bayern` (see *Known limitations and accepted risks*) |
| Hostile link starting a new game                    | `?new=` links opened from outside lead to the lobby; a saved game is never discarded without a tap in the app |
| Leaking data to third parties                       | no third-party resources, `connect-src 'self'`, `Referrer-Policy: no-referrer`                  |
| Secrets in the repository                           | none needed (SonarQube Cloud authenticates by OIDC); GitHub secret scanning with push protection; gitleaks over the full history in CI  |

## 2. Secure development and build

- All changes reach `main` through pull requests with required checks (see §4).
- CI gates (details in [deployment](deployment.md#supply-chain-safeguards)):
  supply-chain checks (incl. OSV-Scanner), CodeQL (`security-extended`), SonarQube Cloud
  (quality gate incl. security hotspots and unit test coverage), workflow security
  (actionlint, zizmor), secret scan (gitleaks), lint, type-check, unit tests, unused code
  (knip), build output checks (CSP, size budgets), E2E and accessibility tests (Playwright,
  axe); weekly scheduled re-check of `main`.
- Dependencies: few runtime dependencies (Vue, Vue Router); runtime licenses restricted to
  permissive ones; weekly Dependabot updates.
- Secure defaults in the app: no permission prompts at start-up (persistent storage is
  requested only after the first finished game of a session or a backup export – Firefox may
  then ask; declining changes nothing), no orientation lock, works offline, data stays local,
  reduced attack surface (no backend, no forms; the only external links are the source code,
  GitHub's privacy statement and the bundled `licenses.txt`).

### Known limitations and accepted risks

- **Own origin.** The app runs on its own origin `https://riddles.niedermaier.bayern/`
  (GitHub Pages custom domain). `localStorage`, the service worker and the CSP `'self'` work
  per origin, so Riddles' data is isolated from other sites – including other GitHub Pages
  sites of the account, which share `stefanniedermaier.github.io`. The former address
  `https://stefanniedermaier.github.io/riddles/` redirects to the own domain; data stored
  under the old origin stays there (use a backup to move it).
- **Tag signature, not signer identity.** The release check (`deploy.yml`, job *Release
  check*) requires the tag's signature to be *valid* for GitHub (`verification.verified`); it
  does not pin which key or person signed it. Any account with push rights and a verified key
  could sign a release tag. With a single maintainer (the only account with push rights, tags
  protected by a ruleset) this is accepted; with more maintainers the check should compare the
  signer against an allow-list.
- **No HTTP security headers.** GitHub Pages cannot send headers; the CSP is a `<meta>` tag
  (without `frame-ancestors`, see the framebuster above).

## 3. SBOM and build provenance

Every deployment publishes a CycloneDX SBOM of all shipped components at
<https://riddles.niedermaier.bayern/sbom.cdx.json> and creates signed
attestations (Sigstore, GitHub Artifact Attestations) for every deployed file:

```bash
# Verify that a deployed file was built from this repository by the CI workflow
curl -sO https://riddles.niedermaier.bayern/index.html
gh attestation verify index.html --repo stefanniedermaier/riddles

# Also check the SBOM attestation
gh attestation verify index.html --repo stefanniedermaier/riddles \
  --predicate-type https://cyclonedx.org/bom
```

`gh attestation` requires GitHub CLI ≥ 2.49. Alternatively query the API directly:
`gh api repos/stefanniedermaier/riddles/attestations/sha256:$(sha256sum index.html | cut -d' ' -f1)`.

Locally, an SBOM can be generated with
`npm sbom --omit=dev --sbom-format=cyclonedx --sbom-type=application`.

## 4. Repository configuration

The GitHub repository settings are documented as code and can be (re-)applied with
[`scripts/github/configure-repo.sh`](../scripts/github/configure-repo.sh):

| Area                    | Setting                                                                                  |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| Branch `main` (ruleset) | PR required (squash only, conversations resolved, stale approvals dismissed), required checks *Workflow & repository lint*, *Secret scan*, *Supply chain*, *CodeQL*, *Unit test coverage*, *SonarQube Cloud*, *Lint, test & build*, *E2E & accessibility*, *Dependency review*, code-scanning results (no high/critical alerts), signed commits, linear history, no force-push, no deletion, **no bypass** |
| Tags `v*` (ruleset)     | signed, immutable (no update, no deletion, no force-push)                                 |
| Security features       | private vulnerability reporting, Dependabot alerts + security updates, secret scanning + push protection, CodeQL advanced setup (`security-extended` in CI; GitHub's default setup disabled) |
| Actions                 | only GitHub-owned actions and `SonarSource/sonarqube-auth-action` / `sonarqube-scan-action`, SHA pinning required, read-only default `GITHUB_TOKEN`, Actions cannot approve PRs, approval required for all external contributors' workflow runs |
| Environment             | `github-pages` deployable from release tags `v*` only                                    |
| Pages                   | built by GitHub Actions, HTTPS enforced                                                  |
| Repository              | squash merge only, branches deleted after merge, wiki and projects disabled              |

## 5. Vulnerability handling process

Aligned with CRA Annex I Part II:

1. **Intake** – private report via GitHub (SECURITY.md), Dependabot/CodeQL/secret-scanning
   alerts, or upstream advisories.
2. **Triage** within 14 days – reproduce, rate with CVSS, identify affected versions.
3. **Fix** in a private security advisory fork; regression test added.
4. **Release** – merge through the normal protected pipeline; installed apps receive the
   update automatically (update banner).
5. **Disclose** – publish the GitHub Security Advisory (request a CVE through GitHub when
   appropriate), credit the reporter, note it in the [changelog](../CHANGELOG.md).
6. **Learn** – add checks/tests that would have caught the issue.

Actively exploited vulnerabilities are handled with the highest priority. If the project
ever falls under the CRA (see §6), the reporting obligations to the CSIRT/ENISA (early
warning within 24 h, notification within 72 h, final report within 14 days after a fix)
apply in addition.

## 6. EU Cyber Resilience Act (CRA)

### Applicability

The CRA (Regulation (EU) 2024/2847) applies to products with digital elements made
available on the EU market **in the course of a commercial activity**. Riddles is a free,
open-source hobby project: it is not monetised (no prices, ads, paid features or use of
personal data), and it is not supplied as part of a commercial product or service.
According to Art. 2 and recitals 18–19 it is therefore **outside the scope** of the CRA,
and the maintainer is not a manufacturer or open-source software steward within its
meaning. (This is a self-assessment, not legal advice.)

This assessment must be revisited if the project is ever monetised, offered as part of a
commercial service, or maintained by a legal entity for commercial use.

### Voluntary alignment with Annex I

Even though not legally required, the project follows the CRA's essential requirements as
good practice:

| Annex I requirement                                                     | How Riddles addresses it                                                    |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| I.1 Appropriate level of cybersecurity based on risk                    | threat model §1; minimal architecture without backend                        |
| I.2(a) No known exploitable vulnerabilities on release                  | `npm audit` gates, dependency review, CodeQL; deploy blocked otherwise       |
| I.2(b) Secure by default configuration                                  | no permission prompts at start (persistent storage only after a user action), no network beyond self, strict CSP, local data only |
| I.2(c) Security updates, automatic where possible                       | service worker update banner; Dependabot security updates                    |
| I.2(d) Protection against unauthorised access                           | no accounts or remote interfaces; repository and deployment protected (§4)   |
| I.2(e) Confidentiality of data                                          | data never leaves the device; HTTPS only                                     |
| I.2(f) Integrity of data and code                                       | SRI-like lockfile integrity, signed commits, signed provenance attestations, import validation |
| I.2(g) Data minimisation                                                | only game state and settings are stored                                      |
| I.2(h) Availability / resilience                                        | fully offline-capable after first load                                      |
| I.2(i) Minimise impact on other services                                | no requests to third parties                                                 |
| I.2(j) Limit attack surfaces                                            | static site, few dependencies, no `eval`/`v-html`, no inline scripts except one hashed |
| I.2(k) Reduce impact of incidents (exploitation mitigation)             | CSP, framebuster, own origin `riddles.niedermaier.bayern` (storage isolated from other sites) |
| I.2(l) Security monitoring / logging                                    | not applicable client-side (no backend); CI and alert logs on GitHub         |
| I.2(m) Secure removal of data                                           | *Settings → Delete all data*; uninstall clears storage                       |
| II.1 Identify and document components (SBOM)                            | CycloneDX SBOM per deployment + attestation (§3)                             |
| II.2 Address vulnerabilities without delay, provide updates            | process §5, Dependabot                                                       |
| II.3 Regular security testing                                           | CodeQL, zizmor, gitleaks, OSV-Scanner, audits, unit/E2E tests on every change and in a weekly scheduled run |
| II.4 Public disclosure of fixed vulnerabilities                         | GitHub Security Advisories, changelog                                        |
| II.5 Coordinated vulnerability disclosure policy                        | [SECURITY.md](../SECURITY.md)                                                |
| II.6 Contact address for reporting                                      | GitHub private vulnerability reporting                                       |
| II.7 Secure distribution of updates                                     | HTTPS-only GitHub Pages, signed provenance                                   |
| II.8 Updates free of charge, with advisory information                  | always free; advisories published                                            |

### User information (Annex II, voluntary)

| Item                                   | Information                                                              |
| -------------------------------------- | ------------------------------------------------------------------------ |
| Maintainer                             | Stefan Niedermaier, <https://github.com/stefanniedermaier>               |
| Point of contact for vulnerabilities   | [GitHub private vulnerability reporting](https://github.com/stefanniedermaier/riddles/security/advisories/new) |
| Product identification                 | Riddles, version shown in *Settings → About*                             |
| Intended purpose                       | casual puzzle games for personal use                                     |
| Support period                         | latest version only, best effort while maintained (see SECURITY.md)      |
| Installing security updates            | automatic; tap *Update* when the banner appears                          |
| SBOM                                   | `/sbom.cdx.json` on the deployed site                            |
| Secure decommissioning                 | *Settings → Delete all data*, then remove the app                        |
