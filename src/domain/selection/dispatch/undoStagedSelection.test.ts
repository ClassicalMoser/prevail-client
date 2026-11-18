import { handleCellClick } from './handleCellClick';
import { selectionForOptions } from './selectionForOptions';
import { undoStagedSelection } from './undoStagedSelection';
import { supportFilledScenario } from '../testing/supportDrafts';
import {
  issueCommandScenario,
  moveUnitScenario,
  performRangedAttackScenario,
  routDiscardCardIds,
  routDiscardScenario,
  setupScenario,
} from '../testing/seatScenarios';
import { allUnitsPlacedScenario } from '../testing/setupDrafts';

describe('undoStagedSelection function', () => {
  it('leaves the draft as it was when no choice is owed to the seat', () => {
    expect.hasAssertions();
    const { state } = setupScenario();

    const result = undoStagedSelection({ kind: 'idle' }, undefined, state);

    expect(result).toStrictEqual({ kind: 'idle' });
  }, 1000);

  it('takes back the last unit placed in deployment and selects it again', () => {
    expect.hasAssertions();
    const { state, options, selection } = allUnitsPlacedScenario();
    const second = options.setupUnits.units[1];

    const result = undoStagedSelection(selection, options, state);

    // The second unit leaves A-4 and waits to be placed; the first stays on A-3.
    expect(result).toMatchObject({
      kind: 'setup',
      selectedUnit: second,
      awaitingCommander: false,
      unitPlacements: [{ placement: { coordinate: 'A-3' } }],
    });
  }, 1000);

  it('leaves a deployment with nothing placed as it was', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    const selection = selectionForOptions(options);

    expect(undoStagedSelection(selection, options, state)).toStrictEqual(
      selection,
    );
  }, 1000);

  it('clears every unit picked for an order and keeps the command', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();
    // The player picks the unit on E-5 for the order.
    const picked = handleCellClick({
      coordinate: 'E-5',
      options,
      selection: selectionForOptions(options),
      state,
    });

    const result = undoStagedSelection(picked.selection, options, state);

    expect(result).toMatchObject({
      kind: 'issueCommand',
      command: { size: 'units', type: 'movement' },
      units: [],
    });
  }, 1000);

  it('clears the target of a shot but keeps the shooter named', () => {
    expect.hasAssertions();
    const { state, options } = performRangedAttackScenario();
    // The player aims at the unit on C-7.
    const aimed = handleCellClick({
      coordinate: 'C-7',
      options,
      selection: selectionForOptions(options),
      state,
    });

    const result = undoStagedSelection(aimed.selection, options, state);

    expect(result).toMatchObject({
      kind: 'performRangedAttack',
      shooter: { placement: { coordinate: 'E-5' } },
      targetUnit: undefined,
      supportingUnits: [],
    });
  }, 1000);

  it('drops only the ride of a move, never the unit or the path', () => {
    expect.hasAssertions();
    const { state, options } = moveUnitScenario();

    const result = undoStagedSelection(
      { kind: 'moveUnit', moveCommander: true },
      options,
      state,
    );

    expect(result).toStrictEqual({ kind: 'moveUnit', moveCommander: false });
  }, 1000);

  it('takes back the unit most recently given a place of support', () => {
    expect.hasAssertions();
    const { state, options, selection } = supportFilledScenario();

    const result = undoStagedSelection(selection, options, state);

    // The unit on E-6 was given its place last, so it loses it; E-5 keeps its.
    expect(result).toMatchObject({
      kind: 'assignUnitSupport',
      assignments: [
        {
          unitSupport: { supportType: 'generic', count: 2 },
          units: [{ instanceNumber: 1 }],
        },
      ],
    });
  }, 1000);

  it('takes back every card picked for a rout at once', () => {
    expect.hasAssertions();
    const { state, options } = routDiscardScenario();

    const result = undoStagedSelection(
      {
        kind: 'routDiscard',
        selectedCardIds: [routDiscardCardIds(options).first],
      },
      options,
      state,
    );

    expect(result).toStrictEqual({ kind: 'routDiscard', selectedCardIds: [] });
  }, 1000);
});
