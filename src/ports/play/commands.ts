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

/**
 * Remaining commands for both sides.
 * Keyed by `PlayerSide`. A seat that may issue still picks from the choice
 * rail, not from this list.
 */
interface PlayRemainingCommandsView {
  white: PlayLabeledCommand[];
  black: PlayLabeledCommand[];
}

export type {
  PlayCommandOption,
  PlayLabeledCommand,
  PlayRemainingCommandsView,
};
