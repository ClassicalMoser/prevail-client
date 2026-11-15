import { commandSizeChoices, commandTypeChoices } from '@application';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { NumberField } from '@interface/number-field';
import { Select } from '@interface/select';

/** Size, type, and number on one line: the command as the card states it. */
export const CommandCardCommandFields = (props: {
  /** The command as the draft holds it. */
  command: Accessor<CommandCard['command']>;
  /**
   * Hands back the whole new command. Mounted by `CommandCardCommandSection`.
   */
  onChange: (command: CommandCard['command']) => void;
}): JSX.Element => {
  // One field changes; the rest of the command is copied as it was.
  const update = (patch: Partial<CommandCard['command']>): void => {
    props.onChange({ ...props.command(), ...patch });
  };

  return (
    <div class="grid items-start gap-4 @split:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
      <Select
        label="Size"
        id="command-size"
        choices={commandSizeChoices}
        value={props.command().size}
        onChange={(size) => {
          update({ size });
        }}
      />
      <Select
        label="Type"
        id="command-type"
        choices={commandTypeChoices}
        value={props.command().type}
        onChange={(type) => {
          update({ type });
        }}
      />
      {/* The number is a ceiling on units, or a count of lines, by the size */}
      {/* beside it (§4.3.2, §4.3.3). */}
      <NumberField
        id="command-number"
        label="Number"
        min={1}
        max={10}
        value={props.command().number}
        onChange={(number) => {
          update({ number });
        }}
      />
    </div>
  );
};
