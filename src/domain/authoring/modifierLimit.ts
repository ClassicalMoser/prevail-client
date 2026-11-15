/**
 * The most modifiers one part of a card applies: its command, its round
 * effect, or its commit. The rules schemas set it (`.max(2)` on each); the
 * editor holds to it so an author can't build a card the server refuses.
 */
// TODO(composition): restates a limit the rules schemas set with `.max(2)`
// (`commandSchema`, `roundEffectSchema`, `commandCardSchema`), so the two can
// drift. The rules package exports no constant for it. What would settle it:
// export one there and import it here. Callers: the modifier list editor and
// the discard-modifiers section disable their add control at this count.
const maxCardModifiers = 2;

export { maxCardModifiers };
