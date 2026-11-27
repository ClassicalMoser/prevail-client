import {
  chooseCardScenario,
  commitToMovementScenario,
} from '../../testing/seatScenarios';
import { commitRefuseEvent } from './commitRefuseEvent';

describe('commitRefuseEvent function', () => {
  it('is the event that commits no card when a commitment is owed', () => {
    expect.hasAssertions();
    const { options } = commitToMovementScenario();

    expect(commitRefuseEvent(options)).toStrictEqual({
      eventType: 'playerChoice',
      choiceType: 'commitToMovement',
      player: 'black',
      committedCard: 'none',
    });
  }, 1000);

  it('is nothing when the choice is not a commitment', () => {
    expect.hasAssertions();
    const { options } = chooseCardScenario();

    expect(commitRefuseEvent(options)).toBeUndefined();
  }, 1000);

  it('is nothing when no choice is owed to the seat', () => {
    expect.hasAssertions();

    expect(commitRefuseEvent(undefined)).toBeUndefined();
  }, 1000);
});
