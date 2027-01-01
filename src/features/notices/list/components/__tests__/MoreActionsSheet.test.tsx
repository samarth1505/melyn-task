import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createRef } from 'react';
import { AccessibilityInfo, BackHandler } from 'react-native';

import {
  nothingUnreadText,
  MoreActionsSheet,
  type MoreActionsSheetHandle,
} from '../MoreActionsSheet';

describe('nothingUnreadText', () => {
  it('names the category, or nothing for all', () => {
    expect(nothingUnreadText('event')).toBe('Nothing unread in Event');
    expect(nothingUnreadText('all')).toBe('Nothing unread');
  });
});

describe('MoreActionsSheet', () => {
  const setup = async (unreadCount = 5) => {
    const ref = createRef<MoreActionsSheetHandle>();
    const onMarkAllRead = jest.fn();
    const onDismiss = jest.fn();
    await render(
      <MoreActionsSheet
        ref={ref}
        category="service"
        unreadCount={unreadCount}
        onMarkAllRead={onMarkAllRead}
        onDismiss={onDismiss}
      />,
    );
    return { ref, onMarkAllRead, onDismiss };
  };

  it('is closed until presented, then announces and offers Mark all as read', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    const { ref } = await setup();
    expect(screen.queryByText('More actions')).toBeNull();

    await act(async () => ref.current?.present());
    expect(screen.getByText('More actions')).toBeTruthy();
    expect(screen.queryByText(/unread in/)).toBeNull(); // no unread count in the sheet
    expect(announce).toHaveBeenCalledWith('More actions');
    announce.mockRestore();
  });

  it('runs the action when enabled', async () => {
    const { ref, onMarkAllRead } = await setup();
    await act(async () => ref.current?.present());
    await fireEvent.press(screen.getByLabelText('Mark all as read'));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);
  });

  it('is disabled with an explanation when nothing is unread', async () => {
    const { ref } = await setup(0);
    await act(async () => ref.current?.present());
    expect(screen.getByLabelText('Mark all as read').props.accessibilityState.disabled).toBe(true);
    expect(screen.getByText('Nothing unread in Service')).toBeTruthy();
  });

  it('closes on the Android back button and reports the dismissal', async () => {
    let backPress: (() => boolean | null | undefined) | undefined;
    const add = jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_event, handler) => {
        backPress = handler as () => boolean | null | undefined;
        return { remove: jest.fn() };
      });
    const { ref, onDismiss } = await setup();
    await act(async () => ref.current?.present());
    expect(backPress).toBeDefined();

    await act(async () => {
      expect(backPress?.()).toBe(true);
    });
    expect(screen.queryByText('More actions')).toBeNull();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    add.mockRestore();
  });
});
