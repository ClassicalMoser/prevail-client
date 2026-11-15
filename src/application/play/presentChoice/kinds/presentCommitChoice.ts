import type { PlayChoicePresentation } from '@ports';
import { commitHint } from '@hints';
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

  // The hint says what the card is for (the unit and the moment, §8.4), so the
  // player knows what they are lending it to.
  const detail = textOrEmpty(commitHint(options, args.commitSubject));
  const commit: PlayChoicePresentation = {
    ...base,
    detail,
    canRefuseCommit: args.canRefuseCommit,
  };

  // The rail names the commitment and offers a decline while one is allowed
  // (§8.3).
  return commit;
}

export { presentCommitChoice };
