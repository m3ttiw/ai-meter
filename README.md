# AI Meter

Personal dashboard to track AI spending (subscriptions + API usage), token usage per model, and unlimited encrypted history.

## Features

- **Providers**: OpenAI, Anthropic, Google Gemini, DeepSeek (optional API sync)
- **App subscriptions**: Claude Pro/Max, Cursor — **no API key needed**, configure in `config/subscriptions.yaml`
- **Encrypted vault**: All data stored as AES-256-GCM blob — password never committed to Git
- **Local + online**: Run on Windows locally or access via GitHub Pages in the browser
- **Currencies**: EUR and USD with automatic conversion
- **Languages**: Italian / English UI toggle

## Quick start (Windows)

### 1. Prerequisites

- [Node.js 20+](https://nodejs.org/)
- Git

### 2. Setup

```powershell
git clone https://github.com/m3ttiw/ai-meter.git
cd ai-meter
npm install
copy .env.example .env
copy config\subscriptions.example.yaml config\subscriptions.yaml
```

Edit `.env` with a strong `VAULT_PASSWORD`. API keys are **optional**.

Edit `config/subscriptions.yaml` for **Claude**, **Cursor**, and other app subscriptions (no API key required).

### 3. First sync

```powershell
npm run sync -- --no-push
```

This generates `data/salt.json`, encrypts your vault to `data/vault.enc`, and copies files to `dashboard/public/data`.

### 4. Local dashboard

```powershell
npm run dev
```

Opens at `http://localhost:5173`. Enter your vault password to decrypt data.

## App subscriptions (Claude, Cursor — no API key)

Edit `config/subscriptions.yaml`:

```yaml
subscriptions:
  - provider: anthropic   # Claude Pro / Max (claude.ai)
    plan: Pro             # or Max
    kind: app
    billingCycle: monthly # or annual
    costEur: 18.00
    costUsd: 20.00
    active: true
    renewsAt: "2026-06-01"

  - provider: cursor
    plan: Pro
    kind: app
    billingCycle: monthly
    costEur: 20.00
    costUsd: 20.00
    active: true
    renewsAt: "2026-06-01"
```

Run `npm run sync` to update the encrypted vault. View subscriptions in the **Abbonamenti** / **Subscriptions** page.

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `VAULT_PASSWORD` | Yes | Encryption password (never commit) |
| `OPENAI_ADMIN_KEY` | No | OpenAI organization admin key |
| `ANTHROPIC_ADMIN_KEY` | No | Claude **API** only — not needed for Claude Pro subscription |
| `GOOGLE_API_KEY` | No | Google Gemini API key |
| `GOOGLE_MONTHLY_COST_USD` | No | Optional manual Google API cost override |
| `DEEPSEEK_API_KEY` | No | DeepSeek API key |

## Scheduled sync (every 6 hours)

Run PowerShell as Administrator:

```powershell
cd C:\path\to\ai-meter
.\agent\scheduler\register-task.ps1
```

Remove `--no-push` from the scheduled task if you want automatic GitHub updates. Edit `register-task.ps1` to change this.

## GitHub Pages (online access)

1. Push the repository (keep it **private** recommended)
2. Enable **GitHub Pages** → Source: **GitHub Actions**
3. After each push to `main`, the workflow builds and deploys the dashboard
4. Access at `https://<username>.github.io/ai-meter/`
5. Enter your vault password — data decrypts in the browser only

### Security notes

- Only `data/vault.enc` and `data/salt.json` are committed — never plaintext JSON
- Password is stored only in local `.env` (gitignored)
- Browser never persists the password; session ends on logout or tab close
- Use a strong password (16+ characters)

## Project structure

```
ai-meter/
├── agent/           # Sync script + provider fetchers
├── dashboard/       # React UI (Vite)
├── shared/          # Shared types and crypto (Node)
├── data/            # Encrypted vault + salt
└── config/          # Manual subscriptions (gitignored)
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run sync` | Fetch APIs, update encrypted vault, git push |
| `npm run sync -- --no-push` | Sync without git push |
| `npm run dev` | Sync + start local dashboard |
| `npm run build` | Build dashboard for production |

## Provider API notes

- **OpenAI**: Requires organization **admin** API key for Usage/Costs endpoints
- **Anthropic**: Admin API key only for Claude **API** usage — Claude Pro/Max subscription uses `config/subscriptions.yaml`
- **Google**: Set `GOOGLE_MONTHLY_COST_USD` for costs; token overrides via `GOOGLE_TOKEN_USAGE_JSON`
- **DeepSeek**: Uses balance and usage endpoints
- **Cursor**: Configure subscription in `config/subscriptions.yaml`

## License

MIT
