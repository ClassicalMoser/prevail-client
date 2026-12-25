/**
 * What a seat's address may say beyond the game and the side: that the seat
 * was opened on a room, so the page says it waits for an opponent while there
 * is no game yet. Absent for a game against the bot.
 */
interface SeatSearch {
  /** Present when the seat was opened on a room. */
  room?: true;
}

/**
 * Read a seat address's search. Anything but `room=true` is dropped, so a
 * hand-edited address cannot put another value on the page.
 *
 * @param search - The address's search, as the router parsed it
 * @returns The seat's search
 */
function seatSearch(search: Record<string, unknown>): SeatSearch {
  const parsed: SeatSearch = search.room === true ? { room: true } : {};
  return parsed;
}

export { type SeatSearch, seatSearch };
