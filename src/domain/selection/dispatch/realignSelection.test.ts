import { emptySelection } from '../core/emptySelection';
import { initialMoveUnitSelection } from '../phases/move/initialSelection';
import { initialSetupSelection } from '../phases/setup/initialSelection';
import {
  chooseCardScenario,
  issueCommandScenario,
  moveUnitScenario,
  setupScenario,
} from '../testing/seatScenarios';
import { realignSelection } from './realignSelection';

/** When a draft is kept and when the choice owed gives the seat a new one. */
describe('realignSelection function', () => {
  it('keeps the picks when the draft is of the kind the choice stages', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();

    expect(
      realignSelection(options, initialSetupSelection(options), state),
    ).toBe('keep');
  }, 1000);

  it('gives a choice that stages picks its own empty draft when the seat holds none', () => {
    expect.hasAssertions();
    const { state, options } = moveUnitScenario();

    expect(realignSelection(options, emptySelection(), state)).toStrictEqual(
      initialMoveUnitSelection(),
    );
  }, 1000);

  it('replaces the draft of a passed choice with the one the new choice stages', () => {
    expect.hasAssertions();
    const setup = setupScenario();
    const { state, options } = moveUnitScenario();

    expect(
      realignSelection(options, initialSetupSelection(setup.options), state),
    ).toStrictEqual(initialMoveUnitSelection());
  }, 1000);

  it('takes up the first offered command for an order choice, as a reset does', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();
    const next = realignSelection(options, emptySelection(), state);

    expect(next === 'keep' ? 'keep' : next.kind).toBe('issueCommand');
  }, 1000);

  it('keeps the draft for a choice that stages nothing', () => {
    expect.hasAssertions();
    const { state, options } = chooseCardScenario();

    expect(realignSelection(options, emptySelection(), state)).toBe('keep');
  }, 1000);

  it('keeps the draft when no choice is owed', () => {
    expect.hasAssertions();

    expect(
      realignSelection(undefined, initialMoveUnitSelection(), undefined),
    ).toBe('keep');
  }, 1000);
});
