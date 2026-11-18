import { handleCellClick } from '../../dispatch/handleCellClick';
import { choiceListItems } from '../../dispatch/choiceListItems';
import { computeHighlights } from '../../dispatch/computeHighlights';
import {
  meleeResolutionScenario,
  rallyScenario,
} from '../../testing/seatScenarios';

/** The words the rail offers for one rally event. */
function rallyLabel(performRally: boolean): string {
  return performRally ? 'Rally' : 'Skip rally';
}

/**
 * Choosing which melee is fought next (§4.4.1) and whether to rally (§4.5.2):
 * each case plays the rules to the choice and reads what the seat offers.
 */
describe('itemsForMeleeResolution, chooseMeleeCellClick and itemsForRally functions', () => {
  it('offers each melee by its fighters and lights its space', () => {
    expect.hasAssertions();
    const { state, options } = meleeResolutionScenario();

    const items = choiceListItems(options, state);
    const highlights = computeHighlights(options, { kind: 'idle' }, state);

    expect([
      items.map((item) => item.id).toSorted(),
      items.every((item) => item.label.includes(' vs ')),
      highlights.cells['E-5'],
      highlights.cells['G-5'],
    ]).toStrictEqual([['E-5', 'G-5'], true, 'legal', 'legal']);
  }, 1000);

  it('sends the melee whose space is clicked, and nothing for another space', () => {
    expect.hasAssertions();
    const { state, options } = meleeResolutionScenario();

    const chosen = handleCellClick({
      coordinate: 'G-5',
      options,
      selection: { kind: 'idle' },
      state,
    });
    const elsewhere = handleCellClick({
      coordinate: 'A-1',
      options,
      selection: { kind: 'idle' },
      state,
    });

    expect([chosen.submit, elsewhere.submit]).toStrictEqual([
      options.events.find((event) => event.space === 'G-5'),
      undefined,
    ]);
  }, 1000);

  it('offers rallying and skipping, each sending its own event', () => {
    expect.hasAssertions();
    const { state, options } = rallyScenario();

    const items = choiceListItems(options, state);

    expect(items.map((item) => [item.label, item.event])).toStrictEqual(
      options.events.map((event) => [rallyLabel(event.performRally), event]),
    );
  }, 1000);
});
