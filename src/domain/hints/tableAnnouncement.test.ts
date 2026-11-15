import { tableAnnouncement } from './tableAnnouncement';

/** A table in Round 3's Issue commands, nothing amiss, the seat to act. */
const calm = {
  hasGame: true,
  roundNumber: 3,
  phaseLabel: 'Issue commands',
  outcome: { status: 'ongoing' } as const,
  fault: undefined,
  rejection: undefined,
  turn: 'Your turn: Issue command.',
};

describe('tableAnnouncement function', () => {
  it('says the round, the phase and whose move it is', () => {
    expect.hasAssertions();
    const text = tableAnnouncement(calm);

    expect(text).toBe('Round 3, Issue commands. Your turn: Issue command.');
  }, 1000);

  it('says nothing before a game is on the table', () => {
    expect.hasAssertions();
    const text = tableAnnouncement({
      ...calm,
      hasGame: false,
      roundNumber: undefined,
      phaseLabel: '—',
    });

    expect(text).toBe('');
  }, 1000);

  it('gives the server’s reason when it refuses a choice', () => {
    expect.hasAssertions();
    const text = tableAnnouncement({
      ...calm,
      rejection: 'Choice rejected. That unit already moved.',
    });

    expect(text).toBe('Choice rejected. That unit already moved.');
  }, 1000);

  it('says a stream fault ahead of a refusal', () => {
    expect.hasAssertions();
    const text = tableAnnouncement({
      ...calm,
      fault: 'The server sent a game state this client cannot read.',
      rejection: 'Choice rejected. Not connected.',
    });

    expect(text).toBe(
      'Connection problem. The server sent a game state this client cannot read.',
    );
  }, 1000);

  it('names the winner when the game ends', () => {
    expect.hasAssertions();
    const text = tableAnnouncement({
      ...calm,
      outcome: { status: 'finished', winner: 'black' },
    });

    expect(text).toBe('Game over. Black wins this match.');
  }, 1000);
});
