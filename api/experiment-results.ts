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

interface VariantStats {
  n?: number;
  sum?: number;
}

interface InferenceStats {
  lift?: number;
  chance_to_win?: number;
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
      experimentStatus: 'running',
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
        experimentStatus: expData.status ?? 'running',
        totalExposures: null,
        variations: [],
        lastUpdated: expData.updated_at ?? null,
        message: 'Awaiting experiment data.',
      });
      return;
    }

    const raw = (await resultsRes.json()) as {
      results?: {
        as_of?: string;
        payload?: {
          metrics?: Array<{
            variants?: Record<string, VariantStats>;
            inference?: Record<string, InferenceStats>;
          }>;
        };
      };
    };

    const metric = raw.results?.payload?.metrics?.[0];
    const variantsMap = metric?.variants;
    const inferenceMap = metric?.inference;

    if (!variantsMap) {
      res.status(200).json({
        available: false,
        experimentName: expData.name ?? 'Landing Page CTA Optimization',
        experimentStatus: expData.status ?? 'running',
        totalExposures: null,
        variations: [],
        lastUpdated: raw.results?.as_of ?? expData.updated_at ?? null,
        message: 'Awaiting experiment data.',
      });
      return;
    }

    const defs: Array<{ key: 'control' | 'variation_a' | 'variation_b'; label: string; ctaText: string }> = [
      { key: 'control', label: 'Control', ctaText: 'Get Started' },
      { key: 'variation_a', label: 'Variation A', ctaText: 'Start Building Now' },
      { key: 'variation_b', label: 'Variation B', ctaText: 'Try It Free' },
    ];

    const variations = defs.map((def) => {
      const stats = variantsMap[def.key] ?? {};
      const exposures = typeof stats.n === 'number' ? stats.n : 0;
      const conversions = typeof stats.sum === 'number' ? stats.sum : 0;
      const conversionRate = exposures > 0 ? conversions / exposures : null;
      const inf = inferenceMap?.[def.key];
      const relativeImprovement = typeof inf?.lift === 'number' ? inf.lift : null;

      return {
        key: def.key,
        label: def.label,
        ctaText: def.ctaText,
        exposures,
        conversions,
        conversionRate,
        relativeImprovement,
      };
    });

    const totalExposures = variations.reduce((sum, v) => sum + v.exposures, 0);

    res.status(200).json({
      available: totalExposures > 0,
      experimentName: expData.name ?? 'Landing Page CTA Optimization',
      experimentStatus: expData.status ?? 'running',
      totalExposures,
      variations,
      lastUpdated: raw.results?.as_of ?? expData.updated_at ?? null,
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
