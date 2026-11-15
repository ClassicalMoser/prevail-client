import { assignUnitSupportScenario } from '../../testing/seatScenarios';
import { supportFilledScenario } from '../../testing/supportDrafts';
import { buildAssignUnitSupportSubmit } from './buildAssignUnitSupportSubmit';
import { canConfirmAssignUnitSupport } from './canConfirmAssignUnitSupport';
import { handleSupportCellClick } from './handleSupportCellClick';
import { initialSupportSelection } from './initialSelection';

describe('canConfirmAssignUnitSupport function', () => {
  it('is false while a place is empty and a unit could still fill it', () => {
    expect.hasAssertions();
    const { options } = assignUnitSupportScenario();

    expect(
      canConfirmAssignUnitSupport(initialSupportSelection(options), options),
    ).toBe(false);
  }, 1000);

  it('is true once every place is filled, though a unit goes without', () => {
    expect.hasAssertions();
    const { options, selection } = supportFilledScenario();

    expect(canConfirmAssignUnitSupport(selection, options)).toBe(true);
  }, 1000);

  it('is false when no support is owed to the seat', () => {
    expect.hasAssertions();
    const { selection } = supportFilledScenario();

    expect(canConfirmAssignUnitSupport(selection, undefined)).toBe(false);
  }, 1000);
});

describe('buildAssignUnitSupportSubmit function', () => {
  it('sends each unit with the place it fills once the assignment is complete', () => {
    expect.hasAssertions();
    const { options, selection } = supportFilledScenario();

    expect(buildAssignUnitSupportSubmit(options, selection)).toMatchObject({
      eventType: 'playerChoice',
      choiceType: 'assignUnitSupport',
      player: 'white',
      assignments: [
        {
          unitSupport: { supportType: 'generic', count: 2 },
          unit: { instanceNumber: 1 },
        },
        {
          unitSupport: { supportType: 'generic', count: 2 },
          unit: { instanceNumber: 2 },
        },
      ],
    });
  }, 1000);

  it('sends nothing while the assignment is not complete', () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();
    // One of two places filled: a unit could still fill the other.
    const half = handleSupportCellClick({
      coordinate: 'E-5',
      options,
      selection: initialSupportSelection(options),
      state,
    });

    expect(
      buildAssignUnitSupportSubmit(options, half.selection),
    ).toBeUndefined();
  }, 1000);
});
