import { isSameUnitInstance } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  LegalLine,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The legal lines that have `unit` at one of their ends.
 * A line is named by its two ends, so choosing an end narrows the lines to
 * these. The rules list every legal line; nothing is worked out here.
 */
function linesWithEnd(
  lines: readonly LegalLine[],
  unit: UnitWithPlacement,
): LegalLine[] {
  // Only a line with this unit at an end can be completed from it.
  const matching = lines.filter(
    (line) =>
      isSameUnitInstance(line.ends[0].unit, unit.unit) ||
      isSameUnitInstance(line.ends[1].unit, unit.unit),
  );
  // The lines still possible once this end is chosen.
  return matching;
}

/**
 * The end of `line` that is not `unit`.
 * A line of one has the same unit at both ends, so its other end is that unit.
 */
function otherEnd(line: LegalLine, unit: UnitWithPlacement): UnitWithPlacement {
  const [first, second] = line.ends;

  // The end the player has not picked; for a line of one both ends are the same
  // unit and either is right.
  const other = isSameUnitInstance(first.unit, unit.unit) ? second : first;
  return other;
}

/** Where every line starts or ends, each space once: the places to click first. */
// Called by `issueClickableCoordinates` to light the first-click cells.
function lineEndCoordinates(lines: readonly LegalLine[]): Coordinate[] {
  // Any end of any legal line may start one.
  const coordinates = lines.flatMap((line) =>
    line.ends.map((end) => end.placement.coordinate),
  );

  // A unit that ends several lines is lit once.
  const unique = [...new Set(coordinates)];
  return unique;
}

export { lineEndCoordinates, linesWithEnd, otherEnd };
