# Present a choice

One play-rail view per rules `choiceType`. `presentPlayChoice` only picks the presenter.

`kinds/` holds one presenter per choice (`presentSetupChoice`, `presentMoveChoice`, `presentSupportChoice`, and the rest). `fill/` builds the idle view and the shared lists. Every presenter starts from that idle view and turns on the traits its choice uses. Idle copy is `''`, idle flags are `false`, idle lists are `[]`.

The view still carries `options: LegalPlayerChoiceOptions`. The interface reads `options.choiceType`. A presenter does not invent a second kind.
