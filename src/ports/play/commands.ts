import type { Command } from '@classicalmoser/prevail-rules/domain';

/**
 * A remaining command with the label and selection state the rail shows.
 * `index` matches `onSelectIssueCommand`.
 */
interface PlayCommandOption {
  /** The rules' command, kept so the choice can name it. */
  command: Command;
  /**
   * Position among the offered commands; the page sends it back through
   * `onSelectIssueCommand`.
   */
  index: number;
  /** The command in the player's words. */
  label: string;
  /** Whether this is the command being filled in. */
  selected: boolean;
}

/** A remaining command the seat can read but not select. */
interface PlayLabeledCommand {
  /** The rules' command. */
  command: Command;
  /** The command in the player's words. */
  label: string;
}

/**
 * Remaining commands for both sides.
 * Keyed by `PlayerSide`. A seat that may issue still picks from the choice
 * rail, not from this list.
 */
interface PlayRemainingCommandsView {
  /** The commands White may still issue (§4.3.3). */
  white: PlayLabeledCommand[];
  /** The commands Black may still issue (§4.3.3). */
  black: PlayLabeledCommand[];
}

export type {
  PlayCommandOption,
  PlayLabeledCommand,
  PlayRemainingCommandsView,
};
