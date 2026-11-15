import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from './seatSelection';

/**
 * What one board click does: the draft after it, and the event to send if the
 * click completed the choice. Built by every `handle*CellClick`; read by
 * `boardActions`, which stores the selection and submits the event.
 */
export interface CellClickResult {
  /** The draft after the click. The same draft when the click did nothing. */
  selection: SeatSelection;
  /**
   * The event the click completes, when it does. Absent while the choice is
   * still being staged.
   */
  submit?: PlayerChoiceEvent;
}
