import type {
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
  PlayerChoiceType,
} from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '@selection';
import type { ChoiceListItem } from '@selection';
import type { PresentPlayChoiceArgs } from './fill/presentPlayChoiceArgs';
import { presentPlayChoice } from './presentPlayChoice';

function optionsForKindCheck(choiceType: string): LegalPlayerChoiceOptions {
  if (choiceType === 'assignUnitSupport') {
    // Hint reads categories; the rest of the legal-options object is unused.
    const options = {
      choiceType,
      assignUnitSupport: { categories: [] },
    } as unknown as LegalPlayerChoiceOptions;
    return options;
  }
  if (choiceType === 'chooseRoutDiscard') {
    // Hint reads numberToDiscard and cardIds; the rest is unused.
    const options = {
      choiceType,
      routDiscard: { numberToDiscard: 0, cardIds: [] },
    } as unknown as LegalPlayerChoiceOptions;
    return options;
  }
  // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
  const options = { choiceType } as LegalPlayerChoiceOptions;
  return options;
}

function baseArgs(
  overrides: Partial<PresentPlayChoiceArgs> = {},
): PresentPlayChoiceArgs {
  const args: PresentPlayChoiceArgs = {
    legalOptions: undefined,
    selection: emptySelection(),
    clickableUnits: [],
    choicePending: false,
    canUndo: false,
    canRefuseCommit: false,
    canConfirmIssue: false,
    canDoneIssuing: false,
    canConfirmPerformRanged: false,
    canConfirmAssignUnitSupport: false,
    unsupportedUnits: 0,
    choiceItems: [],
    issueCommands: [],
    combatContext: undefined,
    commitSubject: undefined,
    hasSetupUnits: false,
    commanderWithMover: false,
    ...overrides,
  };
  return args;
}

/**
 * Every rules choice type the client knows.
 * A new `choiceType` fails this record until it is presented.
 */
const knownChoiceTypes = {
  assignUnitSupport: true,
  chooseCard: true,
  chooseShooter: true,
  chooseMovingUnit: true,
  chooseMeleeResolution: true,
  chooseRally: true,
  chooseRoutDiscard: true,
  chooseRetreatOption: true,
  chooseWhetherToRetreat: true,
  commitToMelee: true,
  commitToMovement: true,
  commitToRangedAttack: true,
  commitToRangedDefense: true,
  issueCommand: true,
  moveCommander: true,
  moveUnit: true,
  performRangedAttack: true,
  setupUnits: true,
} as const satisfies Record<PlayerChoiceType, true>;

describe('presentPlayChoice function', () => {
  it('returns undefined when the seat has no legal options', () => {
    expect.hasAssertions();
    const presentation = presentPlayChoice(baseArgs());

    expect(presentation).toBeUndefined();
  }, 1000);

  it('keeps moveUnit options and the undo flag', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'moveUnit',
    } as LegalPlayerChoiceOptions;
    const presentation = presentPlayChoice(
      baseArgs({ legalOptions: options, canUndo: true }),
    );

    expect(presentation?.options).toBe(options);
    expect(presentation).toMatchObject({
      title: 'Move unit',
      canUndo: true,
      detail: '',
    });
    expect(presentation?.instruction).toBe('');
  }, 1000);

  it('presents issue-command draft flags from the mapper args', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'issueCommand',
    } as LegalPlayerChoiceOptions;
    const presentation = presentPlayChoice(
      baseArgs({
        legalOptions: options,
        choicePending: true,
        canUndo: true,
      }),
    );

    expect(presentation?.options.choiceType).toBe('issueCommand');
    expect(presentation).toMatchObject({
      choicePending: true,
      canUndo: true,
      instruction: '',
    });
  }, 1000);

  it('presents commander movement on the board, with draft flags', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'moveCommander',
    } as LegalPlayerChoiceOptions;
    const presentation = presentPlayChoice(
      baseArgs({
        legalOptions: options,
        choicePending: true,
        canUndo: true,
      }),
    );

    expect(presentation).toMatchObject({
      options,
      title: 'Move commander',
      choicePending: true,
      canUndo: true,
      instruction: '',
    });
  }, 1000);

  it('presents an unmapped choice as undefined', () => {
    expect.hasAssertions();
    // The rules union has no futureChoice; the mapper must still return undefined.
    const options = {
      choiceType: 'futureChoice',
    } as unknown as LegalPlayerChoiceOptions;
    const presentation = presentPlayChoice(baseArgs({ legalOptions: options }));

    expect(presentation).toBeUndefined();
  }, 1000);

  it('presents an empty list choice with the rules options', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'chooseRally',
    } as LegalPlayerChoiceOptions;
    const presentation = presentPlayChoice(baseArgs({ legalOptions: options }));

    expect(presentation).toMatchObject({
      options,
      title: 'Rally',
      instruction: '',
      items: [],
      choicePending: false,
    });
  }, 1000);

  it('keeps every known choice type on the view', () => {
    expect.hasAssertions();
    // Event payload is opaque to the button; the view still carries the event.
    const event = {
      type: 'chooseRally',
    } as unknown as PlayerChoiceEvent;
    const item: ChoiceListItem = {
      id: 'item-1',
      label: 'Item',
      event,
    };

    for (const choiceType of Object.keys(knownChoiceTypes)) {
      const options = optionsForKindCheck(choiceType);
      const presentation = presentPlayChoice(
        baseArgs({ legalOptions: options, choiceItems: [item] }),
      );

      expect(presentation?.options.choiceType).toBe(choiceType);
    }
  }, 1000);

  it('presents choose-card with no how-to line and no extra detail', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'chooseCard',
    } as LegalPlayerChoiceOptions;
    const presentation = presentPlayChoice(baseArgs({ legalOptions: options }));

    expect(presentation).toMatchObject({
      options,
      title: 'Choose a card',
      instruction: '',
      detail: '',
      choicePending: false,
    });
  }, 1000);

  it('presents list items with their domain events', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'chooseRally',
    } as LegalPlayerChoiceOptions;
    // Event payload is opaque to the button; the view still carries the event.
    const event = {
      type: 'chooseRally',
    } as unknown as PlayerChoiceEvent;
    const item: ChoiceListItem = {
      id: 'rally-1',
      label: 'Rally Velites',
      event,
    };
    const presentation = presentPlayChoice(
      baseArgs({
        legalOptions: options,
        choiceItems: [item],
      }),
    );

    expect(presentation).toMatchObject({
      options,
      title: 'Rally',
      instruction: '',
      items: [{ event, id: 'rally-1', label: 'Rally Velites' }],
      choicePending: false,
    });
  }, 1000);
});
