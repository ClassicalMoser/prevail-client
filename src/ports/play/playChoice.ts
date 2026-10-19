import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { PlayChoiceListItem } from './choiceListItem';
import type { PlayCommandOption } from './commands';

/**
 * Seat play rail for the current legal options.
 * `options` is the rules object. Every other field is UI and always present.
 * Idle copy is `''`. Idle lists are `[]`. Idle flags are `false`.
 * Absent when the seat has no legal options.
 */
interface PlayChoicePresentation {
  options: LegalPlayerChoiceOptions;
  title: string;
  instruction: string;
  /** Progress or hint line for this choice. Empty when the rail has none. */
  detail: string;
  choicePending: boolean;
  canUndo: boolean;
  canRefuseCommit: boolean;
  canConfirm: boolean;
  canDoneIssuing: boolean;
  /** All units are down; the next board click stacks the commander. */
  awaitingCommander: boolean;
  /** False when the seat has an empty setup roster. */
  hasSetupUnits: boolean;
  commands: PlayCommandOption[];
  items: PlayChoiceListItem[];
}

export type { PlayChoicePresentation };
