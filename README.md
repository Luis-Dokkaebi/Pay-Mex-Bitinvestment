# Pay-Mex-Bitinvestment

PAY MEX × BITINVESTMENT × KIILONOVA — web app (mobile-first, Vercel) for quantitative research, international trade, risk, treasury and dynamic software. **All data is DEMO / SIMULATED.**

> This is a **new project** created from the brief `PAY_MEX_BITINVESTMENT_RENAISSANCE_CLAUDE`. The repository only contained a README and Claude Code config before; no previous application was modified.

## Truthfulness rules embedded in the product

- Methodological reference to public, systematic quantitative research associated with Renaissance Technologies / Jim Simons. **No affiliation**, no Medallion replica, no access to proprietary algorithms, data, code, staff or strategies. No alpha or returns promised.
- The 20 ventures are **proposals**, not incorporated companies. No clients, contracts, revenue, AUM, integrations or partnerships are claimed.
- Every item carries a label: VERIFIED, REPORTED, HYPOTHESIS, TARGET, PROJECTED, IN DEVELOPMENT, PILOT or PRODUCTION. Every example number is DEMO / SIMULATED.
- PAY MEX is not presented as a bank, insurer, broker-dealer, regulated fund or money transmitter.
- No payment, money movement, market order, hedge or production change is executed. Approvals only record the human decision.
- Gerardo Martínez Gil's background is **not** asserted; it is captured and validated only by him.

## Modules

| # | Route | Module | What works |
|---|-------|--------|-----------|
| 1 | `/` | Executive Intelligence | Ecosystem map, 20-venture status, pending approvals, editable-impact link, 30/60/90 roadmap, BitInvestment proposal |
| 2 | `/trade` | PAY MEX Trade Infrastructure | Landed cost (CIF), supplier ranking (lead time + document risk), document checklist, payment approval queue (no execution) |
| 3 | `/quant-lab` | BITINVESTMENT Quant Lab | MA backtest with costs/slippage + OOS holdout, anchored walk-forward, experiment tracking, regime detection (vol classifier + CUSUM), TWAP/VWAP/POV execution simulator, inverse-vol portfolio lab, bias-control matrix |
| 4 | `/ventures` | 13 PAY MEX Ventures | Filterable catalogue with full venture sheets |
| 5 | `/dynamic-software` | 7 GIL Ventures | Filterable catalogue + software evolution cycle |
| 6 | `/kiilonova` | KIILONOVA Agentic OS | Governed cycle, agents & permissions, human-approval queue with tests gate, kill switch, rollback |
| 7 | `/risk-treasury` | Risk & Treasury | VaR/CVaR (historical & parametric), drawdown, limits & breaches; FX Shield Monte Carlo + simulated forward hedge; CCC, 13-week liquidity forecast, assisted reconciliation |
| 8 | `/governance` | Data Governance & Security | Security controls, integration registry (all NOT CONNECTED), in-browser CSV data-quality profiler |
| 9 | `/economics` | Venture Economics | Editable per-venture simulator (empty by default), scenarios, consolidation with intragroup elimination, NDR |
| 10 | `/roadmap` | Roadmap & Pilot Control | Max-2 pilot selection, validated pilot scorecard |
| 11 | `/knowledge-capture` | Gerardo Knowledge Capture | Guided interview, versioned knowledge records, Gerardo-only validation, training eligibility |
| 12 | `/audit` | Audit & Evidence Room | Audit log (filter, JSON export), evidence matrix, implemented/simulated/pending matrix |
| — | `/glossary` | Glossary | Searchable definitions |

Mode selector (header): **DEMO** and **SANDBOX** are available. **CONNECTED** and **PRODUCTION** are locked because no integration is connected and no production approval exists; attempts are logged.

## Architecture

```
src/
  app/               Next.js App Router pages (one folder per module) + api/health, api/status
  components/        UI primitives, SVG charts (tooltip, legend, table view), app shell, providers
  data/              Venture catalogues, roadmap, integrations registry, glossary, KIILONOVA specs
  lib/               Pure, tested calculation modules
    stats.ts         mean/stdev, VaR, CVaR, drawdown, EWMA, Sharpe, correlation
    backtest.ts      look-ahead-safe MA crossover, costs, OOS split, walk-forward
    regime.ts        vol-regime classifier, CUSUM change points, classification quality
    fx.ts            exposure, sensitivity, GBM Monte Carlo, forward hedge simulation
    execution.ts     TWAP / VWAP / POV schedules, impact model, implementation shortfall
    portfolio.ts     inverse-vol weights with box constraints, HHI, stress
    treasury.ts      CCC, probability-weighted liquidity forecast, reconciliation
    trade.ts         landed cost, quote ranking
    economics.ts     venture unit economics, scenarios, consolidation, NDR (zod-validated)
    governance.ts    evidence labels, knowledge-record & pilot-scorecard schemas, mode gates
    data-quality.ts  CSV profiler
    demo-data.ts     seeded regime-switching synthetic series (DEMO only)
  proxy.ts           Optional HTTP Basic Auth gate (Next.js 16 proxy)
```

Stack: Next.js 16, React 19, TypeScript, Tailwind CSS 4, zod, Vitest. Hosting: Vercel.

Proposed next steps (not implemented): PostgreSQL/Supabase for transactional data and server-side immutable audit, warehouse for analytics, Python research workers, LangGraph (or equivalent) orchestration, idempotent async jobs, SSO/RBAC, observability.

## Environment variables

See `.env.example`.

| Variable | Scope | Purpose |
|----------|-------|---------|
| `APP_BASIC_AUTH_USER` / `APP_BASIC_AUTH_PASSWORD` | server only | When both are set, every route except `/api/health` requires HTTP Basic Auth |
| `NEXT_PUBLIC_APP_ENV` | public | Environment label shown in the header (`development` / `staging` / `production`) |

No secret is ever exposed to the client.

## Demo data

`src/lib/demo-data.ts` generates deterministic synthetic series (mulberry32 PRNG, regime-switching random walk). They are **not** market data. Knowledge records, experiments, economics inputs and the audit log are stored in the browser's `localStorage` in this build.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 53 unit tests (calculations + input validation)
npm run lint       # tsc --noEmit
npm run build
```

## Deployment checklist (Vercel)

- [x] `npm run build` passes with no errors
- [x] `npm test` passes
- [x] Security headers configured in `next.config.ts` (HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy)
- [x] `robots: noindex` while in DEMO
- [ ] Set `APP_BASIC_AUTH_USER` / `APP_BASIC_AUTH_PASSWORD` in Vercel if the site must not be public
- [ ] Set `NEXT_PUBLIC_APP_ENV` per environment (Preview = `staging`, Production = `production`)
- [ ] Connect the Git repository in Vercel for automatic Preview/Production deployments
- [ ] Before any CONNECTED/PRODUCTION mode: database, SSO/RBAC, server-side audit, legal/regulatory review, written authorization per integration

## Implemented / simulated / pending

- **Implemented:** navigation, 12 modules + glossary, filters, tables, forms with validation, simulators, approval/kill-switch/rollback flows, audit log, unit-tested calculations, responsive layout, loading/error/empty states, optional auth gate.
- **Simulated:** all market data, FX paths, execution fills, example economics, reconciliation entries, KIILONOVA change requests.
- **Pending:** database & server-side audit, SSO/RBAC, real integrations (data vendors, banks, ERP, broker — require authorization), HMM/Markov-switching/Kalman/tensor models, Python research workers, agent orchestration runtime.
