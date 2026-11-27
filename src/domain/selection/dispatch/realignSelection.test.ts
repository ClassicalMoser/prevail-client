import { emptySelection } from '../core/emptySelection';
import { setupScenario } from '../testing/seatScenarios';
import { realignSelection } from './realignSelection';
import { selectionForOptions } from './selectionForOptions';

/** When a draft is kept and when the choice owed gives the seat a new one. */
describe('realignSelection function', () => {
  it('keeps the picks when the draft is of the kind the choice stages', () => {
    expect.hasAssertions();
    const { options } = setupScenario();

    expect(realignSelection(options, selectionForOptions(options))).toBe(
      'keep',
    );
  }, 1000);

  it('gives a choice that stages picks its own empty draft when the seat holds none', () => {
    expect.hasAssertions();
    const { options } = setupScenario();

    expect(realignSelection(options, emptySelection())).toStrictEqual(
      selectionForOptions(options),
    );
  }, 1000);

  it('keeps the draft when no choice is owed', () => {
    expect.hasAssertions();
    const { options } = setupScenario();

    expect(realignSelection(undefined, selectionForOptions(options))).toBe(
      'keep',
    );
  }, 1000);
});
