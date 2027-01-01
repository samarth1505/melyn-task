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

describe('cardStateClass', () => {
  it('gives every unread non-emergency notice the light teal-green (service) tint', () => {
    for (const category of ['event', 'service', 'general'] as const) {
      expect(cardStateClass({ category, isExpired: false, isUnread: true })).toBe(
        'bg-service border-service-edge',
      );
    }
  });

  it('makes event, service and general plain white once read', () => {
    for (const category of ['event', 'service', 'general'] as const) {
      expect(cardStateClass({ category, isExpired: false, isUnread: false })).toBe(
        'bg-surface border-border',
      );
    }
  });

  it('keeps the emergency tint, read or unread', () => {
    for (const isUnread of [true, false]) {
      expect(cardStateClass({ category: 'emergency', isExpired: false, isUnread })).toBe(
        'bg-emergency border-emergency-edge',
      );
    }
  });

  it('lets expired win over every category and read state', () => {
    for (const category of ['event', 'service', 'emergency', 'general'] as const) {
      for (const isUnread of [true, false]) {
        expect(cardStateClass({ category, isExpired: true, isUnread })).toBe(
          'bg-expired border-border',
        );
      }
    }
  });
});

describe('NoticeRow (CR-003)', () => {
  beforeEach(() => {
    useReadStore.setState({ byUser: {} });
    signInTestUser();
  });
  const [base] = makeNotices(1);

  it.each([
    ['event', 'Event'],
    ['service', 'Service'],
    ['emergency', 'Emergency'],
    ['general', 'General'],
  ] as const)('shows the %s category label on the card', async (category, label) => {
    await render(<NoticeRow notice={{ ...base!, category }} onPress={jest.fn()} />);
    expect(screen.getByText(label)).toBeTruthy();
  });

  it.each(['event', 'service', 'emergency', 'general'] as const)(
    'shows the High priority badge on a high-priority %s notice',
    async (category) => {
      await render(
        <NoticeRow notice={{ ...base!, category, priority: 'high' }} onPress={jest.fn()} />,
      );
      expect(screen.getByText('High priority')).toBeTruthy();
    },
  );

  it('shows no High priority badge on a normal notice', async () => {
    await render(<NoticeRow notice={{ ...base!, priority: 'normal' }} onPress={jest.fn()} />);
    expect(screen.queryByText('High priority')).toBeNull();
  });

  it('keeps the priority badge and adds the Expired label on an expired priority notice', async () => {
    const notice = { ...base!, priority: 'high' as const, isExpired: true };
    await render(<NoticeRow notice={notice} onPress={jest.fn()} />);
    expect(screen.getByText('High priority')).toBeTruthy();
    expect(screen.getByText('Expired')).toBeTruthy();
  });

  it('shows unread through a labelled dot', async () => {
    await render(<NoticeRow notice={base!} onPress={jest.fn()} />);
    expect(screen.getByTestId('unread-dot').props.accessibilityLabel).toBe('Unread');
  });

  it('shows no dot once the notice is read', async () => {
    useReadStore.getState().markRead(TEST_USER, base!.id);
    await render(<NoticeRow notice={base!} onPress={jest.fn()} />);
    expect(screen.queryByTestId('unread-dot')).toBeNull();
  });

  it('clamps the summary to two lines', async () => {
    await render(
      <NoticeRow notice={{ ...base!, body: 'Some summary text' }} onPress={jest.fn()} />,
    );
    expect(screen.getByText('Some summary text').props.numberOfLines).toBe(2);
  });
});

describe('NoticeRow dot and priority badge', () => {
  beforeEach(() => {
    useReadStore.setState({ byUser: {} });
    signInTestUser();
  });
  const [base] = makeNotices(1);

  it.each([
    ['event', 'high', false, 'bg-primary'],
    ['general', 'high', false, 'bg-primary'],
    ['service', 'normal', false, 'bg-primary'],
    ['emergency', 'normal', false, 'bg-danger'],
    ['emergency', 'high', false, 'bg-danger'],
    ['event', 'high', true, 'bg-expired-text'],
    ['emergency', 'high', true, 'bg-expired-text'],
  ] as const)(
    'dot for %s / %s priority (expired: %s) is %s',
    async (category, priority, isExpired, expected) => {
      await render(
        <NoticeRow notice={{ ...base!, category, priority, isExpired }} onPress={jest.fn()} />,
      );
      expect(JSON.stringify(screen.getByTestId('unread-dot').props)).toContain(expected);
    },
  );
});
