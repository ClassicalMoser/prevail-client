import { handleCellClick } from './handleCellClick';
import { selectionForOptions } from './selectionForOptions';
import {
  chooseCardScenario,
  chooseMovingUnitScenario,
  chooseShooterScenario,
  issueCommandScenario,
  moveCommanderScenario,
  moveUnitScenario,
  performRangedAttackScenario,
  setupScenario,
} from '../testing/seatScenarios';

/**
 * Each case plays the rules engine to a real choice, takes the draft the seat
 * would hold there (`selectionForOptions`), and clicks a cell. The legal
 * options are the rules package's own, so a case shows what a click does with
 * what the rules actually offered.
 */
describe('handleCellClick function', () => {
  it('a click leaves the draft as it was when no choice is owed to the seat', () => {
    expect.hasAssertions();
    // The state only has to be a real one; with no options it is not read.
    const { state } = setupScenario();

    const result = handleCellClick({
      coordinate: 'A-3',
      options: undefined,
      selection: { kind: 'idle' },
      state,
    });

    expect(result).toStrictEqual({ selection: { kind: 'idle' } });
  }, 1000);

  it('a click on a deployment cell sets the first reserve unit there facing the enemy', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    // The draft the rules' setup choice starts with: nothing placed yet.
    const selection = selectionForOptions(options);

    const result = handleCellClick({
      coordinate: 'A-3',
      options,
      selection,
      state,
    });

    // White sits at the north edge of the board and looks south.
    expect(result.selection).toMatchObject({
      kind: 'setup',
      unitPlacements: [{ placement: { coordinate: 'A-3', facing: 'south' } }],
    });
    expect(result.submit).toBeUndefined();
  }, 1000);

  it('a click on a cell outside the deployment zone places nothing', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    const selection = selectionForOptions(options);

    // The deployment zone is the white belt at the north; I-5 is the far end.
    const result = handleCellClick({
      coordinate: 'I-5',
      options,
      selection,
      state,
    });

    expect(result.selection).toStrictEqual(selection);
  }, 1000);

  it('a click on a cell the commander may reach sends the commander there', () => {
    expect.hasAssertions();
    const { state, options } = moveCommanderScenario();

    const result = handleCellClick({
      coordinate: 'D-6',
      options,
      selection: { kind: 'idle' },
      state,
    });

    expect(result.submit).toStrictEqual({
      eventType: 'playerChoice',
      choiceType: 'moveCommander',
      player: 'black',
      to: 'D-6',
    });
  }, 1000);

  it('a click on a cell the commander cannot reach sends nothing', () => {
    expect.hasAssertions();
    const { state, options } = moveCommanderScenario();

    // A-1 is more than four spaces from the commander on E-5.
    const result = handleCellClick({
      coordinate: 'A-1',
      options,
      selection: { kind: 'idle' },
      state,
    });

    expect(result).toStrictEqual({ selection: { kind: 'idle' } });
  }, 1000);

  it('a click on an ordered unit names it as the one to move', () => {
    expect.hasAssertions();
    const { state, options } = chooseMovingUnitScenario();

    const result = handleCellClick({
      coordinate: 'E-7',
      options,
      selection: { kind: 'idle' },
      state,
    });

    expect(result.submit).toMatchObject({
      choiceType: 'chooseMovingUnit',
      player: 'black',
      // The unit standing on E-7 is black's second.
      unit: { playerSide: 'black', instanceNumber: 2 },
    });
  }, 1000);

  it('a click on an ordered unit names it as the next shooter', () => {
    expect.hasAssertions();
    const { state, options } = chooseShooterScenario();

    const result = handleCellClick({
      coordinate: 'E-5',
      options,
      selection: { kind: 'idle' },
      state,
    });

    expect(result.submit).toMatchObject({
      choiceType: 'chooseShooter',
      player: 'black',
      // The unit standing on E-5 is black's first.
      unit: { playerSide: 'black', instanceNumber: 1 },
    });
  }, 1000);

  it('a click on a cell leaves the draft alone once the unit to move is named', () => {
    expect.hasAssertions();
    const { state, options } = moveUnitScenario();
    const selection = selectionForOptions(options);

    // The path is chosen on facing arrows, so a cell click is not the choice.
    const result = handleCellClick({
      coordinate: 'D-5',
      options,
      selection,
      state,
    });

    expect(result).toStrictEqual({
      selection: { kind: 'moveUnit', moveCommander: false },
    });
  }, 1000);

  it('a click on a unit in inspiration range adds it to the order', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();
    const selection = selectionForOptions(options);

    const result = handleCellClick({
      coordinate: 'E-5',
      options,
      selection,
      state,
    });

    expect(result.selection).toMatchObject({
      kind: 'issueCommands',
      units: [{ placement: { coordinate: 'E-5', facing: 'north' } }],
    });
  }, 1000);

  it('a click on a unit out of inspiration range adds nothing to the order', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();
    const selection = selectionForOptions(options);

    // E-9 is four spaces from the commander on E-5; the order reaches three.
    const result = handleCellClick({
      coordinate: 'E-9',
      options,
      selection,
      state,
    });

    expect(result.selection).toMatchObject({
      kind: 'issueCommands',
      units: [],
    });
  }, 1000);

  it('a click on a legal target aims the shot at it', () => {
    expect.hasAssertions();
    const { state, options } = performRangedAttackScenario();
    const selection = selectionForOptions(options);

    const result = handleCellClick({
      coordinate: 'C-7',
      options,
      selection,
      state,
    });

    expect(result.selection).toMatchObject({
      kind: 'performRangedAttack',
      targetUnit: { placement: { coordinate: 'C-7', facing: 'south' } },
    });
  }, 1000);

  it('a click on a cell the shot cannot target leaves it unaimed', () => {
    expect.hasAssertions();
    const { state, options } = performRangedAttackScenario();
    const selection = selectionForOptions(options);

    // E-7 holds black's own unit, which is no target.
    const result = handleCellClick({
      coordinate: 'E-7',
      options,
      selection,
      state,
    });

    expect(result.selection).toMatchObject({
      kind: 'performRangedAttack',
      targetUnit: undefined,
    });
  }, 1000);

  it('a click on a cell leaves the draft alone when the choice is a card', () => {
    expect.hasAssertions();
    const { state, options } = chooseCardScenario();

    const result = handleCellClick({
      coordinate: 'E-5',
      options,
      selection: { kind: 'idle' },
      state,
    });

    expect(result).toStrictEqual({ selection: { kind: 'idle' } });
  }, 1000);
});
