import { commitToMovementScenario } from '../../testing/seatScenarios';
import { itemsForCommit } from './itemsForCommit';

describe('itemsForCommit function', () => {
  it('offers a button for each card black may commit and one to commit none', () => {
    expect.hasAssertions();
    const { options } = commitToMovementScenario();

    const items = itemsForCommit(options);

    // Black's Speed card and Flexibility card may be committed for a move; its
    // Defense card may not. Declining is always offered (§8.3).
    expect(items.map((item) => item.label)).toStrictEqual([
      'Swift',
      'Supple',
      "Don't commit",
    ]);
  }, 1000);

  it('keys the decline button by the choice it declines', () => {
    expect.hasAssertions();
    const { options } = commitToMovementScenario();

    const decline = itemsForCommit(options).find(
      (item) => item.label === "Don't commit",
    );

    expect(decline?.id).toBe('commit-refuse-commitToMovement');
    expect(decline?.event).toMatchObject({
      choiceType: 'commitToMovement',
      player: 'black',
      committedCard: 'none',
    });
  }, 1000);
});
