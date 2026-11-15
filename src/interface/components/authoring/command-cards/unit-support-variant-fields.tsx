import { traitChoices, unitTypeChoices } from '@application';
import type {
  UnitSupport,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { Combobox } from '@interface/combobox';
import { Select } from '@interface/select';
import { PublishedCardFace } from '../published-card-face';

/**
 * The trait, or the unit card, that a support counts. Unit cards are found by
 * name: there will be dozens, too many to scan as a grid of thumbs. The
 * chosen card's face shows beside the picker.
 */
export const UnitSupportVariantFields = (props: {
  /** The card's unit support as the draft holds it. */
  unitSupport: Accessor<UnitSupport>;
  /** Hands back the whole new support. */
  onChange: (unitSupport: UnitSupport) => void;
  /** The unit cards to choose from; `undefined` while they load. */
  unitCatalog: Accessor<UnitType[] | undefined>;
  /** The unit catalog is still loading. */
  isUnitCatalogLoading: Accessor<boolean>;
}): JSX.Element => {
  // Narrow per-variant once so reads stay type-safe across accessor calls.
  const traitSupport = ():
    | Extract<UnitSupport, { supportType: 'trait' }>
    | undefined => {
    const support = props.unitSupport();
    return support.supportType === 'trait' ? support : undefined;
  };

  const unitTypeSupport = ():
    | Extract<UnitSupport, { supportType: 'unitType' }>
    | undefined => {
    const support = props.unitSupport();
    return support.supportType === 'unitType' ? support : undefined;
  };

  const selectedUnit = (): UnitType | undefined => {
    const support = unitTypeSupport();
    if (support === undefined || support.unitTypeId.length === 0) {
      return;
    }
    return (props.unitCatalog() ?? []).find(
      (unit) => unit.id === support.unitTypeId,
    );
  };

  return (
    <>
      <Show when={traitSupport()}>
        {(unitSupport) => (
          <Select
            label="Trait"
            id="unit-support-trait"
            choices={traitChoices}
            value={unitSupport().trait}
            onChange={(trait) => {
              props.onChange({ ...unitSupport(), trait });
            }}
          />
        )}
      </Show>

      <Show when={unitTypeSupport()}>
        {(unitSupport) => (
          <Show
            when={!props.isUnitCatalogLoading()}
            fallback={
              <p class="text-muted-foreground text-sm">Loading unit cards…</p>
            }
          >
            <div class="flex items-start gap-4">
              <div class="flex min-w-0 flex-1 flex-col gap-2">
                <Combobox
                  id="unit-support-unit-type"
                  label="Unit type"
                  placeholder="Find a unit card"
                  choices={unitTypeChoices(props.unitCatalog() ?? [])}
                  value={selectedUnit()?.id}
                  onChange={(unitTypeId) => {
                    props.onChange({ ...unitSupport(), unitTypeId });
                  }}
                />
                {/* The support names a unit the catalog no longer has: the */}
                {/* author is told in words, so they pick another rather than */}
                {/* keep a hidden choice. */}
                <Show
                  when={
                    unitSupport().unitTypeId.length > 0 &&
                    selectedUnit() === undefined
                  }
                >
                  <p class="text-muted-foreground text-xs">
                    The chosen unit card is no longer in the catalog. Pick
                    another.
                  </p>
                </Show>
              </div>
              <Show when={selectedUnit()}>
                {(unit) => (
                  <PublishedCardFace
                    kind="unit"
                    id={unit().id}
                    version={unit().version}
                    name={unit().name}
                    size="xs"
                    class="shrink-0"
                  />
                )}
              </Show>
            </div>
          </Show>
        )}
      </Show>
    </>
  );
};
