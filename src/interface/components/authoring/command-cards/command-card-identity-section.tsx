import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import {
  Card as UiCard,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/card';
import { FormField } from '@interface/form-field';
import { Input } from '@interface/input';

export const CommandCardIdentitySection = (props: {
  card: Accessor<CommandCard>;
  onChange: (card: CommandCard) => void;
}): JSX.Element => {
  const update = (patch: Partial<CommandCard>): void => {
    props.onChange({ ...props.card(), ...patch });
  };

  return (
    <UiCard surface="leather">
      <CardHeader>
        <CardTitle>Identity</CardTitle>
        <CardDescription>
          Name, version, initiative, and army cost.
        </CardDescription>
      </CardHeader>
      <CardContent class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FormField label="Name" for="command-card-name">
          {/* TODO(wrong): UI.md wants Kobalte's number field here, not <input type="number"> with onInput; clearing the field writes Number('') = 0, below its min. Settle with a NumberField primitive. */}
          <Input
            id="command-card-name"
            value={props.card().name}
            onInput={(event) => {
              update({ name: event.currentTarget.value });
            }}
          />
        </FormField>
        <FormField label="Version" for="command-card-version">
          {/* TODO(wrong): UI.md wants Kobalte's number field here, not <input type="number"> with onInput; clearing the field writes Number('') = 0, below its min. Settle with a NumberField primitive. */}
          <Input
            id="command-card-version"
            value={props.card().version}
            onInput={(event) => {
              update({ version: event.currentTarget.value });
            }}
          />
        </FormField>
        <FormField label="Initiative" for="command-card-initiative">
          <Input
            id="command-card-initiative"
            type="number"
            min={1}
            max={4}
            value={props.card().initiative}
            onInput={(event) => {
              update({ initiative: Number(event.currentTarget.value) });
            }}
          />
        </FormField>
        <FormField label="Cost" for="command-card-cost">
          <Input
            id="command-card-cost"
            type="number"
            min={0}
            max={100}
            value={props.card().cost}
            onInput={(event) => {
              update({ cost: Number(event.currentTarget.value) });
            }}
          />
        </FormField>
      </CardContent>
    </UiCard>
  );
};
