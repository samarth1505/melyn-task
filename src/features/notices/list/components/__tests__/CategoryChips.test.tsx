import { fireEvent, render, screen } from '@testing-library/react-native';

import { CategoryChips } from '../CategoryChips';

const COUNTS = { all: 120, emergency: 7, event: 0, service: 12, general: 1 };

describe('CategoryChips', () => {
  it('renders tabs with the selected state and unread counts in the label', async () => {
    await render(<CategoryChips selected="emergency" counts={COUNTS} onSelect={jest.fn()} />);
    expect(
      screen.getByRole('tab', { name: 'Emergency, 7 unread' }).props.accessibilityState,
    ).toEqual({ selected: true });
    expect(
      screen.getByRole('tab', { name: 'Service, 12 unread' }).props.accessibilityState,
    ).toEqual({ selected: false });
  });

  it('shows a quiet count: hidden at 0, capped at 99+, never a red badge', async () => {
    await render(<CategoryChips selected="all" counts={COUNTS} onSelect={jest.fn()} />);
    expect(screen.getByText('99+')).toBeTruthy();
    expect(screen.getByText('7')).toBeTruthy();
    // "Event" has no unread: its tab has no count and a plain label.
    expect(screen.getByRole('tab', { name: 'Event' })).toBeTruthy();
    expect(screen.queryByText('0')).toBeNull();
  });

  it('calls onSelect with the pressed category', async () => {
    const onSelect = jest.fn();
    await render(<CategoryChips selected="all" counts={COUNTS} onSelect={onSelect} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Service, 12 unread' }));
    expect(onSelect).toHaveBeenCalledWith('service');
  });
});
