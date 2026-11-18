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
 * The attribute of an element that holds cards for one place: a hand card
 * (whose control is laid beside its face, not around it), a board space (one
 * card per unit), a mat in play. Spread `inspectGroup` on it.
 */
const inspectGroup = { 'data-inspect-group': '' } as const;

/** What the inspect layer holds up: the cards, and the element they lie on. */
interface InspectTarget {
  /** The cards, one or more, in the order the page shows them. */
  cards: InspectableCard[];
  /** The element the cards grow from. */
  anchor: Element;
}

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
 * What `element` shows to inspect: the card it is, or lies inside, alone;
 * else every card of the group it is in (a space's units, a hand card beside
 * its control). Nothing when neither is marked.
 */
function inspectTargetAt(element: Element | null): InspectTarget | undefined {
  const single = element?.closest<HTMLElement>(inspectSelector) ?? undefined;
  const singleCard =
    single === undefined ? undefined : inspectableCardFromData(single.dataset);
  if (single !== undefined && singleCard !== undefined) {
    // The pointer is on one card, so that card is the one held up.
    return { cards: [singleCard], anchor: single };
  }
  const group =
    element?.closest<HTMLElement>('[data-inspect-group]') ?? undefined;
  if (group === undefined) {
    return undefined;
  }
  const cards = [...group.querySelectorAll<HTMLElement>(inspectSelector)]
    .map((marked) => inspectableCardFromData(marked.dataset))
    .filter((card): card is InspectableCard => card !== undefined);

  // A group with no card in it (an empty space) holds nothing up.
  return cards.length === 0 ? undefined : { cards, anchor: group };
}

export {
  type InspectableCard,
  type InspectTarget,
  inspectAttributes,
  inspectGroup,
  inspectTargetAt,
  inspectableCardFromData,
};
