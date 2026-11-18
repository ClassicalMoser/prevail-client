import type { PublishedCardKind } from './cardSvgUrl';

/** A card that can be held up for a closer look: what its image needs. */
interface InspectableCard {
  /** Which kind of card, for its image path. */
  kind: PublishedCardKind;
  /** The card's id, for its image path. */
  id: string;
  /** The card's version, for its image path. */
  version: string;
  /** The card's name, the image's text. */
  name: string;
}

/** The attribute every inspectable element carries; found by `closest`. */
const inspectSelector = '[data-inspect-id]';

/**
 * The data attributes that mark an element as showing `card`, so the inspect
 * layer can find it under the pointer or in focus. Spread on the element.
 */
function inspectAttributes(card: InspectableCard): Record<string, string> {
  const attributes = {
    'data-inspect-kind': card.kind,
    'data-inspect-id': card.id,
    'data-inspect-version': card.version,
    'data-inspect-name': card.name,
  };

  // The caller spreads these on the element that shows the card.
  return attributes;
}

/**
 * The card an element's data attributes name, or nothing when they are
 * missing or name no kind of card.
 */
function inspectableCardFromData(
  data: Readonly<Record<string, string | undefined>>,
): InspectableCard | undefined {
  const { inspectKind, inspectId, inspectVersion, inspectName } = data;
  if (
    (inspectKind !== 'unit' && inspectKind !== 'command') ||
    inspectId === undefined ||
    inspectVersion === undefined ||
    inspectName === undefined
  ) {
    return undefined;
  }

  // The card the element shows.
  return {
    kind: inspectKind,
    id: inspectId,
    version: inspectVersion,
    name: inspectName,
  };
}

/**
 * The card shown by `element`: the element itself or the nearest one around
 * it that is marked, else the first marked one inside it (a focused button
 * holding a card face).
 */
function inspectableCardAt(
  element: Element | null,
): InspectableCard | undefined {
  const marked =
    element?.closest<HTMLElement>(inspectSelector) ??
    element?.querySelector<HTMLElement>(inspectSelector) ??
    undefined;

  // Nothing marked is nothing to inspect.
  return marked === undefined
    ? undefined
    : inspectableCardFromData(marked.dataset);
}

export {
  type InspectableCard,
  inspectAttributes,
  inspectableCardAt,
  inspectableCardFromData,
};
