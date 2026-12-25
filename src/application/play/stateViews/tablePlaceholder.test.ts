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

  it('says the seat waits for an opponent in a room nobody has joined', () => {
    expect.hasAssertions();

    expect(
      tablePlaceholder({
        hasGame: false,
        fault: undefined,
        status: 'open',
        awaitingOpponent: true,
      }),
    ).toBe(
      'Waiting for an opponent to join. Stay on this page: the room closes soon after you leave it.',
    );
  }, 1000);

  it('says a room that shut before anyone joined is not available', () => {
    expect.hasAssertions();

    expect(
      tablePlaceholder({
        hasGame: false,
        fault: undefined,
        status: 'refused',
        awaitingOpponent: true,
      }),
    ).toBe('This game is not available.');
  }, 1000);

  it('says nothing of waiting once the joined game is on the table', () => {
    expect.hasAssertions();

    expect(
      tablePlaceholder({
        hasGame: true,
        fault: undefined,
        status: 'open',
        awaitingOpponent: true,
      }),
    ).toBeUndefined();
  }, 1000);
});
