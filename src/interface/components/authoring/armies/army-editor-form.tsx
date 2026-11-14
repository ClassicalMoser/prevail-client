import type {
  Army,
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { ArmyBudgetProjection, ArmyCardAction } from '@application';
import type { PublishedCardKind } from '@interface/lib';
import { createSignal, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { ArmyCardBrowser } from './army-card-browser';
import { ArmyCardActionButtons } from './army-card-actions';
import { ArmyCardFace } from './army-card-face';
import type { ArmyPinnedCard } from './army-card-face';
import { ArmyCompositionPanel } from './army-composition-panel';

/**
 * Composition beside the browser, both filling the page.
 // TODO(misleading): the catalog switch is FolioTabs inside ArmyCardBrowser now, not the page bar.
 * Legality and the active filters stay put. The name, army type, and catalog switch live in the page bar.
 * Each pane is a list. One magnified card opens in a drawer on the right of the lists.
 * The army's cards share one scroll. The browser's catalog scrolls on its own.
 */
// TODO(composition): cardAction, onSetUnitCount, onAddCommandCard, and onRemoveCommandCard pass through three levels to every row. Settle whether one row-actions object carries them.
export const ArmyEditorForm = (props: {
  army: Accessor<Army>;
  budget: Accessor<ArmyBudgetProjection | undefined>;
  isModeValid: Accessor<boolean>;
  unitCatalog: Accessor<UnitType[] | undefined>;
  isUnitCatalogLoading: Accessor<boolean>;
  commandCatalog: Accessor<CommandCard[] | undefined>;
  isCommandCatalogLoading: Accessor<boolean>;
  browserKind: Accessor<PublishedCardKind>;
  onBrowserKind: (kind: PublishedCardKind) => void;
  cardAction: (
    kind: 'unit' | 'command',
    id: string,
  ) => ArmyCardAction | undefined;
  onSetUnitCount: (id: string, count: number) => void;
  onAddCommandCard: (id: string) => void;
  onRemoveCommandCard: (id: string) => void;
}): JSX.Element => {
  const [pinned, setPinned] = createSignal<ArmyPinnedCard | undefined>();

  const pinCard = (card: ArmyPinnedCard): void => {
    const current = pinned();
    const same =
      current !== undefined &&
      current.pane === card.pane &&
      current.kind === card.kind &&
      current.id === card.id;
    if (same) {
      setPinned(undefined);
      return;
    }
    setPinned(card);
  };

  const closePin = (): void => {
    setPinned(undefined);
  };

  return (
    <div class="relative flex min-h-0 flex-1 flex-col gap-4 overflow-hidden lg:flex-row">
      <ArmyCompositionPanel
        army={props.army}
        budget={props.budget}
        isModeValid={props.isModeValid}
        unitCatalog={props.unitCatalog}
        commandCatalog={props.commandCatalog}
        pinned={pinned}
        onPin={pinCard}
        onClosePin={closePin}
        cardAction={props.cardAction}
        onSetUnitCount={props.onSetUnitCount}
        onAddCommandCard={props.onAddCommandCard}
        onRemoveCommandCard={props.onRemoveCommandCard}
      />
      <ArmyCardBrowser
        units={() => props.army().units}
        unitCatalog={props.unitCatalog}
        isUnitCatalogLoading={props.isUnitCatalogLoading}
        commandCards={() => props.army().commandCards}
        commandCatalog={props.commandCatalog}
        isCommandCatalogLoading={props.isCommandCatalogLoading}
        kind={props.browserKind}
        onKind={props.onBrowserKind}
        pinned={pinned}
        onPin={pinCard}
        onClosePin={closePin}
        cardAction={props.cardAction}
        onSetUnitCount={props.onSetUnitCount}
        onAddCommandCard={props.onAddCommandCard}
        onRemoveCommandCard={props.onRemoveCommandCard}
      />
      <Show when={pinned()}>
        {(card) => (
          <ArmyCardFace
            card={card}
            onClose={closePin}
            controls={() => (
              <ArmyCardActionButtons
                action={() => props.cardAction(card().kind, card().id)}
                showCost
                onSetUnitCount={props.onSetUnitCount}
                onAddCommandCard={props.onAddCommandCard}
                onRemoveCommandCard={props.onRemoveCommandCard}
              />
            )}
          />
        )}
      </Show>
    </div>
  );
};
