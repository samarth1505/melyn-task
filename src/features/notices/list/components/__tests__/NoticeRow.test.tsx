import { act, render, screen } from '@testing-library/react-native';

import { useReadStore } from '@/features/notices/state/readStore';

import { makeNotices, signInTestUser, TEST_USER } from '../../testing/fakeNoticesApi';
import { cardStateClass, NoticeRow, noticeRowLabel } from '../NoticeRow';

describe('NoticeRow', () => {
  beforeEach(() => {
    useReadStore.setState({ byUser: {} });
    signInTestUser();
  });

  const [base] = makeNotices(1);

  it('shows High priority and Expired tags and builds the full a11y label', async () => {
    const notice = {
      ...base!,
      priority: 'high' as const,
      isExpired: true,
      category: 'emergency' as const,
    };
    await render(<NoticeRow notice={notice} onPress={jest.fn()} />);
    expect(screen.getByText('High priority')).toBeTruthy();
    expect(screen.getByText('Expired')).toBeTruthy();
    expect(noticeRowLabel(notice, false)).toMatch(
      /^High priority, unread, Emergency: Notice 1, .+, expired$/,
    );
  });

  it('omits the preview for an empty body', async () => {
    await render(<NoticeRow notice={{ ...base!, body: '' }} onPress={jest.fn()} />);
    expect(screen.queryByText('Body text')).toBeNull();
    expect(screen.getByText('Notice 1')).toBeTruthy();
  });

  it('limits the title to two lines and labels read state', async () => {
    useReadStore.getState().markRead(TEST_USER, base!.id);
    await render(<NoticeRow notice={base!} onPress={jest.fn()} />);
    expect(screen.getByText('Notice 1').props.numberOfLines).toBe(2);
    expect(screen.getByRole('button').props.accessibilityLabel).toContain('read,');
    expect(screen.getByRole('button').props.accessibilityLabel).not.toContain('unread');
  });
});

describe('NoticeRow read transition (CR-001 motion)', () => {
  const [row] = makeNotices(1);

  beforeEach(() => {
    jest.useFakeTimers();
    useReadStore.setState({ byUser: {} });
    signInTestUser();
  });
  afterEach(() => {
    jest.useRealTimers();
    (globalThis as { __reduceMotion?: boolean }).__reduceMotion = false;
  });

  it('shows the unread dot, and holds it while the list is covered by the detail screen', async () => {
    const view = await render(<NoticeRow notice={row!} onPress={jest.fn()} holdReadStyle />);
    expect(screen.getByTestId('unread-dot')).toBeTruthy();

    // Detail marks it read while the list is behind it: the look is held, the label is not.
    await act(async () => useReadStore.getState().markRead(TEST_USER, row!.id));
    expect(screen.getByTestId('unread-dot')).toBeTruthy();
    expect(screen.getByRole('button').props.accessibilityLabel).not.toContain('unread');

    // Back on the list: the dot stays just long enough to fade out, then is removed.
    await view.rerender(<NoticeRow notice={row!} onPress={jest.fn()} holdReadStyle={false} />);
    expect(screen.queryByTestId('unread-dot')).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(400));
    expect(screen.queryByTestId('unread-dot')).toBeNull();
  });

  it('drops the dot immediately under Reduce Motion', async () => {
    (globalThis as { __reduceMotion?: boolean }).__reduceMotion = true;
    const view = await render(<NoticeRow notice={row!} onPress={jest.fn()} holdReadStyle />);
    await act(async () => useReadStore.getState().markRead(TEST_USER, row!.id));
    await view.rerender(<NoticeRow notice={row!} onPress={jest.fn()} holdReadStyle={false} />);
    expect(screen.queryByTestId('unread-dot')).toBeNull();
  });
});

describe('cardStateClass (CR-002 precedence)', () => {
  const none = { isExpired: false, isHigh: false, isUnread: false };

  it('gives each state its own tile', () => {
    expect(cardStateClass({ ...none, isUnread: true })).toBe('bg-unread border-unread-edge');
    expect(cardStateClass(none)).toBe('bg-card-read border-read-edge');
    expect(cardStateClass({ ...none, isHigh: true })).toBe('bg-emergency border-emergency-edge');
    expect(cardStateClass({ ...none, isExpired: true })).toBe('bg-expired border-expired-edge');
  });

  it('applies expired > high priority > unread > read', () => {
    expect(cardStateClass({ isExpired: true, isHigh: true, isUnread: true })).toBe(
      'bg-expired border-expired-edge',
    );
    // Every high-priority notice is red (emergency or not), read or unread; unread then shows
    // through the dot and the semibold title.
    expect(cardStateClass({ ...none, isHigh: true, isUnread: true })).toBe(
      'bg-emergency border-emergency-edge',
    );
    expect(cardStateClass({ ...none, isHigh: true })).toBe('bg-emergency border-emergency-edge');
  });
});

describe('NoticeRow states', () => {
  beforeEach(() => {
    useReadStore.setState({ byUser: {} });
    signInTestUser();
  });
  const [base] = makeNotices(1);

  it('keeps the priority tag and the Expired tag on an expired priority notice', async () => {
    const notice = { ...base!, priority: 'high' as const, isExpired: true };
    await render(<NoticeRow notice={notice} onPress={jest.fn()} />);
    expect(screen.getByText('High priority')).toBeTruthy();
    expect(screen.getByText('Expired')).toBeTruthy();
  });

  it('shows unread through the dot on a priority notice, and no dot once read', async () => {
    const notice = { ...base!, priority: 'high' as const };
    const view = await render(<NoticeRow notice={notice} onPress={jest.fn()} />);
    expect(screen.getByTestId('unread-dot')).toBeTruthy();
    view.unmount();
    useReadStore.getState().markRead(TEST_USER, notice.id);
    await render(<NoticeRow notice={notice} onPress={jest.fn()} />);
    expect(screen.queryByTestId('unread-dot')).toBeNull();
  });
});
