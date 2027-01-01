import { AccessibilityInfo } from 'react-native';
import { toast as sonner } from 'sonner-native';

import { toast } from '../toast';

jest.mock('sonner-native', () => {
  const fn = Object.assign(jest.fn(), {
    success: jest.fn(),
    error: jest.fn(),
    dismiss: jest.fn(),
  });
  return { toast: fn };
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});

describe('toast accessibility (F-7)', () => {
  it('announces the message and mentions the action', () => {
    toast.success('Marked 3 as read', { action: { label: 'Undo', onPress: jest.fn() } });
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
      'Marked 3 as read. Undo available',
    );
    expect(sonner.success).toHaveBeenCalledTimes(1);
  });

  it('announces just the message when there is no action', () => {
    toast.error('Something failed');
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('Something failed');
    expect(sonner.error).toHaveBeenCalledTimes(1);
  });
});

describe('toast duration with a screen reader (CR-FIX-1)', () => {
  /** Loads a fresh copy of the wrapper with the screen-reader setting stubbed. */
  async function loadToast(screenReaderOn: boolean) {
    jest.resetModules();
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(screenReaderOn);
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({ remove: jest.fn() });
    /* eslint-disable @typescript-eslint/no-require-imports -- fresh modules after resetModules. */
    const fresh = require('../toast') as typeof import('../toast');
    const sonnerFresh = (require('sonner-native') as { toast: { success: jest.Mock } }).toast;
    /* eslint-enable @typescript-eslint/no-require-imports */
    await Promise.resolve(); // let isScreenReaderEnabled() settle
    return { toast: fresh.toast, sonner: sonnerFresh, ms: fresh.SCREEN_READER_ACTION_DURATION_MS };
  }

  const action = { label: 'Undo', onPress: jest.fn() };

  it('keeps an action toast up ~10 s while a screen reader is on', async () => {
    const { toast: t, sonner: s, ms } = await loadToast(true);
    t.success('Marked 3 as read', { action });
    expect(ms).toBe(10_000);
    expect(s.success).toHaveBeenCalledWith(
      'Marked 3 as read',
      expect.objectContaining({ duration: 10_000 }),
    );
  });

  it('leaves the library default without a screen reader, without an action, or with an explicit duration', async () => {
    const off = await loadToast(false);
    off.toast.success('Marked 3 as read', { action });
    expect(off.sonner.success.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({ duration: undefined }),
    );

    const on = await loadToast(true);
    on.toast.success('Saved');
    expect(on.sonner.success.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({ duration: undefined }),
    );
    on.toast.success('Marked', { action, duration: 2000 });
    expect(on.sonner.success.mock.calls[1]?.[1]).toEqual(
      expect.objectContaining({ duration: 2000 }),
    );
  });
});
