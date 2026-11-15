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
// The player reads which round and phase it is, which side they hold, whether
// the socket is up, what the battle has cost them, and whether the game is
// over; they can leave. Mounted by `PlayPage`. TODO(composition): `R{round} ·
// {phase}` is assembled here from two accessors, where UI.md says the interface
// renders the string it is given; application should supply the line.
// TODO(composition): the Leave game link is repeated in `BotVsBotHeader`, and
// is a bare icon, neither a plate nor a stud (MATERIALS.md Controls: every
// button is a metal plate). TODO(wrong): `focus-visible:outline-foreground` on
// the Leave link is dead: the global focus ring wins and a control does not
// choose its own focus colour (MATERIALS.md Light and edges). TODO(wrong): no
// live region announces a change of phase, a stream fault or the outcome.
export function PlayHeader(props: {
  /** The side this seat plays; named in the status line. */
  humanSide: Accessor<PlayerSide>;
  /** The seat session: connection, pressure chip, pending and wait hint. */
  session: UseSeatPlaySessionResult;
  /** Whether a snapshot has arrived; the round and phase wait for it. */
  hasGameState: Accessor<boolean>;
  /** The round number, absent before play starts. */
  roundNumber: Accessor<number | undefined>;
  /** The phase and step in words, from application. */
  phaseLabel: Accessor<string>;
  /** Whether the game is going, ending or over, for the headline. */
  outcome: Accessor<GameOutcome>;
}): JSX.Element {
  // The winner's headline appears only once the game has an outcome.
  const outcomeLabel = (): string | undefined =>
    gameOutcomeHeadline(props.outcome());
  return (
    <header class="bar flex shrink-0 flex-col text-sm">
      <div class="flex flex-nowrap items-center gap-x-3 overflow-hidden px-2 py-1.5">
        {/* Before the first snapshot there is no round or phase to show. */}
        <Show when={props.hasGameState()}>
          <span
            class="min-w-0 truncate heading text-xs tracking-wide whitespace-nowrap text-foreground"
            // The line truncates in a narrow bar; the title carries the full
            // phase for a pointer.
            title={props.phaseLabel()}
          >
            R{props.roundNumber() ?? '—'} · {props.phaseLabel()}
          </span>
        </Show>
        <span class="shrink-0 text-[0.65rem] whitespace-nowrap text-muted-foreground">
          {playerSideLabel(props.humanSide())} ·{' '}
          {connectionStatusLabel(props.session.connectionStatus())}
        </span>
        {/* What the battle has cost this seat: routs, lost commanders. */}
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
        {/* A choice is with the server; the player is told to wait. */}
        <Show when={props.session.choicePending()}>
          <span class="text-xs text-muted-foreground">Waiting for server…</span>
        </Show>
        {/* Why the player cannot act now, such as the opponent's turn. */}
        <Show when={props.session.waitHint()}>
          {(hint) => (
            <span class="text-xs text-muted-foreground">{hint()}</span>
          )}
        </Show>
        {/* The name is on the link because the icon has no text. */}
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
