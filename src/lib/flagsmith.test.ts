import { describe, expect, it, vi, beforeEach } from 'vitest';
import type { IFlagsmith } from '@flagsmith/flagsmith/types';
import {
  CONVERSION_EVENT_NAME,
  EXPERIMENT_FLAG_KEY,
  flushPendingEvents,
  initializeExperiment,
  resolveVariationFromValue,
  trackConversionAndFlush,
} from './flagsmith';
import { formatAnonymousId, getOrCreateAnonymousId } from './identity';

function createMockClient(overrides: Partial<IFlagsmith> = {}): IFlagsmith {
  return {
    init: vi.fn().mockResolvedValue(undefined),
    getExperimentFlag: vi.fn().mockReturnValue({
      id: 310396,
      enabled: true,
      value: 'Get Started',
      experiment: { inExperiment: true },
    }),
    trackEvent: vi.fn(),
    flushEvents: vi.fn().mockResolvedValue(undefined),
    eventsEnabled: true,
    ...overrides,
  } as unknown as IFlagsmith;
}

describe('identity persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates and persists a privacy-conscious anonymous ID in localStorage', () => {
    const first = getOrCreateAnonymousId(window.localStorage);
    const second = getOrCreateAnonymousId(window.localStorage);

    expect(first).toMatch(/^exp_anon_/);
    expect(second).toBe(first);
  });

  it('formats long anonymous IDs for UI display', () => {
    const masked = formatAnonymousId('exp_anon_12345678-1234-1234-1234-1234567890ab');
    expect(masked).toContain('exp_anon_');
    expect(masked).toContain('…');
  });
});

describe('Flagsmith experiment integration', () => {
  it('initializes Flagsmith with enableEvents: true and resolves variation via getExperimentFlag', async () => {
    const mockClient = createMockClient({
      getExperimentFlag: vi.fn().mockReturnValue({
        id: 310396,
        enabled: true,
        value: 'Start Building Now',
        experiment: { inExperiment: true },
      }),
    } as unknown as Partial<IFlagsmith>);

    const result = await initializeExperiment('exp_anon_user_1', mockClient, 'test_env_key');

    expect(mockClient.init).toHaveBeenCalledWith(
      expect.objectContaining({
        environmentID: 'test_env_key',
        identity: 'exp_anon_user_1',
        enableEvents: true,
      }),
    );
    expect(mockClient.getExperimentFlag).toHaveBeenCalledWith(EXPERIMENT_FLAG_KEY);
    expect(result).toEqual({
      ctaText: 'Start Building Now',
      variationKey: 'variation_a',
      variationLabel: 'Variation A',
      inExperiment: true,
      enabled: true,
    });
  });

  it('throws a clear error when environment key is missing', async () => {
    const mockClient = createMockClient();
    await expect(initializeExperiment('exp_anon_user_1', mockClient, '')).rejects.toThrow(
      /Missing VITE_FLAGSMITH_ENVIRONMENT_KEY/,
    );
  });

  it('propagates SDK initialization failures', async () => {
    const mockClient = createMockClient({
      init: vi.fn().mockRejectedValue(new Error('Network timeout')),
    });

    await expect(initializeExperiment('exp_anon_user_1', mockClient, 'test_env_key')).rejects.toThrow(
      'Network timeout',
    );
  });

  it('maps Control, Variation A, and Variation B values accurately', () => {
    expect(resolveVariationFromValue('Get Started').variationKey).toBe('control');
    expect(resolveVariationFromValue('Start Building Now').variationKey).toBe('variation_a');
    expect(resolveVariationFromValue('Try It Free').variationKey).toBe('variation_b');
    expect(resolveVariationFromValue(null).ctaText).toBe('Get Started');
  });

  it('tracks cta_clicked with the same identity and flushes events', async () => {
    const mockClient = createMockClient();
    const assignment = resolveVariationFromValue('Try It Free', true, true);

    await trackConversionAndFlush('exp_anon_user_42', assignment, mockClient);

    expect(mockClient.trackEvent).toHaveBeenCalledWith(
      CONVERSION_EVENT_NAME,
      expect.objectContaining({
        identifier: 'exp_anon_user_42',
        metadata: expect.objectContaining({
          flag: EXPERIMENT_FLAG_KEY,
          variation_key: 'variation_b',
          cta_text: 'Try It Free',
        }),
      }),
    );
    expect(mockClient.flushEvents).toHaveBeenCalledTimes(1);
  });

  it('flushes pending events only when eventsEnabled is true', async () => {
    const enabledClient = createMockClient({ eventsEnabled: true });
    await flushPendingEvents(enabledClient);
    expect(enabledClient.flushEvents).toHaveBeenCalledTimes(1);

    const disabledClient = createMockClient({ eventsEnabled: false });
    await flushPendingEvents(disabledClient);
    expect(disabledClient.flushEvents).not.toHaveBeenCalled();
  });
});
