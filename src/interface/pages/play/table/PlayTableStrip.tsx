import { playerSideLabel } from '@application';
import type { IssuedCommandView } from '@application';
import type { PlayLabeledCommand, PlayRemainingCommandsView } from '@ports';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

function remainingLine(
  side: PlayerSide,
  commands: PlayLabeledCommand[],
): JSX.Element {
  const labels = commands.map((entry) => entry.label);
  const text = labels.join(', ');
  const line = (
    <p class="text-muted-foreground">
      {playerSideLabel(side)} remaining: {text.length > 0 ? text : '—'}
    </p>
  );
  return line;
}

/**
 * Issue-phase remaining commands and issued log.
 * Both sides are named. This strip does not offer a choice.
 */
export function PlayTableStrip(props: {
  remaining: Accessor<PlayRemainingCommandsView>;
  issued: Accessor<IssuedCommandView[]>;
}): JSX.Element {
  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-col gap-2 text-xs">
        {remainingLine('white', props.remaining().white)}
        {remainingLine('black', props.remaining().black)}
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
