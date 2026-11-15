// A shim: `@interface/card` for importers that want Card and its parts by this
// path.
// TODO(composition): no code imports `@interface/card` (searched src/); pages import from `./components` or by relative path. What would settle it: remove this shim.
export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './components/card';
