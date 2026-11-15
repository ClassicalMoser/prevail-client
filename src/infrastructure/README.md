# Infrastructure

Import as `@infrastructure`.

Concrete adapters for the ports in `@ports`. This is the only layer that knows Auth0 and `fetch`.

| Area             | Role                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------ |
| `auth/`          | `createAuth0Port` implements `AuthPort`. Config is `auth0Config`.                    |
| `server/`        | `createServerPorts` implements `ServerPorts`: HTTP, callers, resources, adapters.    |
| `engineStorage/` | `createEngineStorage` implements `EngineStorage`, the local engine's in-memory maps. |

An adapter maps a wire response onto the port's return type. A non-2xx response is thrown as a `RouteResponseError`. A body that fails its schema is logged and the parse error is thrown. An unreadable socket frame becomes a `streamFault`. None is swallowed.

This layer does not import `@application` or `@interface`. It does not create signals. Session-stable instances are built once in `@composition` and passed into context.

## Related

- [`../ports/README.md`](../ports/README.md)
- [`../composition/README.md`](../composition/README.md)
- [`../../LAYERS.md`](../../LAYERS.md)
