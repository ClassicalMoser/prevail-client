import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { Fieldset, FormSection } from '@interface/fieldset';
import { ModifierListEditor } from '../modifier-list-editor';
import { RestrictionsEditor } from '../restrictions-editor';
import {
  emptyRoundEffect,
  emptyRoundEffectRestrictions,
} from './round-effect-defaults';

/** The round's passive effect: its restrictions and its modifiers side by side. */
export const CommandCardRoundEffectSection = (props: {
  /** The command card draft. */
  card: Accessor<CommandCard>;
  /**
   * Hands back the whole new card; the editor hook replaces the draft with it.
   */
  onChange: (card: CommandCard) => void;
  /** The unit cards to choose from; `undefined` while they load. */
  unitCatalog: Accessor<UnitType[] | undefined>;
}): JSX.Element => {
  // Cards may omit roundEffect until the author edits this section.
  const withRoundEffect = (): NonNullable<CommandCard['roundEffect']> =>
    props.card().roundEffect ?? emptyRoundEffect();

  const updateRoundEffect = (
    patch: Partial<NonNullable<CommandCard['roundEffect']>>,
  ): void => {
    props.onChange({
      ...props.card(),
      roundEffect: { ...withRoundEffect(), ...patch },
    });
  };

  return (
    <FormSection
      title="Round effect"
      id="command-card-round-effect"
      description="Passive effect for the round."
      class="grid items-start gap-6 @wide:grid-cols-2"
    >
      <Fieldset legend="Restrictions">
        <RestrictionsEditor
          idPrefix="round-effect"
          restrictions={() =>
            props.card().roundEffect?.restrictions ??
            emptyRoundEffectRestrictions()
          }
          onChange={(restrictions) => {
            updateRoundEffect({ restrictions });
          }}
          unitCatalog={props.unitCatalog}
        />
      </Fieldset>
      <Fieldset legend="Modifiers">
        <ModifierListEditor
          idPrefix="round-effect"
          // A round effect must change something, so its list never goes below
          // one (see `ModifierListEditor`).
          min={1}
          modifiers={() => props.card().roundEffect?.modifiers ?? []}
          onChange={(modifiers) => {
            updateRoundEffect({ modifiers });
          }}
        />
      </Fieldset>
    </FormSection>
  );
};
