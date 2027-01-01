import { render, screen } from '@testing-library/react-native';

import { UnreadBadge } from '../UnreadBadge';

describe('UnreadBadge', () => {
  it('shows the count with an accessible label', async () => {
    await render(<UnreadBadge count={11} />);
    expect(screen.getByText('11')).toBeTruthy();
    expect(screen.getByLabelText('11 unread notices')).toBeTruthy();
  });

  it('uses the singular for one notice', async () => {
    await render(<UnreadBadge count={1} />);
    expect(screen.getByLabelText('1 unread notice')).toBeTruthy();
  });

  it('caps at 99+', async () => {
    await render(<UnreadBadge count={120} />);
    expect(screen.getByText('99+')).toBeTruthy();
    expect(screen.getByLabelText('120 unread notices')).toBeTruthy();
  });

  it('is hidden at 0', async () => {
    await render(<UnreadBadge count={0} />);
    expect(screen.toJSON()).toBeNull();
  });
});
