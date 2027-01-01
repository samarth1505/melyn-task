import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { useSessionStore } from '@/features/auth/state/sessionStore';
import { useDevSettingsStore } from '@/shared/config/devSettingsStore';
import { ErrorFallback } from '@/shared/ui/ErrorFallback';

import { StatsScreen } from '../screens/StatsScreen';
import { useMetricsStore } from '../state/metricsStore';

jest.mock('react-native-safe-area-context', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory must use require.
  SafeAreaView: require('react-native').View,
}));

beforeEach(() => {
  useMetricsStore.getState().reset();
  useDevSettingsStore.setState({ failuresEnabled: true });
});

describe('StatsScreen', () => {
  it('ends with a full-width Log out that only signs out', async () => {
    useSessionStore.setState({
      session: { userId: 'u1', phoneLast4: '0123', signedInAt: '2026-12-31T00:00:00Z' },
    });
    await render(<StatsScreen />);
    const buttons = screen.getAllByRole('button');
    // Last element on the page, below the Developer section.
    expect(buttons[buttons.length - 1]).toBe(screen.getByRole('button', { name: 'Log out' }));
    expect(screen.getByText('Developer')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Log out' }));
    expect(useSessionStore.getState().session).toBeNull();
  });

  it('shows live metrics and resets them', async () => {
    await render(<StatsScreen />);
    expect(screen.getByLabelText('Requests: 0')).toBeTruthy();
    expect(screen.getByLabelText('Last successful sync: Never')).toBeTruthy();

    await act(async () => {
      useMetricsStore.getState().record('success', 400);
      useMetricsStore.getState().record('failure', 600);
    });
    expect(screen.getByLabelText('Requests: 2')).toBeTruthy();
    expect(screen.getByLabelText('Failure rate: 50%')).toBeTruthy();
    expect(screen.getByLabelText('Average latency: 500 ms')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Reset metrics' }));
    expect(screen.getByLabelText('Requests: 0')).toBeTruthy();
  });

  it('toggles the failure simulation', async () => {
    await render(<StatsScreen />);
    await fireEvent.press(screen.getByRole('switch', { name: 'Simulate failures' }));
    expect(useDevSettingsStore.getState().failuresEnabled).toBe(false);
  });

  it('throws during render on long-press of the version label', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await render(<StatsScreen />);
    const label = screen.getByLabelText(/^App version/);
    await expect(fireEvent(label, 'longPress')).rejects.toThrow('Test error');
    spy.mockRestore();
  });
});

describe('ErrorFallback', () => {
  it('shows friendly copy and calls retry', async () => {
    const retry = jest.fn(() => Promise.resolve());
    await render(<ErrorFallback error={new Error('secret internals')} retry={retry} />);
    expect(screen.queryByText(/secret internals/)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
