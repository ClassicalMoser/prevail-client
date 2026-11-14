import { phaseLabel } from '@application';
import type { PhaseSummary } from '@application';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

function formatPhaseSummary(summary: PhaseSummary | undefined): string {
  const label = phaseLabel(summary);
  return label;
}

/** A section named by its title, so it is a landmark a screen reader can find. */
export const GameStatus = (props: {
  hasGameState: Accessor<boolean>;
  roundNumber: Accessor<number | undefined>;
  initiative: Accessor<string | undefined>;
  phaseSummary: Accessor<PhaseSummary | undefined>;
}): JSX.Element => (
  <section class="w-full max-w-md" aria-labelledby="game-status-heading">
    <Card surface="notice" class="text-left">
      <CardHeader>
        <CardTitle id="game-status-heading">Game status</CardTitle>
        <Show when={!props.hasGameState()}>
          <CardDescription>No game loaded yet.</CardDescription>
        </Show>
      </CardHeader>
      <Show when={props.hasGameState()}>
        <CardContent>
          <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt class="text-muted-foreground">Round</dt>
            <dd>{props.roundNumber() ?? '—'}</dd>
            <dt class="text-muted-foreground">Initiative</dt>
            <dd>{props.initiative() ?? '—'}</dd>
            <dt class="text-muted-foreground">Phase</dt>
            <dd>{formatPhaseSummary(props.phaseSummary())}</dd>
          </dl>
        </CardContent>
      </Show>
    </Card>
  </section>
);
