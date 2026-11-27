import type { Command, Coordinate } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection';

/**
 * Why no unit can take a command: its restrictions in words (§4.3.4). Used
 * only by `boardProgressHint`, to explain an empty list of eligible units.
 */
// TODO(composition): restrictions are worded three times: here, in `effectMarks` and `reachNames` (cards) and in `formatCommandLabel` (the count). Compared by reading: this one gives trait keys raw, counts unit types without naming them, and says "within inspiration N"; the card list names traits through @authoring and unit types by name, and shows range as the commander icon. `formatCommandLabel` words only type, number and size, so "up to N" here repeats the number. Settle by one restriction phrase in a shared module, and by taking the range threshold from the rules' `NO_INSPIRATION_RANGE` rather than `>= 0`.
function restrictionHint(command: Command): string {
  const { restrictions } = command;
  const parts: string[] = [];

  // Every listed trait is required (§4.3.4), so the player learns which traits to look for.
  if (restrictions.restrictionType === 'trait') {
    parts.push(`traits: ${restrictions.traitRestrictions.join(', ')}`);
  }

  // Only the listed unit types may be ordered (§4.3.4); naming the count
  // tells the player the restriction exists without a long list.
  if (restrictions.restrictionType === 'unitType') {
    const count = restrictions.unitRestrictions.length;
    const types = count === 1 ? 'unit type' : 'unit types';
    parts.push(`${count} named ${types}`);
  }

  // A printed range limits the order to units near the commander (§4.2.7, §4.3.4).
  if (restrictions.inspirationRangeRestriction >= 0) {
    parts.push(
      `within inspiration ${restrictions.inspirationRangeRestriction}`,
    );
  }

  // The number is a ceiling, not a quota, for a units order (§4.3.2).
  if (command.size === 'units') {
    parts.push(`up to ${command.number}`);
  }

  // Nothing narrows the order, so the player is told the shortage is not a restriction.
  if (parts.length === 0) {
    return 'no restrictions';
  }
  const joined = parts.join(' · ');
  // The caller gets the reasons in one line, ready to put in brackets.
  return joined;
}

/**
 * Progress copy for issue, move, and ranged drafts.
 * Undefined for selections that do not use the board-progress line.
 * Read by the issue-command, move and ranged presenters, which show it as the
 * rail's detail under the choice.
 */
function boardProgressHint(
  selection: SeatSelection,
  clickable: readonly Coordinate[],
): string | undefined {
  // Issuing orders (§4.3.2, §4.3.3): the hint follows the draft step by step.
  if (selection.kind === 'issueCommands') {
    const { command, units, lines, lineStart } = selection;
    const picked = command.size === 'units' ? units.length : lines.length;

    // No unit may take this command (§4.3.4), so the player is told why
    // rather than left to click at nothing.
    if (clickable.length === 0 && picked === 0) {
      const restrictions = restrictionHint(command);
      const hint = `No eligible units (${restrictions})`;
      return hint;
    }

    // A units order selects up to the printed number (§4.3.2).
    if (command.size === 'units') {
      const hint = `${units.length} / up to ${command.number} units`;
      return hint;
    }

    // The second click names the other end; the same unit twice is a line of
    // one (§4.3.5).
    if (lineStart !== undefined) {
      return 'Click the other end (same unit = single)';
    }

    // A line is named by its two ends (§4.3.5); the first click starts it.
    if (lines.length === 0) {
      return 'Click a unit to start a line';
    }

    // Lines are chosen; the player sees how many of the card's lines are
    // given (§4.3.3).
    const hint = `${lines.length} / up to ${command.number} lines`;
    return hint;
  }

  // A move is a path ending on a facing (§5.2); the player picks it on the destination.
  if (selection.kind === 'moveUnit') {
    return 'Choose a facing on a destination cell';
  }

  // A shot is staged in the order the rules ask: shooter, target, supporters (§4.3.11).
  if (selection.kind === 'performRangedAttack') {
    // No shooter yet; only a unit ordered by the Shoot command can shoot (§4.3.11).
    if (selection.shooter === undefined) {
      return 'Click a commanded unit to attack with';
    }

    // The target must be an enemy in the forward arc (§4.3.11, step 3).
    if (selection.targetUnit === undefined) {
      return 'Click an enemy in range / front arc';
    }

    // Supporters are named; each adds +1 and spends its shot (§7.3.4).
    if (selection.supportingUnits.length > 0) {
      const hint = `Target locked · ${selection.supportingUnits.length} supporter(s) — Confirm`;
      return hint;
    }

    // Supporters are optional (§4.3.11, step 4), so confirming is already allowed.
    return 'Target locked · optional supporters, then Confirm';
  }

  // Any other draft has no board progress to describe.
  return undefined;
}

export { boardProgressHint };
