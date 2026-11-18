import { emptyHighlightDraft } from '../../core/highlightDraft';
import { assignUnitSupportScenario } from '../../testing/seatScenarios';
import { supportFilledScenario } from '../../testing/supportDrafts';
import { applySupportHighlights } from './applySupportHighlights';
import { initialSupportSelection } from './initialSelection';

describe('applySupportHighlights function', () => {
  it('lights every unit that could fill the active place before any is given one', () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();
    const draft = emptyHighlightDraft();

    applySupportHighlights(draft, {
      options,
      selection: initialSupportSelection(options),
      state,
    });

    expect(draft.cells).toStrictEqual({
      'E-5': 'legal',
      'E-6': 'legal',
      'E-7': 'legal',
    });
  }, 1000);

  it('shows units that hold a place as picked, and the unit left without one, now the places are full, as exposed', () => {
    expect.hasAssertions();
    const { state, options, selection } = supportFilledScenario();
    const draft = emptyHighlightDraft();

    applySupportHighlights(draft, { options, selection, state });

    expect(draft.cells).toStrictEqual({
      'E-5': 'selected',
      'E-6': 'selected',
      'E-7': 'exposed',
    });
  }, 1000);

  it('lights nothing when there is no snapshot to find the units on', () => {
    expect.hasAssertions();
    const { options } = assignUnitSupportScenario();
    const draft = emptyHighlightDraft();

    applySupportHighlights(draft, {
      options,
      selection: initialSupportSelection(options),
      state: undefined,
    });

    expect(draft.cells).toStrictEqual({});
  }, 1000);

  it('shows every unit without a place as exposed when no category is active', () => {
    expect.hasAssertions();
    const { state, options } = assignUnitSupportScenario();
    const selection = {
      ...initialSupportSelection(options),
      activeSupport: undefined,
    };
    const draft = emptyHighlightDraft();

    applySupportHighlights(draft, { options, selection, state });

    expect(draft.cells).toStrictEqual({
      'E-5': 'exposed',
      'E-6': 'exposed',
      'E-7': 'exposed',
    });
  }, 1000);
});
