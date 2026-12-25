/** Query keys for the rooms other players have open. */
// Read by `useOpenRoomsQuery`; invalidated when the player opens a room of
// their own, since that closes any room they had open before.
export const roomKeys = {
  /** The open rooms, as the play lobby lists them. */
  open: ['rooms', 'list', 'open'] as const,
};
