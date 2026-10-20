import { createRootRoute, createRoute, redirect } from '@tanstack/solid-router';
import {
  ArmiesPage,
  ArmyEditorPage,
  CardBrowserRoute,
  CardBrowserRoutePending,
  CommandCardEditorPage,
  HomePage,
  NewArmyPage,
  BotVsBotPage,
  PlayLobbyPage,
  PlayPage,
  UnitCardEditorPage,
} from '@interface/pages';
import { AdminLayout } from './AdminLayout';
import { RootLayout } from './RootLayout';

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const cardsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'cards',
  component: CardBrowserRoute,
  pendingComponent: CardBrowserRoutePending,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'admin',
  component: AdminLayout,
});

const commandCardsRedirect = createRoute({
  getParentRoute: () => rootRoute,
  path: 'command-cards',
  beforeLoad: () => {
    throw redirect({ to: '/cards' });
  },
});

const commandCardEditorRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'command-cards/$cardId',
  component: CommandCardEditorPage,
});

const unitCardsRedirect = createRoute({
  getParentRoute: () => rootRoute,
  path: 'unit-cards',
  beforeLoad: () => {
    throw redirect({ to: '/cards' });
  },
});

const unitCardEditorRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'unit-cards/$cardId',
  component: UnitCardEditorPage,
});

const armiesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'armies',
  component: ArmiesPage,
});

const armyNewRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'armies/$gameMode/new',
  component: NewArmyPage,
});

const armyEditorRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'armies/$gameMode/$armyId',
  component: ArmyEditorPage,
});

const playLobbyRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'play',
  component: PlayLobbyPage,
});

const playBotVsBotRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'play/bot-vs-bot/$gameId',
  component: BotVsBotPage,
});

const playSeatRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'play/$gameId/$side',
  component: PlayPage,
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  cardsRoute,
  commandCardsRedirect,
  unitCardsRedirect,
  adminRoute.addChildren([
    commandCardEditorRoute,
    unitCardEditorRoute,
    armiesRoute,
    armyNewRoute,
    armyEditorRoute,
    playLobbyRoute,
    playBotVsBotRoute,
    playSeatRoute,
  ]),
]);
