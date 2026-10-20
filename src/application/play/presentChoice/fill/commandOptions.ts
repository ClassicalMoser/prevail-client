import type { PlayCommandOption } from '@ports';
import type { PresentPlayChoiceArgs } from './presentPlayChoiceArgs';

/**
 * Issue-command buttons for the rail.
 * `selected` is true for the command the seat has staged, compared by
 * reference to the rules `Command` on the selection. Other choices get `[]`
 * from {@link idleChoice} and never call this.
 */
function commandOptions(args: PresentPlayChoiceArgs): PlayCommandOption[] {
  const selectedCommand =
    args.selection.kind === 'issueCommand' ? args.selection.command : undefined;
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
  return commands;
}

export { commandOptions };
