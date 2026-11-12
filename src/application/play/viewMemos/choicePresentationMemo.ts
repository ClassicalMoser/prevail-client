import type { PlayChoicePresentation } from '@ports';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { CombatContextView } from '../stateViews/combatContextFromState';
import { commitSubjectFromState } from '../stateViews/commitSubjectFromState';
import { presentPlayChoice } from '../presentChoice';
import { commanderWithMovingUnit, issueCommandLabels } from '../selection';
import type { ChoiceListItem } from '../selection';
import type { ChoiceGatesMemo } from './choiceGatesMemo';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';
import type { SetupStripMemo } from './setupStripMemo';

/**
 * The play rail. Gates, list items, combat, and the setup roster are inputs.
 * This memo does not recompute them. It only asks {@link presentPlayChoice}
 * to fill the view for the current rules choice type.
 */
function createChoicePresentationMemo(args: {
  seat: SeatPlayViewMemoArgs;
  gates: ChoiceGatesMemo;
  setup: SetupStripMemo;
  choiceItems: Accessor<ChoiceListItem[]>;
  combatContext: Accessor<CombatContextView | undefined>;
}): Accessor<PlayChoicePresentation | undefined> {
  const issueCommands = createMemo(() => {
    const commands = issueCommandLabels(args.seat.legalOptions());
    return commands;
  });
  const choicePresentation = createMemo(() => {
    const presentation = presentPlayChoice({
      legalOptions: args.seat.legalOptions(),
      selection: args.seat.selection(),
      choicePending: args.seat.choicePending(),
      canUndo: args.gates.canUndo(),
      canRefuseCommit: args.gates.canRefuseCommit(),
      canConfirmIssue: args.gates.canConfirmIssue(),
      canDoneIssuing: args.gates.canDoneIssuing(),
      canConfirmPerformRanged: args.gates.canConfirmPerformRanged(),
      canConfirmAssignUnitSupport: args.gates.canConfirmAssignUnitSupport(),
      choiceItems: args.choiceItems(),
      issueCommands: issueCommands(),
      combatContext: args.combatContext(),
      commitSubject: commitSubjectFromState(
        args.seat.readGameState(),
        args.seat.legalOptions()?.choiceType ?? '',
        args.seat.side(),
      ),
      commanderWithMover: commanderWithMovingUnit(
        args.seat.legalOptions(),
        args.seat.readGameState(),
      ),
      hasSetupUnits: args.setup.setupUnits().length > 0,
    });
    return presentation;
  });
  return choicePresentation;
}

export { createChoicePresentationMemo };
