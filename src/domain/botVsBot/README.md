# Bot vs bot

Import as `@botVsBot`.

The watch page lets a person step two bots through a game one choice at a time. This layer answers whether another step may be asked for, and what the last step says.

Caller: `application/play/botVsBot/useBotVsBotTable` passes it the game, whether a step is in flight, whether the outcome is still ongoing, and the last step's status, and shows the sentence it gets back.

This layer imports `@utils` and `@gameState`. It does not run a step. The session in `application/play/botVsBot` does, and the engine decides what is played.

## Where to look

- May the watch step — `canStepBotVsBot`. No game, a step in flight, a finished match, or a refused step all say no
- What the last step says — `botVsBotStepLabel`, with `BotVsBotStepStatus` (`played`, `refused`). No status means the opening position

## Conventions

- A refused step ends useful stepping: another would play nothing.
