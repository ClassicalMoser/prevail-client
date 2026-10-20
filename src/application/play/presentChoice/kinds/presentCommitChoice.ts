import type { PlayChoicePresentation } from '@ports';
import { commitHint } from '@application/play/hints';
import { textOrEmpty } from '../fill/textOrEmpty';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Commit rail for melee, movement, or ranged.
 * The three rules choice types share this view: a hint, and refuse when the
 * rules still allow backing out. Confirm is not a rail button here.
 */
function presentCommitChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  const options = base.options;
  const detail = textOrEmpty(commitHint(options, args.combatContext));
  const commit: PlayChoicePresentation = {
    ...base,
    detail,
    canRefuseCommit: args.canRefuseCommit,
  };
  return commit;
}

export { presentCommitChoice };
