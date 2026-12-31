import { readStore } from '../readStore';

const USER_A = 'user-a';
const USER_B = 'user-b';

function reset() {
  readStore.setState({ byUser: {} });
}

describe('readStore', () => {
  beforeEach(reset);

  it('marks a single notice read', () => {
    readStore.getState().markRead(USER_A, 'ntc_0001');
    expect(readStore.getState().byUser[USER_A]?.['ntc_0001']).toBeDefined();
  });

  it('markManyRead returns only the newly marked ids', () => {
    readStore.getState().markRead(USER_A, 'ntc_0001');
    const newly = readStore.getState().markManyRead(USER_A, ['ntc_0001', 'ntc_0002', 'ntc_0003']);
    expect(newly).toEqual(['ntc_0002', 'ntc_0003']); // ntc_0001 was already read
  });

  it('markManyRead returns an empty array when nothing is new', () => {
    readStore.getState().markManyRead(USER_A, ['ntc_0001']);
    expect(readStore.getState().markManyRead(USER_A, ['ntc_0001'])).toEqual([]);
  });

  it('unmarkMany removes only the given ids', () => {
    readStore.getState().markManyRead(USER_A, ['ntc_0001', 'ntc_0002']);
    readStore.getState().unmarkMany(USER_A, ['ntc_0001']);
    expect(readStore.getState().byUser[USER_A]?.['ntc_0001']).toBeUndefined();
    expect(readStore.getState().byUser[USER_A]?.['ntc_0002']).toBeDefined();
  });

  it('isolates read state per user', () => {
    readStore.getState().markRead(USER_A, 'ntc_0001');
    expect(readStore.getState().byUser[USER_B]?.['ntc_0001']).toBeUndefined();
    readStore.getState().markRead(USER_B, 'ntc_0009');
    expect(readStore.getState().byUser[USER_A]?.['ntc_0009']).toBeUndefined();
    expect(readStore.getState().byUser[USER_B]?.['ntc_0009']).toBeDefined();
  });
});
