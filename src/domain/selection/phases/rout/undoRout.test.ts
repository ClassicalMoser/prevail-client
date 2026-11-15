import { undoRout } from './undoRout';

describe('undoRout function', () => {
  it('takes back every card picked at once, not one at a time', () => {
    expect.hasAssertions();

    expect(undoRout()).toStrictEqual({
      kind: 'routDiscard',
      selectedCardIds: [],
    });
  }, 1000);
});
