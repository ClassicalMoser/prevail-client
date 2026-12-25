import { seatSearch } from './seatSearch';

describe('seatSearch function', () => {
  it('keeps the mark that the seat was opened on a room', () => {
    expect.hasAssertions();

    expect(seatSearch({ room: true })).toStrictEqual({ room: true });
  }, 1000);

  it('reads an address with no search as a seat at a game', () => {
    expect.hasAssertions();

    expect(seatSearch({})).toStrictEqual({});
  }, 1000);

  it('drops any other value, and any other key', () => {
    expect.hasAssertions();

    expect(seatSearch({ room: 'yes', other: 1 })).toStrictEqual({});
  }, 1000);
});
