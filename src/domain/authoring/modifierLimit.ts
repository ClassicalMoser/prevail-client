/**
 * The most modifiers one part of a card applies: its command, its round
 * effect, or its commit. The rules schemas set it (`.max(2)` on each); the
 * editor holds to it so an author can't build a card the server refuses.
 */
const maxCardModifiers = 2;

export { maxCardModifiers };
