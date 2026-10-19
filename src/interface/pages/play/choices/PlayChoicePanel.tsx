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
>;

function isCommitChoice(choiceType: string): boolean {
  const commit =
    choiceType === 'commitToMelee' ||
    choiceType === 'commitToMovement' ||
    choiceType === 'commitToRangedAttack';
  return commit;
}

function isListChoice(choiceType: string): boolean {
  const list =
    choiceType === 'chooseMeleeResolution' ||
    choiceType === 'chooseRally' ||
    choiceType === 'chooseRetreatOption' ||
    choiceType === 'chooseWhetherToRetreat';
  return list;
}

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
        const choiceType = (): string => view().options.choiceType;
        return (
          <div class="flex flex-nowrap items-center gap-x-2 gap-y-1">
            <Show when={choiceType() === 'setupUnits'}>
              <SetupChoice
                awaitingCommander={() => view().awaitingCommander}
                hasSetupUnits={() => view().hasSetupUnits}
              />
            </Show>

            <Show when={isCommitChoice(choiceType())}>
              <CommitChoice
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
                canConfirm={() => view().canConfirm}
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
                size="sm"
                disabled={!view().canDoneIssuing}
                onClick={props.onDoneIssuingCommands}
              >
                Done issuing
              </Button>
            </Show>

            <Show
              when={
                choiceType() === 'moveUnit' || choiceType() === 'moveCommander'
              }
            >
              <MoveUnitChoice progress={() => view().detail} />
            </Show>

            <Show when={choiceType() === 'performRangedAttack'}>
              <RangedChoice
                progress={() => view().detail}
                canConfirm={() => view().canConfirm}
                onConfirm={props.onConfirmPerformRangedAttack}
              />
            </Show>

            <Show when={isListChoice(choiceType())}>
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
