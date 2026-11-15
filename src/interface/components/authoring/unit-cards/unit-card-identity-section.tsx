import { unitArtworkUrlFromInput } from '@application';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { FormSection } from '@interface/fieldset';
import { FormField, fieldDescriptionId } from '@interface/form-field';
import { Input } from '@interface/input';

/** Name and version on one line, the version narrow; the artwork URL under them. */
export const UnitCardIdentitySection = (props: {
  /** The unit card draft. */
  unit: Accessor<UnitType>;
  /** Hands back the whole new unit. */
  onChange: (unit: UnitType) => void;
}): JSX.Element => {
  // One field changes; the rest of the unit is copied as it was.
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
            // The field's hint is read with it, so the author knows the URL is
            // optional.
            aria-describedby={fieldDescriptionId('unit-artwork-url')}
            type="url"
            value={props.unit().imageUrl ?? ''}
            onInput={(event) => {
              // Application reads the text as a URL, or as none when it is
              // blank.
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
