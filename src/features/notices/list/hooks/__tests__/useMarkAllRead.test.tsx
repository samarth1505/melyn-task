import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useReadStore } from '@/features/notices/state/readStore';

import {
  createTestQueryClient,
  createWrapper,
  fakeApi,
  makeNotices,
  signInTestUser,
  TEST_USER,
} from '../../testing/fakeNoticesApi';
import { useMarkAllRead } from '../useMarkAllRead';
import { useUnreadCounts } from '../useUnreadCounts';

jest.mock('@/features/notices/api', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory is hoisted; must use require.
  noticesApi: require('../../testing/fakeNoticesApi').fakeApi,
}));
const mockToastSuccess = jest.fn();
jest.mock('@/shared/ui/toast', () => ({
  toast: { success: (...args: unknown[]) => mockToastSuccess(...args), error: jest.fn() },
}));

// 120 notices cycling emergency/event/service/general → 30 per category.
const readIds = () => Object.keys(useReadStore.getState().byUser[TEST_USER] ?? {}).sort();

describe('unread counts + mark all as read', () => {
  beforeEach(() => {
    fakeApi.reset(makeNotices(120));
    useReadStore.setState({ byUser: {} });
    mockToastSuccess.mockClear();
    signInTestUser();
  });

  async function setup(category: 'all' | 'event') {
    const client = createTestQueryClient();
    return await renderHook(
      () => ({ counts: useUnreadCounts(), markAll: useMarkAllRead(category) }),
      {
        wrapper: createWrapper(client),
      },
    );
  }

  it('counts unread per category and keeps raw counts above 99 (cap is display-only)', async () => {
    const { result } = await setup('all');
    await waitFor(() => expect(result.current.counts.all).toBe(120));
    expect(result.current.counts.event).toBe(30);
  });

  it('marks only the selected category, including unloaded pages, and updates counts', async () => {
    const { result } = await setup('event');
    await waitFor(() => expect(result.current.counts.all).toBe(120));

    await act(() => result.current.markAll.markAllRead());

    expect(readIds()).toHaveLength(30);
    expect(
      readIds().every((id) => fakeApi.notices.find((n) => n.id === id)?.category === 'event'),
    ).toBe(true);
    expect(result.current.counts.event).toBe(0);
    expect(result.current.counts.all).toBe(90);
    expect(result.current.markAll.unreadCount).toBe(0); // button disabled
    expect(mockToastSuccess).toHaveBeenCalledWith(
      'Marked 30 as read',
      expect.objectContaining({ action: expect.objectContaining({ label: 'Undo' }) }),
    );
  });

  it('Undo restores only what this action changed', async () => {
    const { result } = await setup('event');
    await waitFor(() => expect(result.current.counts.all).toBe(120));
    // One event notice and one other notice were already read before mark-all.
    useReadStore.getState().markManyRead(TEST_USER, ['ntc_0002', 'ntc_0001']);

    await act(() => result.current.markAll.markAllRead());
    expect(mockToastSuccess).toHaveBeenCalledWith('Marked 29 as read', expect.anything());

    const { action } = mockToastSuccess.mock.calls[0]![1] as { action: { onPress: () => void } };
    await act(() => action.onPress());

    expect(readIds()).toEqual(['ntc_0001', 'ntc_0002']); // pre-existing reads untouched
    expect(result.current.counts.event).toBe(29);
  });

  it('does nothing (no toast) when the category has no unread', async () => {
    const { result } = await setup('event');
    await waitFor(() => expect(result.current.counts.all).toBe(120));
    await act(() => result.current.markAll.markAllRead());
    mockToastSuccess.mockClear();

    await act(() => result.current.markAll.markAllRead());
    expect(mockToastSuccess).not.toHaveBeenCalled();
  });
});
