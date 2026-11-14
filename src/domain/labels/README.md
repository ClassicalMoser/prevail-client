# Labels

Player-facing strings that are not the choice rail. Each file turns a rules value into one phrase: a side, a connection, a pile, a pressure chip, a choice title, a lobby army. `lobbyArmyWarnings` is the soft note under a lobby select. It does not decide whether Start is allowed. `playerSideChoices` and `hostedGameModeChoices` are the lobby's side and mode options, typed, so a control yields a rules value and nothing has to parse a string.

`connectionStatusLabel` and `hostedGameModeChoices` stay in `application/play/labels`: they read a port's connection status and the contracts' game-mode shape, which domain does not import.
