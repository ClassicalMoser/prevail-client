import { inspectTargetAt, placeCardPreview } from '@interface/lib';
import type { CardPreviewPlacement, InspectTarget } from '@interface/lib';
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onCleanup,
  onMount,
  Show,
} from 'solid-js';
import type { JSX } from 'solid-js';
import { Portal } from 'solid-js/web';
import { PublishedCardFace } from './authoring/published-card-face';

/** How long a finger rests on a card before it is held up. */
const longPressMs = 500;

/** First-paint size of one inspect face (28rem × 7/5) before it is measured. */
const estimatedCard = { width: 448, height: 627 };

/**
 * Hold Alt (Option on a Mac) and the card under the pointer, or in focus,
 * grows where it lies; let go and it is gone. A long press does the same on a
 * touch screen. Nothing opens by hover or focus alone. A card is an element
 * marked with `inspectAttributes`; a group (`inspectGroup`: a space, a hand
 * card, a mat) holds up every card in it side by side, so both units of an
 * engaged space are seen. Escape, another key, or leaving the window puts the
 * cards down.
 */
// Mounted once by `RootLayout`, so the gesture is the same on every page; it
// listens on the document and reads only the marks, never the game.
function CardInspectLayer(): JSX.Element {
  const [held, setHeld] = createSignal<InspectTarget | undefined>();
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
      setHeld(inspectTargetAt(recent));
    }
  };
  const onFocusIn = (event: FocusEvent): void => {
    recent = event.target instanceof Element ? event.target : null;
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Alt') {
      if (!event.repeat) {
        altDown = true;
        setHeld(inspectTargetAt(recent));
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
    const found = inspectTargetAt(target);
    if (found === undefined) {
      return;
    }
    pressTimer = setTimeout(() => {
      pressTimer = undefined;
      setHeld(found);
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

  // The cards are placed before their size is known, so the first paint
  // uses an estimate and the measured size replaces it.
  const [measured, setMeasured] = createSignal(estimatedCard);
  let layerElement: HTMLDivElement | undefined;
  // An effect, not a memo: it reads the drawn node's size, which exists only
  // after it is drawn. It measures again for each new set of cards.
  createEffect(() => {
    held();
    const node = layerElement;
    if (node === undefined || node.offsetWidth === 0) {
      return;
    }
    const size = { width: node.offsetWidth, height: node.offsetHeight };
    const current = measured();
    if (current.width !== size.width || current.height !== size.height) {
      setMeasured(size);
    }
  });
  // Where the cards go: centred on what they lie on, slid back inside the
  // window so none of them is cut off.
  const placement = createMemo((): CardPreviewPlacement | undefined => {
    const target = held();
    if (target === undefined) {
      // Nothing is held, so nothing is placed.
      return;
    }
    const rect = target.anchor.getBoundingClientRect();
    const next = placeCardPreview(
      {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
      measured(),
      { width: window.innerWidth, height: window.innerHeight },
      'over',
    );
    return next;
  });

  return (
    <Show when={held()}>
      {(target) => (
        <Portal>
          {/* The cards enlarge ones the page already names and describes, */}
          {/* so they are hidden from assistive tech, and they ignore the */}
          {/* pointer so they never steal what is under it. */}
          <div
            ref={(element) => {
              layerElement = element;
            }}
            class="pointer-events-none fixed z-9999 flex gap-2"
            style={{
              left: `${placement()?.left ?? 0}px`,
              top: `${placement()?.top ?? 0}px`,
            }}
            aria-hidden="true"
          >
            <For each={target().cards}>
              {(card) => (
                <PublishedCardFace
                  kind={card.kind}
                  id={card.id}
                  version={card.version}
                  name={card.name}
                  size={target().cards.length > 1 ? 'inspectPair' : 'inspect'}
                  // `lifted`: it floats over the page (MATERIALS, Light and
                  // edges).
                  class="lifted"
                />
              )}
            </For>
          </div>
        </Portal>
      )}
    </Show>
  );
}

export { CardInspectLayer };
