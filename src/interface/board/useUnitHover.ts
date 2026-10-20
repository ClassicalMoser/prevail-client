import { createSignal, onCleanup } from 'solid-js';
import type { BoardUnitViewProps, UnitHoverPreview } from './types';

/** How long the pointer must rest before the unit card opens. */
const hoverDelayMs = 420;

/**
 * Hover card for the unit token under the pointer.
 * Scroll and resize dismiss it, because the anchor rect would be stale.
 * The delay matches the previous board: a quick pass across cells does not open a card.
 */
function useUnitHover(): {
  showUnitHover: (unit: BoardUnitViewProps, el: HTMLElement) => void;
  clearUnitHover: () => void;
  hoverCard: () => UnitHoverPreview | undefined;
  hoverAnchor: () => DOMRect | undefined;
} {
  const [unitHover, setUnitHover] = createSignal<
    UnitHoverPreview | undefined
  >();
  let dismissHoverListeners: (() => void) | undefined = undefined;
  let hoverTimer: ReturnType<typeof setTimeout> | undefined = undefined;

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
    if (id === undefined || version === undefined || name === undefined) {
      clearUnitHover();
      return;
    }
    clearUnitHover();
    const rect = el.getBoundingClientRect();
    hoverTimer = setTimeout(() => {
      hoverTimer = undefined;
      setUnitHover({ id, version, name, rect });
    }, hoverDelayMs);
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

  onCleanup(clearUnitHover);

  const hoverAnchor = (): DOMRect | undefined => unitHover()?.rect;
  const hoverCard = (): UnitHoverPreview | undefined => unitHover();
  const hover = {
    showUnitHover,
    clearUnitHover,
    hoverCard,
    hoverAnchor,
  };
  return hover;
}

export { useUnitHover };
