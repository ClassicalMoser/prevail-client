import { assignUnitSupportScenario } from '../../testing/seatScenarios';
import { supportFilledScenario } from '../../testing/supportDrafts';
import { initialSupportSelection } from './initialSelection';
import { unsupportedUnitCount } from './unitsWithoutSupport';

describe('unsupportedUnitCount function', () => {
  it('counts every unit before any is given a place', () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();

    const count = unsupportedUnitCount(
      options,
      initialSupportSelection(options),
      state,
    );

    expect(count).toBe(3);
  }, 1000);

  it('counts only the units the draft has not placed', () => {
    expect.hasAssertions();
    const { state, options, selection } = supportFilledScenario();

    const count = unsupportedUnitCount(options, selection, state);

    expect(count).toBe(1);
  }, 1000);

  it('counts nobody without a board to read', () => {
    expect.hasAssertions();
    const { options } = assignUnitSupportScenario();

    const count = unsupportedUnitCount(
      options,
      initialSupportSelection(options),
      undefined,
    );

    expect(count).toBe(0);
  }, 1000);
});
