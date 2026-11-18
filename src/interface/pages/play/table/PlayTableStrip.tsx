import { playerSideLabel } from '@application';
import type { PlayLabeledCommand, PlayRemainingCommandsView } from '@ports';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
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
 * Issue-phase remaining commands, both sides named. What has been issued is
 * the game log's. This strip does not offer a choice.
 */
// The player reads which commands each side has left to issue this phase
// (§4.3). Not mounted by any page.
// TODO(composition): no page mounts `PlayTableStrip`; the rail does not show remaining commands. Mount it or remove it.
export function PlayTableStrip(props: {
  /** The commands each side still has to issue. */
  remaining: Accessor<PlayRemainingCommandsView>;
}): JSX.Element {
  return (
    <div class="flex flex-col gap-2 text-xs">
      {remainingLine('white', props.remaining().white)}
      {remainingLine('black', props.remaining().black)}
    </div>
  );
}
