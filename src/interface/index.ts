// What `@interface` gives the rest of the app: the board, the facing pad, the
// button, the game status card and the router. The shims beside this file
// (`select.ts`, `input.ts` and the others) are separate paths into
// `components/`, imported by name.
import { BoardComponent } from './board';
import { FacingArrowPad } from './FacingArrowPad';
import type { FacingArrowPadProps } from './FacingArrowPad';
import { Button } from './components';
import { router } from './routes';

export {
  BoardComponent,
  FacingArrowPad,
  type FacingArrowPadProps,
  Button,
  router,
};
