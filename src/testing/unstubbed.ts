/**
 * A port method a test did not stub. Calling it throws, naming the port and
 * the method, so a test that reaches the outside world unexpectedly fails at
 * the call rather than receiving `undefined` and failing somewhere later.
 */
function unstubbed(port: string, method: string): () => never {
  const call = (): never => {
    throw new Error(
      `${port}.${method} was called, but this test did not stub it.`,
    );
  };
  return call;
}

export { unstubbed };
