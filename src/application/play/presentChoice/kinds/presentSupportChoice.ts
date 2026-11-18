import type { PlayChoicePresentation, PlaySupportCategory } from '@ports';
import { assignUnitSupportHint } from '@hints';
import { supportCategoryLabel, supportCategoryText } from '@labels';
import { isSameUnitSupportKind } from '@classicalmoser/prevail-rules/domain';
import { textOrEmpty } from '../fill/textOrEmpty';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Unit-support rail: one button per category, hint, confirm, and undo.
 * The hand is summed into categories, so the categories are the control and
 * no single card is "used". Each shows how many of its places are filled.
 */
function presentSupportChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  // The hint says how many units still have no place (§10.4.4).
  const detail = textOrEmpty(
    assignUnitSupportHint(base.options, args.unsupportedUnits),
  );
  const selection = args.selection;
  const staged = selection.kind === 'assignUnitSupport' ? selection : undefined;
  // The category the next unit click fills shows as pressed.
  const activeSupport = staged?.activeSupport;

  // One button per stack of places the hand adds up to (§10.4.3), with how many
  // are used.
  const supportCategories: PlaySupportCategory[] =
    base.options.choiceType === 'assignUnitSupport'
      ? base.options.assignUnitSupport.categories.map((category) => {
          const filled =
            staged?.assignments.find((assignment) =>
              isSameUnitSupportKind(
                assignment.unitSupport,
                category.unitSupport,
              ),
            )?.units.length ?? 0;
          const label = supportCategoryLabel(category);
          const places = category.unitSupport.count;
          const entry: PlaySupportCategory = {
            unitSupport: category.unitSupport,
            label,
            // The rail renders this string; it does not build one.
            text: supportCategoryText(label, filled, places),
            filled,
            places,
            active:
              activeSupport !== undefined &&
              isSameUnitSupportKind(activeSupport, category.unitSupport),
          };
          return entry;
        })
      : [];

  const support: PlayChoicePresentation = {
    ...base,
    detail,
    supportCategories,
    canConfirm: args.canConfirmAssignUnitSupport,
    canUndo: args.canUndo,
  };

  // The rail shows the categories, the hint, Confirm once the assignment is
  // maximal, and Undo.
  return support;
}

export { presentSupportChoice };
