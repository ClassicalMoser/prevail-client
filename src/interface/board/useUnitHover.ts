import { createSignal, onCleanup } from 'solid-js';
import type { BoardUnitViewProps, UnitHoverPreview } from './types';

/** How long the pointer must rest before the unit card opens. */
const hoverDelayMs = 420;

/**
 * Hover card for the unit token under the pointer.
 * Scroll and resize dismiss it, because the anchor rect would be stale.
 * The delay matches the previous board: a quick pass across cells does not open a card.
 */
// Owner: the `BoardComponent` that calls it; the cells hold the two writers
// (`showUnitHover`, `clearUnitHover`) and the board reads the two accessors.
// TODO(wrong): the card opens by pointer hover only; focus and an explicit
// action do not (UI.md Input: card previews open on hover, on focus, and on an
// explicit action).
function useUnitHover(): {
  /** Schedule the unit's card to open beside `el` after the hover delay. */
  showUnitHover: (unit: BoardUnitViewProps, el: HTMLElement) => void;
  /** Cancel a pending card or close the open one. */
  clearUnitHover: () => void;
  /** The card to show now, or nothing. */
  hoverCard: () => UnitHoverPreview | undefined;
  /** Where the card should anchor, or nothing. */
  hoverAnchor: () => DOMRect | undefined;
} {
  const [unitHover, setUnitHover] = createSignal<
    UnitHoverPreview | undefined
  >();
  // The pending timer and the listeners that dismiss a stale card, kept so a
  // new hover or an unmount can cancel them.
  let dismissHoverListeners: (() => void) | undefined = undefined;
  let hoverTimer: ReturnType<typeof setTimeout> | undefined = undefined;

  // Closing the card also stops the timer, or a late timer would open it again.
  const clearUnitHover = (): void => {
    if (hoverTimer !== undefined) {
      clearTimeout(hoverTimer);
      hoverTimer = undefined;
    }
    setUnitHover(undefined);
    dismissHoverListeners?.();
    dismissHoverListeners = undefined;
  };

  const showUnitHover = (unit: BoardUnitViewProps, el: HTMLElement): void => {
    const id = unit.unitTypeId;
    const version = unit.unitTypeVersion;
    const name = unit.unitTypeName;

    // TODO(composition): `unitTypeId`, `unitTypeVersion` and `unitTypeName` are required `string`s on `BoardUnitView`, so this check can never be true; a belt-and-braces guard that hides a fault if the type is ever loosened.
    if (id === undefined || version === undefined || name === undefined) {
      clearUnitHover();
      return;
    }
    // A new hover replaces the old, so two cards never overlap.
    clearUnitHover();
    const rect = el.getBoundingClientRect();
    // The card waits so a quick pass across cells does not flash cards open.
    hoverTimer = setTimeout(() => {
      hoverTimer = undefined;
      setUnitHover({ id, version, name, rect });
    }, hoverDelayMs);
    // The anchor rect is taken once; scrolling or resizing would leave the card
    // beside the wrong cell, so either closes it.
    const dismiss = (): void => {
      clearUnitHover();
    };
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    dismissHoverListeners = (): void => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  };

  // A board that unmounts leaves no timer or listener behind.
  onCleanup(clearUnitHover);

  const hoverAnchor = (): DOMRect | undefined => unitHover()?.rect;
  const hoverCard = (): UnitHoverPreview | undefined => unitHover();
  const hover = {
    showUnitHover,
    clearUnitHover,
    hoverCard,
    hoverAnchor,
  };

  // The caller gets the two writers and the two readers.
  return hover;
}

export { useUnitHover };
