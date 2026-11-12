# State views

Projections of `GameState` that are not the board and not the choice rail. Economy, combat, card slots, issued and remaining commands, the setup roster, and whether the hand strip is active.

They return view values. They do not own signals.

`handStripControl` stays in `application/play/stateViews`: it builds a port's presentation value, which domain does not import.
