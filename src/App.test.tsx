import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import * as flagsmithLib from './lib/flagsmith';
import * as analyticsLib from './lib/analytics';

vi.mock('./lib/flagsmith', async () => {
  const actual = await vi.importActual<typeof import('./lib/flagsmith')>('./lib/flagsmith');
  return {
    ...actual,
    initializeExperiment: vi.fn(),
    trackConversionAndFlush: vi.fn().mockResolvedValue(undefined),
    flushPendingEvents: vi.fn().mockResolvedValue(undefined),
  };
});

vi.mock('./lib/analytics', async () => {
  const actual = await vi.importActual<typeof import('./lib/analytics')>('./lib/analytics');
  return {
    ...actual,
    fetchExperimentAnalytics: vi.fn().mockResolvedValue(actual.EMPTY_ANALYTICS),
  };
});

describe('ExperimentLab App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
    vi.mocked(analyticsLib.fetchExperimentAnalytics).mockResolvedValue(
      analyticsLib.EMPTY_ANALYTICS,
    );
  });

  it('renders loading state while Flagsmith SDK is initializing', () => {
    vi.mocked(flagsmithLib.initializeExperiment).mockImplementation(
      () => new Promise(() => {}),
    );

    render(<App />);
    expect(screen.getByText(/Loading variation…/i)).toBeInTheDocument();
    expect(screen.getByText(/Connecting SDK…/i)).toBeInTheDocument();
  });

  it('renders the assigned variation CTA and tracks conversion on click', async () => {
    vi.mocked(flagsmithLib.initializeExperiment).mockResolvedValue({
      ctaText: 'Try It Free',
      variationKey: 'variation_b',
      variationLabel: 'Variation B',
      inExperiment: true,
      enabled: true,
    });

    render(<App />);

    const ctaButton = await screen.findByRole('button', { name: /Try It Free/i });
    expect(ctaButton).toBeInTheDocument();
    expect(screen.getByText(/Flagsmith Connected/i)).toBeInTheDocument();
    expect(screen.getByText(/Variation B — "Try It Free"/i)).toBeInTheDocument();

    fireEvent.click(ctaButton);

    await waitFor(() => {
      expect(flagsmithLib.trackConversionAndFlush).toHaveBeenCalledWith(
        expect.stringMatching(/^exp_anon_/),
        expect.objectContaining({
          ctaText: 'Try It Free',
          variationKey: 'variation_b',
        }),
      );
    });

    expect(
      await screen.findByText(/Conversion tracked \(cta_clicked\) for Variation B/i),
    ).toBeInTheDocument();
  });

  it('renders error alert and retries initialization on failure', async () => {
    vi.mocked(flagsmithLib.initializeExperiment)
      .mockRejectedValueOnce(new Error('Flagsmith API unreachable'))
      .mockResolvedValueOnce({
        ctaText: 'Get Started',
        variationKey: 'control',
        variationLabel: 'Control',
        inExperiment: true,
        enabled: true,
      });

    render(<App />);

    expect(await screen.findByText(/Flagsmith API unreachable/i)).toBeInTheDocument();
    const retryBtn = screen.getByRole('button', { name: /Retry/i });
    fireEvent.click(retryBtn);

    expect(await screen.findByRole('button', { name: /Get Started/i })).toBeInTheDocument();
  });

  it('displays "Awaiting experiment data." when analytics are unavailable', async () => {
    vi.mocked(flagsmithLib.initializeExperiment).mockResolvedValue({
      ctaText: 'Start Building Now',
      variationKey: 'variation_a',
      variationLabel: 'Variation A',
      inExperiment: true,
      enabled: true,
    });

    render(<App />);
    expect(await screen.findByText(/Awaiting experiment data\./i)).toBeInTheDocument();
  });

  it('flushes buffered events on pagehide', async () => {
    vi.mocked(flagsmithLib.initializeExperiment).mockResolvedValue({
      ctaText: 'Get Started',
      variationKey: 'control',
      variationLabel: 'Control',
      inExperiment: true,
      enabled: true,
    });

    render(<App />);
    await screen.findByRole('button', { name: /Get Started/i });

    fireEvent(window, new Event('pagehide'));
    expect(flagsmithLib.flushPendingEvents).toHaveBeenCalled();
  });

  it('includes responsive grid and mobile viewport classes', async () => {
    vi.mocked(flagsmithLib.initializeExperiment).mockResolvedValue({
      ctaText: 'Get Started',
      variationKey: 'control',
      variationLabel: 'Control',
      inExperiment: true,
      enabled: true,
    });

    const { container } = render(<App />);
    await screen.findByRole('button', { name: /Get Started/i });

    const nav = container.querySelector('nav');
    expect(nav).toHaveClass('hidden', 'md:flex');
    const heroGrid = container.querySelector('.grid-cols-1.lg\\:grid-cols-12');
    expect(heroGrid).toBeInTheDocument();
  });
});
