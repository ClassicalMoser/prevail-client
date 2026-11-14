import { commandSizeChoices, commandTypeChoices } from '@application';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { FormField } from '@interface/form-field';
import { Input } from '@interface/input';
import { Select } from '@interface/select';

export const CommandCardCommandFields = (props: {
  command: Accessor<CommandCard['command']>;
  onChange: (command: CommandCard['command']) => void;
}): JSX.Element => {
  const update = (patch: Partial<CommandCard['command']>): void => {
    props.onChange({ ...props.command(), ...patch });
  };

  return (
    <div class="grid gap-4 sm:grid-cols-3">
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
      <FormField label="Number" for="command-number">
        <Input
          id="command-number"
          type="number"
          min={1}
          max={10}
          value={props.command().number}
          onInput={(event) => {
            update({ number: Number(event.currentTarget.value) });
          }}
        />
      </FormField>
    </div>
  );
};
