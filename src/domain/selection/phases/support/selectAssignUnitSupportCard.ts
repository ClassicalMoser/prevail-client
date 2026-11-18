import { isSameUnitSupportKind } from '@classicalmoser/prevail-rules/domain';
import type {
  LegalPlayerChoiceOptions,
  UnitSupport,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';

export function selectAssignUnitSupportCard(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
  card: { unitSupport: UnitSupport },
): SeatSelection {
  if (
    options.choiceType !== 'assignUnitSupport' ||
    selection.kind !== 'assignUnitSupport'
  ) {
    return selection;
  }
  const category = options.assignUnitSupport.categories.find((entry) =>
    isSameUnitSupportKind(entry.unitSupport, card.unitSupport),
  );
  if (category === undefined) {
    return selection;
  }

  // The draft with unit clicks now filling this category.
  return { ...selection, activeSupport: category.unitSupport };
}
