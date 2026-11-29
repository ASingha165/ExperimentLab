// Vercel Serverless Function: /api/experiment-results
// Reads server-side FLAGSMITH_API_KEY (never exposed to browser) and returns actual Flagsmith experiment results.

interface ApiRequest {
  method?: string;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface FlagsmithVariantResult {
  variant?: string;
  value?: string;
  is_control?: boolean;
  exposures?: number;
  conversions?: number;
  conversion_rate?: number;
  relative_improvement?: number;
  mean?: number;
  count?: number;
  total_exposures?: number;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.FLAGSMITH_API_KEY;
  const envKey = process.env.FLAGSMITH_ENVIRONMENT_KEY || process.env.VITE_FLAGSMITH_ENVIRONMENT_KEY;
  const experimentId = process.env.FLAGSMITH_EXPERIMENT_ID || '3086';

  if (!apiKey || !envKey) {
    res.status(200).json({
      available: false,
      experimentName: 'Landing Page CTA Optimization',
      experimentStatus: 'unknown',
      totalExposures: null,
      variations: [],
      lastUpdated: null,
      message: 'Awaiting experiment data.',
    });
    return;
  }

  const headers = {
    Authorization: `Api-Key ${apiKey}`,
    Accept: 'application/json',
  };

  try {
    const expRes = await fetch(
      `https://api.flagsmith.com/api/v1/environments/${encodeURIComponent(envKey)}/experiments/${encodeURIComponent(experimentId)}/`,
      { headers },
    );

    if (!expRes.ok) {
      res.status(200).json({
        available: false,
        experimentName: 'Landing Page CTA Optimization',
        experimentStatus: 'unavailable',
        totalExposures: null,
        variations: [],
        lastUpdated: null,
        message: 'Awaiting experiment data.',
      });
      return;
    }

    const expData = (await expRes.json()) as {
      name?: string;
      status?: string;
      updated_at?: string;
    };

    const resultsRes = await fetch(
      `https://api.flagsmith.com/api/v1/environments/${encodeURIComponent(envKey)}/experiments/${encodeURIComponent(experimentId)}/results/`,
      { headers },
    );

    if (!resultsRes.ok) {
      res.status(200).json({
        available: false,
        experimentName: expData.name ?? 'Landing Page CTA Optimization',
        experimentStatus: expData.status ?? 'created',
        totalExposures: null,
        variations: [],
        lastUpdated: expData.updated_at ?? null,
        message: 'Awaiting experiment data.',
      });
      return;
    }

    const resultsData = (await resultsRes.json()) as {
      total_exposures?: number;
      variants?: FlagsmithVariantResult[];
      results?: FlagsmithVariantResult[];
      updated_at?: string;
    };

    const rawVariants = resultsData.variants ?? resultsData.results ?? [];
    if (!Array.isArray(rawVariants) || rawVariants.length === 0) {
      res.status(200).json({
        available: false,
        experimentName: expData.name ?? 'Landing Page CTA Optimization',
        experimentStatus: expData.status ?? 'created',
        totalExposures: resultsData.total_exposures ?? null,
        variations: [],
        lastUpdated: resultsData.updated_at ?? expData.updated_at ?? null,
        message: 'Awaiting experiment data.',
      });
      return;
    }

    const mapped = rawVariants.map((item) => {
      const value = item.value ?? item.variant ?? '';
      const key =
        item.is_control || value === 'Get Started'
          ? ('control' as const)
          : value === 'Start Building Now'
            ? ('variation_a' as const)
            : ('variation_b' as const);
      const label =
        key === 'control' ? 'Control' : key === 'variation_a' ? 'Variation A' : 'Variation B';
      const exposures = item.exposures ?? item.total_exposures ?? 0;
      const conversions = item.conversions ?? item.count ?? 0;
      const conversionRate =
        typeof item.conversion_rate === 'number'
          ? item.conversion_rate
          : exposures > 0
            ? conversions / exposures
            : null;

      return {
        key,
        label,
        ctaText: value || label,
        exposures,
        conversions,
        conversionRate,
        relativeImprovement:
          typeof item.relative_improvement === 'number' ? item.relative_improvement : null,
      };
    });

    const totalExposures =
      typeof resultsData.total_exposures === 'number'
        ? resultsData.total_exposures
        : mapped.reduce((sum, v) => sum + v.exposures, 0);

    res.status(200).json({
      available: totalExposures > 0,
      experimentName: expData.name ?? 'Landing Page CTA Optimization',
      experimentStatus: expData.status ?? 'running',
      totalExposures,
      variations: mapped,
      lastUpdated: resultsData.updated_at ?? expData.updated_at ?? null,
      message: totalExposures > 0 ? 'Live Flagsmith warehouse results' : 'Awaiting experiment data.',
    });
  } catch {
    res.status(200).json({
      available: false,
      experimentName: 'Landing Page CTA Optimization',
      experimentStatus: 'unavailable',
      totalExposures: null,
      variations: [],
      lastUpdated: null,
      message: 'Awaiting experiment data.',
    });
  }
}
