import type {
  GameState,
  LegalPlayerChoiceOptions,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The one side a choice is owed to. A `playerSource` of `'bothPlayers'` stands
 * in as the side with initiative. Called by `handleMoveCommanderCellClick` to
 * fill the `player` of the commander move it submits.
 */
// TODO(composition): prevail-rules keeps its own private `concretePlayer` that answers `null` for `'bothPlayers'` and does not guess. Here the guess is `state.currentInitiative` (§4.1.5). Only the simultaneous play-cards choice (§4.1.1) is `'bothPlayers'`, and the one caller here is the commander move, which never is, so the fallback does not run. Settle by reading `options.playerSource` and throwing on `'bothPlayers'`, or by deleting this and taking the player from the options.
export const concretePlayer = (
  options: LegalPlayerChoiceOptions,
  state: GameState,
): PlayerSide =>
  options.playerSource === 'bothPlayers'
    ? state.currentInitiative
    : options.playerSource;
