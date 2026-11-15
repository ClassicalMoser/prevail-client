import { formatCombatEngagementLine, gameOutcomeDetail } from '@application';
import type { GameOutcome, UseSeatPlaySessionResult } from '@application';
import { Button } from '@interface/components';
import { PlayChoicePanel } from './choices/PlayChoicePanel';
import { Show } from 'solid-js';
import { focusIfLost } from './focusIfLost';
import type { Accessor, JSX } from 'solid-js';

/**
 * The seat's choice rail, under the table.
 * It sits at the bottom, beside the hand, so acting on a choice does not mean
 * carrying the pointer back across the board to the top of the screen.
 * Combat is one engagement line from `combatContext`. The rules objects inside
 * that view are formatted by `formatCombatEngagementLine` before they reach JSX.
 * Nothing here decides legality; `choiceType` stays on the presentation.
 */
// The player sees what is being asked of them, controls for it, Undo and Cancel
// while a draft is staged, and a refusal with Retry. Mounted by `PlayPage`. The
// rejection and the stream fault appear as plain text.
// TODO(composition): the "Rejected: " prefix is built here, where UI.md says the interface renders the string it is given.
export function PlayActionBar(props: {
  /** The seat session: the choice, the staged draft's undo, the refusals. */
  session: UseSeatPlaySessionResult;
  /** Whether the game is over, for the closing line. */
  outcome: Accessor<GameOutcome>;
}): JSX.Element {
  // The closing sentence appears once the game has ended.
  const outcomeDetail = (): string | undefined =>
    gameOutcomeDetail(props.outcome());
  // The rail names the engagement so the player knows which melee the card is
  // for (§4.4).
  const engagement = (): string | undefined => {
    const combat = props.session.combatContext();
    if (combat === undefined) {
      // No engagement is being resolved, so no line.
      return undefined;
    }
    const line = formatCombatEngagementLine(combat);

    // The caller gets the one-line engagement sentence.
    return line;
  };
  // Undo, Cancel, Retry and Dismiss leave with their `<Show>` once pressed.
  // The rail itself takes focus then, so the player is not dropped on the
  // page; a choice's own heading takes it first when a new choice is shown.
  let rail: HTMLElement | undefined;
  const thenKeepFocus = (action: () => void) => (): void => {
    action();
    focusIfLost(() => rail);
  };
  return (
    // A footer band under the table: the rail sits by the hand, so acting does
    // not mean carrying the pointer across the board. It is focusable by
    // script only, as the place focus returns to.
    <footer
      ref={(element) => {
        rail = element;
      }}
      tabindex="-1"
      class="bar shrink-0 text-sm"
    >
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
        {/* Undo and Cancel exist only while a draft is staged. */}
        <Show when={props.session.canUndo()}>
          <Button
            type="button"
            variant="bronze"
            onClick={thenKeepFocus(props.session.onUndo)}
          >
            Undo
          </Button>
          <Button
            type="button"
            variant="bronze"
            onClick={thenKeepFocus(props.session.onResetSelection)}
          >
            Cancel
          </Button>
        </Show>
        {/* A server fault is shown in place; it is not a refusal. */}
        <Show when={props.session.streamFaultMessage()}>
          {(message) => <p class="text-destructive text-xs">{message()}</p>}
        </Show>
        {/* The server refused the choice; Retry may be disabled. */}
        <Show when={props.session.choiceRejectedMessage()}>
          {(message) => (
            <>
              <p class="text-destructive text-xs">Rejected: {message()}</p>
              <Button
                type="button"
                variant="silver"
                disabled={!props.session.canRetry()}
                onClick={thenKeepFocus(props.session.onRetryLastChoice)}
              >
                Retry
              </Button>
              <Button
                type="button"
                variant="bronze"
                onClick={thenKeepFocus(props.session.clearRejection)}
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
