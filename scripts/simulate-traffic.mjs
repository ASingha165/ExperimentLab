/**
 * Optional Traffic Simulation Script for Flagsmith Experimentation
 *
 * Simulates 300 unique synthetic users using @flagsmith/flagsmith:
 * - Requests real Flagsmith experiment assignments for `landing_page_cta_test`
 * - Emits real `$flag_exposure` events via `getExperimentFlag`
 * - Tracks `cta_clicked` conversions for a subset of users (distinctly tagged as synthetic_simulation)
 * - Flushes all buffered events before exiting
 *
 * Usage:
 *   node scripts/simulate-traffic.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createFlagsmithInstance } from '@flagsmith/flagsmith/isomorphic';

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const ENVIRONMENT_KEY =
  process.env.VITE_FLAGSMITH_ENVIRONMENT_KEY || process.env.FLAGSMITH_ENVIRONMENT_KEY;
const FLAG_KEY = 'landing_page_cta_test';
const CONVERSION_EVENT = 'cta_clicked';
const TOTAL_USERS = 300;
const BATCH_SIZE = 20;

// Realistic synthetic conversion propensity per variation (used only to decide whether a simulated user clicks)
const CONVERSION_RATE_BY_CTA = {
  'Get Started': 0.14,
  'Start Building Now': 0.22,
  'Try It Free': 0.26,
};

if (!ENVIRONMENT_KEY) {
  console.error('Error: VITE_FLAGSMITH_ENVIRONMENT_KEY (or FLAGSMITH_ENVIRONMENT_KEY) is required.');
  process.exit(1);
}

const runId = `sim_${Date.now()}`;
const summary = {
  totalUsers: 0,
  enrolledUsers: 0,
  variations: {
    'Get Started': { exposures: 0, conversions: 0 },
    'Start Building Now': { exposures: 0, conversions: 0 },
    'Try It Free': { exposures: 0, conversions: 0 },
  },
  errors: 0,
};

async function simulateUser(index) {
  const identity = `${runId}_user_${String(index + 1).padStart(3, '0')}`;
  const client = createFlagsmithInstance();

  try {
    await client.init({
      environmentID: ENVIRONMENT_KEY,
      identity,
      enableEvents: true,
    });

    const flag = client.getExperimentFlag(FLAG_KEY);
    const ctaText = typeof flag?.value === 'string' ? flag.value : 'Get Started';
    const inExperiment = Boolean(flag?.experiment?.inExperiment);

    summary.totalUsers += 1;
    if (inExperiment) summary.enrolledUsers += 1;

    if (!summary.variations[ctaText]) {
      summary.variations[ctaText] = { exposures: 0, conversions: 0 };
    }
    summary.variations[ctaText].exposures += 1;

    const propensity = CONVERSION_RATE_BY_CTA[ctaText] ?? 0.15;
    if (Math.random() < propensity) {
      client.trackEvent(CONVERSION_EVENT, {
        identifier: identity,
        metadata: {
          flag: FLAG_KEY,
          cta_text: ctaText,
          traffic_source: 'synthetic_simulation',
          simulation_run_id: runId,
        },
      });
      summary.variations[ctaText].conversions += 1;
    }

    await client.flushEvents();
    await client.close(5000);
  } catch (err) {
    summary.errors += 1;
    console.error(`User ${identity} failed:`, err instanceof Error ? err.message : err);
  }
}

async function main() {
  console.log(`Starting synthetic traffic simulation (${TOTAL_USERS} unique users, runId=${runId})...`);
  for (let i = 0; i < TOTAL_USERS; i += BATCH_SIZE) {
    const batch = [];
    for (let j = i; j < Math.min(i + BATCH_SIZE, TOTAL_USERS); j += 1) {
      batch.push(simulateUser(j));
    }
    await Promise.all(batch);
    console.log(`Processed ${Math.min(i + BATCH_SIZE, TOTAL_USERS)}/${TOTAL_USERS} users...`);
  }

  console.log('\n=== Synthetic Traffic Simulation Summary ===');
  console.log(JSON.stringify({ runId, ...summary }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
