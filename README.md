# Hermes Agent for StartOS

Experimental StartOS 0.4.0 wrapper for [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent). This repository packages upstream Hermes as a StartOS `.s9pk`; it is not a fork of Hermes Agent.

## Security Warning

**Treat this package as dangerous by default.** Hermes can use tools, terminal commands, MCP servers, messaging platforms, browser/dashboard surfaces, cron jobs, and external model providers.

Do **not** install it on a StartOS server that holds funds, Bitcoin/Lightning keys, wallet services, production credentials, or other critical services. Do **not** give Hermes StartOS credentials unless this is a disposable development server. Prompts, files, logs, and tool output may be sent to external LLM providers according to your configuration.

## Image and Container Runtime

- Base image: `node:22-bookworm-slim`.
- Hermes install: pinned PyPI package `hermes-agent[web,messaging,cli,pty,mcp]==0.14.0`.
- Runtime tools: Python 3, uv, git, ripgrep, tmux, ffmpeg, jq, OpenSSH client, and `start-cli` for the target StartOS version.
- Build inputs are pinned for the MVP: the Node base image is digest-pinned, Hermes Python dependencies are installed from hash-locked requirements files, and the downloaded `start-cli` binary is SHA256-verified per architecture.
- Start command: `hermes gateway run --replace --accept-hooks` plus the Hermes dashboard as a child process, run as the unprivileged `node` user after StartOS chowns the mounted volume.

The wrapper does not patch Hermes application logic.

## Volume and Data Layout

The StartOS `main` volume is mounted at `/data`.

| Path | Purpose |
| --- | --- |
| `/data/.hermes/` | Hermes config, `.env`, sessions, skills, memory, logs, API state |
| `/data/workspace/` | Default working directory for Hermes terminal/file tools |
| `/data/.startos/` | `start-cli` host configuration; StartOS login credentials are intentionally not configured by the MVP actions |

Backup/restore uses the StartOS volume backup helper, so these paths are preserved.

## Installation and First-Run Flow

On install, the package creates persistent directories, seeds workspace guidance files if missing, generates an API server token if missing, and creates setup tasks:

1. **Configure Model** (critical) — provider/model/API key.
2. **Connect Telegram** (important) — optional first messaging channel.

Hermes should start without LLM credentials because health is based on the API server `/health` endpoint, not a model call.

## Configuration Management

StartOS Actions write upstream-supported Hermes files:

- `/data/.hermes/config.yaml`
- `/data/.hermes/.env`
- `/data/.hermes/startos.json` for wrapper-only state such as generated API token status.

Use Hermes-native commands inside the container only if you understand how they interact with the StartOS-managed files.

## Network Access and Interfaces

The package exposes two StartOS interfaces:

- **Dashboard** on port `9119` — experimental Hermes dashboard with chat tab enabled.
- **API Server** on port `8642` — OpenAI-compatible Hermes API server. Use the generated bearer token from **Set API Token**.

The dashboard is started with Hermes' `--insecure` network binding because StartOS must proxy it from outside the container. This is why the package is marked experimental and development-only.

## Actions

- **Set/Reset API Token** — generates the API server bearer token.
- **Configure Model** — writes provider/model/API key into Hermes config and `.env`.
- **Connect Telegram** — writes `TELEGRAM_BOT_TOKEN`, optional `TELEGRAM_ALLOWED_USERS`, and related config.
- **Run Doctor** — runs `hermes doctor` in a temporary subcontainer.
The image includes `start-cli` so future development-only integrations can be tested, but this MVP intentionally does **not** expose a StartOS login Action. Do not store StartOS credentials in the Hermes volume unless you are on a disposable development server.

## Dependencies

No StartOS service dependencies are declared. External dependencies are model/provider APIs and optional messaging platforms such as Telegram.

## Backups and Restore

The `main` volume is backed up. Restores should preserve model config, API token, `.env` secrets, sessions, skills, memory, workspace files, and optional `start-cli` credentials.

## Health Checks

Health checks call `http://hermes.startos:8642/health` with a 60-second grace period. The endpoint belongs to Hermes' API server and does not require a valid LLM key. The dashboard is a best-effort child process; its stdout/stderr are written to `/data/.hermes/logs/dashboard-*.log`, but dashboard failure alone does not mark the package unhealthy while the API/gateway remains ready.

## Limitations and Differences

- This is an MVP wrapper, not an upstream-supported deployment target.
- Dashboard auth is not robust; rely on StartOS access controls and a trusted dev environment.
- StartOS administrative login is intentionally not exposed as an MVP Action because it would store highly privileged credentials in the Hermes volume.
- Nested Docker terminal sandboxing is not enabled by default because Docker-in-StartOS-container support is not verified here.
- Discord/Slack actions are not implemented in the MVP; configure them manually in `/data/.hermes/.env`/`config.yaml` if needed.
- Actual StartOS device install was not performed unless noted in the final build report.

## What Is Unchanged from Upstream

Hermes CLI, gateway, dashboard, API server, tools, memory, sessions, and messaging behavior come from upstream `hermes-agent` 0.14.0. This wrapper only supplies StartOS packaging, persistence, health checks, actions, and documentation.

## Quick Reference for AI Consumers

- Package id: `hermes`
- Persistent home: `/data/.hermes`
- Workspace: `/data/workspace`
- Config: `/data/.hermes/config.yaml`
- Secrets: `/data/.hermes/.env`
- Gateway: `hermes gateway run --replace --accept-hooks`
- API health: `GET /health` on port `8642`
- Dashboard: port `9119`

## Build

```bash
npm ci
npm run check
npm run build
make
```

The default `Makefile` builds `x86_64` and `aarch64` packages through `start-cli s9pk pack`.
