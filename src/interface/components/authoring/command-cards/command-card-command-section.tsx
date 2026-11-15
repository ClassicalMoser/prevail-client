import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { Fieldset, FormSection } from '@interface/fieldset';
import { ModifierListEditor } from '../modifier-list-editor';
import { RestrictionsEditor } from '../restrictions-editor';
import { CommandCardCommandFields } from './command-card-command-fields';

/** The command across the top, then its restrictions and its modifiers side by side. */
export const CommandCardCommandSection = (props: {
  /** The command card draft. */
  card: Accessor<CommandCard>;
  /**
   * Hands back the whole new card; the editor hook replaces the draft with it.
   */
  onChange: (card: CommandCard) => void;
  /** The unit cards to choose from; `undefined` while they load. */
  unitCatalog: Accessor<UnitType[] | undefined>;
}): JSX.Element => {
  // The command is one part of the card, so a change to it rebuilds the card
  // around it.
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
      {/* Who the command may order (§4.3.4) and what it modifies (§4.3.8) */}
      {/* are side by side where there is room, since the author weighs them */}
      {/* together. */}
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
