import type { ExperimentAssignment } from '../lib/flagsmith';
import { CONVERSION_EVENT_NAME, EXPERIMENT_FLAG_KEY } from '../lib/flagsmith';
import { formatAnonymousId } from '../lib/identity';

export type SdkUiMode = 'default' | 'loading' | 'error';

interface ExperimentStatusCardProps {
  uiMode: SdkUiMode;
  sdkStatus: 'loading' | 'connected' | 'error';
  assignment: ExperimentAssignment | null;
  identity: string;
  experimentStatus: string;
  onInspectModeChange: (mode: SdkUiMode) => void;
}

export function ExperimentStatusCard({
  uiMode,
  sdkStatus,
  assignment,
  identity,
  experimentStatus,
  onInspectModeChange,
}: ExperimentStatusCardProps) {
  const getBadgeProps = () => {
    if (uiMode === 'loading') {
      return {
        label: 'Loading SDK',
        dotClass: 'bg-light-outline animate-pulse',
      };
    }
    if (uiMode === 'error') {
      return {
        label: 'SDK error',
        dotClass: 'bg-light-error',
      };
    }
    if (sdkStatus === 'connected' && assignment) {
      return {
        label: 'Connected',
        dotClass: 'bg-success',
      };
    }
    return {
      label: 'Awaiting SDK',
      dotClass: 'bg-light-primary',
    };
  };

  const badge = getBadgeProps();

  const variationDisplay =
    uiMode === 'loading'
      ? 'Evaluating…'
      : uiMode === 'error'
        ? 'Unavailable (fallback)'
        : assignment
          ? `${assignment.variationLabel} — "${assignment.ctaText}"`
          : 'Unassigned (SDK pending)';

  return (
    <article
      data-component-id="card-action"
      data-component-type="card"
      data-component-variant="action"
      className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
    >
      <header className="flex items-start justify-between gap-gutter-md pb-gutter-sm border-b border-light-outline-variant">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface">Experiment status</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant text-balance">
            Flagsmith SDK state
          </p>
        </div>
        <span
          id="panel-status-badge"
          role="status"
          className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1 text-light-on-surface-variant shrink-0"
        >
          <span className={`w-1.5 h-1.5 rounded-full ${badge.dotClass}`} aria-hidden="true" />
          <span id="panel-status-label" className="font-label text-label-sm whitespace-nowrap">
            {badge.label}
          </span>
        </span>
      </header>

      <dl className="grid grid-cols-1 gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-md py-1.5">
          <dt className="font-body text-body-sm text-light-on-surface-variant">Feature flag</dt>
          <dd className="font-mono text-mono-md text-light-on-surface">{EXPERIMENT_FLAG_KEY}</dd>
        </div>

        <div className="flex items-center justify-between gap-gutter-md py-1.5 border-t border-light-outline-variant">
          <dt className="font-body text-body-sm text-light-on-surface-variant">
            Assigned variation
          </dt>
          <dd
            id="assigned-variation-value"
            className="font-mono text-mono-md text-light-on-surface text-right"
          >
            {variationDisplay}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-gutter-md py-1.5 border-t border-light-outline-variant">
          <dt className="font-body text-body-sm text-light-on-surface-variant">
            Anonymous identity
          </dt>
          <dd
            title={identity}
            className="font-mono text-mono-sm text-light-on-surface text-right"
          >
            {formatAnonymousId(identity)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-gutter-md py-1.5 border-t border-light-outline-variant">
          <dt className="font-body text-body-sm text-light-on-surface-variant">
            Experiment state
          </dt>
          <dd className="font-mono text-mono-sm text-light-on-surface text-right capitalize">
            {assignment?.inExperiment ? 'Enrolled (running)' : experimentStatus}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-gutter-md py-1.5 border-t border-light-outline-variant">
          <dt className="font-body text-body-sm text-light-on-surface-variant">Conversion event</dt>
          <dd className="font-mono text-mono-md text-light-on-surface">{CONVERSION_EVENT_NAME}</dd>
        </div>
      </dl>

      <footer className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-sm text-light-on-surface-variant">
          Inspect UI state:
        </span>
        <div
          className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-0.5"
          role="group"
          aria-label="Inspect SDK UI state"
        >
          {(['default', 'loading', 'error'] as const).map((mode) => {
            const isActive = uiMode === mode;
            const label = mode.charAt(0).toUpperCase() + mode.slice(1);
            return (
              <button
                key={mode}
                type="button"
                data-state-trigger={mode}
                onClick={() => onInspectModeChange(mode)}
                className={`rounded-sm px-2.5 py-1 font-label text-label-sm transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isActive
                    ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </footer>
    </article>
  );
}
