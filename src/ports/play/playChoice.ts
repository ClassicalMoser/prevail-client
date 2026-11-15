import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { PlayChoiceListItem } from './choiceListItem';
import type { PlayCommandOption } from './commands';
import type { PlaySupportCategory } from './supportCategory';

/**
 * Seat play rail for the current legal options.
 * `options` is the rules object. Every other field is UI and always present.
 * Idle copy is `''`. Idle lists are `[]`. Idle flags are `false`.
 * Absent when the seat has no legal options.
 */
interface PlayChoicePresentation {
  /** The rules' legal options; the one rules object on the rail. */
  options: LegalPlayerChoiceOptions;
  /** The heading of the choice the seat owes. */
  title: string;
  /** What the player is asked to do, in a sentence. */
  instruction: string;
  /** Progress or hint line for this choice. Empty when the rail has none. */
  detail: string;
  /**
   * A choice is in flight; the rail's controls are off until the server
   * answers.
   */
  choicePending: boolean;
  /** The draft holds a pick Undo can take back. */
  canUndo: boolean;
  /** The rules offered a decline for this commitment (§8.3). */
  canRefuseCommit: boolean;
  /** The staged draft is ready to send, so Confirm is enabled. */
  canConfirm: boolean;
  /** The seat may stop issuing commands (§4.3.3). */
  canDoneIssuing: boolean;
  /**
   * Set when the mover's commander stands in its space and may ride along
   * (§4.3.10); `bringing` is the current choice. Absent when there is none.
   */
  commanderRide: { bringing: boolean } | undefined;
  /** All units are down; the next board click stacks the commander. */
  awaitingCommander: boolean;
  /** False when the seat has an empty setup roster. */
  hasSetupUnits: boolean;
  /**
   * The offered commands, when the choice is issue-command. Empty otherwise.
   */
  commands: PlayCommandOption[];
  /** The buttons of a list-style choice. Empty otherwise. */
  items: PlayChoiceListItem[];
  /**
   * The unit-support kinds on offer, each with its places filled. Empty
   * outside assign-unit-support.
   */
  supportCategories: PlaySupportCategory[];
}

export type { PlayChoicePresentation };
