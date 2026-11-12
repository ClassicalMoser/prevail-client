import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import {
  createEmptyGameState,
  projectGameStateForVisibility,
  updatePlayerCardState,
} from '@classicalmoser/prevail-rules/domain';
import type {
  AuthoritativeGameState,
  CommandCard,
  GameState,
} from '@classicalmoser/prevail-rules/domain';

import { playCardSlotsFromState } from './playCardSlotsFromState';

/** The card both seats select, so a readable slot reads back as this value. */
const selected: CommandCard = tempCommandCards[0];

/** The slot every seat shows before anything is selected or revealed. */
const emptySlot = { kind: 'empty', label: 'No card yet' };

/**
 * An authoritative state with a card awaiting play on both sides.
 *
 * Both seats select, so each projection below differs only in which side it
 * is allowed to read.
 *
 * @returns The authoritative state every projection is taken from.
 */
function stateWithBothSeatsSelected(): AuthoritativeGameState {
  const empty = createEmptyGameState('standard');
  // Set each owned slice in turn: the transform writes one player per call.
  const withWhite = updatePlayerCardState(empty, 'white', {
    ...empty.cardState.white,
    awaitingPlay: selected,
  });
  const gameState = updatePlayerCardState(withWhite, 'black', {
    ...withWhite.cardState.black,
    awaitingPlay: selected,
  });
  return gameState;
}

describe('playCardSlotsFromState function', () => {
  it('returns an empty slot for each side with no state', () => {
    expect.hasAssertions();

    // The view takes a required `GameState | undefined`, so name the absence.
    const noState: GameState | undefined = undefined;

    const slots = playCardSlotsFromState(noState);

    expect(slots).toStrictEqual({ white: emptySlot, black: emptySlot });
  }, 1000);

  it('reads both selected cards on an authoritative state', () => {
    expect.hasAssertions();

    const slots = playCardSlotsFromState(stateWithBothSeatsSelected());

    expect(slots).toStrictEqual({
      white: { kind: 'card', label: 'Selected', card: selected },
      black: { kind: 'card', label: 'Selected', card: selected },
    });
  }, 1000);

  it('reads white and hides black on a white-seen state', () => {
    expect.hasAssertions();
    const projected = projectGameStateForVisibility(
      stateWithBothSeatsSelected(),
      'whiteSeen',
    );

    const slots = playCardSlotsFromState(projected);

    expect(slots).toStrictEqual({
      white: { kind: 'card', label: 'Selected', card: selected },
      black: { kind: 'facedown', label: 'Selected (hidden)' },
    });
  }, 1000);

  it('reads black and hides white on a black-seen state', () => {
    expect.hasAssertions();
    const projected = projectGameStateForVisibility(
      stateWithBothSeatsSelected(),
      'blackSeen',
    );

    const slots = playCardSlotsFromState(projected);

    expect(slots).toStrictEqual({
      white: { kind: 'facedown', label: 'Selected (hidden)' },
      black: { kind: 'card', label: 'Selected', card: selected },
    });
  }, 1000);

  it('hides both seats on a spectator state', () => {
    expect.hasAssertions();
    const projected = projectGameStateForVisibility(
      stateWithBothSeatsSelected(),
      'spectator',
    );

    const slots = playCardSlotsFromState(projected);

    expect(slots).toStrictEqual({
      white: { kind: 'facedown', label: 'Selected (hidden)' },
      black: { kind: 'facedown', label: 'Selected (hidden)' },
    });
  }, 1000);
});
