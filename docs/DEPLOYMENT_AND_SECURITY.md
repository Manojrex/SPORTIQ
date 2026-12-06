# SportiQ Deployment, Security & Operations Guide

## 1. Architecture Overview

SportiQ is a client-side Single-Page Application (SPA) built with React 18, TypeScript, Vite, Tailwind CSS, Recharts, and Plotly.js. All probability calculations (Poisson goal models, cricket logistic chase models, basketball point-differential models, Brier calibration, and Monte Carlo simulations) execute deterministically or via Web Crypto CSPRNG inside the browser with zero external API keys or backend databases.

## 2. Security Controls & Engineering Standards

- **Content Security Policy (CSP)**:
  - No inline `<script>` blocks exist in `index.html`; pre-hydration theme loading runs via `/theme-init.js`.
  - No external CDN font or script calls; operates cleanly offline/air-gapped.
  - `deploy/nginx.conf` enforces `default-src 'self'`, `script-src 'self'`, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- **TLS & Transport Security**:
  - Terminate TLS 1.2 / TLS 1.3 at your reverse proxy / ingress controller (CDN, ALB, or edge Nginx) in front of container port `8080`, forwarding `Strict-Transport-Security`.
- **Input Validation & Sanitization**:
  - Centralized in `src/utils/validation.ts` (`sanitizeLabel`, `validateFootballInput`, `validateBasketballInput`, `isValidThemeId`) and `src/utils/cricket.ts` (`parseCricketOversToBalls`).
- **Cryptographic Randomness & Operational Audit Log**:
  - Monte Carlo simulations use `crypto.getRandomValues` (`secureRandomFloat`) with bounded trial caps (`MAX_SIMULATION_TRIALS = 100000`).
  - Client activity and validation events are recorded in `AuditLogContext` with SHA-256 integrity hashes and JSON export.

## 3. Production Build & Container Deployment

```bash
npm ci
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```

Docker image build and run:

```bash
docker build -t sportiq-analytics:1.0.0 .
docker run -d -p 8080:8080 --name sportiq sportiq-analytics:1.0.0
```

Health check endpoint: `GET /healthz` returns HTTP `200 ok`.

## 4. Rollback & Disaster Recovery

1. **Rollback**: Retain immutable tagged container images (`sportiq-analytics:<semver>`) and previous `dist/` release tarballs. Re-point traffic or `docker run` the last verified tag.
2. **Backup & Verification**: Static client state resides solely in browser `localStorage` (`sportiq_theme`) and exportable session audit logs. Release artifacts (`dist/` + `deploy/nginx.conf`) should be checksummed (`sha256sum`) in CI before promotion.
