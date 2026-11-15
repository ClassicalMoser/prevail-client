import { gameOutcomeDetail, gameOutcomeHeadline } from '@application';
import type { GameOutcome } from '@application';
import { Button } from '@interface/components';
import { Link } from '@tanstack/solid-router';
import { X } from 'lucide-solid';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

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
// and may leave. Mounted by `BotVsBotPage`. TODO(composition): `R{round} ·
// {phase}` is assembled here, as in `PlayHeader`, where UI.md says the
// interface renders the string it is given. TODO(composition): the Leave game
// link is the same as in `PlayHeader` and is a bare icon, neither a plate nor a
// stud (MATERIALS.md Controls). TODO(wrong): `focus-visible:outline-foreground`
// on the Leave link is dead: the global focus ring wins (MATERIALS.md Light and
// edges). TODO(wrong): the step sentence, the outcome and a step error are not
// announced; no live region.
export function BotVsBotHeader(props: {
  /** A snapshot has arrived, so a round and phase exist to show. */
  hasGame: Accessor<boolean>;
  /** The round number, absent before play starts. */
  roundNumber: Accessor<number | undefined>;
  /** The phase and step in words, from application. */
  phaseLabel: Accessor<string>;
  /** Whether the match is going, ending or over, for the headline. */
  outcome: Accessor<GameOutcome>;
  /** What the last step did, as a sentence. */
  stepLabel: Accessor<string>;
  /** Whether another step may be asked for. */
  canStep: Accessor<boolean>;
  /** A step is in flight; the button says so. */
  stepPending: Accessor<boolean>;
  /** Why the last step failed, if it did. */
  stepError: Accessor<string | undefined>;
  /** The watcher pressed Step. */
  onStep: () => void;
}): JSX.Element {
  // The winner's headline and closing sentence appear once the match ends.
  const outcomeLabel = (): string | undefined =>
    gameOutcomeHeadline(props.outcome());
  const outcomeDetail = (): string | undefined =>
    gameOutcomeDetail(props.outcome());

  return (
    <header class="bar flex shrink-0 flex-col text-sm">
      <div class="flex flex-nowrap items-center gap-x-3 overflow-hidden px-2 py-1.5">
        <span class="shrink-0 text-[0.65rem] whitespace-nowrap text-muted-foreground">
          Bot vs bot
        </span>
        <p class="min-w-0 flex-1 truncate text-xs text-muted-foreground">
          <Show when={props.hasGame()}>
            <span class="heading tracking-wide text-foreground">
              R{props.roundNumber() ?? '—'} · {props.phaseLabel()}
              {' · '}
            </span>
          </Show>
          {props.stepLabel()}
          <Show when={outcomeLabel()}>
            {(label) => (
              <span class="font-medium text-foreground"> · {label()}</span>
            )}
          </Show>
        </p>
        <div class="flex shrink-0 items-center gap-2">
          {/* Step is silver, the main action; disabled, not hidden. */}
          <Button
            type="button"
            variant="silver"
            class="w-24"
            disabled={!props.canStep()}
            onClick={() => props.onStep()}
          >
            {props.stepPending() ? 'Stepping…' : 'Step'}
          </Button>
          <Link
            to="/play"
            class="inline-flex size-8 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            aria-label="Leave game"
            title="Leave game"
          >
            <X class="size-4" />
          </Link>
        </div>
      </div>
      {/* A second row appears only when there is something to say in it. */}
      <Show when={outcomeDetail() || props.stepError()}>
        <div class="groove-top flex min-h-11 shrink-0 items-center gap-x-3 px-2">
          <Show when={outcomeDetail()}>
            {(detail) => (
              <span class="text-xs text-muted-foreground">{detail()}</span>
            )}
          </Show>
          <Show when={props.stepError()}>
            {(message) => <p class="text-destructive text-xs">{message()}</p>}
          </Show>
        </div>
      </Show>
    </header>
  );
}
