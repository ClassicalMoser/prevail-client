import { assignUnitSupportScenario } from '../../testing/seatScenarios';
import { supportFilledScenario } from '../../testing/supportDrafts';
import { buildAssignUnitSupportSubmit } from './buildAssignUnitSupportSubmit';
import { rulesAccept } from '../../core/rulesAccept';
import { handleSupportCellClick } from './handleSupportCellClick';
import { initialSupportSelection } from './initialSelection';

describe('rulesAccept function on a support assignment', () => {
  it('refuses while a place is empty and a unit could still fill it', () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();
    const event = buildAssignUnitSupportSubmit(
      options,
      initialSupportSelection(options),
    );

    expect(rulesAccept(event, state)).toBe(false);
  }, 1000);

  it('accepts once every place is filled, though a unit goes without', () => {
    expect.hasAssertions();
    const { state, options, selection } = supportFilledScenario();
    const event = buildAssignUnitSupportSubmit(options, selection);

    expect(rulesAccept(event, state)).toBe(true);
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

  it('builds a half-filled assignment, which the rules then refuse', () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();
    // One of two places filled: a unit could still fill the other.
    const half = handleSupportCellClick({
      coordinate: 'E-5',
      options,
      selection: initialSupportSelection(options),
      state,
    });
    const event = buildAssignUnitSupportSubmit(options, half.selection);

    expect(rulesAccept(event, state)).toBe(false);
  }, 1000);
});
