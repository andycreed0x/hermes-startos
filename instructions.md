# Hermes Agent for StartOS

Hermes Agent is an experimental AI agent with a dashboard, API server, messaging gateway, skills, memory, terminal tools, MCP, and cron-style automation.

## Security warning

Do **not** install this package on a StartOS server that holds Bitcoin/Lightning funds, private keys, production services, or irreplaceable data. Hermes can run tools and terminal commands. Depending on your model settings, prompts, files, and tool outputs may be sent to external LLM providers.

Only use this package on a disposable development StartOS server unless you fully understand the risks.

## First run

1. Install the package.
2. Run **Configure Model** and enter your provider, model, and API key.
3. Restart Hermes.
4. Optional: run **Connect Telegram** and restart to chat through Telegram.
5. Open the **Dashboard** interface or call the **API Server** interface.

## API token

Run **Set/Reset API Token** to view or rotate the bearer token for the Hermes API server. Existing clients must be updated after rotation and service restart.

## Telegram

Create a bot with @BotFather, then run **Connect Telegram**. Use the allowed-users field whenever possible. Restart Hermes after saving the token.

## StartOS administration

This MVP intentionally does **not** expose a StartOS login action. The image contains `start-cli` for future development-only workflows, but storing StartOS credentials inside the Hermes volume would let the agent control the server. Do not add those credentials unless you are on a disposable development server.

## Verify it works

- Health should become green after Hermes starts.
- The API health endpoint should return `status: ok`.
- `Run Doctor` shows Hermes diagnostics.
- After model configuration, send a simple request through the dashboard/API or Telegram.
