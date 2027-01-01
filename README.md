# 3DPrintForge

> Self-hosted web dashboard for monitoring and controlling your 3D printers over your local network.

Created by **SkyNett81** &bull; [AGPL-3.0 License](LICENSE)

[![Tests](https://github.com/skynett81/3dprintforge/actions/workflows/test.yml/badge.svg)](https://github.com/skynett81/3dprintforge/actions/workflows/test.yml)
[![CodeQL](https://github.com/skynett81/3dprintforge/actions/workflows/codeql.yml/badge.svg)](https://github.com/skynett81/3dprintforge/actions/workflows/codeql.yml)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22-brightgreen.svg)](https://nodejs.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![GitHub Discussions](https://img.shields.io/github/discussions/skynett81/3dprintforge)](https://github.com/skynett81/3dprintforge/discussions)

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V21NRKM7)

![3DPrintForge](docs/project/dashboard.png)

### Screenshots

All captured in demo mode (`npm run demo`) — three simulated printers, no hardware.

| | |
|---|---|
| ![React /v2 dashboard](docs/project/v2-dashboard.png)<br>**/v2 React dashboard** — fleet overview, live jobs | ![Filament inventory](docs/project/filament-inventory.png)<br>**Filament** — spools, stock health, active filament per printer |
| ![Model Forge](docs/project/model-forge.png)<br>**Model Forge** — 51 built-in model tools | ![Analytics](docs/project/analytics.png)<br>**Analytics** — prints, success rate, filament and server stats |

---

## Highlights

- **Real-time monitoring** — live temperature gauges, sparkline graphs, print progress, 3D model preview
- **Multi-printer** — manage all your printers from one dashboard with instant switching
- **Two dashboards** — the classic zero-framework dashboard, plus a React dashboard at `/v2` with a command palette, light and dark theme and a mobile layout (same backend and API)
- **Print Guard** — automatic protection using xcam + 5 sensor monitors (temp, filament, fan, stall, errors)
- **Print Queue** — multi-printer dispatch with load balancing and pre-print filament checks
- **Inventory system** — spools, stock ledger, suppliers, purchase orders, BOM, QR labels, stocktake, reorder engine, warranty/attachments, HueForge TD, CSV import, Spoolman + SpoolmanDB sync
- **Shop & CRM** — built-in public storefront (`/shop`), customer orders, invoices, and per-product margin/COGS analytics
- **Built-in slicer** — slice in the browser at `/v2` with multiple plates, supports, wipe tower, variable line width and a layer preview; opens Bambu Studio and OrcaSlicer 3MF projects with their colours and main print settings. Slicer Bridge to the OrcaSlicer, Bambu Studio and Snapmaker Orca CLI is still available
- **Model Forge** — 51 built-in 3D tools across 8 categories: organization (Gridfinity, storage boxes, cable labels), mechanical (gears, pulleys, springs, hinges, snap-fits), printer (spool adapters, cable chains, first-layer tests, nozzle storage), home (hooks, clips, pots, organizers, wall plates, lidded boxes), tech (phone/headphone stands, VESA mounts, Raspberry Pi cases, battery holders), creative (voronoi, topographic maps, 3D QR, shapes, honeycomb, dice towers, miniature bases)
- **MCP server** — read and control your printers and inventory from any MCP client, limited by the permissions of the API key you give it (`npm run mcp`)
- **7 notification channels** — Telegram, Discord, Email, Webhook, ntfy, Pushover, SMS
- **17 brands, over 90 printer models** — Bambu Lab, Snapmaker, Prusa, Creality, Elegoo, Voron, RatRig, QIDI, Sovol, Anycubic, BIQU, Kywoo, Mingda, Tronxy, Two Trees, AnkerMake, FlashForge, plus any Klipper/Moonraker, OctoPrint, Duet/RRF or Repetier-Server host
- **Security hardened** — role-based access control where credentials, customer data and the MQTT debug log are for administrators only, scrypt passwords, TOTP 2FA, CSRF, CSP, HSTS, rate limiting, SSRF guards, path-traversal containment, TOFU cert pinning. Every change is checked with CodeQL, and dependencies are kept up to date with Dependabot
- **1000+ API endpoints** — full REST API with OpenAPI docs at `/api/docs`
- **English and Norwegian** — both the application and the documentation site
- **Docusaurus documentation** — available at `/docs/` and on GitHub Pages
- **No web framework** — vanilla HTML/CSS/JS classic frontend, React only for the `/v2` dashboard, Node.js 22+ backend with 16 npm dependencies and the built-in SQLite
- **Desktop app (Electron)** — optional native desktop build for Linux (AppImage, deb, rpm, tar.gz), Windows and macOS (Apple silicon) with system tray, native notifications, auto-updater, and auto-start at login

---

## Requirements

| Requirement | Version | Required | Notes |
|-------------|---------|----------|-------|
| **Node.js** | 22.0+ | Yes | Uses built-in SQLite |
| **npm** | Included with Node.js | Yes | Package manager |
| **ffmpeg** | Any recent version | No | Only needed for camera livestream |
| **git** | Any recent version | No | For cloning, auto-updates, and version control |
| **openssl** | Any recent version | No | For auto-SSL certificate generation (usually pre-installed) |

## Supported Printers

### Bambu Lab (MQTT over LAN)

- **P1 Series** — P1S, P1S Combo, P1P
- **P2 Series** — P2S, P2S Combo
- **X1 Series** — X1 Carbon, X1 Carbon Combo, X1E
- **A1 Series** — A1, A1 Combo, A1 Mini
- **H2 Series** — H2S, H2D, H2C (toolchanger)

### PrusaLink (HTTP REST API)

- **Prusa** — MK4, MK3.9, Mini+, XL (with PrusaLink firmware)

### Snapmaker SACP (Binary TCP, port 8888)

- **Snapmaker J1**, J1s — IDEX dual-nozzle with mirror/duplicate modes
- **Snapmaker Artisan** — 400×400×400, dual extruder, enclosure, air purifier
- Uses official `@snapmaker/snapmaker-sacp-sdk` npm package

### Snapmaker 2.0 HTTP (REST API, port 8080)

- **Snapmaker A150**, A250, A350 — with touchscreen token approval
- Supports enclosure LED, fan, temperature control

### OctoPrint (HTTP REST API)

- **Ender 3** — all variants (Pro, V2, S1, Neo)
- **Prusa MK3** — i3 MK3S+ with OctoPrint
- **Anycubic** — Mega, Kobra, Vyper
- **Artillery** — Sidewinder, Genius
- **Any printer** running OctoPrint on Raspberry Pi or similar

### Moonraker / Klipper (WebSocket API)

- **Snapmaker** — U1 (deep integration: NFC filament, AI defect detection, timelapse, entangle detection, calibration trends)
- **Voron** — all models with Klipper + Moonraker
- **Creality** — K1, K1 Max, Ender 3 V3, and other Klipper models
- **Elegoo** — Neptune series with Klipper firmware
- **AnkerMake** — M5, M5C series. Two options:
  - **Community Klipper firmware** — Full Moonraker support (recommended)
  - **Stock firmware** — Use [ankermake-m5-protocol](https://github.com/Ankermgmt/ankermake-m5-protocol) alongside 3DPrintForge for native MQTT+PPPP access (Python-based, requires AnkerMake account token)
- **QIDI** — X-Max, X-Plus with Moonraker
- **RatRig** — V-Core, V-Minion
- Any printer running **Klipper + Moonraker**

## Supported Platforms

| Platform | Support |
|----------|---------|
| Linux (Ubuntu, Debian, Fedora, etc.) | Full support |
| macOS | Full support; desktop app for Apple silicon |
| Windows | [Installer and portable app](https://github.com/skynett81/3dprintforge/releases/latest), or Node.js without an install script |
| Docker | Full support (`network_mode: host` required), image built locally |
| Pterodactyl / wisp.gg | Egg file included |

---

## Quick Start

For a detailed step-by-step guide, see **[INSTALL.md](INSTALL.md)**.

### Option 1: Install Script (Recommended)

```bash
git clone https://github.com/skynett81/3dprintforge.git
cd 3dprintforge
./install.sh
```

This will:
1. Check/install Node.js 22+
2. Install npm dependencies
3. Launch a 7-step web setup wizard:
   - EULA acceptance
   - System check with auto-install
   - Network scan (auto-discover printers on LAN)
   - Add printers (Bambu Lab, Moonraker/Klipper, PrusaLink) with test connection
   - Create admin account with password
   - Server settings and quick notification setup
   - Summary and launch

The setup wizard runs at `http://<your-ip>:3000` — open it in your browser to complete setup.

For a terminal-based install instead:
```bash
./install.sh --cli
```

### Option 2: Manual Install

```bash
git clone https://github.com/skynett81/3dprintforge.git
cd 3dprintforge
npm install
npm run build:web                     # the /v2 dashboard
cp config.example.json config.json
```

Edit `config.json` with your printer details (see [Configuration](#configuration)), then:

```bash
npm start
```

Open `https://localhost:3443` in your browser (HTTP on port 3000 redirects automatically).

### Option 3: Docker

Requires Docker Engine 20.10+ and Docker Compose v2.

```bash
git clone https://github.com/skynett81/3dprintforge.git
cd 3dprintforge
cp config.example.json config.json   # edit with your printer details
docker compose up -d --build
```

The first build takes a few minutes. Then open `https://localhost:3443` (HTTP on
port 3000 redirects there); the self-signed certificate warning on first run is
expected.

```bash
docker compose logs -f    # follow the startup
docker compose ps         # status and health check
docker compose down       # stop the stack
```

Data persists in the mounted volumes: `config.json`, `data/` (SQLite database,
uploads, library, backups) and `certs/`. Update with `git pull && docker compose up -d --build` —
the image is built locally, so there is nothing to `docker compose pull`.

> **Important:** `network_mode: host` is required for LAN access to printers via MQTT (port 8883) and camera streams (port 322). This is already set in `docker-compose.yml`.

> **Tip:** set `BAMBU_DEMO=true` under `environment:` in `docker-compose.yml` to start with three simulated printers and no hardware.

Full details: [Docker Setup](https://skynett81.github.io/3dprintforge/docs/advanced/docker).

### Option 4: One-Line Install (curl)

```bash
curl -fsSL https://raw.githubusercontent.com/skynett81/3dprintforge/main/install.sh | bash
```

Or with wget:
```bash
wget -qO- https://raw.githubusercontent.com/skynett81/3dprintforge/main/install.sh | bash
```

### Option 5: Pterodactyl / wisp.gg

Import the included egg file for game panel hosting:

1. Go to **Admin > Nests > Import Egg**
2. Upload `egg-3dprintforge.json`
3. Create a server with the egg — it auto-installs Node.js and dependencies
4. Set environment variables: `BAMBU_IP`, `BAMBU_SERIAL`, `BAMBU_ACCESS_CODE`

### Option 6: systemd Service (Manual)

After any install method, create a systemd service for auto-start:

```bash
sudo tee /etc/systemd/system/3dprintforge.service > /dev/null <<EOF
[Unit]
Description=3DPrintForge
After=network.target

[Service]
Type=simple
User=$(whoami)
WorkingDirectory=$(pwd)
ExecStart=$(which node) server/index.js
Restart=on-failure
RestartSec=5
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now 3dprintforge
```

Manage with: `sudo systemctl {start|stop|restart|status} 3dprintforge`

### Option 7: PM2 Process Manager

```bash
npm install -g pm2
pm2 start server/index.js --name 3dprintforge
pm2 save
pm2 startup  # auto-start on boot
```

### Option 8: Demo Mode (No Hardware)

Try the dashboard without a real printer:

```bash
git clone https://github.com/skynett81/3dprintforge.git
cd 3dprintforge
npm install
npm run demo
```

This starts 3 simulated printers (P2S Combo, X1 Carbon, H2D) with live print cycles, telemetry, AMS data, and seeded history.

### Option 9: Raspberry Pi

```bash
# Install Node.js 24 on Raspberry Pi (ARM64)
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs ffmpeg git

git clone https://github.com/skynett81/3dprintforge.git
cd 3dprintforge
./install.sh
```

> **Tip:** Raspberry Pi 4 (2GB+) or Pi 5 recommended. Pi 3 works but camera streaming may be slow.

### Option 10: Unraid / TrueNAS / NAS

There is no published image, so build it once on the NAS (or on another machine with the same CPU type) and run it:

```bash
git clone https://github.com/skynett81/3dprintforge.git
cd 3dprintforge
docker build -t 3dprintforge .

mkdir -p /mnt/user/appdata/3dprintforge
cp config.example.json /mnt/user/appdata/3dprintforge/config.json   # edit with your printer details

docker run -d --name 3dprintforge \
  --network host \
  -v /mnt/user/appdata/3dprintforge/data:/app/data \
  -v /mnt/user/appdata/3dprintforge/config.json:/app/config.json \
  -v /mnt/user/appdata/3dprintforge/certs:/app/certs \
  --restart unless-stopped \
  3dprintforge
```

---

## Configuration

Edit `config.json` (created from `config.example.json`):

```json
{
  "printers": [
    {
      "id": "my-bambu",
      "name": "My P1S",
      "ip": "192.168.1.100",
      "serial": "01S00A000000000",
      "accessCode": "12345678",
      "model": "P1S",
      "type": "bambu"
    },
    {
      "id": "my-klipper",
      "name": "My Voron",
      "ip": "192.168.1.200",
      "type": "moonraker",
      "port": 80
    },
    {
      "id": "my-prusa",
      "name": "My MK4",
      "ip": "192.168.1.150",
      "type": "prusalink",
      "accessCode": "your-api-key"
    }
  ],
  "server": {
    "port": 3000,
    "httpsPort": 3443,
    "cameraWsPortStart": 9001,
    "forceHttps": true
  }
}
```

### Finding Your Printer Details

**Bambu Lab:**

| Field | Where to Find |
|-------|--------------|
| `ip` | Printer screen: Settings > WiFi/Network > IP Address |
| `serial` | Printer screen: Settings > Device > Serial Number |
| `accessCode` | Printer screen: Settings > WiFi/Network > LAN Access Code |

**PrusaLink:**

| Field | Where to Find |
|-------|--------------|
| `ip` | Printer screen: Settings > Network > IP Address |
| `accessCode` | PrusaLink API key from printer screen or PrusaSlicer |

**OctoPrint:**

| Field | Where to Find |
|-------|--------------|
| `ip` | OctoPrint host IP (e.g. your Raspberry Pi) |
| `port` | OctoPrint port (default 80) |
| `accessCode` | OctoPrint API key from Settings → API → Global API Key |
| `webcamUrl` | Optional: Custom webcam snapshot URL |

**Moonraker / Klipper:**

| Field | Where to Find |
|-------|--------------|
| `ip` | Your printer's network IP address |
| `port` | Moonraker port (default 80) |

> **Tip:** The setup wizard auto-discovers Bambu and Moonraker printers on your network. Printers can also be added, edited, and deleted from the Settings tab in the dashboard — no restart required.

### Multiple Printers

Mix Bambu Lab, OctoPrint, PrusaLink, and Moonraker printers in the same `printers` array. Each printer gets its own connection and camera stream (on consecutive ports starting from `cameraWsPortStart`).

---

## HTTPS

HTTPS is enabled by default. On first start, the server auto-generates a self-signed SSL certificate if none exists. HTTPS runs on port 3443, and HTTP traffic on port 3000 is automatically redirected.

To use your own certificate, place files in `certs/cert.pem` and `certs/key.pem`.

The server includes HSTS and CSP security headers. To disable forced HTTPS, set `"forceHttps": false` in config.json.

---

## Authentication

The setup wizard guides you through creating an admin account. You can also configure it manually:

Authentication is **disabled by default**. Enable it to protect the dashboard:

```json
{
  "auth": {
    "enabled": true,
    "password": "your-password",
    "username": "admin",
    "sessionDurationHours": 24
  }
}
```

Or use environment variables (for Docker/Pterodactyl):
```bash
BAMBU_AUTH_PASSWORD=your-password BAMBU_AUTH_USERNAME=admin npm start
```

---

### Roles

Printer credentials, user accounts, API keys, backups, customers, orders, invoices and the MQTT debug log are for administrators only. An account with the `view` permission can watch printers but not change anything, and an account without a role is read-only.

> **Upgrading from 1.1.25 or older?** Accounts without a role used to get full access, and accounts with only `view` could read credentials. See the [1.1.26 release notes](https://github.com/skynett81/3dprintforge/releases/tag/v1.1.26) for what to check and replace.

---

## Notifications

Configure in **Settings > Notifications** in the dashboard:

| Channel | Configuration |
|---------|--------------|
| Telegram | Bot token + chat ID |
| Discord | Webhook URL |
| Email | SMTP host, port, credentials |
| Webhook | Custom URL with headers |
| ntfy | Server URL + topic |
| Pushover | API token + user key |
| SMS | Twilio or generic HTTP gateway |

Events for print status, printer errors, maintenance, queue, drying, and filament/low-stock alerts, with per-event channel routing and priority. Quiet hours supported.

---

## Updating

The dashboard checks for updates automatically (every 6 hours). When a new version is available, a toast notification appears.

Read the [release notes](https://github.com/skynett81/3dprintforge/releases) and take a backup first.

**From the dashboard:** Click "View details" on the toast or go to Settings > System > Update Now.

**Manual (git):**
```bash
git pull && npm install && npm run build:web
# Restart the server
```

**Docker:**
```bash
git pull && docker compose up -d --build
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Bambu printer not connecting | Verify IP (`ping`), access code, port 8883 open, same LAN |
| Moonraker printer not connecting | Verify IP (`ping`), Moonraker running, port open (default 80) |
| Camera not working | Install `ffmpeg`, verify camera enabled on printer |
| SQLite error | Update to Node.js 22+: `node -v` |
| Docker: printer not found | Ensure `network_mode: host` in docker-compose.yml |
| Port already in use | Change `server.port` in config.json or set `SERVER_PORT` env var |
| Dashboard blank after update | Clear browser cache (Ctrl+Shift+R) |
| Certificate warning on first run | Expected — the server generates a self-signed cert in `certs/` |

More detail, including where data lives and how to read the logs:
**[Troubleshooting & FAQ](https://skynett81.github.io/3dprintforge/docs/getting-started/troubleshooting)**.

---

## More Documentation

- **[Features](docs/project/features.md)** — complete feature list
- **[Architecture](docs/project/architecture.md)** — stack, modules, components, project structure
- **[Changelog](docs/project/changelog.md)** — version history
- **[Security](docs/system/security.md)** — authentication, encryption, rate limiting, SSRF guards
- **[Security policy](SECURITY.md)** — supported versions and how to report a problem
- **[Installation Guide](INSTALL.md)** — detailed step-by-step install instructions
- **[Docusaurus Docs](website/)** — full documentation site at `/docs/` and [GitHub Pages](https://skynett81.github.io/3dprintforge/)

---

## Project Status

3DPrintForge is not under active development at the moment. Reports and contributions are welcome, but do not expect a reply or a fix within any given time. Report problems, including security problems, as [GitHub issues](https://github.com/skynett81/3dprintforge/issues), and leave out passwords, access codes, tokens and personal data.

---

## Contributing

Contributions are welcome — bug reports, features, printer integrations,
translations, and docs. See **[CONTRIBUTING.md](CONTRIBUTING.md)** for the full
guide, and please follow our [Code of Conduct](CODE_OF_CONDUCT.md).

Quick start:

1. Fork the repository and create a feature branch: `git checkout -b feat/my-feature`
2. Install and run against simulated printers: `npm install && npm run demo`
3. Make your change and add tests
4. Run the checks: `npm test` (and `npm --prefix frontend test` if you touched `/v2`)
5. Open a pull request against `main`

New here? Look for issues labelled **good first issue**. Questions? Start a
[Discussion](https://github.com/skynett81/3dprintforge/discussions).

---

## License

[AGPL-3.0](LICENSE) — SkyNett81
