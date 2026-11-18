import type { Accessor, JSX } from 'solid-js';

/**
 * What a table shows in its place until a game is on it: loading, not
 * available, or the server's fault, in words from application. The same at a
 * seat and a watch. Mounted by `PlayPage` and `BotVsBotPage`.
 */
export function TablePlaceholder(props: {
  /** The sentence to show. */
  message: Accessor<string>;
}): JSX.Element {
  return (
    // A message laid on pale hide, since it is read (MATERIALS.md:
    // anything read goes on a record).
    <p class="ground-light texture-leather-30 min-h-0 flex-1 bg-leather p-4 text-sm text-muted-foreground">
      {props.message()}
    </p>
  );
}
