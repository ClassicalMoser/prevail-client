import type {
  LegalPlayerChoiceOptionsFor,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import { rulesAccept } from '../../core/rulesAccept';
import { performRangedAttackScenario } from '../../testing/seatScenarios';
import { buildPerformRangedAttackSubmit } from './buildPerformRangedAttackSubmit';
import { handleRangedCellClick } from './handleRangedCellClick';
import { initialRangedSelection } from './initialSelection';

// The first target the rules offer; the scenario always offers one.
function firstTarget(
  options: LegalPlayerChoiceOptionsFor<'performRangedAttack'>,
): UnitWithPlacement {
  const [target] = options.targets;
  if (target === undefined) {
    throw new Error('The scenario offers no target');
  }
  return target;
}

describe('buildPerformRangedAttackSubmit function', () => {
  it('builds nothing while no target is chosen', () => {
    expect.hasAssertions();
    const { options } = performRangedAttackScenario();
    const event = buildPerformRangedAttackSubmit(
      options,
      initialRangedSelection(options),
    );

    expect(event).toBeUndefined();
  }, 1000);

  it('builds a shot at the clicked target that the rules accept', () => {
    expect.hasAssertions();
    const { state, options } = performRangedAttackScenario();
    const target = firstTarget(options);
    const aimed = handleRangedCellClick({
      coordinate: target.placement.coordinate,
      options,
      selection: initialRangedSelection(options),
      state,
    });
    const event = buildPerformRangedAttackSubmit(options, aimed.selection);

    expect(rulesAccept(event, state)).toBe(true);
  }, 1000);
});
