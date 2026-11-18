import { createArmyResources } from './armies';
import type { ArmyResources } from './armies';
import {
  commandCardRoutes,
  createCardResources,
  unitCardRoutes,
} from './cardResources';
import type { CardResources, CardRoutes } from './cardResources';
import { createGameResources } from './games';
import type { GameResources } from './games';

export {
  createArmyResources,
  type ArmyResources,
  type CardResources,
  type CardRoutes,
  commandCardRoutes,
  createCardResources,
  createGameResources,
  type GameResources,
  unitCardRoutes,
};
