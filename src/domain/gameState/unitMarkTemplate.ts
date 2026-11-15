import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/** Printed ink of the unit frame and name bars. */
type UnitMarkInk = 'black' | 'white';

/**
 * Name plate on the token.
 * Two-line plates exist; every unit is one line until a name can be told apart.
 */
type UnitNameLines = 'one' | 'two';

/** Which black-and-white template a unit token prints. */
interface UnitMarkTemplate {
  ink: UnitMarkInk;
  nameLines: UnitNameLines;
}

/**
 * Template for a side. Ink follows the side.
 * Name lines stay at one until we can tell a long name from a short one.
 */
function unitMarkTemplate(side: PlayerSide): UnitMarkTemplate {
  // A token is inked in its side's colour, so the player tells friend from
  // foe at a glance.
  const ink = side === 'white' ? 'white' : 'black';
  const template: UnitMarkTemplate = {
    ink,
    nameLines: 'one',
  };

  // The caller (`boardUnitView`) gets the printed template for one token.
  return template;
}

export {
  type UnitMarkInk,
  type UnitNameLines,
  type UnitMarkTemplate,
  unitMarkTemplate,
};
