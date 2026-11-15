import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import {
  applyEffectsUntilChoice,
  createPlayableGame,
  createTestUnit,
} from '@classicalmoser/prevail-rules/testing';
import { legalOptionsForSeat } from '@selection';

/**
 * White, holding initiative, owes the deployment of two reserve units (§3.5),
 * with the options the rules give for it. Imported only by specs.
 */
function setupScenario(): {
  state: GameState;
  options: LegalPlayerChoiceOptions;
} {
  const game = createPlayableGame(
    [
      { coord: 'A-1', facing: 'south', player: 'white' },
      { coord: 'I-9', facing: 'north', player: 'black' },
    ],
    { initiative: 'white' },
  );
  const reached = applyEffectsUntilChoice({
    ...game,
    reservedUnits: [
      createTestUnit('white', { instanceNumber: 1 }),
      createTestUnit('white', { instanceNumber: 2 }),
    ],
  });
  const options = legalOptionsForSeat(reached.state, 'white');
  // The scenario is built to owe white a choice.
  if (options === undefined) {
    throw new Error('The scenario reached no choice');
  }
  return { state: reached.state, options };
}

export { setupScenario };
