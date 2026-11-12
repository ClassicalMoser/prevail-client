import type { Armies } from './armies';
import type { GameBotVsBot } from './gameBotVsBot';
import type { GameSeat } from './gameSeat';
import type { Games } from './games';
import type { CommandCards } from './commandCards';
import type { UnitCards } from './unitCards';

/** All outbound ports required to talk to the Prevail server. */
export interface ServerPorts {
  armies: Armies;
  games: Games;
  gameSeat: GameSeat;
  gameBotVsBot: GameBotVsBot;
  commandCards: CommandCards;
  unitCards: UnitCards;
}
