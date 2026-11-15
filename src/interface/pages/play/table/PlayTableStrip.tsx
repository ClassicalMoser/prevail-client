import { playerSideLabel } from '@application';
import type { IssuedCommandView } from '@application';
import type { PlayLabeledCommand, PlayRemainingCommandsView } from '@ports';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// One side's commands still to be issued, as a sentence. Only `PlayTableStrip`
// calls it.
function remainingLine(
  side: PlayerSide,
  commands: PlayLabeledCommand[],
): JSX.Element {
  // The labels are application's words; they are only joined here.
  const labels = commands.map((entry) => entry.label);
  const text = labels.join(', ');
  const line = (
    <p class="text-muted-foreground">
      {playerSideLabel(side)} remaining: {text.length > 0 ? text : '—'}
    </p>
  );

  // The caller gets one line naming the side and its remaining commands.
  return line;
}

/**
 * Issue-phase remaining commands and issued log.
 * Both sides are named. This strip does not offer a choice.
 */
// The player reads which commands each side has left to issue and which have
// been issued this phase (§4.3). Not mounted by any page. TODO(composition): no
// page mounts `PlayTableStrip`; the rail does not show remaining or issued
// commands. Mount it or remove it.
export function PlayTableStrip(props: {
  /** The commands each side still has to issue. */
  remaining: Accessor<PlayRemainingCommandsView>;
  /** The commands issued so far, with the units each was given to. */
  issued: Accessor<IssuedCommandView[]>;
}): JSX.Element {
  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-col gap-2 text-xs">
        {remainingLine('white', props.remaining().white)}
        {remainingLine('black', props.remaining().black)}
      </div>

      {/* A list, since the issued commands are a set of items. */}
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
