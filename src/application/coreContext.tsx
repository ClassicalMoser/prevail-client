import { createContext, useContext } from 'solid-js';
import type { EngineStorage } from '@ports';
import type { JSX, ParentProps } from 'solid-js';
import { createCore } from './bootstrap';
import type { Core } from './bootstrap';

const CoreContext = createContext<Core>();

/**
 * Mount the local game core once, on the engine storage composition built.
 * The storage is session-stable, so it is read once at mount.
 */
const CoreProvider = (
  props: ParentProps<{ engineStorage: EngineStorage }>,
): JSX.Element => {
  // eslint-disable-next-line solid/reactivity -- a constant singleton, read once at mount
  const value = createCore(props.engineStorage);
  return (
    <CoreContext.Provider value={value}>{props.children}</CoreContext.Provider>
  );
};

const useCore = (): Core => {
  const value = useContext(CoreContext);
  if (value === undefined) {
    throw new Error('useCore must be used within a CoreProvider');
  }
  return value;
};

export { CoreProvider, useCore };
