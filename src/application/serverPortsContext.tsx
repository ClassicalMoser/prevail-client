import type {
  Armies,
  CommandCards,
  GameBotVsBot,
  GameSeat,
  Games,
  ServerPorts,
  UnitCards,
} from '@ports';
import { createContext, useContext } from 'solid-js';

/**
 * Server ports are a session-stable singleton built once at the composition root,
 * so the provider is mounted with a constant value in composition (no reactive prop).
 */
const ServerPortsContext = createContext<ServerPorts>();

/**
 * Every server port, for the hooks below. Throws outside the provider: a
 * missing port is a wiring fault in composition, not an absence a page could
 * answer.
 */
const useServerPorts = (): ServerPorts => {
  const value = useContext(ServerPortsContext);

  // No provider above: the app was mounted without its server ports.
  if (value === undefined) {
    throw new Error(
      'useServerPorts must be used within a ServerPortsContext.Provider',
    );
  }

  // The caller gets the ports the root built once for the whole session.
  return value;
};

/** The armies port, for the army queries and mutations. */
const useArmies = (): Armies => useServerPorts().armies;

/** The games port, for starting a game against the bot or bot against bot. */
const useGames = (): Games => useServerPorts().games;

/** The seat socket port, for the play session that joins a game as a seat. */
const useGameSeat = (): GameSeat => useServerPorts().gameSeat;

/** The watch socket port, for the bot-versus-bot table. */
const useGameBotVsBot = (): GameBotVsBot => useServerPorts().gameBotVsBot;

/** The command card port, for the command card queries and mutations. */
const useCommandCards = (): CommandCards => useServerPorts().commandCards;

/** The unit card port, for the unit card queries and mutations. */
const useUnitCards = (): UnitCards => useServerPorts().unitCards;

export {
  ServerPortsContext,
  useServerPorts,
  useArmies,
  useGames,
  useGameSeat,
  useGameBotVsBot,
  useCommandCards,
  useUnitCards,
};
