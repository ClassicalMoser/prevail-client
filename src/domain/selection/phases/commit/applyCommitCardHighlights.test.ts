import { emptyHighlightDraft } from '../../core/highlightDraft';
import { commitToMovementScenario } from '../../testing/seatScenarios';
import { applyCommitCardHighlights } from './applyCommitCardHighlights';

describe('applyCommitCardHighlights function', () => {
  it('lights the cards that may be committed and not the one that may not', () => {
    expect.hasAssertions();
    const { options } = commitToMovementScenario();
    const draft = emptyHighlightDraft();

    applyCommitCardHighlights(draft, options);

    // The rules list the Speed and Flexibility cards; the Defense card is not
    // named by any event, so it is not lit. Declining names no card.
    expect(Object.values(draft.cardIds)).toStrictEqual(['legal', 'legal']);
    expect(draft.cells).toStrictEqual({});
  }, 1000);
});
