import flagsmith from '@flagsmith/flagsmith';
import type { IFlagsmith } from '@flagsmith/flagsmith/types';

export const EXPERIMENT_FLAG_KEY = 'landing_page_cta_test';
export const CONVERSION_EVENT_NAME = 'cta_clicked';
export const DEFAULT_CONTROL_CTA = 'Get Started';

export type VariationKey = 'control' | 'variation_a' | 'variation_b' | 'unknown';

export interface ExperimentAssignment {
  ctaText: string;
  variationKey: VariationKey;
  variationLabel: string;
  inExperiment: boolean;
  enabled: boolean;
}

const VARIATION_MAP: Record<string, { key: VariationKey; label: string }> = {
  'Get Started': { key: 'control', label: 'Control' },
  'Start Building Now': { key: 'variation_a', label: 'Variation A' },
  'Try It Free': { key: 'variation_b', label: 'Variation B' },
};

/**
 * Maps a Flagsmith-resolved CTA value to its variation metadata.
 * Never performs random assignment on the client.
 */
export function resolveVariationFromValue(
  rawValue: string | number | boolean | null | undefined,
  enabled = true,
  inExperiment = false,
): ExperimentAssignment {
  const text =
    typeof rawValue === 'string' && rawValue.trim().length > 0
      ? rawValue.trim()
      : DEFAULT_CONTROL_CTA;

  const matched = VARIATION_MAP[text];
  if (matched) {
    return {
      ctaText: text,
      variationKey: matched.key,
      variationLabel: matched.label,
      inExperiment,
      enabled,
    };
  }

  return {
    ctaText: text,
    variationKey: 'unknown',
    variationLabel: `Custom (${text})`,
    inExperiment,
    enabled,
  };
}

export function getEnvironmentKey(): string | undefined {
  const key = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_KEY;
  if (typeof key === 'string' && key.trim().length > 0) {
    return key.trim();
  }
  return undefined;
}

/**
 * Initializes Flagsmith with event tracking enabled and evaluates the experiment flag.
 * Uses getExperimentFlag() so Flagsmith records the $flag_exposure event when enrolled.
 */
export async function initializeExperiment(
  identity: string,
  client: IFlagsmith = flagsmith,
  environmentKey: string | undefined = getEnvironmentKey(),
): Promise<ExperimentAssignment> {
  if (!environmentKey) {
    throw new Error(
      'Missing VITE_FLAGSMITH_ENVIRONMENT_KEY. Configure your Flagsmith client environment key.',
    );
  }

  await client.init({
    environmentID: environmentKey,
    identity,
    enableEvents: true,
    onError: (err) => {
      throw err instanceof Error ? err : new Error(String(err));
    },
  });

  const flag = client.getExperimentFlag(EXPERIMENT_FLAG_KEY);
  const inExperiment = Boolean(
    flag?.experiment?.inExperiment ||
      (typeof flag?.reason === 'string' && flag.reason.includes('experiment-')),
  );
  const enabled = Boolean(flag?.enabled);

  return resolveVariationFromValue(flag?.value, enabled, inExperiment);
}

/**
 * Dispatches the cta_clicked conversion event for the current identity and flushes buffered events.
 */
export async function trackConversionAndFlush(
  identity: string,
  assignment: ExperimentAssignment,
  client: IFlagsmith = flagsmith,
): Promise<void> {
  client.trackEvent(CONVERSION_EVENT_NAME, {
    identifier: identity,
    metadata: {
      flag: EXPERIMENT_FLAG_KEY,
      variation_key: assignment.variationKey,
      variation_label: assignment.variationLabel,
      cta_text: assignment.ctaText,
      traffic_source: 'web_app',
    },
  });

  await client.flushEvents();
}

/**
 * Flushes any buffered Flagsmith events before page unload/visibility change.
 */
export async function flushPendingEvents(client: IFlagsmith = flagsmith): Promise<void> {
  if (client.eventsEnabled) {
    await client.flushEvents();
  }
}
