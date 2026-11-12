# Labels

Player-facing strings that are not the choice rail. Each file turns a rules value into one phrase: a side, a connection, a pile, a pressure chip, a choice title, a lobby army. `lobbyArmyWarnings` is the soft note under a lobby select. It does not decide whether Start is allowed. `playerSideFromSelect` turns the side control's string into a `PlayerSide`. `hostedGameModeFromSelect` turns the mode control's string into mini or standard, and anything else into standard.

`connectionStatusLabel` and `hostedGameModeFromSelect` stay in `application/play/labels`: they read a port's connection status and the contracts' game-mode shape, which domain does not import.
