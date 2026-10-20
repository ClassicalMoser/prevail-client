import { gameOutcomeDetail, gameOutcomeHeadline } from '@application';
import type { GameOutcome } from '@application';
import { Button } from '@interface/components';
import { Link } from '@tanstack/solid-router';
import { X } from 'lucide-solid';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Status line for a bot-vs-bot watch.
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
    <header class="border-border flex shrink-0 flex-col border-b text-sm">
      <div class="flex flex-nowrap items-center gap-x-3 overflow-hidden px-2 py-1.5">
        <span class="text-muted-foreground shrink-0 text-[0.65rem] whitespace-nowrap">
          Bot vs bot
        </span>
        <p class="text-muted-foreground min-w-0 flex-1 truncate text-xs">
          <Show when={props.hasGame()}>
            <span class="text-foreground font-display tracking-wide">
              R{props.roundNumber() ?? '—'} · {props.phaseLabel()}
              {' · '}
            </span>
          </Show>
          {props.stepLabel()}
          <Show when={outcomeLabel()}>
            {(label) => (
              <span class="text-foreground font-medium"> · {label()}</span>
            )}
          </Show>
        </p>
        <div class="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            size="sm"
            class="w-24"
            disabled={!props.canStep()}
            onClick={() => props.onStep()}
          >
            {props.stepPending() ? 'Stepping…' : 'Step'}
          </Button>
          <Link
            to="/play"
            class="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-8 items-center justify-center rounded-md"
            aria-label="Leave game"
            title="Leave game"
          >
            <X class="size-4" />
          </Link>
        </div>
      </div>
      <Show when={outcomeDetail() || props.stepError()}>
        <div class="border-border flex min-h-11 shrink-0 items-center gap-x-3 border-t px-2">
          <Show when={outcomeDetail()}>
            {(detail) => (
              <span class="text-muted-foreground text-xs">{detail()}</span>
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
