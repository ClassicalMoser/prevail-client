import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { Fieldset, FormSection } from '@interface/fieldset';
import { ModifierListEditor } from '../modifier-list-editor';
import { RestrictionsEditor } from '../restrictions-editor';
import { CommandCardCommandFields } from './command-card-command-fields';

/** The command across the top, then its restrictions and its modifiers side by side. */
export const CommandCardCommandSection = (props: {
  card: Accessor<CommandCard>;
  onChange: (card: CommandCard) => void;
  unitCatalog: Accessor<UnitType[] | undefined>;
}): JSX.Element => {
  const updateCommand = (command: CommandCard['command']): void => {
    props.onChange({ ...props.card(), command });
  };

  return (
    <FormSection
      title="Command"
      id="command-card-command"
      description="Primary command issued by this card."
      class="flex flex-col gap-6"
    >
      <CommandCardCommandFields
        command={() => props.card().command}
        onChange={updateCommand}
      />
      <div class="grid items-start gap-6 @wide:grid-cols-2">
        <Fieldset legend="Restrictions">
          <RestrictionsEditor
            idPrefix="command"
            restrictions={() => props.card().command.restrictions}
            onChange={(restrictions) => {
              updateCommand({ ...props.card().command, restrictions });
            }}
            unitCatalog={props.unitCatalog}
          />
        </Fieldset>
        <Fieldset legend="Modifiers">
          <ModifierListEditor
            idPrefix="command"
            modifiers={() => props.card().command.modifiers}
            onChange={(modifiers) => {
              updateCommand({ ...props.card().command, modifiers });
            }}
          />
        </Fieldset>
      </div>
    </FormSection>
  );
};
