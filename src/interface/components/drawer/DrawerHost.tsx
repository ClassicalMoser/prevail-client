import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';
import { DRAWER_ROOM } from './Drawer';
import type { DrawerPlace } from './Drawer';

/**
 * The work a drawer hangs beside: it fills the space it is given, measures
 * itself for the drawer's `@wide`, and, once the drawer is there, leaves
 * room at its edge for the drawer's front, so the shut drawer covers none
 * of the work. Mounted by `CardBrowserPage` and `ArmyEditorForm` around
 * their folios and their `CardDrawer`.
 */
function DrawerHost(props: {
  /** Where the drawer hangs, which decides the edge left free. */
  place: DrawerPlace;
  /** The drawer is there, so its front needs room. */
  furnished: boolean;
  /** Extra classes for the work, such as how its pieces sit side by side. */
  class?: string;
  /** The work, and the drawer. */
  children: JSX.Element;
}): JSX.Element {
  return (
    // The outer box is the container the drawer and the room read `@wide`
    // from; the inner one is what the drawer hangs from.
    <div class="@container flex min-h-0 min-w-0 flex-1 flex-col">
      <div
        class={cx(
          'relative flex min-h-0 flex-1 flex-col overflow-hidden',
          props.furnished && DRAWER_ROOM[props.place],
          props.class,
        )}
      >
        {props.children}
      </div>
    </div>
  );
}

export { DrawerHost };
