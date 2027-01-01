import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { noticeKeys } from '@/features/notices/state/queryKeys';
import { useReadStore } from '@/features/notices/state/readStore';

import { NoticesListScreen } from '../../NoticesListScreen';
import { useFeedHealthStore } from '../../state/feedHealthStore';
import {
  createTestQueryClient,
  createWrapper,
  fakeApi,
  makeNotices,
  signInTestUser,
  TEST_USER,
  useTickingClock,
} from '../../testing/fakeNoticesApi';

jest.mock('@/features/notices/api', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory is hoisted; must use require.
  noticesApi: require('../../testing/fakeNoticesApi').fakeApi,
}));
jest.mock('@/shared/ui/toast', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useIsFocused: () => true,
}));

// Replace FlashList with a plain list that exposes onEndReached / onRefresh as buttons, so
// the test drives paging and pull-to-refresh without the real list's layout measurement.
jest.mock('@shopify/flash-list', () => {
  /* eslint-disable @typescript-eslint/no-require-imports -- jest.mock factory is hoisted; must use require. */
  const React = require('react');
  const { View, Pressable, Text } = require('react-native');
  /* eslint-enable @typescript-eslint/no-require-imports */
  const FlashList = ({
    data,
    renderItem,
    ListFooterComponent,
    onEndReached,
    refreshControl,
  }: any) => (
    <View>
      <Pressable accessibilityLabel="trigger-end-reached" onPress={() => onEndReached?.()}>
        <Text>end</Text>
      </Pressable>
      <Pressable
        accessibilityLabel="trigger-refresh"
        onPress={() => refreshControl?.props.onRefresh?.()}
      >
        <Text>refresh</Text>
      </Pressable>
      {data.map((item: { id: string }, index: number) => (
        <View key={item.id}>{renderItem({ item, index })}</View>
      ))}
      {ListFooterComponent}
    </View>
  );
  return { FlashList };
});

async function renderScreen(client = createTestQueryClient()) {
  await render(<NoticesListScreen />, { wrapper: createWrapper(client) });
  return client;
}

describe('NoticesListScreen', () => {
  beforeEach(() => {
    fakeApi.reset(makeNotices(25, { category: 'general' }));
    useFeedHealthStore.setState({ byFeed: {} });
    useReadStore.setState({ byUser: {} });
    mockPush.mockClear();
    signInTestUser();
    useTickingClock();
  });
  afterEach(() => jest.restoreAllMocks());

  it('shows the skeleton while loading, then the rows', async () => {
    fakeApi.hold();
    await renderScreen();
    expect(screen.getByLabelText('Loading notices')).toBeTruthy();

    await act(async () => {
      fakeApi.release();
    });
    expect(await screen.findByText('Notice 1')).toBeTruthy();
    expect(screen.queryByLabelText('Loading notices')).toBeNull();
  });

  it('opens a notice by id when a row is tapped', async () => {
    await renderScreen();
    const row = await screen.findByLabelText(/unread, General: Notice 2,/);
    fireEvent.press(row);
    expect(mockPush).toHaveBeenCalledWith('/notice/ntc_0002');
  });

  it('shows an empty category with Show all, which returns to the full list', async () => {
    await renderScreen();
    await screen.findByText('Notice 1');

    fireEvent.press(screen.getByLabelText(/^Event/));
    expect(await screen.findByText('No event notices')).toBeTruthy();

    fireEvent.press(screen.getByText('Show all'));
    expect(await screen.findByText('Notice 1')).toBeTruthy();
  });

  it('shows "No notices yet" when the whole feed is empty', async () => {
    fakeApi.reset([]);
    await renderScreen();
    expect(await screen.findByText('No notices yet')).toBeTruthy();
  });

  it('shows a full-screen error with Retry when the first load fails', async () => {
    fakeApi.failMode = 'all';
    await renderScreen();
    expect(await screen.findByText("Couldn't load notices")).toBeTruthy();
    expect(screen.queryByText(/Showing saved notices/)).toBeNull();

    fakeApi.failMode = 'off';
    fireEvent.press(screen.getByText('Try again'));
    expect(await screen.findByText('Notice 1')).toBeTruthy();
  });

  it('keeps loaded items and offers Retry when load-more fails, with no stale banner', async () => {
    await renderScreen();
    await screen.findByText('Notice 1');

    fakeApi.failMode = 'after-first-page';
    fireEvent.press(screen.getByLabelText('trigger-end-reached'));

    expect(await screen.findByText("Couldn't load more")).toBeTruthy();
    expect(screen.getByText('Notice 1')).toBeTruthy();
    expect(screen.queryByText(/Showing saved notices/)).toBeNull();

    fakeApi.failMode = 'off';
    fireEvent.press(screen.getByText('Retry'));
    await waitFor(() => expect(screen.queryByText("Couldn't load more")).toBeNull());
    expect(fakeApi.calls.at(-1)?.cursor).toBe('10');
  });

  it('shows the stale banner for a cached feed whose refetch fails, with the exact copy', async () => {
    const client = createTestQueryClient();
    const first = await fakeApi.listNotices({ category: 'all', cursor: null });
    client.setQueryData(
      noticeKeys.feed(TEST_USER, 'all'),
      { pages: [first], pageParams: [null] },
      { updatedAt: 1_000 },
    );
    fakeApi.failMode = 'all';
    await renderScreen(client);

    expect(
      await screen.findByText(/^Showing saved notices · Updated .+\. May be out of date\.$/),
    ).toBeTruthy();
    expect(screen.getByText('Notice 1')).toBeTruthy();

    fakeApi.failMode = 'off';
    fireEvent.press(screen.getByText('Retry'));
    await waitFor(() => expect(screen.queryByText(/Showing saved notices/)).toBeNull());
  });

  it('badge follows the selected filter (the total on All), with no summary row', async () => {
    fakeApi.reset(makeNotices(5).map((n, i) => ({ ...n, category: i < 3 ? 'general' : 'event' })));
    await renderScreen();
    await screen.findByText('Notice 1');
    expect(await screen.findByLabelText('5 unread notices')).toBeTruthy();
    expect(screen.queryByText(/^\d+ unread$/)).toBeNull();
    expect(screen.queryByText("You're all caught up")).toBeNull();

    fireEvent.press(screen.getByLabelText('Event, 2 unread'));
    expect(await screen.findByLabelText('2 unread notices')).toBeTruthy();
    expect(screen.queryByLabelText('5 unread notices')).toBeNull();

    fireEvent.press(screen.getByLabelText('All, 5 unread'));
    expect(await screen.findByLabelText('5 unread notices')).toBeTruthy();
  });

  it('marks all read from the More actions sheet, then disables it with an explanation', async () => {
    await renderScreen();
    await screen.findByText('Notice 1');
    expect(await screen.findByLabelText('All, 25 unread')).toBeTruthy();
    expect(screen.getByLabelText('25 unread notices')).toBeTruthy();

    fireEvent.press(screen.getByLabelText('More actions'));
    fireEvent.press(await screen.findByLabelText('Mark all as read'));
    await waitFor(() => expect(screen.queryByLabelText('25 unread notices')).toBeNull()); // badge gone at 0
    expect(screen.getByLabelText('All')).toBeTruthy();
    expect(screen.queryByText('Mark all as read')).toBeNull(); // the sheet closed
    expect(screen.getByLabelText(/^read, General: Notice 1,/)).toBeTruthy();

    fireEvent.press(screen.getByLabelText('More actions'));
    const action = await screen.findByLabelText('Mark all as read');
    expect(action.props.accessibilityState.disabled).toBe(true);
    expect(screen.getByText('Nothing unread')).toBeTruthy();
  });
});
