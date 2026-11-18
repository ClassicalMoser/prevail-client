import { setupScenario } from '../../testing/seatScenarios';
import { handleSetupFacingClick } from './handleSetupFacingClick';
import { initialSetupSelection } from './initialSelection';
import { selectSetupUnit } from './selectSetupUnit';

// The scenario's reserve with a third unit, so the army holds one unit of
// another type and two of the scenario's own type, listed in that order.
function mixedTypesScenario(): ReturnType<typeof setupScenario> {
  const { state, options } = setupScenario();
  const [first, second] = options.setupUnits.units;
  const other = {
    ...first,
    unitType: { ...first.unitType, id: 'other-type' },
  };
  const third = { ...second, instanceNumber: 3 };
  const units = [other, first, third];
  const mixed = { ...options, setupUnits: { ...options.setupUnits, units } };
  return { state, options: mixed };
}

describe('handleSetupFacingClick function', () => {
  it('a click on a facing arrow sets the selected unit on that cell facing that way', () => {
    expect.hasAssertions();
    const { options } = setupScenario();
    const first = options.setupUnits.units[0];

    const result = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'east',
      options,
      selection: initialSetupSelection(options),
    });

    expect(result.selection).toMatchObject({
      kind: 'setup',
      unitPlacements: [
        { unit: first, placement: { coordinate: 'A-3', facing: 'east' } },
      ],
    });
  }, 1000);

  it('a click on an arrow of a cell outside the deployment zone places nothing', () => {
    expect.hasAssertions();
    const { options } = setupScenario();
    const selection = initialSetupSelection(options);

    const result = handleSetupFacingClick({
      coordinate: 'I-5',
      facing: 'east',
      options,
      selection,
    });

    expect(result).toStrictEqual({ selection });
  }, 1000);

  it('a click on an arrow of a cell that already holds a unit places nothing', () => {
    expect.hasAssertions();
    const { options } = setupScenario();
    const placed = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'east',
      options,
      selection: initialSetupSelection(options),
    });

    // The second unit is selected, but A-3 is taken.
    const result = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'west',
      options,
      selection: placed.selection,
    });

    expect(result).toStrictEqual({ selection: placed.selection });
  }, 1000);

  it('a click on an arrow leaves the draft as it was when deployment is not being staged', () => {
    expect.hasAssertions();
    const { options } = setupScenario();

    const result = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'east',
      options,
      selection: { kind: 'idle' },
    });

    expect(result).toStrictEqual({ selection: { kind: 'idle' } });
  }, 1000);

  it('after a placement the next unit is another of the type the player chose', () => {
    expect.hasAssertions();
    const { options } = mixedTypesScenario();
    const [, chosen, sameType] = options.setupUnits.units;
    const selection = selectSetupUnit(initialSetupSelection(options), chosen);

    const result = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'east',
      options,
      selection,
    });

    expect(result.selection).toMatchObject({ selectedUnit: sameType });
  }, 1000);

  it('when the chosen type is all down the next unit is the first not yet placed', () => {
    expect.hasAssertions();
    const { options } = mixedTypesScenario();
    const [other, chosen, sameType] = options.setupUnits.units;
    const afterFirst = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'east',
      options,
      selection: selectSetupUnit(initialSetupSelection(options), chosen),
    });

    const result = handleSetupFacingClick({
      coordinate: 'A-4',
      facing: 'east',
      options,
      selection: selectSetupUnit(afterFirst.selection, sameType),
    });

    expect(result.selection).toMatchObject({ selectedUnit: other });
  }, 1000);
});
