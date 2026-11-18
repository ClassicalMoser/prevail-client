import { gameOutcomeDetail } from '@application';
import type { GameOutcome } from '@application';
import { Button } from '@interface/components';
import type { TableConnectionStatus } from '@ports';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import type { TableLog } from './TableLogDrawer';
import { TableHeader } from './TableHeader';

/**
 * Status line for a bot-vs-bot watch.
 * A hide band between the stone app bar and the wood table. The arris is a
 * short squared lip, inside the padding, so it does not sit under the glyphs.
 * There is no seat and no choice rail. Step plays one bot choice.
 * Round, phase, and outcome are already phrases. This header does not read a game.
 * The status line truncates. Step and Leave stay on the trailing edge, so a
 * longer sentence does not slide the button.
 */
// The watcher reads the round, phase and last step's result, may press Step,
// and may leave. Mounted by `BotVsBotPage`.
// The line itself, with Leave, is `TableHeader`, the same as a seat's.
export function BotVsBotHeader(props: {
  /** A snapshot has arrived, so a round and phase exist to show. */
  hasGame: Accessor<boolean>;
  /** The round number, absent before play starts. */
  roundNumber: Accessor<number | undefined>;
  /** The phase and step in words, from application. */
  phaseLabel: Accessor<string>;
  /** Whether the match is going, ending or over, for the headline. */
  outcome: Accessor<GameOutcome>;
  /** The watch socket's state, as a seat's header shows its own. */
  connectionStatus: Accessor<TableConnectionStatus>;
  /** What the last step did, as a sentence. */
  stepLabel: Accessor<string>;
  /** Whether another step may be asked for. */
  canStep: Accessor<boolean>;
  /** A step is in flight; the button says so. */
  stepPending: Accessor<boolean>;
  /** Why the last step failed, if it did. */
  stepError: Accessor<string | undefined>;
  /**
   * A server fault, said in place as a seat's action bar says it; it is not a
   * refusal.
   */
  streamFault: Accessor<string | undefined>;
  /** The watcher pressed Step. */
  onStep: () => void;
  /** The table's log, opened and closed from the header. */
  log: TableLog;
}): JSX.Element {
  // The closing sentence appears once the match ends; with no action bar
  // here, the header's second row carries it.
  const outcomeDetail = (): string | undefined =>
    gameOutcomeDetail(props.outcome());

  return (
    <TableHeader
      log={props.log}
      hasGameState={props.hasGame}
      roundNumber={props.roundNumber}
      phaseLabel={props.phaseLabel}
      outcome={props.outcome}
      who={() => 'Bot vs bot'}
      connectionStatus={props.connectionStatus}
      actions={
        // Step is silver, the main action; disabled, not hidden.
        <Button
          type="button"
          variant="silver"
          class="w-24"
          disabled={!props.canStep()}
          onClick={() => props.onStep()}
        >
          {props.stepPending() ? 'Stepping…' : 'Step'}
        </Button>
      }
      below={
        // A second row appears only when there is something to say in it.
        <Show
          when={outcomeDetail() || props.stepError() || props.streamFault()}
        >
          <div class="groove-top flex min-h-11 shrink-0 items-center gap-x-3 px-2">
            <Show when={outcomeDetail()}>
              {(detail) => (
                <span class="text-xs text-muted-foreground">{detail()}</span>
              )}
            </Show>
            <Show when={props.streamFault()}>
              {(message) => <p class="text-destructive text-xs">{message()}</p>}
            </Show>
            <Show when={props.stepError()}>
              {(message) => <p class="text-destructive text-xs">{message()}</p>}
            </Show>
          </div>
        </Show>
      }
    >
      {/* What the last step did; it gives way first when the line is tight. */}
      <p class="min-w-0 flex-1 truncate text-xs text-muted-foreground">
        {props.stepLabel()}
      </p>
    </TableHeader>
  );
}
