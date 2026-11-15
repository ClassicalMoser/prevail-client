import type { Command } from '@classicalmoser/prevail-rules/domain';

/**
 * Player-facing command line: type, count, and size in words.
 * The rules `Command` stays intact. This only names it.
 * It does not show the enum keys `movement`, `rangedAttack`, `units`, or `lines`.
 * One of something is singular ("1 line"). More than one is plural ("2 units").
 * Read by the issue-command choice list, the remaining-commands table, the
 * issued-command log, the wait hint and the commanded-unit marks, so a command
 * reads alike wherever the player meets it.
 */
function formatCommandLabel(command: Command): string {
  // A card's command is Move or Shoot (§4.3.1); the player sees those words.
  const typeLabel = command.type === 'movement' ? 'Move' : 'Ranged attack';

  // The size is units or lines (§4.3.2, §4.3.3), and the count agrees with it.
  const sizeSingular = command.size === 'units' ? 'unit' : 'line';
  const sizeLabel = command.number === 1 ? sizeSingular : `${sizeSingular}s`;
  const label = `${typeLabel} ${command.number} ${sizeLabel}`;
  // The caller gets e.g. "Move 2 lines": what the card lets the player order.
  return label;
}

export { formatCommandLabel };
