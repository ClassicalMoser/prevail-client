import { seatCommitmentSideLabel } from './seatCommitmentSideLabel';

/** Melee rail names the human seat as you and the other seat as the opponent. */
describe('seat commitment side label', () => {
  it('names your side as you', () => {
    expect.hasAssertions();
    const label = seatCommitmentSideLabel('white', 'you');

    expect(label).toBe('You (White)');
  }, 1000);

  it('names the other side as the opponent', () => {
    expect.hasAssertions();
    const label = seatCommitmentSideLabel('white', 'opponent');

    expect(label).toBe('Opponent (Black)');
  }, 1000);

  it('names the other side when you are black', () => {
    expect.hasAssertions();
    const label = seatCommitmentSideLabel('black', 'opponent');

    expect(label).toBe('Opponent (White)');
  }, 1000);
});
