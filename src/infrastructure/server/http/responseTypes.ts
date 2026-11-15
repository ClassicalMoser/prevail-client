/**
 * Typed HTTP outcomes for prevail-contracts routes.
 *
 * Success and error share parallel shapes so callers can return a single promise
 * type without throwing. Adapters unwrap to bare `T` or {@link RouteResponseError}
 * when crossing into `@ports`.
 */

/** Client-side error result. `statusCode` comes from the HTTP response. */
interface ErrorResponse {
  /** The server's own message from the contract's error body. */
  message: string;
  /** The HTTP status of the failed response. */
  statusCode: number;
}

/** Client-side success result for routes that return 200 OK with a body. */
interface SuccessResponse200<T> {
  /** The body, already parsed against the route's data schema. */
  data: T;
  /** The status that says this is the 200 form. */
  statusCode: 200;
}

/** Client-side success result for routes that return 201 Created with a body. */
interface SuccessResponse201<T> {
  /** The body, already parsed against the route's data schema. */
  data: T;
  /** The status that says this is the 201 form. */
  statusCode: 201;
}

/** Either outcome of a route that answers 200. */
type Response200<T> = ErrorResponse | SuccessResponse200<T>;
/** Either outcome of a route that answers 201. */
type Response201<T> = ErrorResponse | SuccessResponse201<T>;

// TODO(composition): five aliases for one type, `Response200`, so a verb is named without adding a distinction; compared: all five are identical, and `CreatedPostResponse` is `Response201`. The names give a caller's signature its verb and nothing more.
/** The outcome of a GET. */
type GetResponse<T> = Response200<T>;
/** The outcome of a PUT. */
type PutResponse<T> = Response200<T>;
/** The outcome of a PATCH. */
type PatchResponse<T> = Response200<T>;
/** The outcome of a POST that answers 200. */
type PostResponse<T> = Response200<T>;
/** The outcome of a POST that answers 201. */
type CreatedPostResponse<T> = Response201<T>;
/** The outcome of a POST that returns a file. */
type MediaPostResponse<T> = Response200<T>;

export type {
  CreatedPostResponse,
  ErrorResponse,
  GetResponse,
  MediaPostResponse,
  PatchResponse,
  PostResponse,
  PutResponse,
  Response200,
  Response201,
  SuccessResponse200,
  SuccessResponse201,
};
