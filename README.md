# AI Meter

Personal dashboard to track AI spending (subscriptions + API usage), token usage per model, and unlimited encrypted history.

## Features

- **Providers**: OpenAI, Anthropic, Google Gemini, DeepSeek (automatic API sync) + Cursor (manual subscription)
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

Edit `.env` with your API keys and a strong `VAULT_PASSWORD`.

Edit `config/subscriptions.yaml` for Cursor and other manual subscriptions.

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

## Environment variables

| Variable | Description |
|----------|-------------|
| `VAULT_PASSWORD` | Encryption password (never commit) |
| `OPENAI_ADMIN_KEY` | OpenAI organization admin key |
| `ANTHROPIC_ADMIN_KEY` | Anthropic admin API key |
| `GOOGLE_API_KEY` | Google Gemini API key |
| `GOOGLE_MONTHLY_COST_USD` | Optional manual Google API cost override |
| `DEEPSEEK_API_KEY` | DeepSeek API key |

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
- **Anthropic**: Requires admin API key for usage/cost reports
- **Google**: Set `GOOGLE_MONTHLY_COST_USD` for costs; token overrides via `GOOGLE_TOKEN_USAGE_JSON`
- **DeepSeek**: Uses balance and usage endpoints
- **Cursor**: Configure subscription manually in `config/subscriptions.yaml`

## License

MIT
