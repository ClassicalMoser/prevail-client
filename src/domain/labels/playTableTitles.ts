import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/**
 * The name of a seat's table: "White's seat". The play page's heading and its
 * document title both say it, so a screen reader and the tab agree. The game's
 * id is not part of it: an id is an internal value, never shown to a player.
 */
function seatTableTitle(side: PlayerSide): string {
  // Colours are the sides' names in the game (§3.3.2).
  const name = side === 'white' ? 'White' : 'Black';
  const title = `${name}'s seat`;

  // The caller gets the seat's name.
  return title;
}

/** The name of a bot-vs-bot watch, for its heading and document title. */
function botVsBotTableTitle(): string {
  const title = 'Bot vs bot';

  // The caller gets the watch's name.
  return title;
}

export { botVsBotTableTitle, seatTableTitle };
