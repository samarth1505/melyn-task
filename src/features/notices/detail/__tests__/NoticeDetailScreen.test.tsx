import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { useSessionStore } from '@/features/auth/state/sessionStore';
import type { Notice } from '@/features/notices/model/types';
import { useReadStore } from '@/features/notices/state/readStore';
import { NetworkError, NotFoundError } from '@/shared/errors/errors';

const mockGetNotice = jest.fn();
jest.mock('@/features/notices/api', () => ({
  noticesApi: { getNotice: (id: string) => mockGetNotice(id) },
}));

const mockReplace = jest.fn();
const mockBack = jest.fn();
const mockCanGoBack = jest.fn(() => true);
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, back: mockBack, canGoBack: mockCanGoBack }),
}));

// eslint-disable-next-line import/first -- must follow jest.mock() above.
import { NoticeDetailScreen } from '../NoticeDetailScreen';

const USER = 'user-detail-test';

function makeNotice(over: Partial<Notice> = {}): Notice {
  return {
    id: 'ntc_0001',
    title: 'Boil-water advisory',
    body: 'Please boil water for at least one minute before use.',
    category: 'emergency',
    priority: 'high',
    department: 'Public Works',
    publishedAt: '2026-12-20T00:00:00Z',
    expiresAt: null,
    imageUrl: null,
    isExpired: false,
    ...over,
  };
}

// render() resolves asynchronously here (React 19 concurrent root), so callers await it.
function renderScreen(id: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return render(<NoticeDetailScreen id={id} />, { wrapper });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockCanGoBack.mockReturnValue(true);
  useReadStore.setState({ byUser: {} });
  useSessionStore.setState({
    session: { userId: USER, phoneLast4: '0123', signedInAt: '2026-12-31T00:00:00Z' },
  });
});

describe('NoticeDetailScreen', () => {
  it('shows a loading skeleton on a cache miss', async () => {
    mockGetNotice.mockReturnValue(new Promise(() => {})); // never resolves
    const { getByLabelText } = await renderScreen('ntc_0001');
    expect(getByLabelText('Loading notice')).toBeTruthy();
  });

  it('renders the loaded notice and marks it read', async () => {
    mockGetNotice.mockResolvedValue(makeNotice());
    const { findByText, getByText } = await renderScreen('ntc_0001');

    await findByText('Boil-water advisory');
    expect(getByText('High priority')).toBeTruthy();
    expect(getByText(/Public Works/)).toBeTruthy();
    await waitFor(() => expect(useReadStore.getState().byUser[USER]?.['ntc_0001']).toBeDefined());
  });

  it('shows the Expired tag for an expired notice', async () => {
    mockGetNotice.mockResolvedValue(makeNotice({ isExpired: true, priority: 'normal' }));
    const { findByText, getByText, queryByText } = await renderScreen('ntc_0001');
    await findByText('Boil-water advisory');
    expect(getByText('Expired')).toBeTruthy();
    expect(queryByText('High priority')).toBeNull();
  });

  it('shows the empty-body copy when the body is blank', async () => {
    mockGetNotice.mockResolvedValue(makeNotice({ id: 'ntc_0008', body: '' }));
    const { findByText } = await renderScreen('ntc_0008');
    await findByText('No further details provided.');
  });

  it('shows a NotFound state with Back for a missing notice', async () => {
    mockGetNotice.mockRejectedValue(new NotFoundError());
    const { findByText, getByText } = await renderScreen('ntc_0020');
    await findByText("This notice isn't available");
    fireEvent.press(getByText('Back'));
    expect(mockBack).toHaveBeenCalled();
  });

  it('replaces to the list when Back has no history (cold deep link)', async () => {
    mockCanGoBack.mockReturnValue(false);
    mockGetNotice.mockRejectedValue(new NotFoundError());
    const { findByText, getByText } = await renderScreen('ntc_0020');
    await findByText("This notice isn't available");
    fireEvent.press(getByText('Back'));
    expect(mockReplace).toHaveBeenCalledWith('/');
  });

  it('shows an error state with Retry on a network failure', async () => {
    mockGetNotice.mockRejectedValueOnce(new NetworkError());
    const { findByText, getByText } = await renderScreen('ntc_0001');
    await findByText("Couldn't load this notice");

    mockGetNotice.mockResolvedValueOnce(makeNotice());
    fireEvent.press(getByText('Try again'));
    await findByText('Boil-water advisory');
  });

  it('renders the image box and falls back to "Image unavailable" on error', async () => {
    mockGetNotice.mockResolvedValue(makeNotice({ imageUrl: 'https://example.invalid/broken.jpg' }));
    const { findByLabelText, findByText } = await renderScreen('ntc_0016');
    const image = await findByLabelText('Boil-water advisory');
    // expo-image's onError wrapper reads event.nativeEvent, so supply a payload.
    fireEvent(image, 'error', { nativeEvent: { error: 'load failed' } });
    expect(await findByText('Image unavailable')).toBeTruthy();
  });

  it('shimmers the image box while loading, and stops once the image has loaded', async () => {
    mockGetNotice.mockResolvedValue(makeNotice({ imageUrl: 'https://example.com/ok.jpg' }));
    const { findByLabelText, queryByTestId } = await renderScreen('ntc_0001');
    const image = await findByLabelText('Boil-water advisory');
    expect(queryByTestId('image-shimmer', { includeHiddenElements: true })).toBeTruthy();

    await fireEvent(image, 'load', { nativeEvent: { source: { width: 10, height: 10 } } });
    await waitFor(() =>
      expect(queryByTestId('image-shimmer', { includeHiddenElements: true })).toBeNull(),
    );
  });

  it('stops the shimmer when the image fails', async () => {
    mockGetNotice.mockResolvedValue(makeNotice({ imageUrl: 'https://example.invalid/broken.jpg' }));
    const { findByLabelText, findByText, queryByTestId } = await renderScreen('ntc_0016');
    fireEvent(await findByLabelText('Boil-water advisory'), 'error', {
      nativeEvent: { error: 'load failed' },
    });
    await findByText('Image unavailable');
    expect(queryByTestId('image-shimmer', { includeHiddenElements: true })).toBeNull();
  });
});
