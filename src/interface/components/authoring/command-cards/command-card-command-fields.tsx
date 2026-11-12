import { commandSizeChoices, commandTypeChoices } from '@application';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { FormField } from '@interface/form-field';
import { Input } from '@interface/input';
import { NativeSelect } from '@interface/native-select';

export const CommandCardCommandFields = (props: {
  command: Accessor<CommandCard['command']>;
  onChange: (command: CommandCard['command']) => void;
}): JSX.Element => {
  const update = (patch: Partial<CommandCard['command']>): void => {
    props.onChange({ ...props.command(), ...patch });
  };

  return (
    <div class="grid gap-4 sm:grid-cols-3">
      <FormField label="Size" for="command-size">
        <NativeSelect
          id="command-size"
          value={props.command().size}
          onChange={(event) => {
            update({
              size: event.currentTarget.value as CommandCard['command']['size'],
            });
          }}
        >
          <For each={commandSizeChoices}>
            {(size) => <option value={size.value}>{size.label}</option>}
          </For>
        </NativeSelect>
      </FormField>
      <FormField label="Type" for="command-type">
        <NativeSelect
          id="command-type"
          value={props.command().type}
          onChange={(event) => {
            update({
              type: event.currentTarget.value as CommandCard['command']['type'],
            });
          }}
        >
          <For each={commandTypeChoices}>
            {(type) => <option value={type.value}>{type.label}</option>}
          </For>
        </NativeSelect>
      </FormField>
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
