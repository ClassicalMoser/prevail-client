import type { Accessor, JSX } from 'solid-js';

/**
 * The page's one polite live region, visually hidden.
 * It is always mounted, because a status region that appears with its text is
 * often not announced; only its text changes. A screen-reader player hears the
 * phase, whose turn it is, the result of their choice, a fault and the outcome.
 */
// The player hears the sentence the table's announcement memo builds, whenever
// it changes. Mounted by `PlayPage` and `BotVsBotPage`, once each (UI.md ARIA:
// owned by the page, not by each component).
export function PlayLiveRegion(props: {
  /** The announcement; empty before a game is on the table. */
  text: Accessor<string>;
}): JSX.Element {
  return (
    // `<output>` is a polite, atomic status region. `sr-only` keeps it off the screen
    // without hiding it from assistive technology.
    <output class="sr-only">{props.text()}</output>
  );
}
