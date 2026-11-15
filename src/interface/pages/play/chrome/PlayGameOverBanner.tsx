import { gameOutcomeDetail, gameOutcomeHeadline } from '@application';
import type { GameOutcome } from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/** Endgame banner. Names the winning side. It does not say victory or defeat. */
// The player reads who won, and a sentence on how it stands. Not mounted by any
// page today; the header and the action bar draw the same words inline.
// TODO(composition): no page mounts this banner; `PlayHeader` and
// `PlayActionBar` repeat its headline and detail. Mount it or remove it.
export function PlayGameOverBanner(props: {
  /** Whether the game is going, ending or over; the banner shows only the last two. */
  outcome: Accessor<GameOutcome>;
}): JSX.Element {
  // The two sentences come from application so every viewer reads the same.
  const headline = (): string | undefined =>
    gameOutcomeHeadline(props.outcome());
  const detail = (): string | undefined => gameOutcomeDetail(props.outcome());

  return (
    // No headline while play continues, so no banner.
    <Show when={headline()}>
      {(title) => (
        // `<output>` is a live region, so the result is announced when it
        // shows.
        <output class="raised ground-light texture-leather-30 flex flex-col gap-1 rounded-md bg-leather px-3 py-3">
          <p class="heading text-lg tracking-wide text-side-black">{title()}</p>
          <Show when={detail()}>
            {(body) => <p class="text-muted-foreground text-xs">{body()}</p>}
          </Show>
        </output>
      )}
    </Show>
  );
}
