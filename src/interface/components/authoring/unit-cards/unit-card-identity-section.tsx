import { unitArtworkUrlFromInput } from '@application';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { FormSection } from '@interface/fieldset';
import { FormField, fieldDescriptionId } from '@interface/form-field';
import { Input } from '@interface/input';

/** Name and version on one line, the version narrow; the artwork URL under them. */
export const UnitCardIdentitySection = (props: {
  unit: Accessor<UnitType>;
  onChange: (unit: UnitType) => void;
}): JSX.Element => {
  const update = (patch: Partial<UnitType>): void => {
    props.onChange({ ...props.unit(), ...patch });
  };

  return (
    <FormSection
      title="Identity"
      id="unit-identity"
      class="grid gap-4 @split:grid-cols-[minmax(0,1fr)_8rem]"
    >
      <FormField label="Name" for="unit-name">
        <Input
          id="unit-name"
          value={props.unit().name}
          onInput={(event) => {
            update({ name: event.currentTarget.value });
          }}
        />
      </FormField>
      <FormField label="Version" for="unit-version">
        <Input
          id="unit-version"
          value={props.unit().version}
          onInput={(event) => {
            update({ version: event.currentTarget.value });
          }}
        />
      </FormField>
      <div class="@split:col-span-2">
        <FormField
          label="Artwork URL"
          for="unit-artwork-url"
          description="Optional. URL to the unit card artwork image."
        >
          <Input
            id="unit-artwork-url"
            aria-describedby={fieldDescriptionId('unit-artwork-url')}
            type="url"
            value={props.unit().imageUrl ?? ''}
            onInput={(event) => {
              update({
                imageUrl: unitArtworkUrlFromInput(event.currentTarget.value),
              });
            }}
          />
        </FormField>
      </div>
    </FormSection>
  );
};
