import { inspectableCardAt } from '@interface/lib';
import type { InspectableCard } from '@interface/lib';
import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { Portal } from 'solid-js/web';
import { PublishedCardFace } from './authoring/published-card-face';

/** How long a finger rests on a card before it is held up. */
const longPressMs = 500;

/**
 * Hold Alt (Option on a Mac) to see the card under the pointer, or in focus,
 * large in the middle of the window; let go and it is gone. A long press does
 * the same on a touch screen. Any element marked with `inspectAttributes` is
 * a card to inspect: every published card face, and a board cell with a unit.
 * Escape, another key, or leaving the window puts the card down.
 */
// Mounted once by `RootLayout`, so the gesture is the same on every page; it
// listens on the document and reads only the marks, never the game.
function CardInspectLayer(): JSX.Element {
  const [held, setHeld] = createSignal<InspectableCard | undefined>();
  // The element the player last pointed at or moved focus to; the card is
  // read from it, so the most recent of pointer and keyboard wins.
  let recent: Element | null = null;
  let altDown = false;
  let pressTimer: ReturnType<typeof setTimeout> | undefined = undefined;

  const putDown = (): void => {
    altDown = false;
    if (pressTimer !== undefined) {
      clearTimeout(pressTimer);
      pressTimer = undefined;
    }
    setHeld(undefined);
  };

  const onPointerOver = (event: PointerEvent): void => {
    recent = event.target instanceof Element ? event.target : null;
    // While Alt is held, pointing at another card holds that one up.
    if (altDown) {
      setHeld(inspectableCardAt(recent));
    }
  };
  const onFocusIn = (event: FocusEvent): void => {
    recent = event.target instanceof Element ? event.target : null;
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Alt') {
      if (!event.repeat) {
        altDown = true;
        setHeld(inspectableCardAt(recent));
      }
      return;
    }
    // Escape puts the card down and does nothing else, so it does not also
    // cancel the seat's staged choice.
    if (event.key === 'Escape' && held() !== undefined) {
      event.preventDefault();
      event.stopPropagation();
    }
    // Any other key (Alt+Tab, Alt+Left) means the look is over; the key
    // itself is left to the browser.
    putDown();
  };
  const onKeyUp = (event: KeyboardEvent): void => {
    if (event.key === 'Alt') {
      // Alt let go alone hands focus to some browsers' menu bar. That is
      // kept from happening only when Alt held a card up, so Alt pressed
      // over nothing still does what the browser makes it do (UI.md Input).
      if (held() !== undefined) {
        event.preventDefault();
      }
      putDown();
    }
  };
  const onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') {
      return;
    }
    const target = event.target instanceof Element ? event.target : null;
    const card = inspectableCardAt(target);
    if (card === undefined) {
      return;
    }
    pressTimer = setTimeout(() => {
      pressTimer = undefined;
      setHeld(card);
    }, longPressMs);
  };
  // A finger lifted or taken by a scroll ends a long press; a mouse button
  // does not put down a card that Alt holds.
  const onPointerEnd = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') {
      putDown();
    }
  };
  // A long press would also open the browser's menu for the image.
  const onContextMenu = (event: Event): void => {
    if (held() !== undefined) {
      event.preventDefault();
    }
  };

  document.addEventListener('pointerover', onPointerOver);
  document.addEventListener('focusin', onFocusIn);
  onMount(() => {
    // Capture, so Escape is seen before a page's own Escape handler.
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointerup', onPointerEnd);
    document.addEventListener('pointercancel', onPointerEnd);
    document.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('blur', putDown);
    onCleanup(() => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerup', onPointerEnd);
      document.removeEventListener('pointercancel', onPointerEnd);
      document.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('blur', putDown);
      putDown();
    });
  });

  return (
    <Show when={held()}>
      {(card) => (
        <Portal>
          {/* The card is an enlargement of one the page already names and */}
          {/* describes, so it is hidden from assistive tech, and it ignores */}
          {/* the pointer so it never steals what is under it. */}
          <div
            class="pointer-events-none fixed inset-0 z-9999 grid place-items-center"
            aria-hidden="true"
          >
            <PublishedCardFace
              kind={card().kind}
              id={card().id}
              version={card().version}
              name={card().name}
              size="inspect"
              // `lifted`: it floats over the page (MATERIALS, Light and edges).
              class="lifted"
            />
          </div>
        </Portal>
      )}
    </Show>
  );
}

export { CardInspectLayer };
