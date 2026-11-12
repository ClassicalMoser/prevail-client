import type { PlayChoicePresentation, PlaySupportCategory } from '@ports';
import { assignUnitSupportHint } from '@application/play/hints';
import { supportCategoryLabel } from '@application/play/labels/supportCategoryLabel';
import { supportKind } from '@application/play/selection/phases/support/supportKind';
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
  const detail = textOrEmpty(
    assignUnitSupportHint(base.options, args.selection),
  );
  const selection = args.selection;
  const staged = selection.kind === 'assignUnitSupport' ? selection : undefined;
  const activeKind =
    staged?.activeSupport === undefined
      ? undefined
      : supportKind(staged.activeSupport);

  const supportCategories: PlaySupportCategory[] =
    base.options.choiceType === 'assignUnitSupport'
      ? base.options.assignUnitSupport.categories.map((category) => {
          const id = supportKind(category.unitSupport);
          const filled =
            staged?.assignments.find(
              (assignment) => supportKind(assignment.unitSupport) === id,
            )?.units.length ?? 0;
          const entry: PlaySupportCategory = {
            id,
            label: supportCategoryLabel(category),
            filled,
            places: category.unitSupport.count,
            active: id === activeKind,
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
  return support;
}

export { presentSupportChoice };
