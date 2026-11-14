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
export function BotVsBotHeader(props: {
  hasGame: Accessor<boolean>;
  roundNumber: Accessor<number | undefined>;
  phaseLabel: Accessor<string>;
  outcome: Accessor<GameOutcome>;
  stepLabel: Accessor<string>;
  canStep: Accessor<boolean>;
  stepPending: Accessor<boolean>;
  stepError: Accessor<string | undefined>;
  onStep: () => void;
}): JSX.Element {
  const outcomeLabel = (): string | undefined =>
    gameOutcomeHeadline(props.outcome());
  const outcomeDetail = (): string | undefined =>
    gameOutcomeDetail(props.outcome());

  return (
    <header class="ground-dark texture-leather-30 edge-square flex shrink-0 flex-col bg-woad text-sm">
      <div class="flex flex-nowrap items-center gap-x-3 overflow-hidden px-2 py-1.5">
        <span class="shrink-0 text-[0.65rem] whitespace-nowrap text-muted-foreground">
          Bot vs bot
        </span>
        <p class="min-w-0 flex-1 truncate text-xs text-muted-foreground">
          <Show when={props.hasGame()}>
            <span class="font-display tracking-wide text-foreground">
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
          <Button
            type="button"
            variant="bronze"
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
