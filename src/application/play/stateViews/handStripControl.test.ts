import type {
  LegalPlayerChoiceOptions,
  PlayerChoiceType,
} from '@classicalmoser/prevail-rules/domain';
import type { PlayChoicePresentation } from '@ports';
import { handStripControl } from './handStripControl';

function presentation(
  choiceType: PlayerChoiceType,
  overrides: Partial<PlayChoicePresentation> = {},
): PlayChoicePresentation {
  // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
  const options = { choiceType } as LegalPlayerChoiceOptions;
  const view: PlayChoicePresentation = {
    options,
    title: 'Choice',
    instruction: '',
    detail: '',
    choicePending: false,
    canUndo: false,
    canRefuseCommit: false,
    canConfirm: false,
    canDoneIssuing: false,
    commanderRide: undefined,
    awaitingCommander: false,
    hasSetupUnits: false,
    commands: [],
    items: [],
    supportCategories: [],
    ...overrides,
  };
  return view;
}

describe('handStripControl function', () => {
  it('treats a hand choice as the control without a refuse', () => {
    expect.hasAssertions();
    const hand = presentation('chooseCard', { choicePending: true });
    const control = handStripControl(hand);

    expect(control).toStrictEqual({
      choicePending: true,
      canRefuseCommit: false,
    });
  }, 1000);

  it('carries refuse from a commit choice', () => {
    expect.hasAssertions();
    const commit = presentation('commitToMelee', {
      title: 'Commit to melee',
      detail: 'Commit a highlighted hand card to melee.',
      canRefuseCommit: true,
    });
    const control = handStripControl(commit);

    expect(control).toStrictEqual({
      choicePending: false,
      canRefuseCommit: true,
    });
  }, 1000);

  it('leaves the strip idle for a board choice', () => {
    expect.hasAssertions();
    const move = presentation('moveUnit', { title: 'Move unit' });
    const control = handStripControl(move);

    expect(control).toBeUndefined();
  }, 1000);
});
