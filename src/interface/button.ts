// A shim: `@interface/button` for importers that want Button, its variants and
// its props by this path.
// TODO(composition): no code imports `@interface/button` (searched src/); pages import from `./components` or by relative path. What would settle it: remove this shim.
import { Button, buttonVariants } from './components/button';
import type { ButtonProps } from './components/button';

export { Button, buttonVariants, type ButtonProps };
