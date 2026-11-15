import { emptyHighlightDraft } from '../../core/highlightDraft';
import { chooseRetreatOptionScenario } from '../../testing/seatScenarios';
import { applyRetreatOptionHighlights } from './applySimpleCellHighlights';

describe('applyRetreatOptionHighlights function', () => {
  it('lights the space each legal retreat ends on', () => {
    expect.hasAssertions();
    const { state, options } = chooseRetreatOptionScenario();
    const draft = emptyHighlightDraft();

    applyRetreatOptionHighlights(draft, options, state);

    expect(draft.cells).toStrictEqual({ 'D-4': 'legal', 'D-6': 'legal' });
  }, 1000);

  it('lights nothing when there is no snapshot to read the endings from', () => {
    expect.hasAssertions();
    const { options } = chooseRetreatOptionScenario();
    const draft = emptyHighlightDraft();

    applyRetreatOptionHighlights(draft, options);

    expect(draft.cells).toStrictEqual({});
  }, 1000);
});
