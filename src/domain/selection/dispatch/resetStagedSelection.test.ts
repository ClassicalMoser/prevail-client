import { handleCellClick } from './handleCellClick';
import { clickableUnitCoordinates } from './clickableUnitCoordinates';
import { resetStagedSelection } from './resetStagedSelection';
import { selectionForOptions } from './selectionForOptions';
import {
  chooseCardScenario,
  issueCommandScenario,
  moveUnitScenario,
  performRangedAttackScenario,
  setupScenario,
} from '../testing/seatScenarios';

describe('resetStagedSelection function', () => {
  it('rests at idle when no choice is owed to the seat', () => {
    expect.hasAssertions();

    expect(resetStagedSelection(undefined)).toStrictEqual({ kind: 'idle' });
  }, 1000);

  it('rests at idle for a choice made from a list of cards', () => {
    expect.hasAssertions();
    const { options } = chooseCardScenario();

    expect(resetStagedSelection(options)).toStrictEqual({
      kind: 'idle',
    });
  }, 1000);

  it('starts deployment with nothing placed and the first reserve unit selected', () => {
    expect.hasAssertions();
    const { options } = setupScenario();

    expect(resetStagedSelection(options)).toMatchObject({
      kind: 'setup',
      selectedUnit: options.setupUnits.units[0],
      unitPlacements: [],
      awaitingCommander: false,
    });
  }, 1000);

  it('starts a move with the commander left behind', () => {
    expect.hasAssertions();
    const { options } = moveUnitScenario();

    expect(resetStagedSelection(options)).toStrictEqual({
      kind: 'moveUnit',
      moveCommander: false,
    });
  }, 1000);

  it('starts an aim with the named shooter, no target, and every target legal', () => {
    expect.hasAssertions();
    const { state, options } = performRangedAttackScenario();

    const selection = resetStagedSelection(options);

    expect([
      selection,
      clickableUnitCoordinates(options, selection, state),
    ]).toMatchObject([
      {
        kind: 'performRangedAttack',
        shooter: { placement: { coordinate: 'E-5' } },
        targetUnit: undefined,
        supportingUnits: [],
      },
      ['C-7'],
    ]);
  }, 1000);

  it('stages the command of the card in play when an order is owed, with nothing picked', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();

    const selection = resetStagedSelection(options);

    expect([
      selection,
      clickableUnitCoordinates(options, selection, state),
    ]).toMatchObject([
      {
        kind: 'issueCommands',
        command: { size: 'units', type: 'movement' },
        units: [],
      },
      ['E-5'],
    ]);
  }, 1000);

  it('drops the picks already made on an order', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();
    // The player picks the unit on E-5, then the options arrive again.
    const picked = handleCellClick({
      coordinate: 'E-5',
      options,
      selection: selectionForOptions(options),
      state,
    });

    expect(picked.selection).toMatchObject({ units: [expect.anything()] });
    expect(resetStagedSelection(options)).toMatchObject({
      kind: 'issueCommands',
      units: [],
    });
  }, 1000);
});
