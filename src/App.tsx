import { useCallback, useEffect, useRef, useState } from 'react';
import { AnalyticsSection } from './components/AnalyticsSection';
import { ExperimentStatusCard, type SdkUiMode } from './components/ExperimentStatusCard';
import {
  EMPTY_ANALYTICS,
  fetchExperimentAnalytics,
  type ExperimentAnalyticsResponse,
} from './lib/analytics';
import {
  CONVERSION_EVENT_NAME,
  DEFAULT_CONTROL_CTA,
  EXPERIMENT_FLAG_KEY,
  flushPendingEvents,
  initializeExperiment,
  trackConversionAndFlush,
  type ExperimentAssignment,
} from './lib/flagsmith';
import { getOrCreateAnonymousId } from './lib/identity';

export function App() {
  const [identity] = useState<string>(() => getOrCreateAnonymousId());
  const [sdkStatus, setSdkStatus] = useState<'loading' | 'connected' | 'error'>('loading');
  const [inspectMode, setInspectMode] = useState<SdkUiMode | null>(null);
  const [assignment, setAssignment] = useState<ExperimentAssignment | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [conversionMessage, setConversionMessage] = useState<string | null>(null);
  const [sessionConversions, setSessionConversions] = useState<number>(0);
  const [analytics, setAnalytics] = useState<ExperimentAnalyticsResponse>(EMPTY_ANALYTICS);
  const [analyticsLoading, setAnalyticsLoading] = useState<boolean>(false);

  const isMountedRef = useRef(true);

  const loadExperiment = useCallback(async () => {
    setSdkStatus('loading');
    setErrorMessage(null);
    try {
      const resolved = await initializeExperiment(identity);
      if (!isMountedRef.current) return;
      setAssignment(resolved);
      setSdkStatus('connected');
    } catch (err) {
      if (!isMountedRef.current) return;
      setSdkStatus('error');
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to initialize Flagsmith experiment.',
      );
    }
  }, [identity]);

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    const data = await fetchExperimentAnalytics();
    if (isMountedRef.current) {
      setAnalytics(data);
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    void loadExperiment();
    void loadAnalytics();

    const handleExitFlush = () => {
      void flushPendingEvents();
    };

    window.addEventListener('pagehide', handleExitFlush);
    window.addEventListener('beforeunload', handleExitFlush);

    return () => {
      isMountedRef.current = false;
      window.removeEventListener('pagehide', handleExitFlush);
      window.removeEventListener('beforeunload', handleExitFlush);
      void flushPendingEvents();
    };
  }, [loadExperiment, loadAnalytics]);

  const effectiveUiMode: SdkUiMode =
    inspectMode ?? (sdkStatus === 'loading' ? 'loading' : sdkStatus === 'error' ? 'error' : 'default');

  const handlePrimaryCtaClick = async () => {
    const activeAssignment: ExperimentAssignment = assignment ?? {
      ctaText: DEFAULT_CONTROL_CTA,
      variationKey: 'control',
      variationLabel: 'Control',
      inExperiment: false,
      enabled: false,
    };

    setSessionConversions((prev) => prev + 1);
    setConversionMessage(
      `Conversion tracked (${CONVERSION_EVENT_NAME}) for ${activeAssignment.variationLabel}.`,
    );

    try {
      await trackConversionAndFlush(identity, activeAssignment);
    } catch {
      // Keep UI responsive even if network flush fails
    }
  };

  const navBadgeText =
    sdkStatus === 'connected'
      ? 'Flagsmith Connected'
      : sdkStatus === 'error'
        ? 'Flagsmith Fallback'
        : 'Connecting SDK…';

  const navDotClass =
    sdkStatus === 'connected'
      ? 'bg-success'
      : sdkStatus === 'error'
        ? 'bg-light-error'
        : 'bg-light-primary animate-pulse';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-container-lowest text-light-on-surface">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface-container-lowest/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-gutter-md">
          <a
            href="#top"
            className="inline-flex items-center gap-gutter-sm rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            aria-label="ExperimentLab home"
          >
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary text-light-on-primary shadow-sm"
              aria-hidden="true"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 3h6" />
                <path d="M10 3v5.4a2 2 0 0 1-.4 1.2L5.2 15.8A2 2 0 0 0 6.8 19h10.4a2 2 0 0 0 1.6-3.2l-4.4-6.2a2 2 0 0 1-.4-1.2V3" />
                <path d="M8 14h8" />
              </svg>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface tracking-tight">
              ExperimentLab
            </span>
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-xl">
            <a
              href="#experiment-panel"
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change rounded px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              Experiment
            </a>
            <a
              href="#conversion-model"
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change rounded px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              How it works
            </a>
            <a
              href="#analytics"
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change rounded px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              Analytics
            </a>
          </nav>

          <div className="flex items-center gap-gutter-sm">
            <span
              id="nav-sdk-badge"
              role="status"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1 text-light-on-surface-variant"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${navDotClass}`} aria-hidden="true" />
              <span className="font-label text-label-sm whitespace-nowrap">{navBadgeText}</span>
            </span>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="hero-atmosphere border-b border-light-outline-variant">
          <div className="max-w-6xl mx-auto px-5 md:px-8 py-14 md:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-7 flex flex-col items-start gap-gutter-lg animate-enter">
                <div className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1 shadow-sm">
                  <span className="font-mono text-mono-sm text-light-primary">
                    flag: {EXPERIMENT_FLAG_KEY}
                  </span>
                  <span className="text-light-outline-variant" aria-hidden="true">
                    |
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Live A/B Experiment
                  </span>
                </div>

                <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                  Small changes. Measurable growth.
                </h1>

                <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                  This landing page is participating in a live A/B experiment powered by Flagsmith
                  Experimentation. Your primary call-to-action is evaluated remotely and paired with
                  exposure and conversion telemetry.
                </p>

                {/* Primary Flagsmith-Controlled CTA Region */}
                <div className="w-full flex flex-col items-start gap-gutter-md pt-gutter-xs" aria-live="polite">
                  {effectiveUiMode === 'loading' && (
                    <div id="cta-loading-wrapper" className="flex flex-wrap items-center gap-gutter-md" aria-busy="true">
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center justify-center gap-gutter-sm rounded bg-light-surface-container-high px-6 py-3.5 text-light-outline cursor-not-allowed"
                      >
                        <span
                          className="w-4 h-4 rounded-full border-2 border-light-outline border-t-transparent animate-spin"
                          aria-hidden="true"
                        />
                        <span className="font-label text-label-lg">Loading variation…</span>
                      </button>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Waiting for Flagsmith SDK evaluation…
                      </span>
                    </div>
                  )}

                  {effectiveUiMode === 'error' && (
                    <div id="cta-error-wrapper" className="w-full max-w-xl flex flex-col gap-gutter-sm">
                      <div
                        role="alert"
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md rounded-md border border-light-error bg-light-error-container px-4 py-3 text-light-on-error-container"
                      >
                        <div className="flex items-start sm:items-center gap-gutter-sm">
                          <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                            error
                          </span>
                          <span className="font-body text-body-sm">
                            {errorMessage ??
                              `Flagsmith SDK could not resolve ${EXPERIMENT_FLAG_KEY}. Rendering safe fallback CTA.`}
                          </span>
                        </div>
                        <button
                          id="retry-flagsmith-btn"
                          type="button"
                          onClick={() => {
                            setInspectMode(null);
                            void loadExperiment();
                          }}
                          className="self-start sm:self-center shrink-0 inline-flex items-center justify-center rounded border border-light-error bg-light-surface-container-lowest px-3 py-1.5 text-light-error transition-colors duration-state-change hover:bg-light-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error"
                        >
                          <span className="font-label text-label-sm">Retry</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {effectiveUiMode === 'default' && (
                    <div id="cta-active-wrapper" className="flex flex-wrap items-center gap-gutter-md">
                      <button
                        id="primary-experiment-cta"
                        type="button"
                        onClick={() => void handlePrimaryCtaClick()}
                        className="inline-flex items-center justify-center gap-gutter-sm rounded bg-light-primary px-6 py-3.5 text-light-on-primary shadow-sm transition-[background-color,transform,box-shadow] duration-state-change ease-state-change hover:bg-light-primary-container hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.98]"
                      >
                        <span id="primary-cta-label" className="font-label text-label-lg">
                          {assignment?.ctaText ?? DEFAULT_CONTROL_CTA}
                        </span>
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          arrow_forward
                        </span>
                      </button>

                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        CTA copy controlled by Flagsmith flag{' '}
                        <code className="font-mono text-mono-sm text-light-on-surface">
                          {EXPERIMENT_FLAG_KEY}
                        </code>
                      </span>
                    </div>
                  )}

                  {conversionMessage && (
                    <div
                      role="status"
                      className="inline-flex items-center gap-gutter-sm rounded-md border border-success bg-success-container px-3.5 py-2 text-on-success-container"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        check_circle
                      </span>
                      <span className="font-body text-body-sm">{conversionMessage}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Experiment Information Panel */}
              <div id="experiment-panel" className="lg:col-span-5 animate-enter">
                <ExperimentStatusCard
                  uiMode={effectiveUiMode}
                  sdkStatus={sdkStatus}
                  assignment={assignment}
                  identity={identity}
                  experimentStatus={analytics.experimentStatus}
                  onInspectModeChange={(mode) => setInspectMode(mode === 'default' ? null : mode)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Conversion Explanation Section */}
        <section
          id="conversion-model"
          className="border-b border-light-outline-variant bg-light-surface-container-lowest"
        >
          <div className="max-w-6xl mx-auto px-5 md:px-8 py-14 md:py-20">
            <div className="max-w-2xl mb-10 flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                How conversion tracking works
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Every visitor session follows a deterministic lifecycle from flag evaluation to
                conversion attribution. No variation is hardcoded in the client bundle.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <article className="h-full rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    tune
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  1. Remote flag evaluation
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  On page load, Flagsmith evaluates{' '}
                  <code className="font-mono text-mono-sm text-light-on-surface">
                    {EXPERIMENT_FLAG_KEY}
                  </code>{' '}
                  for the current anonymous identity and returns the assigned variation.
                </p>
              </article>

              <article className="h-full rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    visibility
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  2. Exposure logging
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  When the experiment flag is evaluated, Flagsmith records a{' '}
                  <code className="font-mono text-mono-sm text-light-on-surface">
                    $flag_exposure
                  </code>{' '}
                  event so denominator counts remain accurate.
                </p>
              </article>

              <article className="h-full rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    ads_click
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  3. Conversion attribution
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Clicking the primary CTA dispatches a{' '}
                  <code className="font-mono text-mono-sm text-light-on-surface">
                    {CONVERSION_EVENT_NAME}
                  </code>{' '}
                  conversion event and flushes buffered events to Flagsmith.
                </p>
              </article>
            </div>
          </div>
        </section>

        <AnalyticsSection
          analytics={analytics}
          sessionConversions={sessionConversions}
          loading={analyticsLoading}
          onRefresh={() => void loadAnalytics()}
        />
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-title-md text-light-on-surface">ExperimentLab</span>
            <span className="text-light-outline-variant" aria-hidden="true">
              ·
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Flagsmith Experimentation Demo
            </span>
          </div>
          <p className="font-mono text-mono-sm text-light-on-surface-variant">
            Flag key: {EXPERIMENT_FLAG_KEY}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
