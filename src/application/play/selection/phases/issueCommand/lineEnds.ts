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
  const matching = lines.filter(
    (line) =>
      isSameUnitInstance(line.ends[0].unit, unit.unit) ||
      isSameUnitInstance(line.ends[1].unit, unit.unit),
  );
  return matching;
}

/**
 * The end of `line` that is not `unit`.
 * A line of one has the same unit at both ends, so its other end is that unit.
 */
function otherEnd(line: LegalLine, unit: UnitWithPlacement): UnitWithPlacement {
  const [first, second] = line.ends;
  const other = isSameUnitInstance(first.unit, unit.unit) ? second : first;
  return other;
}

/** Where every line starts or ends, each space once: the places to click first. */
function lineEndCoordinates(lines: readonly LegalLine[]): Coordinate[] {
  const coordinates = lines.flatMap((line) =>
    line.ends.map((end) => end.placement.coordinate),
  );
  const unique = [...new Set(coordinates)];
  return unique;
}

export { lineEndCoordinates, linesWithEnd, otherEnd };
