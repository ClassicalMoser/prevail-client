import { formatCombatEngagementLine, gameOutcomeDetail } from '@application';
import type { GameOutcome, UseSeatPlaySessionResult } from '@application';
import { Button } from '@interface/components';
import { PlayChoicePanel } from './choices/PlayChoicePanel';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * The seat's choice rail, under the table.
 * It sits at the bottom, beside the hand, so acting on a choice does not mean
 * carrying the pointer back across the board to the top of the screen.
 * Combat is one engagement line from `combatContext`. The rules objects inside
 * that view are formatted by `formatCombatEngagementLine` before they reach JSX.
 * Nothing here decides legality; `choiceType` stays on the presentation.
 */
export function PlayActionBar(props: {
  session: UseSeatPlaySessionResult;
  outcome: Accessor<GameOutcome>;
}): JSX.Element {
  const outcomeDetail = (): string | undefined =>
    gameOutcomeDetail(props.outcome());
  const engagement = (): string | undefined => {
    const combat = props.session.combatContext();
    if (combat === undefined) {
      return undefined;
    }
    const line = formatCombatEngagementLine(combat);
    return line;
  };
  return (
    <footer class="ground-dark texture-leather-30 edge-square shrink-0 bg-woad text-sm">
      <div class="flex min-h-11 shrink-0 flex-nowrap items-center gap-x-3 overflow-x-auto groove-top px-2">
        <Show when={engagement()}>
          {(line) => (
            <span class="text-xs text-muted-foreground">{line()}</span>
          )}
        </Show>
        <Show when={outcomeDetail()}>
          {(detail) => (
            <span class="text-xs text-muted-foreground">{detail()}</span>
          )}
        </Show>
        <PlayChoicePanel
          presentation={props.session.choicePresentation}
          onChoiceItem={props.session.onChoiceItem}
          onConfirmAssignUnitSupport={props.session.onConfirmAssignUnitSupport}
          onConfirmIssueCommand={props.session.onConfirmIssueCommand}
          onConfirmPerformRangedAttack={
            props.session.onConfirmPerformRangedAttack
          }
          onDoneIssuingCommands={props.session.onDoneIssuingCommands}
          onRefuseCommit={props.session.onRefuseCommit}
          onSelectSupportCategory={props.session.onSelectSupportCategory}
          onToggleBringCommander={props.session.onToggleBringCommander}
        />
        <Show when={props.session.canUndo()}>
          <Button type="button" variant="bronze" onClick={props.session.onUndo}>
            Undo
          </Button>
          <Button
            type="button"
            variant="bronze"
            onClick={props.session.onResetSelection}
          >
            Cancel
          </Button>
        </Show>
        <Show when={props.session.streamFaultMessage()}>
          {(message) => <p class="text-destructive text-xs">{message()}</p>}
        </Show>
        <Show when={props.session.choiceRejectedMessage()}>
          {(message) => (
            <>
              <p class="text-destructive text-xs">Rejected: {message()}</p>
              <Button
                type="button"
                variant="silver"
                disabled={!props.session.canRetry()}
                onClick={props.session.onRetryLastChoice}
              >
                Retry
              </Button>
              <Button
                type="button"
                variant="bronze"
                onClick={props.session.clearRejection}
              >
                Dismiss
              </Button>
            </>
          )}
        </Show>
      </div>
    </footer>
  );
}
