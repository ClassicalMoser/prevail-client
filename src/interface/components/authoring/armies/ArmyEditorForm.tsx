import type {
  Army,
  ArmyCompositionStatus,
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { PublishedCardKind } from '@interface/lib';
import type { Accessor, JSX } from 'solid-js';
import { CardDrawer } from '../../drawer/CardDrawer';
import { DrawerHost } from '../../drawer/DrawerHost';
import { useCardPin } from '../../drawer/useCardPin';
import { ArmyCardBrowser } from './ArmyCardBrowser';
import { ArmyCardActionButtons } from './ArmyCardActions';
import type { ArmyRowActions } from './ArmyCardActions';
import { ArmyCompositionPanel } from './ArmyCompositionPanel';

/**
 * Composition beside the browser, both filling the page.
 * Legality and the active filters stay put. The name and army type live in the page bar.
 * The catalog switch is a pair of folio tabs on the browser, since it changes only that panel.
 * Each pane is a list. One magnified card opens in a drawer on the right of the lists, or along their foot when narrow.
 * The army's cards share one scroll. The browser's catalog scrolls on its own.
 */
export const ArmyEditorForm = (props: {
  /** The army being built. */
  army: Accessor<Army>;
  /**
   * What the army costs and holds against its mode's limits; `undefined` until
   * worked out.
   */
  budget: Accessor<ArmyCompositionStatus | undefined>;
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
  // The one card open large, shared by both lists: the form owns it so only
  // one card is out at a time and a row in either list marks it.
  const pin = useCardPin();

  return (
    // The roster and the catalog sit side by side when the editor is wide,
    // measured on the editor itself, not the window. The drawer hangs from
    // their right, or from their foot when narrow.
    <DrawerHost
      place="rightFoot"
      furnished={pin.card() !== undefined}
      class="gap-4 @wide:flex-row"
    >
      <ArmyCompositionPanel
        army={props.army}
        budget={props.budget}
        isModeValid={props.isModeValid}
        unitCatalog={props.unitCatalog}
        commandCatalog={props.commandCatalog}
        pin={pin}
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
        pin={pin}
        actions={props.actions}
      />
      {/* Under the face, the cost and the same count or add/remove as the */}
      {/* row, so the author can act on the card without closing it. */}
      <CardDrawer
        pin={pin}
        controls={(card) => (
          <ArmyCardActionButtons card={card} actions={props.actions} showCost />
        )}
      />
    </DrawerHost>
  );
};
