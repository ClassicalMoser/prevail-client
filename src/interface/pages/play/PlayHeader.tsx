import {
  connectionStatusLabel,
  formatCombatEngagementLine,
  gameOutcomeDetail,
  gameOutcomeHeadline,
  playerSideLabel,
} from '@application';
import type { GameOutcome, UseSeatPlaySessionResult } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { Button } from '@interface/components';
import { Link } from '@tanstack/solid-router';
import { PlayChoicePanel } from './choices/PlayChoicePanel';
import { X } from 'lucide-solid';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Status line and the choice rail for this seat.
 * The page passes the session whole so this header can read the accessors it
 * needs without the page listing every one. Nothing here decides legality.
 * `choiceType` stays on the presentation the rail already built.
 * Round, phase, and outcome come from the core game projection, not the session.
 * Combat is one engagement line from `combatContext`. The rules objects inside
 * that view are formatted by `formatCombatEngagementLine` before they reach JSX.
 */
export function PlayHeader(props: {
  humanSide: Accessor<PlayerSide>;
  session: UseSeatPlaySessionResult;
  hasGameState: Accessor<boolean>;
  roundNumber: Accessor<number | undefined>;
  phaseLabel: Accessor<string>;
  outcome: Accessor<GameOutcome>;
}): JSX.Element {
  const outcomeLabel = (): string | undefined =>
    gameOutcomeHeadline(props.outcome());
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
    <header class="border-border flex shrink-0 flex-col border-b text-sm">
      <div class="flex flex-nowrap items-center gap-x-3 overflow-hidden px-2 py-1.5">
        <Show when={props.hasGameState()}>
          <span
            class="text-foreground min-w-0 truncate font-display text-xs tracking-wide whitespace-nowrap"
            title={props.phaseLabel()}
          >
            R{props.roundNumber() ?? '—'} · {props.phaseLabel()}
          </span>
        </Show>
        <span class="text-muted-foreground shrink-0 text-[0.65rem] whitespace-nowrap">
          {playerSideLabel(props.humanSide())} ·{' '}
          {connectionStatusLabel(props.session.connectionStatus())}
        </span>
        <Show when={props.session.pressure()}>
          {(chip) => (
            <span class="text-muted-foreground border-l border-ink/10 pl-3 text-xs">
              {chip()}
            </span>
          )}
        </Show>
        <Show when={outcomeLabel()}>
          {(label) => (
            <span class="text-foreground text-xs font-medium">{label()}</span>
          )}
        </Show>
        <Show when={props.session.choicePending()}>
          <span class="text-muted-foreground text-xs">Waiting for server…</span>
        </Show>
        <Show when={props.session.waitHint()}>
          {(hint) => (
            <span class="text-muted-foreground text-xs">{hint()}</span>
          )}
        </Show>
        <Link
          to="/play"
          class="text-muted-foreground hover:text-foreground hover:bg-muted ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-md"
          aria-label="Leave game"
          title="Leave game"
        >
          <X class="size-4" />
        </Link>
      </div>
      <div class="border-border bg-background flex min-h-11 shrink-0 flex-nowrap items-center gap-x-3 overflow-x-auto border-t px-2">
        <Show when={engagement()}>
          {(line) => (
            <span class="text-muted-foreground text-xs">{line()}</span>
          )}
        </Show>
        <Show when={outcomeDetail()}>
          {(detail) => (
            <span class="text-muted-foreground text-xs">{detail()}</span>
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
        />
        <Show when={props.session.canUndo()}>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={props.session.onUndo}
          >
            Undo
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={props.session.onResetSelection}
          >
            Cancel
          </Button>
        </Show>
        <Show when={props.session.choiceRejectedMessage()}>
          {(message) => (
            <>
              <p class="text-destructive text-xs">Rejected: {message()}</p>
              <Button
                type="button"
                size="sm"
                disabled={!props.session.canRetry()}
                onClick={props.session.onRetryLastChoice}
              >
                Retry
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={props.session.clearRejection}
              >
                Dismiss
              </Button>
            </>
          )}
        </Show>
      </div>
    </header>
  );
}
