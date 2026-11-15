import type { PlayCommandOption } from '@ports';
import type { PresentPlayChoiceArgs } from './presentPlayChoiceArgs';

/**
 * Issue-command buttons for the rail.
 * `selected` is true for the command the seat has staged, compared by
 * reference to the rules `Command` on the selection. Other choices get `[]`
 * from {@link idleChoice} and never call this.
 */
function commandOptions(args: PresentPlayChoiceArgs): PlayCommandOption[] {
  // The command the player chose from the offered orders, if any: the button
  // that shows as pressed.
  const selectedCommand =
    args.selection.kind === 'issueCommand' ? args.selection.command : undefined;
  // One button per offered command (§4.3.1), each told apart by its place in
  // the offer.
  const commands = args.issueCommands.map((entry) => {
    const selected =
      selectedCommand !== undefined && entry.command === selectedCommand;
    const option: PlayCommandOption = {
      command: entry.command,
      index: entry.index,
      label: entry.label,
      selected,
    };
    return option;
  });
  // The buttons the rail shows for this issue-command choice.
  return commands;
}

export { commandOptions };
