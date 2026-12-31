import { useReadStore } from '../readStore';

const USER_A = 'user-a';
const USER_B = 'user-b';

function reset() {
  useReadStore.setState({ byUser: {} });
}

describe('useReadStore', () => {
  beforeEach(reset);

  it('marks a single notice read', () => {
    useReadStore.getState().markRead(USER_A, 'ntc_0001');
    expect(useReadStore.getState().byUser[USER_A]?.['ntc_0001']).toBeDefined();
  });

  it('markManyRead returns only the newly marked ids', () => {
    useReadStore.getState().markRead(USER_A, 'ntc_0001');
    const newly = useReadStore.getState().markManyRead(USER_A, ['ntc_0001', 'ntc_0002', 'ntc_0003']);
    expect(newly).toEqual(['ntc_0002', 'ntc_0003']); // ntc_0001 was already read
  });

  it('markManyRead returns an empty array when nothing is new', () => {
    useReadStore.getState().markManyRead(USER_A, ['ntc_0001']);
    expect(useReadStore.getState().markManyRead(USER_A, ['ntc_0001'])).toEqual([]);
  });

  it('unmarkMany removes only the given ids', () => {
    useReadStore.getState().markManyRead(USER_A, ['ntc_0001', 'ntc_0002']);
    useReadStore.getState().unmarkMany(USER_A, ['ntc_0001']);
    expect(useReadStore.getState().byUser[USER_A]?.['ntc_0001']).toBeUndefined();
    expect(useReadStore.getState().byUser[USER_A]?.['ntc_0002']).toBeDefined();
  });

  it('isolates read state per user', () => {
    useReadStore.getState().markRead(USER_A, 'ntc_0001');
    expect(useReadStore.getState().byUser[USER_B]?.['ntc_0001']).toBeUndefined();
    useReadStore.getState().markRead(USER_B, 'ntc_0009');
    expect(useReadStore.getState().byUser[USER_A]?.['ntc_0009']).toBeUndefined();
    expect(useReadStore.getState().byUser[USER_B]?.['ntc_0009']).toBeDefined();
  });
});
