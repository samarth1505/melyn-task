import { fireEvent, render, screen } from '@testing-library/react-native';

import { HeaderActions } from '../HeaderActions';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

describe('HeaderActions', () => {
  beforeEach(() => mockPush.mockClear());

  it('shows labelled More actions and Settings buttons, in that order, and no text links', async () => {
    await render(<HeaderActions onMoreActions={jest.fn()} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.props.accessibilityLabel)).toEqual(['More actions', 'Settings']);
    expect(screen.queryByText('Stats')).toBeNull();
    expect(screen.queryByText('Log out')).toBeNull();
  });

  it('opens the sheet from More actions and Settings (/stats) from the gear', async () => {
    const onMore = jest.fn();
    await render(<HeaderActions onMoreActions={onMore} />);
    await fireEvent.press(screen.getByLabelText('More actions'));
    expect(onMore).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByLabelText('Settings'));
    expect(mockPush).toHaveBeenCalledWith('/stats');
  });
});
