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
