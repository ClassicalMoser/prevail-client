import type {
  Army,
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { ArmyBudgetProjection } from '@application';
import type { PublishedCardKind } from '@interface/lib';
import { createSignal, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { ArmyCardBrowser } from './army-card-browser';
import { ArmyCardActionButtons } from './army-card-actions';
import type { ArmyRowActions } from './army-card-actions';
import { ArmyCardFace } from './army-card-face';
import type { ArmyPinnedCard } from './army-card-face';
import { ArmyCompositionPanel } from './army-composition-panel';

/**
 * Composition beside the browser, both filling the page.
 * Legality and the active filters stay put. The name and army type live in the page bar.
 * The catalog switch is a pair of folio tabs on the browser, since it changes only that panel.
 * Each pane is a list. One magnified card opens in a drawer on the right of the lists.
 * The army's cards share one scroll. The browser's catalog scrolls on its own.
 */
export const ArmyEditorForm = (props: {
  /** The army being built. */
  army: Accessor<Army>;
  /**
   * What the army costs and holds against its mode's limits; `undefined` until
   * worked out.
   */
  budget: Accessor<ArmyBudgetProjection | undefined>;
  /** Whether the army meets its mode's rules. */
  isModeValid: Accessor<boolean>;
  /** Every current unit card; `undefined` while loading. */
  unitCatalog: Accessor<UnitType[] | undefined>;
  /** The unit catalog is still loading. */
  isUnitCatalogLoading: Accessor<boolean>;
  /** Every current command card; `undefined` while loading. */
  commandCatalog: Accessor<CommandCard[] | undefined>;
  /** The command catalog is still loading. */
  isCommandCatalogLoading: Accessor<boolean>;
  /** Which catalog the browser's tab shows; owned by `ArmyEditorPage`. */
  browserKind: Accessor<PublishedCardKind>;
  /** The author chose the other tab. */
  onBrowserKind: (kind: PublishedCardKind) => void;
  /** What the row buttons read and do; built by `ArmyEditorPage`. */
  actions: ArmyRowActions;
}): JSX.Element => {
  // The one card open large, shared by both lists: the form owns it so only one
  // drawer can be open and either list can close it.
  const [pinned, setPinned] = createSignal<ArmyPinnedCard | undefined>();

  // Pressing a row's pin button again closes the drawer; pressing another
  // card's swaps it.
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
    // The roster and the catalog sit side by side when the editor is wide,
    // measured on the editor itself, not the window.
    <div class="@container flex min-h-0 flex-1 flex-col">
      <div class="relative flex min-h-0 flex-1 flex-col gap-4 overflow-hidden @wide:flex-row">
        <ArmyCompositionPanel
          army={props.army}
          budget={props.budget}
          isModeValid={props.isModeValid}
          unitCatalog={props.unitCatalog}
          commandCatalog={props.commandCatalog}
          pinned={pinned}
          onPin={pinCard}
          onClosePin={closePin}
          actions={props.actions}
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
          actions={props.actions}
        />
        {/* The drawer overlays the lists' right edge and takes no space from */}
        {/* them. */}
        <Show when={pinned()}>
          {(card) => (
            <ArmyCardFace
              card={card}
              onClose={closePin}
              controls={() => (
                <ArmyCardActionButtons
                  card={card}
                  actions={props.actions}
                  showCost
                />
              )}
            />
          )}
        </Show>
      </div>
    </div>
  );
};
