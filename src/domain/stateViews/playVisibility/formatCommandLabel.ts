import type { Command } from '@classicalmoser/prevail-rules/domain';

/**
 * Player-facing command line: type, count, and size in words.
 * The rules `Command` stays intact. This only names it.
 * It does not show the enum keys `movement`, `rangedAttack`, `units`, or `lines`.
 * One of something is singular ("1 line"). More than one is plural ("2 units").
 */
function formatCommandLabel(command: Command): string {
  const typeLabel = command.type === 'movement' ? 'Move' : 'Ranged attack';
  const sizeSingular = command.size === 'units' ? 'unit' : 'line';
  const sizeLabel = command.number === 1 ? sizeSingular : `${sizeSingular}s`;
  const label = `${typeLabel} ${command.number} ${sizeLabel}`;
  return label;
}

export { formatCommandLabel };
