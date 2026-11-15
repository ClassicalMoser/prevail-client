// The part of a Zod issue this logger reads. A narrower type than Zod's own, so
// the logger needs no Zod import.
interface SchemaParseIssue {
  /** Zod's code for the kind of failure. */
  code: string;
  /** Where in the payload the failure was found. */
  path: PropertyKey[];
  /** Zod's message for the failure. */
  message: string;
}

// A route's data schema, as far as this logger needs it.
interface SafeParseSchema {
  /** Parses without throwing; the issues are present on a failure. */
  safeParse: (input: unknown) => {
    success: boolean;
    error?: { issues: SchemaParseIssue[] };
  };
}

// Walks a failed payload to the value Zod complained about, so the log shows
// what the server sent at that place. `undefined` when the path leaves the
// payload. Only `logSchemaParseFailure` calls it.
const valueAtPath = (value: unknown, path: PropertyKey[]): unknown => {
  let current: unknown = value;

  for (const segment of path) {
    // A path that runs into a non-object has nothing more to show.
    if (
      current === null ||
      current === undefined ||
      typeof current !== 'object'
    ) {
      return undefined;
    }

    if (Array.isArray(current)) {
      if (typeof segment !== 'number') {
        return undefined;
      }

      current = current[segment];
    } else if (typeof segment === 'string') {
      // TODO(composition): this `as` asserts that a non-null, non-array object can be indexed by a string key. A parse would replace it: narrow with `Object.entries` or a `Reflect.get`, which need no cast.
      current = (current as Record<string, unknown>)[segment];
    }
  }

  // The caller gets what the payload held at the failing path.
  return current;
};

// TODO(wrong): this is a general logger but the summary below reads card fields (`id`, `name`, `modifiers`, `modifiers0Type`), so it describes one debugging session about command cards. A payload that is not a list of cards gets a different summary, and a card list gets card-shaped fields whatever the route. What would settle it: log the issues and a truncated payload only. Compared: `unreadableFrameFault` in adapters names what arrived and the first few failing fields without any card knowledge; it is the better shape. Boundary: called by `parseRouteEnvelope200` and `parseRouteEnvelope201` just before they throw the parse error. It is a log, not a handling; the thrown Zod error is what the caller sees.
/** Logs zod parse failures with the received value at each issue path. */
export function logSchemaParseFailure(
  label: string,
  schema: SafeParseSchema,
  input: unknown,
): void {
  // The schema is run a second time here so the issues can be read; the caller
  // already ran it once and is about to throw that result's error.
  const result = schema.safeParse(input);
  if (result.success || result.error === undefined) {
    return;
  }

  const { issues } = result.error;

  // Each failing field is logged with what the server actually sent there.
  const issueDetails = issues.map((issue) => {
    const received = valueAtPath(input, issue.path);

    return {
      code: issue.code,
      path: issue.path,
      message: issue.message,
      received,
      receivedType: typeof received,
      receivedJson: JSON.stringify(received),
    };
  });

  // A list of cards is summarised entry by entry; anything else is logged as
  // text, cut at 2000 characters.
  const payloadSummary = Array.isArray(input)
    ? input.map((entry, index) => {
        if (typeof entry !== 'object' || entry === null) {
          return { index, entryType: typeof entry, entry };
        }

        // TODO(composition): this `as` asserts that an object entry has the optional card fields below. A parse is not needed: reading the fields with `Reflect.get` would not assert anything, and the card-specific summary should go (see TODO(wrong) above).
        const card = entry as {
          id?: unknown;
          name?: unknown;
          modifiers?: unknown;
        };

        return {
          index,
          id: card.id,
          name: card.name,
          modifiers: card.modifiers,
          modifiersType: typeof card.modifiers,
          modifiersIsArray: Array.isArray(card.modifiers),
          modifiers0: Array.isArray(card.modifiers)
            ? card.modifiers[0]
            : undefined,
          modifiers0Type: Array.isArray(card.modifiers)
            ? typeof card.modifiers[0]
            : undefined,
          modifiers0Json: Array.isArray(card.modifiers)
            ? JSON.stringify(card.modifiers[0])
            : undefined,
        };
      })
    : {
        inputType: typeof input,
        inputIsArray: Array.isArray(input),
        inputJson:
          typeof input === 'string'
            ? input
            : JSON.stringify(input)?.slice(0, 2000),
      };

  // The log is for the developer; the player sees the thrown parse error.
  console.error(`[schema-parse] ${label} failed`, {
    issueCount: issues.length,
    issues: issueDetails,
    payloadSummary,
  });
}
