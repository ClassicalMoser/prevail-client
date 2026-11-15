import type {
  LegalPlayerChoiceOptions,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

/** True when this legal choice includes the human seat. Absence is handled by the caller. */
/**
 * Whether this seat is one of the players the choice is owed to. Called by
 * `legalOptionsForSeat` to drop a choice that belongs to the other side.
 */
export const isHumanTurn = (
  options: LegalPlayerChoiceOptions,
  humanSide: PlayerSide,
): boolean => {
  const source = options.playerSource;
  // A choice is the seat's when it is named for this side, or when both sides
  // choose at once (the play-cards choice, §4.1.1).
  return source === humanSide || source === 'bothPlayers';
};
