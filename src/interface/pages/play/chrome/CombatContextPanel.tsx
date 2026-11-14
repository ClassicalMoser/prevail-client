import {
  formatCombatEngagementLine,
  formatCommitmentStatus,
  playerSideLabel,
} from '@application';
import type { CombatContextView } from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

function commitmentLine(
  label: string,
  status: CombatContextView['whiteCommitment'],
): JSX.Element {
  const line = (
    <p class="m-0.5 flex justify-between gap-2 text-xs text-muted-foreground">
      <span>{label}</span>
      <span class="font-medium text-foreground">
        {formatCommitmentStatus(status)}
      </span>
    </p>
  );
  return line;
}

/** Active melee engagement and commitment status. */
export function CombatContextPanel(props: {
  context: Accessor<CombatContextView | undefined>;
}): JSX.Element {
  return (
    <Show when={props.context()}>
      {(ctx) => (
        <section
          class="raised ground-light texture-leather-30 rounded-md bg-leather px-3 py-2.5"
          aria-label="Melee context"
        >
          <p class="m-0 font-display text-xs tracking-widest text-foreground uppercase">
            Melee
          </p>
          <p class="mt-1 mb-2 text-sm font-medium">
            {formatCombatEngagementLine(ctx())}
          </p>
          {commitmentLine(playerSideLabel('white'), ctx().whiteCommitment)}
          {commitmentLine(playerSideLabel('black'), ctx().blackCommitment)}
        </section>
      )}
    </Show>
  );
}
