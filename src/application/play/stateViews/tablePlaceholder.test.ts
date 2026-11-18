import { tablePlaceholder } from './tablePlaceholder';

describe('tablePlaceholder function', () => {
  it('says nothing once a game is on the table, whatever the socket does', () => {
    expect.hasAssertions();

    expect(
      tablePlaceholder({ hasGame: true, fault: 'unreadable', status: 'error' }),
    ).toBeUndefined();
  }, 1000);

  it('gives the server’s own words for a fault before a game arrives', () => {
    expect.hasAssertions();

    expect(
      tablePlaceholder({
        hasGame: false,
        fault: 'Unreadable.',
        status: 'open',
      }),
    ).toBe('Unreadable.');
  }, 1000);

  it('says the game is not available when the socket is refused first', () => {
    expect.hasAssertions();

    expect(
      tablePlaceholder({ hasGame: false, fault: undefined, status: 'refused' }),
    ).toBe('This game is not available.');
  }, 1000);

  it('says the game is loading while the socket connects', () => {
    expect.hasAssertions();

    expect(
      tablePlaceholder({
        hasGame: false,
        fault: undefined,
        status: 'connecting',
      }),
    ).toBe('Loading game…');
  }, 1000);
});
