import type { Command } from '@classicalmoser/prevail-rules/domain';

/**
 * A remaining command with the label and selection state the rail shows.
 * `index` matches `onSelectIssueCommand`.
 */
interface PlayCommandOption {
  command: Command;
  index: number;
  label: string;
  selected: boolean;
}

/** A remaining command the seat can read but not select. */
interface PlayLabeledCommand {
  command: Command;
  label: string;
}

/** Remaining commands for both seats. */
interface PlayRemainingCommandsView {
  you: PlayCommandOption[];
  opponent: PlayLabeledCommand[];
  /**
   * True when the human may pick a remaining command to issue.
   * Issue slots are one offer, so this stays false.
   */
  canSelect: boolean;
}

export type {
  PlayCommandOption,
  PlayLabeledCommand,
  PlayRemainingCommandsView,
};
