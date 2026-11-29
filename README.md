# ExperimentLab — Flagsmith A/B Testing Demo

A production-ready A/B testing demonstration built with **React, Vite, TypeScript, Tailwind CSS**, and **Flagsmith Experimentation** (`@flagsmith/flagsmith >= 12.4.0`).

## Experiment Design

- **Experiment Name:** Landing Page CTA Optimization
- **Feature Flag:** `landing_page_cta_test`
- **Variations:**
  - **Control (50%):** `Get Started`
  - **Variation A (25%):** `Start Building Now`
  - **Variation B (25%):** `Try It Free`
- **Conversion Event:** `cta_clicked`
- **Metric:** `CTA Click Conversion` (occurrence-based, direction: `up`)
- **Hypothesis:** Changing the primary CTA wording will improve user engagement and increase conversion rates.

## Architecture

- **Identity Persistence (`src/lib/identity.ts`):** Generates and persists an anonymous `exp_anon_<uuid>` identifier in `localStorage` so flag evaluation, `$flag_exposure`, and `cta_clicked` conversion events share the same identity.
- **Flagsmith SDK (`src/lib/flagsmith.ts`):** Initializes `@flagsmith/flagsmith` with `enableEvents: true`, evaluates `landing_page_cta_test` via `getExperimentFlag()`, tracks `cta_clicked` via `trackEvent()`, and flushes buffered events via `flushEvents()` on click and page exit (`pagehide` / `beforeunload`).
- **Analytics Proxy (`api/experiment-results.ts`):** Optional Vercel serverless function that reads server-side `FLAGSMITH_API_KEY` (never exposed to the client) to display real Flagsmith experiment results, or `"Awaiting experiment data."` when unavailable.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Set `VITE_FLAGSMITH_ENVIRONMENT_KEY` to your Flagsmith client-side environment key.
3. Run checks and tests:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Optional Traffic Simulation

Simulate 300 unique synthetic users against real Flagsmith assignment and event ingestion:

```bash
npm run simulate:traffic
```

Simulated conversion events are tagged with `traffic_source: "synthetic_simulation"` in event metadata.

## Deployment (Vercel)

1. Connect the repository to Vercel or deploy with `vercel --prod`.
2. Set `VITE_FLAGSMITH_ENVIRONMENT_KEY` (and optionally server-side `FLAGSMITH_API_KEY`, `FLAGSMITH_ENVIRONMENT_KEY`, `FLAGSMITH_EXPERIMENT_ID` for `/api/experiment-results`).
