/**
 * A copy of a value with every proxy layer peeled off: plain objects, plain
 * arrays, primitives. Only `cloneDraft` calls it, so that `structuredClone`
 * is given something it can clone.
 */
function toPlainValue<T>(value: T): T {
  // A primitive or null has no layers to peel; the caller gets it as it is.
  if (value === null || typeof value !== 'object') {
    return value;
  }

  // An array is rebuilt entry by entry so a proxied array becomes a real one.
  if (Array.isArray(value)) {
    return value.map((entry) => toPlainValue(entry)) as T;
  }

  // An object is rebuilt key by key so a proxied object becomes a plain one.
  const plain: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    plain[key] = toPlainValue(entry);
  }

  // The caller gets a plain object shaped like the one it passed in.
  return plain as T;
}

// TODO(composition): the comment below names TanStack Query proxies, a
// framework concern in the pure layer, and `plainGameState` in
// application/gameState is the same unwrap. DESIGN asks for one unwrap where
// a value leaves the store. Compared: `plainGameState` unwraps with Solid's
// `unwrap` then `structuredClone`; this walks by hand then `structuredClone`;
// neither throws. One should own the unwrap and the other call it, which needs
// a decision on which layer owns the proxy. The `as T` casts in `toPlainValue`
// are also against STYLE.
/** Deep-clone query data for local draft state, stripping TanStack Query proxies. */
// Callers: `application/authoring/useCardEditor` clones a card it read from a
// query before the author edits it; `selection` clones a unit or a staged
// choice before it is staged or handed to the rules package.
export function cloneDraft<T>(value: T): T {
  // The caller gets an independent plain copy, so the author or the rail may
  // change it without touching the cache or the snapshot it came from.
  return structuredClone(toPlainValue(value));
}
