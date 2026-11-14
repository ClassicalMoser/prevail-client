import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { isCommitChoiceType, isListChoiceType } from '@application';
import type { PlayChoicePresentation, PlayViewIntents } from '@ports';
import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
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
function PlayChoicePanel(
  props: {
    presentation: Accessor<PlayChoicePresentation | undefined>;
  } & PlayChoiceBarIntents,
): JSX.Element {
  const presentation = (): PlayChoicePresentation | undefined =>
    props.presentation();

  return (
    <Show when={presentation()}>
      {(choice) => {
        const view = (): PlayChoicePresentation => choice();
        const choiceType = (): LegalPlayerChoiceOptions['choiceType'] => {
          const kind = view().options.choiceType;
          return kind;
        };
        return (
          <div class="flex flex-nowrap items-center gap-x-2 gap-y-1">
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
