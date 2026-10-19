import {
  formatCombatEngagementLine,
  formatCommitmentStatus,
  seatCommitmentSideLabel,
} from '@application';
import type { CombatContextView } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

function commitmentLine(
  label: string,
  status: CombatContextView['whiteCommitment'],
): JSX.Element {
  const line = (
    <p class="m-0.5 flex justify-between gap-2 text-xs text-ink/70">
      <span>{label}</span>
      <span class="font-medium text-ink">{formatCommitmentStatus(status)}</span>
    </p>
  );
  return line;
}

/** Active melee engagement and commitment status. */
export function CombatContextPanel(props: {
  context: Accessor<CombatContextView | undefined>;
  humanSide: Accessor<PlayerSide>;
}): JSX.Element {
  return (
    <Show when={props.context()}>
      {(ctx) => (
        <section
          class="rounded-md border border-ink/10 bg-bronze/10 px-3 py-2.5"
          aria-label="Melee context"
        >
          <p class="m-0 font-display text-xs tracking-widest text-ink/70 uppercase">
            Melee
          </p>
          <p class="mt-1 mb-2 text-sm font-medium">
            {formatCombatEngagementLine(ctx())}
          </p>
          {commitmentLine(
            seatCommitmentSideLabel(props.humanSide(), 'you'),
            props.humanSide() === 'white'
              ? ctx().whiteCommitment
              : ctx().blackCommitment,
          )}
          {commitmentLine(
            seatCommitmentSideLabel(props.humanSide(), 'opponent'),
            props.humanSide() === 'white'
              ? ctx().blackCommitment
              : ctx().whiteCommitment,
          )}
        </section>
      )}
    </Show>
  );
}
