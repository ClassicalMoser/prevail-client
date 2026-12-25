import {
  createEffect,
  createSignal,
  createUniqueId,
  onCleanup,
} from 'solid-js';
import type { Accessor } from 'solid-js';

/**
 * Whether a drawer is pulled out, and every way it is worked: its pull, its
 * key, Escape, and the controls that fill it. Built by `useDrawer`; read by
 * `Drawer`, by the log, and by whatever opens one, such as a list row that
 * pins a card.
 */
interface DrawerState {
  /** The drawer is pulled out. */
  open: Accessor<boolean>;
  /** Pull it out if it is in, push it in if it is out. */
  toggle: () => void;
  /** Pull it out, as a row does when it puts a card in. */
  show: () => void;
  /** Push it in. */
  close: () => void;
  /** The drawer's element id, which each control of it names in `aria-controls`. */
  id: string;
  /** The drawer's single key, upper case for `aria-keyshortcuts`; none if it has none. */
  key: string | undefined;
  /**
   * The drawer's key opens and closes it while focus is in the page's work
   * (UI.md Input); a key typed into a field is the field's.
   */
  onKeyDown: (event: KeyboardEvent) => void;
  /** Receives the drawer's panel, so Escape pressed inside it closes it. */
  panelRef: (element: HTMLElement) => void;
  /** Receives the pull, so focus has somewhere to go when the drawer closes around it. */
  pullRef: (element: HTMLElement) => void;
}

/** How a drawer starts and which key works it. */
interface DrawerOptions {
  /** The drawer's single key, lower case, such as `l`; none if it has none. */
  key?: string;
  /** When the drawer is wanted unasked, such as the reserve while there are units to place. */
  opensItself?: Accessor<boolean>;
}

/**
 * The open state of one drawer, shared by its pull, its key, Escape and the
 * controls that open it. Until the player opens or closes it, it is open
 * while `opensItself` says so (shut if not given); after that it stays as
 * they left it. Nothing is remembered between visits.
 *
 * Escape closes it from inside the drawer, or from any control that names it
 * in `aria-controls`: that is when the drawer is the top layer (UI.md Input).
 * Pressed anywhere else, Escape is left to the page, which may be cancelling
 * a staged selection.
 */
function useDrawer(options: DrawerOptions = {}): DrawerState {
  // The player's own choice, once they have made one.
  const [chosen, setChosen] = createSignal<boolean | undefined>();
  const id = createUniqueId();
  let panel: HTMLElement | undefined;
  let pull: HTMLElement | undefined;

  const open = (): boolean => chosen() ?? options.opensItself?.() ?? false;
  const toggle = (): void => {
    setChosen(!open());
  };
  const show = (): void => {
    setChosen(true);
  };
  const close = (): void => {
    setChosen(false);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    // Only the drawer's own key, unmodified, so no browser shortcut is taken.
    if (
      options.key === undefined ||
      event.key.toLowerCase() !== options.key ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.defaultPrevented
    ) {
      return;
    }

    // A letter typed into a field, or into a dialog over the page, is text.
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

  const onEscape = (event: KeyboardEvent): void => {
    // Only a plain Escape that nothing else has taken.
    if (event.key !== 'Escape' || event.defaultPrevented) {
      return;
    }
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    // A select list or panel opened above is the top layer, so Escape is its.
    if (target.closest('[role="dialog"], [role="listbox"]') !== null) {
      return;
    }

    // The drawer is the top layer only for focus inside it or on a control
    // of it; elsewhere Escape belongs to the page.
    const inside = panel?.contains(target) === true;
    const controlling =
      target.closest(`[aria-controls~="${CSS.escape(id)}"]`) !== null;
    if (!inside && !controlling) {
      return;
    }
    event.preventDefault();
    setChosen(false);

    // Focus inside a drawer that is closing would be lost to the page, so it
    // goes to the pull, where the player can open it again.
    if (inside) {
      pull?.focus();
    }
  };

  // An effect, not a memo: it keeps a listener on the window in step with
  // the drawer, so Escape works wherever focus is and only while the drawer
  // is out.
  createEffect(() => {
    if (!open()) {
      return;
    }
    globalThis.addEventListener('keydown', onEscape);
    onCleanup(() => {
      globalThis.removeEventListener('keydown', onEscape);
    });
  });

  const panelRef = (element: HTMLElement): void => {
    panel = element;
  };
  const pullRef = (element: HTMLElement): void => {
    pull = element;
  };

  // The drawer's state and every way it is worked.
  const state: DrawerState = {
    open,
    toggle,
    show,
    close,
    id,
    key: options.key?.toUpperCase(),
    onKeyDown,
    panelRef,
    pullRef,
  };
  return state;
}

export { type DrawerOptions, type DrawerState, useDrawer };
