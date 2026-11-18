import { allUnitsPlacedScenario } from '../../testing/setupDrafts';
import { setupScenario } from '../../testing/seatScenarios';
import { handleSetupCellClick } from './handleSetupCellClick';
import { initialSetupSelection } from './initialSelection';

describe('handleSetupCellClick function', () => {
  it('a click leaves the draft as it was when deployment is not being staged', () => {
    expect.hasAssertions();
    const { options } = setupScenario();

    const result = handleSetupCellClick({
      coordinate: 'A-3',
      options,
      selection: { kind: 'idle' },
    });

    expect(result).toStrictEqual({ selection: { kind: 'idle' } });
  }, 1000);

  it('a click on a free deployment cell places the selected unit there and selects the next', () => {
    expect.hasAssertions();
    const { options } = setupScenario();
    const first = options.setupUnits.units[0];
    const second = options.setupUnits.units[1];

    const result = handleSetupCellClick({
      coordinate: 'A-3',
      options,
      selection: initialSetupSelection(options),
    });

    expect(result.selection).toStrictEqual({
      kind: 'setup',
      selectedUnit: second,
      unitPlacements: [
        { unit: first, placement: { coordinate: 'A-3', facing: 'south' } },
      ],
      awaitingCommander: false,
      commanderCoordinate: undefined,
    });
  }, 1000);

  it('a click on a cell outside the deployment zone leaves the draft as it was', () => {
    expect.hasAssertions();
    const { options } = setupScenario();
    const selection = initialSetupSelection(options);

    // I-5 lies at the black end of the board, outside white's belt.
    const result = handleSetupCellClick({
      coordinate: 'I-5',
      options,
      selection,
    });

    expect(result).toStrictEqual({ selection });
  }, 1000);

  it('a click on a placed unit lifts it so it can be set elsewhere', () => {
    expect.hasAssertions();
    const { options } = setupScenario();
    const first = options.setupUnits.units[0];
    // The first unit is set on A-3; the second is selected next.
    const placed = handleSetupCellClick({
      coordinate: 'A-3',
      options,
      selection: initialSetupSelection(options),
    });

    const result = handleSetupCellClick({
      coordinate: 'A-3',
      options,
      selection: placed.selection,
    });

    expect(result.selection).toStrictEqual({
      kind: 'setup',
      selectedUnit: first,
      unitPlacements: [],
      awaitingCommander: false,
      commanderCoordinate: undefined,
    });
  }, 1000);

  it('a click on a zone cell once every unit is down sends the deployment with the commander there', () => {
    expect.hasAssertions();
    const { options, selection } = allUnitsPlacedScenario();
    const [first, second] = options.setupUnits.units;

    const result = handleSetupCellClick({
      coordinate: 'A-3',
      options,
      selection,
    });

    expect(result.submit).toStrictEqual({
      eventType: 'playerChoice',
      choiceType: 'setupUnits',
      player: 'white',
      unitPlacements: [
        { unit: first, placement: { coordinate: 'A-3', facing: 'south' } },
        { unit: second, placement: { coordinate: 'A-4', facing: 'south' } },
      ],
      commanderCoordinate: 'A-3',
    });
  }, 1000);

  it('a click outside the zone once every unit is down sends nothing', () => {
    expect.hasAssertions();
    const { options, selection } = allUnitsPlacedScenario();

    const result = handleSetupCellClick({
      coordinate: 'I-5',
      options,
      selection,
    });

    expect(result).toStrictEqual({ selection });
  }, 1000);
});
