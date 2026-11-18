import { createSignal, createUniqueId } from 'solid-js';
import type { Accessor } from 'solid-js';

/** Whether one of a table's drawers is open, and how the table opens it. */
interface TableDrawer {
  /** The drawer is open beside the table. */
  open: Accessor<boolean>;
  /** Open it if it is closed, close it if open. */
  toggle: () => void;
  /** The drawer's element id, which its toggle controls. */
  id: string;
  /**
   * The drawer's key opens and closes it while focus is in the game (UI.md
   * Input); a key typed into a field is the field's.
   */
  onKeyDown: (event: KeyboardEvent) => void;
}

/**
 * The open state of one drawer of a table, the log or the reserve, shared by
 * its toggle, its key and the drawer itself. Until the player opens or closes
 * it, it is open while `opensItself` says so (closed if not given); after
 * that it stays as they left it. A table remembers nothing between visits.
 *
 * @param key - The drawer's single key, lower case, such as `l`.
 * @param opensItself - When the drawer is wanted unasked, such as the reserve
 *   while there are units to place.
 */
function useTableDrawer(
  key: string,
  opensItself?: Accessor<boolean>,
): TableDrawer {
  // The player's own choice, once they have made one.
  const [chosen, setChosen] = createSignal<boolean | undefined>();
  const open = (): boolean => chosen() ?? opensItself?.() ?? false;
  const toggle = (): void => {
    setChosen(!open());
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (
      event.key.toLowerCase() !== key ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.defaultPrevented
    ) {
      return;
    }
    const target = event.target;
    const typing =
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest('input, textarea, select, [role="dialog"]') !== null);
    if (typing) {
      return;
    }
    event.preventDefault();
    toggle();
  };

  // The drawer's state, its toggle and its key.
  return { open, toggle, id: createUniqueId(), onKeyDown };
}

export { type TableDrawer, useTableDrawer };
