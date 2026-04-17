# Retail Credit & Fraud Risk Monitor

A fintech-style underwriting + fraud-screen console for retail trade credit.
Evaluates business financial health, detects transaction anomalies, and generates
auditable lending recommendations — the kind of tool a BNPL provider, wholesale
distributor, or merchant finance platform would use internally.

**Stack:** Node + Express · React + Vite · Anthropic SDK (Claude Sonnet 4.6) · Tailwind

> **Live demo:** **https://credit-fraud-monitor.onrender.com**
> _(Free Render tier — cold start after 15 min idle takes ~30s.)_

---

## What it does

`POST /api/credit/analyze` ingests a business profile + recent transactions and returns:

- **Credit score** (0–100) — deterministic rules engine
- **Credit tier** A/B/C/D
- **Fraud risk** low/medium/high — transaction pattern detection
- **Cash flow risk** — margin-based
- **Chargeback risk** — absolute + rate-based
- **Recommendation** — approve/review/deny, with a fraud=high override that downgrades approvals to review
- **Reasoning** — two short memos (credit + fraud) written by Claude, grounded in the computed signals. Falls back to a deterministic narrative when no API key is configured.
- **Audit meta** — `analyzedAt`, `scoringVersion`, `reasoningSource`, `model`

## Run locally (dev)

```bash
# server
cd server
npm install
cp .env.example .env       # optionally set ANTHROPIC_API_KEY
npm run dev                # :8787

# web (separate terminal)
cd web
npm install
npm run dev                # :5175, proxies /api → :8787
```

Open http://localhost:5175.

## Run locally (prod-style, single origin)

```bash
cd server
npm run prod               # builds web + starts Express serving everything on :8787
```

Open http://localhost:8787.

## Run in Docker

```bash
docker build -t credit-fraud-monitor .
docker run -p 8787:8787 -e ANTHROPIC_API_KEY=sk-ant-... credit-fraud-monitor
```

## Deploy to Render (5 minutes)

1. Push this repo to GitHub.
2. In Render → **New → Blueprint** → connect the repo. Render detects `render.yaml`.
3. Render prompts for the two `sync: false` secrets:
   - `ANTHROPIC_API_KEY` — your Anthropic key (or leave blank to ship fallback only)
   - `ALLOWED_ORIGIN` — leave blank for now; set to your Render URL after first deploy to lock CORS
4. Deploy. First build ~3 min. Free plan spins down after 15 min idle (cold start ~30s).

## Configuration

All via environment variables — see `server/.env.example`.

| Var | Default | Purpose |
|---|---|---|
| `PORT` | `8787` | Server port (Render injects its own) |
| `ANTHROPIC_API_KEY` | _(unset)_ | If unset, app falls back to deterministic narrative |
| `LLM_MODEL` | `claude-sonnet-4-6` | Any Claude model the SDK supports |
| `LOG_LEVEL` | `info` | `debug` / `info` / `warn` / `error` |
| `RATE_LIMIT_MAX` | `20` | Max requests per IP per 60s on `/api/credit/*` |
| `ALLOWED_ORIGIN` | _(unset = open)_ | Comma-separated list of allowed CORS origins |

## Architecture

```
server/
  index.js                          boot
  src/
    app.js                          Express wiring + static serving in prod
    routes/credit.js                POST /api/credit/analyze
    controllers/creditController.js orchestration only
    validators/creditSchema.js      hand-rolled input validator
    services/
      scoringService.js             deterministic credit rules + tiers
      fraudService.js               transaction pattern detection
      llmService.js                 Anthropic SDK + deterministic fallback
    middleware/
      errorHandler.js
      requestId.js                  x-request-id on every response
      rateLimit.js                  per-IP sliding window
    utils/logger.js                 structured JSON console logs
  test/                             node --test (22 tests)
web/
  src/
    App.jsx                         top-level shell + form state
    api/client.js                   fetch wrapper
    components/
      BusinessForm.jsx
      TransactionsInput.jsx
      ResultsDashboard.jsx          decision hero + audit + actions
      ScoreGauge.jsx
      RiskBadge.jsx
      ScoreBreakdown.jsx            deduction waterfall
      TransactionMixChart.jsx
      FinancialSummary.jsx
      ErrorBoundary.jsx
      Icons.jsx
    utils/download.js               export memo helper
Dockerfile                          multi-stage: web build → node runtime
render.yaml                         Render blueprint
```

Request flow: `route → controller → validator → scoringService + fraudService → llmService → merged JSON response`.

## Scoring rules

Start at 100. Deductions:

- **Profit margin**: `<0 → −35`, `<10% → −20`, `<20% → −8`
- **Tenure**: `<1y → −20`, `<3y → −8`
- **Chargebacks**: `−2` each, capped at `−30`
- **Late payments**: `−2` each, capped at `−20`

Clamp to `[0, 100]`. Tiers: **A** 80–100 · **B** 60–79 · **C** 40–59 · **D** <40.
Recommendation: A/B → approve · C → review · D → deny. **Override:** if fraud risk is `high`, any `approve` is downgraded to `review`.

## Fraud patterns

- `chargeback_frequency_spike` — rate ≥ 15% OR ≥ 3 absolute
- `large_transactions` — any transaction > $15,000
- `refund_abuse` — refund-to-sale amount ratio > 20%

Tier: `high` if severe (rate ≥ 20% · refund ratio > 30% · ≥ 3 large txns). Otherwise `medium` if any pattern fires. Otherwise `low`.

## Tests

```bash
cd server && npm test       # 22 tests, <1s, no deps beyond Node's built-in runner
```

Covers: scoring thresholds, deduction caps, tier mapping, fraud override, fraud pattern detection, edge cases (zero revenue, empty transaction list).

## License

MIT.
