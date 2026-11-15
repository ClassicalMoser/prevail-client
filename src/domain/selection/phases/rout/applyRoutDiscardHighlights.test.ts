import { emptyHighlightDraft } from '../../core/highlightDraft';
import {
  routDiscardCardIds,
  routDiscardScenario,
} from '../../testing/seatScenarios';
import { applyRoutDiscardHighlights } from './applyRoutDiscardHighlights';
import { initialRoutSelection } from './initialSelection';

describe('applyRoutDiscardHighlights function', () => {
  it('lights every card in the hand as one that may pay the rout', () => {
    expect.hasAssertions();
    const { options } = routDiscardScenario();
    const draft = emptyHighlightDraft();

    applyRoutDiscardHighlights(draft, options, initialRoutSelection());

    // White holds five cards and any may be discarded.
    expect(Object.values(draft.cardIds)).toStrictEqual(
      Array.from({ length: 5 }, () => 'legal'),
    );
  }, 1000);

  it('shows a card already picked as selected and the rest as legal', () => {
    expect.hasAssertions();
    const { options } = routDiscardScenario();
    const { first: picked } = routDiscardCardIds(options);
    const draft = emptyHighlightDraft();

    applyRoutDiscardHighlights(draft, options, {
      kind: 'routDiscard',
      selectedCardIds: [picked],
    });

    expect(Object.values(draft.cardIds).toSorted()).toStrictEqual([
      'legal',
      'legal',
      'legal',
      'legal',
      'selected',
    ]);
  }, 1000);
});
