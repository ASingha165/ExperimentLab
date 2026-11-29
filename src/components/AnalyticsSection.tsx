import type { ExperimentAnalyticsResponse, VariationMetrics } from '../lib/analytics';

interface AnalyticsSectionProps {
  analytics: ExperimentAnalyticsResponse;
  sessionConversions: number;
  loading: boolean;
  onRefresh: () => void;
}

function formatRate(rate: number | null): string {
  if (rate === null || Number.isNaN(rate)) return '—';
  return `${(rate * 100).toFixed(2)}%`;
}

function formatLift(lift: number | null, isControl: boolean): string {
  if (isControl) return 'Baseline';
  if (lift === null || Number.isNaN(lift)) return '—';
  const sign = lift > 0 ? '+' : '';
  return `${sign}${(lift * 100).toFixed(1)}%`;
}

function findVariation(
  variations: VariationMetrics[],
  key: 'control' | 'variation_a' | 'variation_b',
): VariationMetrics | undefined {
  return variations.find((v) => v.key === key);
}

export function AnalyticsSection({
  analytics,
  sessionConversions,
  loading,
  onRefresh,
}: AnalyticsSectionProps) {
  const control = findVariation(analytics.variations, 'control');
  const variationA = findVariation(analytics.variations, 'variation_a');
  const variationB = findVariation(analytics.variations, 'variation_b');

  return (
    <section id="analytics" className="bg-light-surface">
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-14 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-8">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
              Exposure &amp; conversion telemetry
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Live metrics from Flagsmith Experimentation warehouse. No synthetic results are
              fabricated in the browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1 font-mono text-mono-sm text-light-on-surface-variant">
              <span>Status:</span>
              <span className="text-light-on-surface capitalize">{analytics.experimentStatus}</span>
            </span>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-label text-label-sm text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                refresh
              </span>
              <span>{loading ? 'Refreshing…' : 'Refresh results'}</span>
            </button>
          </div>
        </div>

        {!analytics.available && (
          <div
            role="status"
            className="mb-8 rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-3 flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-[20px] text-light-primary"
                aria-hidden="true"
              >
                hourglass_empty
              </span>
              <span className="font-body text-body-md text-light-on-surface">
                Awaiting experiment data.
              </span>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Local session clicks: {sessionConversions}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-lg items-stretch mb-8">
          <article className="h-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Total exposures
              </span>
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
                aria-hidden="true"
              >
                bar_chart
              </span>
            </div>
            <div>
              <p
                id="metric-exposures"
                className="font-headline text-headline-md text-light-on-surface tabular-nums"
              >
                {analytics.totalExposures !== null ? analytics.totalExposures.toLocaleString() : '—'}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Recorded on flag evaluation
              </p>
            </div>
          </article>

          {[
            { id: 'control', label: 'Control ("Get Started")', data: control, isControl: true },
            {
              id: 'variation-a',
              label: 'Variation A ("Start Building Now")',
              data: variationA,
              isControl: false,
            },
            {
              id: 'variation-b',
              label: 'Variation B ("Try It Free")',
              data: variationB,
              isControl: false,
            },
          ].map((item) => (
            <article
              key={item.id}
              className="h-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {item.label}
                </span>
                <span
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  conversion_path
                </span>
              </div>
              <div>
                <p
                  id={`metric-${item.id}-conversions`}
                  className="font-headline text-headline-md text-light-on-surface tabular-nums"
                >
                  {item.data ? `${item.data.conversions.toLocaleString()} conv.` : '—'}
                </p>
                <div className="flex items-center justify-between gap-gutter-sm mt-1 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  <span>Rate: {item.data ? formatRate(item.data.conversionRate) : '—'}</span>
                  <span>
                    Lift: {item.data ? formatLift(item.data.relativeImprovement, item.isControl) : '—'}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
