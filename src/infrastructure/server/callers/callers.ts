import type { RouteFetch } from '../http';
import type { CallerDependencies } from './callerDependencies';
import { createDeleteCaller } from './createDeleteCaller';
import type { CallDelete } from './createDeleteCaller';
import { createGetCaller, createUncheckedGetCaller } from './createGetCaller';
import type { CallGet, CallUncheckedGet } from './createGetCaller';
import { createMediaPostCaller } from './createMediaPostCaller';
import type { CallMediaPost } from './createMediaPostCaller';
import { createPatchCaller } from './createPatchCaller';
import type { CallPatch } from './createPatchCaller';
import { createPostCaller } from './createPostCaller';
import type { CallPost } from './createPostCaller';
import { createPutCaller } from './createPutCaller';
import type { CallPut } from './createPutCaller';

// TODO(composition): the seven callers are one pass-through each: build the URL from the route, hand it to the matching `RouteFetch` function. Compared: the files differ in the verb, the route type and the body. The stack is routeFetch, callers, resources, adapters, ports, mostly one line per hop (assessment, passThrough). Written by `createCallers`; read by the four resource sets.
interface Callers {
  /** DELETE; the answer is an error or nothing (204). */
  callDelete: CallDelete;
  /** GET parsed with the route's schema. */
  callGet: CallGet;
  /** GET whose body is not parsed; for a card that may predate the schema. */
  callUncheckedGet: CallUncheckedGet;
  /** POST that returns a file. */
  callMediaPost: CallMediaPost;
  /** PATCH with a JSON body. */
  callPatch: CallPatch;
  /** POST with a JSON body; 200 or 201 as the route says. */
  callPost: CallPost;
  /** PUT with a JSON body. */
  callPut: CallPut;
}

/**
 * HTTP verb facades used by resources.
 * Each caller turns a contract + args into a URL, then delegates to {@link RouteFetch}.
 */
function createCallers(serverUrl: string, routeFetch: RouteFetch): Callers {
  // Every caller shares the one transport and the one base URL.
  const deps: CallerDependencies = { serverUrl, routeFetch };

  // The caller (`createServerPorts`) gets one function per verb for the
  // resources to call.
  return {
    callDelete: createDeleteCaller(deps),
    callGet: createGetCaller(deps),
    callUncheckedGet: createUncheckedGetCaller(deps),
    callMediaPost: createMediaPostCaller(deps),
    callPatch: createPatchCaller(deps),
    callPost: createPostCaller(deps),
    callPut: createPutCaller(deps),
  };
}

export { type CallerDependencies, type Callers, createCallers };
