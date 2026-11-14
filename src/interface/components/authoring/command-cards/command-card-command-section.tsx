import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import {
  Card as UiCard,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/card';
import { ModifierListEditor } from '../modifier-list-editor';
import { RestrictionsEditor } from '../restrictions-editor';
import { CommandCardCommandFields } from './command-card-command-fields';

export const CommandCardCommandSection = (props: {
  card: Accessor<CommandCard>;
  onChange: (card: CommandCard) => void;
}): JSX.Element => {
  const updateCommand = (command: CommandCard['command']): void => {
    props.onChange({ ...props.card(), command });
  };

  return (
    <UiCard surface="leather">
      <CardHeader>
        <CardTitle>Command</CardTitle>
        <CardDescription>Primary command issued by this card.</CardDescription>
      </CardHeader>
      <CardContent class="grid gap-6">
        <CommandCardCommandFields
          command={() => props.card().command}
          onChange={updateCommand}
        />

        <div>
          {/* TODO(wrong): each sub-group's name is a <p>, not a legend (UI.md Elements: a group of inputs is a fieldset with a legend). */}
          <p class="mb-3 text-sm font-medium">Command restrictions</p>
          <RestrictionsEditor
            idPrefix="command"
            restrictions={() => props.card().command.restrictions}
            onChange={(restrictions) => {
              updateCommand({ ...props.card().command, restrictions });
            }}
          />
        </div>

        <div>
          <p class="mb-3 text-sm font-medium">Command modifiers</p>
          <ModifierListEditor
            idPrefix="command"
            modifiers={() => props.card().command.modifiers}
            onChange={(modifiers) => {
              updateCommand({ ...props.card().command, modifiers });
            }}
          />
        </div>
      </CardContent>
    </UiCard>
  );
};
