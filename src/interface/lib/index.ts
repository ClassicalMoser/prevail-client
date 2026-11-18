// What the components share: class variants, the card image address and its
// preview placement, and the marks the inspect layer finds a card by. No game,
// no state, no application.
import { cva, cx } from './cva';
import {
  inspectAttributes,
  inspectGroup,
  inspectTargetAt,
  inspectableCardFromData,
} from './cardInspect';
import type { InspectableCard, InspectTarget } from './cardInspect';
import { cardSvgUrl } from './cardSvgUrl';
import { placeCardPreview } from './placeCardPreview';
import type { CardPreviewPlacement } from './placeCardPreview';
import type { PublishedCardKind } from './cardSvgUrl';
import { svgToDataUrl } from './svgToDataUrl';
import { tableMeasure, tableShares } from './tableMeasure';
import type { TableSpace } from './tableMeasure';

export {
  cva,
  cx,
  cardSvgUrl,
  inspectAttributes,
  inspectGroup,
  inspectTargetAt,
  inspectableCardFromData,
  type InspectableCard,
  type InspectTarget,
  placeCardPreview,
  type CardPreviewPlacement,
  type PublishedCardKind,
  svgToDataUrl,
  tableMeasure,
  tableShares,
  type TableSpace,
};
