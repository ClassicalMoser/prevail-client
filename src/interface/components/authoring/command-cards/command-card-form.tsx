import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { CommandCardCommandSection } from './command-card-command-section';
import { CommandCardDiscardModifiersSection } from './command-card-discard-modifiers-section';
import { CommandCardIdentitySection } from './command-card-identity-section';
import { CommandCardRoundEffectSection } from './command-card-round-effect-section';
import { CommandCardUnitSupportSection } from './command-card-unit-support-section';

/**
 * Identity across the top; the commit modifiers, a short column, beside unit
 * support; then the command and the round effect, each with its restrictions
 * and modifiers side by side. Narrow screens stack everything in that order.
 * The card's id is not shown: it is in the address, and an author never
 * needs to read it.
 */
export const CommandCardForm = (props: {
  card: Accessor<CommandCard>;
  onChange: (card: CommandCard) => void;
  unitCatalog: Accessor<UnitType[] | undefined>;
  isUnitCatalogLoading: Accessor<boolean>;
}): JSX.Element => (
  <div class="@container flex flex-col gap-4">
    <CommandCardIdentitySection card={props.card} onChange={props.onChange} />
    <div class="grid items-start gap-4 @split:grid-cols-[minmax(11rem,1fr)_minmax(0,2fr)]">
      <CommandCardDiscardModifiersSection
        card={props.card}
        onChange={props.onChange}
      />
      <CommandCardUnitSupportSection
        card={props.card}
        onChange={props.onChange}
        unitCatalog={props.unitCatalog}
        isUnitCatalogLoading={props.isUnitCatalogLoading}
      />
    </div>
    <CommandCardCommandSection
      card={props.card}
      onChange={props.onChange}
      unitCatalog={props.unitCatalog}
    />
    <CommandCardRoundEffectSection
      card={props.card}
      onChange={props.onChange}
      unitCatalog={props.unitCatalog}
    />
  </div>
);
