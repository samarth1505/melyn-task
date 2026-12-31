import { render, screen } from '@testing-library/react-native';

import { useReadStore } from '@/features/notices/state/readStore';

import { makeNotices, signInTestUser, TEST_USER } from '../../testing/fakeNoticesApi';
import { NoticeRow, noticeRowLabel } from '../NoticeRow';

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
