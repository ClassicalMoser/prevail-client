/** The two kinds of published card: which folder its face is kept in. */
type PublishedCardKind = 'command' | 'unit';

// TODO(composition): the CDN address is written into the interface layer; where card faces are kept is deployment wiring that composition (or config) should hand in. What would settle it: pass the base in, as the server ports take theirs.
const CARD_ASSETS_BASE = 'https://assets.prevailgame.com/cards';

/** CDN URL for a published card SVG (`{uuid}_{semver}.svg`). */
function cardSvgUrl(
  kind: PublishedCardKind,
  id: string,
  version: string,
): string {
  // A card is published as one SVG per version, so the address is built from
  // the card's kind, id and version; the face never changes under it.
  return `${CARD_ASSETS_BASE}/${kind}/svg/${id}_${version}.svg`;
}

export { type PublishedCardKind, cardSvgUrl };
