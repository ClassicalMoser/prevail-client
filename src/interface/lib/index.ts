// What the components share: class variants, the card image address and its
// preview placement, and the marks the inspect layer finds a card by. No game,
// no state, no application.
import { cva, cx } from './cva';
import { dockLayout, restingCentres } from './dockLayout';
import type { DockCard, DockRow, DockSpace } from './dockLayout';
import {
  cardTransform,
  farHandCut,
  handOverlap,
  handReach,
  handSizes,
  nearestCard,
} from './handFan';
import type { HandReach, HandRoom, HandSizes } from './handFan';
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
  cardTransform,
  dockLayout,
  type DockCard,
  type DockRow,
  type DockSpace,
  farHandCut,
  handOverlap,
  handReach,
  type HandReach,
  type HandRoom,
  handSizes,
  type HandSizes,
  nearestCard,
  restingCentres,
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
