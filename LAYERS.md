# Layers

Each directory under `src/` is one layer. Import edges are enforced from [`boundaries.ts`](./boundaries.ts). Longer notes stay in the layer README.

| Layer                                            | Import              | Role                                                                                                    |
| ------------------------------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------- |
| [Domain](./src/domain/README.md)                 | one per inner layer | Pure functions and types, in inner layers (`@selection`, `@stateViews`, …). No state, no I/O, no Solid. |
| [Ports](./src/ports/README.md)                   | `@ports`            | Interfaces: the outbound ports application calls, and the presentation contract interface reads.        |
| [Application](./src/application/README.md)       | `@application`      | State and use cases. Calls domain, and reaches the outside only through ports. Knows no adapter.        |
| [Infrastructure](./src/infrastructure/README.md) | `@infrastructure`   | Adapters that implement the ports: Auth0, HTTP, WebSocket, the local engine's storage.                  |
| [Interface](./src/interface/README.md)           | `@interface`        | Presentation. Renders what application gives it and forwards intents to application.                    |
| [Composition](./src/composition/README.md)       | `@composition`      | The root: builds each adapter once and hands it to application through its port.                        |
| [Testing](./src/testing/README.md)               | `@testing`          | Test doubles for every port. Imported by specs only.                                                    |
| [Assets](./src/assets/README.md)                 | `@assets`           | Fonts, icons, card layouts. No TypeScript of its own.                                                   |

The dependency rule is hexagonal. Domain depends on nothing of ours. Application depends on domain and ports. Infrastructure depends on ports. Interface depends on application. Only composition sees both an adapter and the application it is plugged into.

`src-tauri/` is the native shell. It is outside the TypeScript boundaries.

The target layering, the provider order, and where the tree does not yet match are [`src/ARCHITECTURE.md`](./src/ARCHITECTURE.md). The design principles are [`DESIGN.md`](./DESIGN.md).
