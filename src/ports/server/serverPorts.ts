import type { Armies } from './armies';
import type { GameBotVsBot } from './gameBotVsBot';
import type { GameSeat } from './gameSeat';
import type { Games } from './games';
import type { CommandCards } from './commandCards';
import type { UnitCards } from './unitCards';

/** All outbound ports required to talk to the Prevail server. */
export interface ServerPorts {
  /** Owned armies. */
  armies: Armies;
  /** Starting a game. */
  games: Games;
  /** The human seat's socket. */
  gameSeat: GameSeat;
  /** The creator's bot-vs-bot watch socket. */
  gameBotVsBot: GameBotVsBot;
  /** The command card catalog and editor. */
  commandCards: CommandCards;
  /** The unit card catalog and editor. */
  unitCards: UnitCards;
}
