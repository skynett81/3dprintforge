# Security Policy

3DPrintForge is a self-hosted dashboard for 3D printers.

## Project Status

**3DPrintForge is not under active development at the moment.** Reports are welcome and help other users, but do not expect a reply or a fix within any given time. Fixes may still be published when there is time for it, without any guarantee.

## Supported Versions

Only the latest release receives fixes, if any are made. Older versions are not patched.

## Reporting a Vulnerability

Report it as a GitHub issue: <https://github.com/skynett81/3dprintforge/issues>

Please do not send reports by email.

Issues are public. Never include passwords, access codes, tokens, printer serial numbers or personal data, and redact them from logs and screenshots.

Include in your report:

1. A concise description of the issue
2. The version (`/api/system/info` shows it) and deployment type (Docker, systemd, Pterodactyl, etc.)
3. How to reproduce it on a test installation
4. Impact: what someone can read, modify, or do
5. Any suggested fix or mitigation

## Scope

In scope:

- The Node.js server (`server/`)
- The vanilla JS frontend (`public/`)
- Build/release tooling (`tools/`, `.github/workflows/`)
- Pterodactyl egg (`egg-3dprintforge.json`)
- Docusaurus site (`website/`) configuration

Out of scope:

- Vulnerabilities in upstream dependencies that are already filed against the upstream project. File those upstream and let us know if you'd like us to bump our pin.
- Social engineering, physical attacks, or vulnerabilities requiring local OS-level compromise.
- Self-XSS or vulnerabilities exploitable only by an admin against themselves.
- Denial-of-service via resource exhaustion (the dashboard is intended for trusted-LAN deployment).

## Hardening Recommendations for Operators

This repo ships secure defaults but you should also:

- Set `REQUIRE_AUTH=true` and a strong `BAMBU_AUTH_PASSWORD` — never run with auth disabled on a network reachable from untrusted hosts.
- Enable TOTP for every admin account (`Settings → Security → 2FA`).
- Front the dashboard with HTTPS using a real certificate (Let's Encrypt). The default self-signed cert is fine for LAN-only use but breaks HSTS preload eligibility.
- Set `TRUSTED_PROXIES` only if you actually run behind a reverse proxy. An unset value already declines to trust `X-Forwarded-For`.
- Keep the auto-update enabled (`AUTO_UPDATE=true`) so you receive patch releases when they are published.
- Review `data/dashboard.db` permissions — it contains hashed credentials and printer access codes. The default `0600` is correct.

## Acknowledgements

We will list reporters here once advisories are published.
