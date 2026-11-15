// TODO(composition): this sub-barrel is not used by `selection/index.ts`, which imports each core file by path, so the two barrels list the same names twice and can drift. Settle by making `selection/index.ts` re-export from `core/index.ts` (and `dispatch/index.ts`, `phases/*/index.ts`) or by deleting the sub-barrels.
import { concretePlayer } from './concretePlayer';
import { defaultFacingForSide } from './defaultFacingForSide';
import { emptySelection } from './emptySelection';
import { emptyHighlightDraft, finalizeHighlights } from './highlightDraft';
import type { HighlightDraft } from './highlightDraft';
import { isHumanTurn } from './isHumanTurn';
import {
  facingsForCoordinate,
  placementForCoordinate,
  placementForCoordinateAndFacing,
} from './placementHelpers';
import { formatPlayerChoiceZodIssues } from './preflight/formatPlayerChoiceZodIssues';
import { preflightPlayerChoice } from './preflight/preflightPlayerChoice';
import type { CellClickResult } from './types/cellClickResult';
import type { CellHighlight, PlayHighlights } from './types/playHighlights';
import type { ChoiceListItem } from './types/choiceListItem';
import type { SeatSelection } from './types/seatSelection';

export {
  concretePlayer,
  defaultFacingForSide,
  emptySelection,
  emptyHighlightDraft,
  finalizeHighlights,
  type HighlightDraft,
  isHumanTurn,
  facingsForCoordinate,
  placementForCoordinate,
  placementForCoordinateAndFacing,
  formatPlayerChoiceZodIssues,
  preflightPlayerChoice,
  type CellClickResult,
  type CellHighlight,
  type ChoiceListItem,
  type PlayHighlights,
  type SeatSelection,
};
