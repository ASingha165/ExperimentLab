export interface VariationMetrics {
  key: 'control' | 'variation_a' | 'variation_b';
  label: string;
  ctaText: string;
  exposures: number;
  conversions: number;
  conversionRate: number | null;
  relativeImprovement: number | null;
}

export interface ExperimentAnalyticsResponse {
  available: boolean;
  experimentName: string;
  experimentStatus: string;
  totalExposures: number | null;
  variations: VariationMetrics[];
  lastUpdated: string | null;
  message: string;
}

export const EMPTY_ANALYTICS: ExperimentAnalyticsResponse = {
  available: false,
  experimentName: 'Landing Page CTA Optimization',
  experimentStatus: 'created',
  totalExposures: null,
  variations: [],
  lastUpdated: null,
  message: 'Awaiting experiment data.',
};

/**
 * Fetches actual Flagsmith experiment results from the server-side proxy endpoint.
 * Never fabricates or simulates results if the endpoint or warehouse data is unavailable.
 */
export async function fetchExperimentAnalytics(): Promise<ExperimentAnalyticsResponse> {
  try {
    const response = await fetch('/api/experiment-results', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      return { ...EMPTY_ANALYTICS };
    }

    const data = (await response.json()) as Partial<ExperimentAnalyticsResponse>;
    return {
      available: Boolean(data.available),
      experimentName: data.experimentName ?? EMPTY_ANALYTICS.experimentName,
      experimentStatus: data.experimentStatus ?? EMPTY_ANALYTICS.experimentStatus,
      totalExposures: typeof data.totalExposures === 'number' ? data.totalExposures : null,
      variations: Array.isArray(data.variations) ? data.variations : [],
      lastUpdated: data.lastUpdated ?? null,
      message: data.message ?? 'Awaiting experiment data.',
    };
  } catch {
    return { ...EMPTY_ANALYTICS };
  }
}
