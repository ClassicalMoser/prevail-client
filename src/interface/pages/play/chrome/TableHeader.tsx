import {
  connectionStatusLabel,
  gameOutcomeHeadline,
  roundPhaseLabel,
} from '@application';
import type { GameOutcome } from '@application';
import type { TableConnectionStatus } from '@ports';
import { Link } from '@tanstack/solid-router';
import { X } from 'lucide-solid';
import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import type { TableLog } from './TableLogDrawer';

/**
 * Status line for any table, a seat's or a watch's: round and phase, who sits
 * here and whether the socket is up, the outcome, and the way out. Each table
 * adds what only it has: a seat its losses, its wait and its hint; a watch its
 * last step, Step, and a second row.
 * A hide band between the stone app bar and the wood table. The arris is a
 * short squared lip, inside the padding, so it does not sit under the glyphs.
 * Round, phase, and outcome are already phrases. This header does not read a game.
 * The line truncates. The actions and Leave stay on the trailing edge.
 */
// Mounted by `PlayHeader` and `BotVsBotHeader`.
// TODO(composition): the Leave game link is a bare icon, neither a plate nor a stud (MATERIALS.md Controls: every button is a metal plate).
// TODO(wrong): `focus-visible:outline-foreground` on the Leave link is dead: the global focus ring wins and a control does not choose its own focus colour (MATERIALS.md Light and edges).
export function TableHeader(props: {
  /** Whether a snapshot has arrived; the round and phase wait for it. */
  hasGameState: Accessor<boolean>;
  /** The round number, absent before play starts. */
  roundNumber: Accessor<number | undefined>;
  /** The phase and step in words, from application. */
  phaseLabel: Accessor<string>;
  /** Whether the game is going, ending or over, for the headline. */
  outcome: Accessor<GameOutcome>;
  /** Who sits at this table, in words: a side, or "Bot vs bot". */
  who: Accessor<string>;
  /** The socket's state, named after who sits here. */
  connectionStatus: Accessor<TableConnectionStatus>;
  /** What only this table says on the line, after the outcome. */
  children?: JSX.Element;
  /** Controls only this table has, before Leave. */
  actions?: JSX.Element;
  /** A second row only this table has; it shows itself when it has words. */
  below?: JSX.Element;
  /** The table's log, which the header's Log plate opens and closes. */
  log: TableLog;
}): JSX.Element {
  // The winner's headline appears only once the game has an outcome.
  const outcomeLabel = (): string | undefined =>
    gameOutcomeHeadline(props.outcome());
  // The round and phase as one pronounceable line, "Round 3, Issue commands".
  const roundPhase = (): string | undefined =>
    roundPhaseLabel(props.roundNumber(), props.phaseLabel());
  return (
    // Above the table, so the far hand on a watch tucks under it.
    <header class="bar relative z-10 flex shrink-0 flex-col text-sm">
      <div class="flex flex-nowrap items-center gap-x-3 overflow-hidden px-2 py-1.5">
        {/* Before the first snapshot there is no round or phase to show. */}
        <Show when={props.hasGameState()}>
          <span
            class="min-w-0 truncate heading text-xs tracking-wide whitespace-nowrap text-foreground"
            // The line truncates in a narrow bar; the title carries the full
            // phase for a pointer.
            title={props.phaseLabel()}
          >
            {roundPhase()}
          </span>
        </Show>
        <span class="shrink-0 text-[0.65rem] whitespace-nowrap text-muted-foreground">
          {props.who()} · {connectionStatusLabel(props.connectionStatus())}
        </span>
        <Show when={outcomeLabel()}>
          {(label) => <span class="text-xs font-medium">{label()}</span>}
        </Show>
        {props.children}
        <div class="ml-auto flex shrink-0 items-center gap-2">
          {props.actions}
          {/* Opens the log beside the table; `L` does the same. */}
          <Button
            type="button"
            variant="bronze"
            size="xs"
            aria-expanded={props.log.open()}
            aria-controls={props.log.id}
            aria-keyshortcuts="L"
            onClick={() => {
              props.log.toggle();
            }}
          >
            Log
          </Button>
          {/* The name is on the link because the icon has no text. */}
          <Link
            to="/play"
            class="inline-flex size-8 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            aria-label="Leave game"
            title="Leave game"
          >
            <X class="size-4" />
          </Link>
        </div>
      </div>
      {props.below}
    </header>
  );
}
