import { createRoot } from 'solid-js';
import {
  emptySelection,
  handleCellClick,
  selectionForOptions,
} from '@selection';
import { setupScenario } from './testing/setupScenario';
import { createSeatDraft } from './createSeatDraft';

/** Which transitions change the seat's draft, and which leave it alone. */
describe('createSeatDraft function', () => {
  it('starts with nothing staged', () => {
    expect.hasAssertions();
    const draft = createRoot(() => createSeatDraft());

    expect(draft.selection()).toStrictEqual(emptySelection());
  }, 1000);

  it('holds the draft a click made', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    const draft = createRoot(() => createSeatDraft());
    const clicked = handleCellClick({
      coordinate: 'A-3',
      options,
      selection: selectionForOptions(options),
      state,
    });
    draft.stage(clicked.selection);

    expect(draft.selection()).toStrictEqual(clicked.selection);
  }, 1000);

  it('takes back the staged pick on undo', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    const draft = createRoot(() => createSeatDraft());
    draft.stage(
      handleCellClick({
        coordinate: 'A-3',
        options,
        selection: selectionForOptions(options),
        state,
      }).selection,
    );
    draft.undo(options, state);

    expect(draft.selection()).toStrictEqual(selectionForOptions(options));
  }, 1000);

  it('drops every pick on restart', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    const draft = createRoot(() => createSeatDraft());
    draft.stage(
      handleCellClick({
        coordinate: 'A-3',
        options,
        selection: selectionForOptions(options),
        state,
      }).selection,
    );
    draft.restart(options, state);

    expect(draft.selection()).toStrictEqual(selectionForOptions(options));
  }, 1000);

  it('keeps the picks on realign when the draft fits the choice', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    const draft = createRoot(() => createSeatDraft());
    const clicked = handleCellClick({
      coordinate: 'A-3',
      options,
      selection: selectionForOptions(options),
      state,
    }).selection;
    draft.stage(clicked);
    draft.realign(options, state);

    expect(draft.selection()).toStrictEqual(clicked);
  }, 1000);

  it('gives the choice its own draft on realign when the seat holds none', () => {
    expect.hasAssertions();
    const { state, options } = setupScenario();
    const draft = createRoot(() => createSeatDraft());
    draft.realign(options, state);

    expect(draft.selection()).toStrictEqual(selectionForOptions(options));
  }, 1000);
});
