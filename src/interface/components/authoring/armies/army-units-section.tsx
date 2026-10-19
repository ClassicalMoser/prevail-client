import {
  unitCardFaceDetail,
  unitCardListMarks,
  unitRosterFaceDetail,
} from '@application';
import type { UnitCount, UnitType } from '@classicalmoser/prevail-rules/domain';
import { createMemo, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '@interface/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/components/card';
import { CardList } from '@interface/components/card-browser';
import type { CardGalleryItem } from '@interface/components/card-browser';
import { FormField } from '@interface/components/form-field';
import { Input } from '@interface/components/input';

const toGalleryItem = (unit: UnitType, count?: number): CardGalleryItem => ({
  id: unit.id,
  name: unit.name,
  version: unit.version,
  detail:
    count === undefined
      ? unitCardFaceDetail(unit)
      : unitRosterFaceDetail(unit, count),
  marks: unitCardListMarks(unit, count),
});

export const ArmyUnitsSection = (props: {
  region: 'built' | 'available';
  units: Accessor<UnitCount[]>;
  catalog: Accessor<UnitType[] | undefined>;
  isCatalogLoading: Accessor<boolean>;
  canAddUnit: (unitType: UnitType) => boolean;
  maxCopiesFor: (unitType: UnitType) => number;
  onSetCount: (unitType: UnitType, count: number) => void;
  onRemove: (unitTypeId: string) => void;
}): JSX.Element => {
  const availableToAdd = createMemo((): UnitType[] => {
    const catalog = props.catalog() ?? [];
    const taken = new Set(props.units().map((entry) => entry.unitType.id));
    const open = catalog
      .filter((unit) => !taken.has(unit.id))
      .toSorted((left, right) => left.name.localeCompare(right.name));
    return open;
  });

  const unitById = (id: string): UnitType | undefined =>
    availableToAdd().find((candidate) => candidate.id === id);

  const rosterEntry = (id: string): UnitCount | undefined =>
    props.units().find((unit) => unit.unitType.id === id);

  const canAddListed = (id: string): boolean => {
    const unit = unitById(id);
    if (unit === undefined) {
      return false;
    }
    return props.canAddUnit(unit);
  };

  const maxCopies = (id: string): number => {
    const entry = rosterEntry(id);
    if (entry === undefined) {
      return 1;
    }
    return props.maxCopiesFor(entry.unitType);
  };

  const rosterItems = createMemo(() =>
    props.units().map((entry) => toGalleryItem(entry.unitType, entry.count)),
  );
  const availableItems = createMemo(() =>
    availableToAdd().map((unit) => toGalleryItem(unit)),
  );

  return (
    <Show
      when={props.region === 'built'}
      fallback={
        <Card>
          <CardHeader>
            <CardTitle>Add units</CardTitle>
            <CardDescription>
              Distinct unit types are capped by mode. Copies per type cannot
              exceed the unit’s limit. Click a name to pin that card at full
              size. Add stays a separate action.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Show
              when={!props.isCatalogLoading()}
              fallback={
                <p class="text-muted-foreground text-sm">Loading unit cards…</p>
              }
            >
              <Show
                when={availableItems().length > 0}
                fallback={
                  <p class="text-muted-foreground text-sm">
                    {props.catalog()?.length
                      ? 'Every current unit type is already in this army.'
                      : 'No current unit cards available.'}
                  </p>
                }
              >
                <CardList
                  cards={availableItems}
                  kind="unit"
                  action={(item) => (
                    <Button
                      type="button"
                      size="sm"
                      disabled={!canAddListed(item.id)}
                      onClick={() => {
                        const unit = unitById(item.id);
                        if (unit !== undefined) {
                          props.onSetCount(unit, 1);
                        }
                      }}
                    >
                      Add
                    </Button>
                  )}
                />
              </Show>
            </Show>
          </CardContent>
        </Card>
      }
    >
      <section aria-labelledby="army-units-built-heading">
        <h3 id="army-units-built-heading" class="font-heading mb-2 text-sm">
          Units
        </h3>
        <Show
          when={props.units().length > 0}
          fallback={
            <p class="text-muted-foreground text-sm">
              No units in this army yet.
            </p>
          }
        >
          <CardList
            cards={rosterItems}
            kind="unit"
            action={(item) => (
              <div class="flex items-end gap-2">
                <FormField label="Count" for={`count-${item.id}`}>
                  <Input
                    id={`count-${item.id}`}
                    class="h-8 w-16"
                    type="number"
                    min={1}
                    max={maxCopies(item.id)}
                    value={rosterEntry(item.id)?.count ?? 1}
                    onInput={(event) => {
                      const entry = rosterEntry(item.id);
                      if (entry === undefined) {
                        return;
                      }
                      props.onSetCount(
                        entry.unitType,
                        Number(event.currentTarget.value),
                      );
                    }}
                  />
                </FormField>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    props.onRemove(item.id);
                  }}
                >
                  Remove
                </Button>
              </div>
            )}
          />
        </Show>
      </section>
    </Show>
  );
};
