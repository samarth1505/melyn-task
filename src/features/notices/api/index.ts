import { useDevSettingsStore } from '@/shared/config/devSettingsStore';
import { sleep } from '@/shared/utils/sleep';

import { withInstrumentation } from './instrument';
import { createMockNoticesApi, noticesData } from './mockNoticesApi';
import type { NoticesApi } from './NoticesApi';

/**
 * The app-wide notices API singleton: the mock implementation wrapped with
 * instrumentation. Swapping in a real backend is a one-line change here
 * (`createHttpNoticesApi()` instead of `createMockNoticesApi(...)`).
 */
export const noticesApi: NoticesApi = withInstrumentation(
  createMockNoticesApi({
    data: noticesData,
    now: () => new Date(),
    random: Math.random,
    sleep,
    delayMs: [400, 900],
    failureRate: 0.2,
    failuresEnabled: () => useDevSettingsStore.getState().failuresEnabled,
    pageSize: 10,
  }),
);

export type { NoticesApi } from './NoticesApi';
