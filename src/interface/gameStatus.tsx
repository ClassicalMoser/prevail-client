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

/** The phase and step in words, as application words them. */
function formatPhaseSummary(summary: PhaseSummary | undefined): string {
  const label = phaseLabel(summary);
  // The caller gets the phase line the status list shows.
  return label;
}

/** A section named by its title, so it is a landmark a screen reader can find. */
// TODO(composition): `GameStatus` is exported by `index.ts` but no page mounts it (searched src/interface/pages); the play pages show round and phase in their own bars. What would settle it: remove it, or mount it.
// The player reads the round, who holds initiative and the phase. It draws
// accessors given to it and owns nothing.
export const GameStatus = (props: {
  /** Whether a game has arrived; until then the card says none is loaded. */
  hasGameState: Accessor<boolean>;
  /** The round number, or none before the first. */
  roundNumber: Accessor<number | undefined>;
  /** Who holds initiative, in words. */
  initiative: Accessor<string | undefined>;
  /** The phase and step. */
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
      {/* A definition list, since each line is a term and its value. */}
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
