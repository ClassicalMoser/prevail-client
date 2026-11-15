import { assignUnitSupportScenario } from '../../testing/seatScenarios';
import { supportFilledScenario } from '../../testing/supportDrafts';
import { handleSupportCellClick } from './handleSupportCellClick';
import { initialSupportSelection } from './initialSelection';

/**
 * White's hand pays two places of generic support, and three white units
 * stand on E-5, E-6 and E-7 (§10.4).
 */
describe('handleSupportCellClick function', () => {
  it('a click on a unit gives it a place of the active support', () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();

    const result = handleSupportCellClick({
      coordinate: 'E-5',
      options,
      selection: initialSupportSelection(options),
      state,
    });

    expect(result.selection).toMatchObject({
      kind: 'assignUnitSupport',
      assignments: [
        {
          unitSupport: { supportType: 'generic', count: 2 },
          units: [{ playerSide: 'white', instanceNumber: 1 }],
        },
      ],
    });
  }, 1000);

  it('a click on a unit that holds a place takes it out again', () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();
    const placed = handleSupportCellClick({
      coordinate: 'E-5',
      options,
      selection: initialSupportSelection(options),
      state,
    });

    const result = handleSupportCellClick({
      coordinate: 'E-5',
      options,
      selection: placed.selection,
      state,
    });

    expect(result.selection).toMatchObject({
      kind: 'assignUnitSupport',
      assignments: [],
    });
  }, 1000);

  it('a click on a third unit is refused once both places are filled', () => {
    expect.hasAssertions();
    const { state, options, selection } = supportFilledScenario();

    const result = handleSupportCellClick({
      coordinate: 'E-7',
      options,
      selection,
      state,
    });

    expect(result).toStrictEqual({ selection });
  }, 1000);

  it("a click on the enemy's unit leaves the draft as it was", () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();
    const selection = initialSupportSelection(options);

    // Black's unit stands on A-1; support is white's to give.
    const result = handleSupportCellClick({
      coordinate: 'A-1',
      options,
      selection,
      state,
    });

    expect(result).toStrictEqual({ selection });
  }, 1000);

  it('a click on an empty cell leaves the draft as it was', () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();
    const selection = initialSupportSelection(options);

    const result = handleSupportCellClick({
      coordinate: 'C-3',
      options,
      selection,
      state,
    });

    expect(result).toStrictEqual({ selection });
  }, 1000);
});
