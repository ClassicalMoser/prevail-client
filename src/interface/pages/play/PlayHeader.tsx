import {
  connectionStatusLabel,
  gameOutcomeHeadline,
  playerSideLabel,
} from '@application';
import type { GameOutcome, UseSeatPlaySessionResult } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { Link } from '@tanstack/solid-router';
import { X } from 'lucide-solid';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Status line for this seat: round, phase, connection, and outcome.
 * The choice rail lives in `PlayActionBar`, under the table.
 * A hide band between the stone app bar and the wood table. The arris is a
 * short squared lip, inside the padding, so it does not sit under the glyphs.
 * The page passes the session whole so this header can read the accessors it
 * needs without the page listing every one. Nothing here decides legality.
 * Round, phase, and outcome come from the core game projection, not the session.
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
  return (
    <header class="ground-dark texture-leather-30 edge-square flex shrink-0 flex-col bg-woad text-sm">
      <div class="flex flex-nowrap items-center gap-x-3 overflow-hidden px-2 py-1.5">
        <Show when={props.hasGameState()}>
          <span
            class="min-w-0 truncate font-display text-xs tracking-wide whitespace-nowrap text-foreground"
            title={props.phaseLabel()}
          >
            R{props.roundNumber() ?? '—'} · {props.phaseLabel()}
          </span>
        </Show>
        <span class="shrink-0 text-[0.65rem] whitespace-nowrap text-muted-foreground">
          {playerSideLabel(props.humanSide())} ·{' '}
          {connectionStatusLabel(props.session.connectionStatus())}
        </span>
        <Show when={props.session.pressure()}>
          {(chip) => (
            <span class="groove-left pl-3 text-xs text-muted-foreground">
              {chip()}
            </span>
          )}
        </Show>
        <Show when={outcomeLabel()}>
          {(label) => <span class="text-xs font-medium">{label()}</span>}
        </Show>
        <Show when={props.session.choicePending()}>
          <span class="text-xs text-muted-foreground">Waiting for server…</span>
        </Show>
        <Show when={props.session.waitHint()}>
          {(hint) => (
            <span class="text-xs text-muted-foreground">{hint()}</span>
          )}
        </Show>
        <Link
          to="/play"
          class="ml-auto inline-flex size-8 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          aria-label="Leave game"
          title="Leave game"
        >
          <X class="size-4" />
        </Link>
      </div>
    </header>
  );
}
