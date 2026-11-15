import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { UnitCardArmySection } from './unit-card-army-section';
import { UnitCardIdentitySection } from './unit-card-identity-section';
import { UnitCardStatsSection } from './unit-card-stats-section';
import { UnitCardTraitsSection } from './unit-card-traits-section';

/**
 * Identity across the top, then two columns: the traits, and the numbers
 * (stats, then army). On a narrow screen the columns stack, traits first.
 * The card's id is not shown: it is in the address, and an author never
 * needs to read it.
 */
export const UnitCardForm = (props: {
  /** The unit card draft. */
  unit: Accessor<UnitType>;
  /**
   * Hands back the whole new unit; the editor hook replaces the draft with it.
   */
  onChange: (unit: UnitType) => void;
}): JSX.Element => (
  // The form sizes to its own container, not the window (UI.md, Layout), so the
  // editor page can give it any width. Mounted by `UnitCardEditorPage`.
  <div class="@container flex flex-col gap-4">
    <UnitCardIdentitySection unit={props.unit} onChange={props.onChange} />
    <div class="grid items-start gap-4 @split:grid-cols-2">
      <UnitCardTraitsSection unit={props.unit} onChange={props.onChange} />
      <div class="@container flex flex-col gap-4">
        <UnitCardStatsSection unit={props.unit} onChange={props.onChange} />
        <UnitCardArmySection unit={props.unit} onChange={props.onChange} />
      </div>
    </div>
  </div>
);
