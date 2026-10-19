import type { IssuedCommandView } from '@application';
import type { PlayRemainingCommandsView } from '@ports';
import { Button } from '@interface/components';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Issue-phase remaining commands and issued log.
 */
export function PlayTableStrip(props: {
  remaining: Accessor<PlayRemainingCommandsView>;
  issued: Accessor<IssuedCommandView[]>;
  onSelectRemaining?: (index: number) => void;
}): JSX.Element {
  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-col gap-2 text-xs">
        <div class="flex flex-col gap-1.5">
          <p class="text-muted-foreground">Your remaining</p>
          <Show
            when={props.remaining().you.length > 0}
            fallback={<p class="text-muted-foreground">—</p>}
          >
            <div class="flex flex-wrap gap-1.5">
              <For each={props.remaining().you}>
                {(command) => (
                  <Show
                    when={props.remaining().canSelect}
                    fallback={
                      <span class="border-border rounded-md border px-2 py-1">
                        {command.label}
                      </span>
                    }
                  >
                    <Button
                      type="button"
                      size="sm"
                      variant={command.selected ? 'default' : 'outline'}
                      onClick={() => props.onSelectRemaining?.(command.index)}
                    >
                      {command.label}
                    </Button>
                  </Show>
                )}
              </For>
            </div>
          </Show>
        </div>
        <p class="text-muted-foreground">
          Opponent remaining:{' '}
          {props
            .remaining()
            .opponent.map((entry) => entry.label)
            .join(', ') || '—'}
        </p>
      </div>

      <Show when={props.issued().length > 0}>
        <ul class="flex flex-col gap-1 text-xs">
          <For each={props.issued()}>
            {(entry) => (
              <li>
                {entry.playerLabel}: {entry.commandLabel}
                <Show when={entry.unitLabels.length > 0}>
                  {' '}
                  ({entry.unitLabels.join(', ')})
                </Show>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
