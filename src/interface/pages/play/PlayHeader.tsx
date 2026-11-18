import { playerSideLabel } from '@application';
import type { GameOutcome, UseSeatPlaySessionResult } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import type { TableLog } from './chrome/TableLogDrawer';
import { TableHeader } from './chrome/TableHeader';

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
// over; they can leave. Mounted by `PlayPage`.
// The line itself, with Leave, is `TableHeader`, the same as a watch's.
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
  /** The table's log, opened and closed from the header. */
  log: TableLog;
}): JSX.Element {
  return (
    <TableHeader
      log={props.log}
      hasGameState={props.hasGameState}
      roundNumber={props.roundNumber}
      phaseLabel={props.phaseLabel}
      outcome={props.outcome}
      who={() => playerSideLabel(props.humanSide())}
      connectionStatus={props.session.connectionStatus}
    >
      {/* What the battle has cost this seat: routs, lost commanders. */}
      <Show when={props.session.pressure()}>
        {(chip) => (
          <span class="groove-left pl-3 text-xs text-muted-foreground">
            {chip()}
          </span>
        )}
      </Show>
      {/* A choice is with the server; the player is told to wait. */}
      <Show when={props.session.choicePending()}>
        <span class="text-xs text-muted-foreground">Waiting for server…</span>
      </Show>
      {/* Why the player cannot act now, such as the opponent's turn. */}
      <Show when={props.session.waitHint()}>
        {(hint) => <span class="text-xs text-muted-foreground">{hint()}</span>}
      </Show>
    </TableHeader>
  );
}
