import { emptySelection } from '../core/emptySelection';
import { setupScenario } from '../testing/seatScenarios';
import { realignSelection } from './realignSelection';
import { selectionForOptions } from './selectionForOptions';

/** When a draft is kept and when the choice owed gives the seat a new one. */
describe('realignSelection function', () => {
  it('keeps the picks when the draft is of the kind the choice stages', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();

    expect(realignSelection(options, selectionForOptions(options), state)).toBe(
      'keep',
    );
  }, 1000);

  it('gives a choice that stages picks its own empty draft when the seat holds none', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();

    expect(realignSelection(options, emptySelection(), state)).toStrictEqual(
      selectionForOptions(options),
    );
  }, 1000);

  it('keeps the draft when no choice is owed', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();

    expect(
      realignSelection(undefined, selectionForOptions(options), state),
    ).toBe('keep');
  }, 1000);
});
