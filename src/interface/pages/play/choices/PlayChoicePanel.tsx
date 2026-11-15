import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { isCommitChoiceType, isListChoiceType } from '@application';
import type { PlayChoicePresentation, PlayViewIntents } from '@ports';
import { Button } from '@interface/components';
import { createEffect, on, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { focusIfLost } from '../focusIfLost';
import { ChoiceListButtons } from './ChoiceListButtons';
import { CommitChoice } from './CommitChoice';
import { IssueCommandChoice } from './IssueCommandChoice';
import { MoveUnitChoice } from './MoveUnitChoice';
import { RangedChoice } from './RangedChoice';
import { RoutChoice } from './RoutChoice';
import { SetupChoice } from './SetupChoice';
import { SupportChoice } from './SupportChoice';

/** Callbacks for the decision buttons in the header. */
type PlayChoiceBarIntents = Pick<
  PlayViewIntents,
  | 'onChoiceItem'
  | 'onConfirmAssignUnitSupport'
  | 'onConfirmIssueCommand'
  | 'onConfirmPerformRangedAttack'
  | 'onDoneIssuingCommands'
  | 'onRefuseCommit'
  | 'onSelectSupportCategory'
  | 'onToggleBringCommander'
>;

/** The decision controls for the current legal options. */
// The player sees the control for the choice they are being asked to make, and
// nothing when none is open. Mounted by `PlayActionBar`; application's
// `presentPlayChoice` built the presentation, so this only picks a component.
// TODO(composition): the `doneIssuingCommands` branch below tests a choice type that is not in prevail-rules' `playerChoices`, so it can never show; the same stale key is in `playerChoiceTitle`.
function PlayChoicePanel(
  props: {
    /** The open choice, built by application, or nothing. */
    presentation: Accessor<PlayChoicePresentation | undefined>;
  } & PlayChoiceBarIntents,
): JSX.Element {
  const presentation = (): PlayChoicePresentation | undefined =>
    props.presentation();

  return (
    // No open choice, no panel: the rail is empty while the opponent acts.
    <Show when={presentation()}>
      {(choice) => {
        const view = (): PlayChoicePresentation => choice();
        const choiceType = (): LegalPlayerChoiceOptions['choiceType'] => {
          const kind = view().options.choiceType;
          return kind;
        };
        // The heading is where focus rests when a new choice replaces the
        // last one, so the player hears what is now asked.
        let heading: HTMLHeadingElement | undefined;

        // When the choice changes, the control the player was on may be gone
        // with the old choice's controls. If focus fell to the page, it
        // returns to the heading; a player on the board is left there. An
        // effect, not a memo: it moves a real focus in the document.
        createEffect(
          on(choiceType, () => {
            focusIfLost(() => heading);
          }),
        );
        return (
          // One row. Each `<Show>` below mounts for the choice types it serves,
          // so exactly one control set is in the rail; the swap is where focus
          // is lost (UI.md Input); the heading takes focus then.
          <div class="flex flex-nowrap items-center gap-x-2 gap-y-1">
            {/* Named for a screen reader and hidden until focused, so the
                focus ring shows where the player has been put. */}
            <h2
              ref={(element) => {
                heading = element;
              }}
              tabindex="-1"
              class="sr-only text-xs heading tracking-wide whitespace-nowrap focus:not-sr-only"
            >
              {view().title}
            </h2>
            <Show when={choiceType() === 'setupUnits'}>
              <SetupChoice
                awaitingCommander={() => view().awaitingCommander}
                hasSetupUnits={() => view().hasSetupUnits}
              />
            </Show>

            <Show when={isCommitChoiceType(choiceType())}>
              <CommitChoice
                hint={() => view().detail}
                canRefuseCommit={() => view().canRefuseCommit}
                choicePending={() => view().choicePending}
                onRefuseCommit={props.onRefuseCommit}
              />
            </Show>

            <Show when={choiceType() === 'chooseRoutDiscard'}>
              <RoutChoice hint={() => view().detail} />
            </Show>

            <Show when={choiceType() === 'assignUnitSupport'}>
              <SupportChoice
                hint={() => view().detail}
                categories={() => view().supportCategories}
                canConfirm={() => view().canConfirm}
                onSelectCategory={props.onSelectSupportCategory}
                onConfirm={props.onConfirmAssignUnitSupport}
              />
            </Show>

            <Show when={choiceType() === 'issueCommand'}>
              <IssueCommandChoice
                progress={() => view().detail}
                canConfirm={() => view().canConfirm}
                canDoneIssuing={() => view().canDoneIssuing}
                onConfirm={props.onConfirmIssueCommand}
                onDoneIssuing={props.onDoneIssuingCommands}
              />
            </Show>

            <Show when={choiceType() === 'doneIssuingCommands'}>
              <Button
                type="button"
                variant="silver"
                disabled={!view().canDoneIssuing}
                onClick={props.onDoneIssuingCommands}
              >
                Done issuing
              </Button>
            </Show>

            <Show
              when={
                choiceType() === 'chooseMovingUnit' ||
                choiceType() === 'moveUnit' ||
                choiceType() === 'moveCommander'
              }
            >
              <MoveUnitChoice
                progress={() => view().detail}
                commanderRide={() => view().commanderRide}
                onToggleBringCommander={props.onToggleBringCommander}
              />
            </Show>

            <Show
              when={
                choiceType() === 'chooseShooter' ||
                choiceType() === 'performRangedAttack'
              }
            >
              <RangedChoice
                progress={() => view().detail}
                canConfirm={() => view().canConfirm}
                onConfirm={props.onConfirmPerformRangedAttack}
              />
            </Show>

            <Show when={isListChoiceType(choiceType())}>
              <ChoiceListButtons
                items={() => view().items}
                onChoiceItem={props.onChoiceItem}
              />
            </Show>
          </div>
        );
      }}
    </Show>
  );
}

export { PlayChoicePanel };
