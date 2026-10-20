import type {
  Army,
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { ArmyBudgetProjection } from '@application';
import { createMemo } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/card';
import { FormField } from '@interface/form-field';
import { Input } from '@interface/input';
import { ArmyCommandCardsSection } from './army-command-cards-section';
import { ArmyCompositionHeader } from './army-composition-header';
import { ArmyUnitsSection } from './army-units-section';

export const ArmyEditorForm = (props: {
  army: Accessor<Army>;
  gameMode: Accessor<string | undefined>;
  budget: Accessor<ArmyBudgetProjection | undefined>;
  isModeValid: Accessor<boolean>;
  unitCatalog: Accessor<UnitType[] | undefined>;
  isUnitCatalogLoading: Accessor<boolean>;
  commandCatalog: Accessor<CommandCard[] | undefined>;
  isCommandCatalogLoading: Accessor<boolean>;
  canAddUnit: (unitType: UnitType) => boolean;
  maxCopiesFor: (unitType: UnitType) => number;
  canAddCommand: (card: CommandCard) => boolean;
  onSetName: (name: string) => void;
  onSetUnitCount: (unitType: UnitType, count: number) => void;
  onRemoveUnit: (unitTypeId: string) => void;
  onAddCommandCard: (card: CommandCard) => void;
  onRemoveCommandCard: (listIndex: number) => void;
}): JSX.Element => {
  const unitNames = createMemo(() => {
    const names = new Map<string, string>();
    for (const unit of props.unitCatalog() ?? []) {
      names.set(unit.id, unit.name);
    }
    return names;
  });

  return (
    <div class="@container flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Name</CardTitle>
          <CardDescription>
            Shown in your army list and the play lobby.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormField label="Army name" for="army-name">
            <Input
              id="army-name"
              value={props.army().name}
              onInput={(event) => {
                props.onSetName(event.currentTarget.value);
              }}
            />
          </FormField>
        </CardContent>
      </Card>
      {/*
        Composition stays pinned while the roster scrolls.
        It is full width, outside the columns. A narrow scrolling column
        hid these checks once a standard list grew past the box, and
        clipped the stats on each row.
      */}
      <div class="bg-background sticky top-0 z-10 py-2">
        <ArmyCompositionHeader
          gameMode={props.gameMode}
          budget={props.budget}
          isModeValid={props.isModeValid}
        />
      </div>
      <div class="grid min-w-0 items-start gap-6 @4xl:grid-cols-2">
        <div class="flex min-w-0 flex-col gap-4">
          <ArmyUnitsSection
            region="built"
            units={() => props.army().units}
            catalog={props.unitCatalog}
            isCatalogLoading={props.isUnitCatalogLoading}
            canAddUnit={props.canAddUnit}
            maxCopiesFor={props.maxCopiesFor}
            onSetCount={props.onSetUnitCount}
            onRemove={props.onRemoveUnit}
          />
          <ArmyCommandCardsSection
            region="built"
            unitNames={unitNames}
            commandCards={() => props.army().commandCards}
            catalog={props.commandCatalog}
            isCatalogLoading={props.isCommandCatalogLoading}
            canAddCommand={props.canAddCommand}
            onAdd={props.onAddCommandCard}
            onRemove={props.onRemoveCommandCard}
          />
        </div>
        <div class="flex min-w-0 flex-col gap-6">
          <ArmyUnitsSection
            region="available"
            units={() => props.army().units}
            catalog={props.unitCatalog}
            isCatalogLoading={props.isUnitCatalogLoading}
            canAddUnit={props.canAddUnit}
            maxCopiesFor={props.maxCopiesFor}
            onSetCount={props.onSetUnitCount}
            onRemove={props.onRemoveUnit}
          />
          <ArmyCommandCardsSection
            region="available"
            unitNames={unitNames}
            commandCards={() => props.army().commandCards}
            catalog={props.commandCatalog}
            isCatalogLoading={props.isCommandCatalogLoading}
            canAddCommand={props.canAddCommand}
            onAdd={props.onAddCommandCard}
            onRemove={props.onRemoveCommandCard}
          />
        </div>
      </div>
    </div>
  );
};
