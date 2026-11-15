import {
  formatCombatEngagementLine,
  formatCommitmentStatus,
  playerSideLabel,
} from '@application';
import type { CombatContextView } from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// One side's commitment in the melee (§8), as a label and its status. Only
// `CombatContextPanel` calls it.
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

  // The caller gets the row: the side, and what it has committed.
  return line;
}

/** Active melee engagement and commitment status. */
// The player reads which engagement is being fought and what each side has
// committed (§8). Not mounted by any page today; `PlayActionBar` shows the
// engagement line instead.
// TODO(composition): no page mounts this panel, and `PlayActionBar` repeats its engagement line; either mount it or remove it.
export function CombatContextPanel(props: {
  /** The engagement being resolved, or nothing outside a melee. */
  context: Accessor<CombatContextView | undefined>;
}): JSX.Element {
  return (
    <Show when={props.context()}>
      {(ctx) => (
        // A labelled section, because it is a region the player may look for.
        // It is a pale-hide record, for it is read (MATERIALS.md Lettering).
        <section
          class="raised ground-light texture-leather-30 rounded-md bg-leather px-3 py-2.5"
          aria-label="Melee context"
        >
          <p class="m-0 heading text-xs tracking-widest text-foreground">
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
