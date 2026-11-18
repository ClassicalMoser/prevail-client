import { computeHighlights } from './computeHighlights';
import { handleCellClick } from './handleCellClick';
import { selectionForOptions } from './selectionForOptions';
import { ensureIssueSelection } from '../phases/issueCommand/ensureIssueSelection';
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
 * Each case plays the rules engine to a real choice and reads what the table
 * lights for it. The cells and cards are the rules' own legal picks, so a case
 * shows what the player sees at that point in a game.
 */
describe('computeHighlights function', () => {
  it('lights nothing when no choice is owed to the seat', () => {
    expect.hasAssertions();
    const highlights = computeHighlights(undefined, { kind: 'idle' });

    expect(highlights.cells).toStrictEqual({});
    expect(highlights.cardIds).toStrictEqual({});
    expect(highlights.facingPickerCells.size).toBe(0);
  }, 1000);

  it('lights each deployment cell and offers every facing on it while a unit waits to be placed', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    // The draft the setup choice starts with: the first reserve unit selected.
    const selection = selectionForOptions(options);

    const highlights = computeHighlights(options, selection, state);

    expect(highlights.cells['A-3']).toBe('legal');
    expect(highlights.facingPickerCells.has('A-3')).toBe(true);
    expect(highlights.facingPickerFacings['A-3']).toHaveLength(8);
  }, 1000);

  it('shows a placed unit as picked and offers no facing on it', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    // The player's click on A-3 sets the first reserve unit there; the second
    // unit is then the one selected.
    const { selection } = handleCellClick({
      coordinate: 'A-3',
      options,
      selection: selectionForOptions(options),
      state,
    });

    const highlights = computeHighlights(options, selection, state);

    expect(highlights.cells['A-3']).toBe('selected');
    expect(highlights.facingPickerCells.has('A-3')).toBe(false);
    expect(highlights.cells['A-4']).toBe('legal');
  }, 1000);

  it('lights every deployment cell for the commander once all units are down, with no facing arrows', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    const selection = {
      kind: 'setup' as const,
      selectedUnit: undefined,
      placements: [],
      awaitingCommander: true,
      commanderCoordinate: undefined,
    };

    const highlights = computeHighlights(options, selection, state);

    expect(highlights.cells['A-3']).toBe('legal');
    expect(highlights.facingPickerCells.size).toBe(0);
  }, 1000);

  it('lights each space the commander may end on', () => {
    expect.hasAssertions();
    const { state, options } = moveCommanderScenario();

    const highlights = computeHighlights(options, { kind: 'idle' }, state);

    expect(highlights.cells['D-6']).toBe('legal');
    expect(highlights.cells['A-1']).toBeUndefined();
  }, 1000);

  it('keeps the commander’s own space picked, though staying is a listed ending', () => {
    expect.hasAssertions();
    const { state, options } = moveCommanderScenario();
    const start = options.startingCoordinate;

    const highlights = computeHighlights(options, { kind: 'idle' }, state);

    expect([
      options.destinations.includes(start),
      highlights.cells[start],
    ]).toStrictEqual([true, 'selected']);
  }, 1000);

  it('lights the ordered units that may move', () => {
    expect.hasAssertions();
    const { state, options } = chooseMovingUnitScenario();

    const highlights = computeHighlights(options, { kind: 'idle' }, state);

    expect(highlights.cells).toStrictEqual({ 'E-5': 'legal', 'E-7': 'legal' });
  }, 1000);

  it('lights the ordered units that may shoot', () => {
    expect.hasAssertions();
    const { state, options } = chooseShooterScenario();

    const highlights = computeHighlights(options, { kind: 'idle' }, state);

    expect(highlights.cells).toStrictEqual({ 'E-5': 'legal', 'E-7': 'legal' });
  }, 1000);

  it('marks the moving unit and offers facing arrows where it may end, not cell chrome', () => {
    expect.hasAssertions();
    const { state, options } = moveUnitScenario();
    const selection = selectionForOptions(options);

    const highlights = computeHighlights(options, selection, state);

    expect(highlights.cells).toStrictEqual({ 'E-5': 'selected' });
    // One step north ends on D-5, still facing north.
    expect(highlights.facingPickerCells.has('D-5')).toBe(true);
    expect(highlights.facingPickerFacings['D-5']).toContain('north');
  }, 1000);

  it('lights the units the chosen command may be given to', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();
    // The first command offered is staged when the options arrive.
    const selection = ensureIssueSelection(
      options,
      selectionForOptions(options),
      state,
    );

    const highlights = computeHighlights(options, selection, state);

    // E-7 is two spaces from the commander on E-5; the order reaches one.
    expect(highlights.cells).toStrictEqual({ 'E-5': 'legal' });
  }, 1000);

  it('marks the shooter and lights each legal target before one is aimed at', () => {
    expect.hasAssertions();
    const { state, options } = performRangedAttackScenario();
    const selection = selectionForOptions(options);

    const highlights = computeHighlights(options, selection, state);

    expect(highlights.cells).toStrictEqual({
      'E-5': 'selected',
      'C-7': 'legal',
    });
  }, 1000);

  it('lights the cards that may be played, and no board cell', () => {
    expect.hasAssertions();
    const { state, options } = chooseCardScenario();

    const highlights = computeHighlights(options, { kind: 'idle' }, state);

    // Both hands hold three cards, and the options list every one.
    expect(Object.values(highlights.cardIds)).toStrictEqual(
      Array.from({ length: 6 }, () => 'legal'),
    );
    expect(highlights.cells).toStrictEqual({});
  }, 1000);
});
