import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { FormSection } from '@interface/fieldset';
import { FormField } from '@interface/form-field';
import { Input } from '@interface/input';
import { NumberField } from '@interface/number-field';

/** Name, version, initiative, and cost on one line where there is room. */
// Each field hands back the whole card: that one field changed, the rest
// copied as it was.
export const CommandCardIdentitySection = (props: {
  /** The command card draft. */
  card: Accessor<CommandCard>;
  /**
   * Hands back the whole new card; the editor hook replaces the draft with it.
   */
  onChange: (card: CommandCard) => void;
}): JSX.Element => (
  <FormSection
    title="Identity"
    id="command-card-identity"
    class="grid items-start gap-4 @split:grid-cols-[minmax(0,1fr)_8rem] @wide:grid-cols-[minmax(0,1fr)_8rem_auto_auto]"
  >
    <FormField label="Name" for="command-card-name">
      <Input
        id="command-card-name"
        value={props.card().name}
        onInput={(event) => {
          props.onChange({
            ...props.card(),
            name: event.currentTarget.value,
          });
        }}
      />
    </FormField>
    <FormField label="Version" for="command-card-version">
      <Input
        id="command-card-version"
        value={props.card().version}
        onInput={(event) => {
          props.onChange({
            ...props.card(),
            version: event.currentTarget.value,
          });
        }}
      />
    </FormField>
    {/* A lower initiative takes the initiative (§4.1.3), so 1 acts before */}
    {/* 4. */}
    <NumberField
      id="command-card-initiative"
      label="Initiative"
      min={1}
      max={4}
      value={props.card().initiative}
      onChange={(initiative) => {
        props.onChange({ ...props.card(), initiative });
      }}
    />
    <NumberField
      id="command-card-cost"
      label="Cost"
      min={0}
      max={100}
      value={props.card().cost}
      onChange={(cost) => {
        props.onChange({ ...props.card(), cost });
      }}
    />
  </FormSection>
);
