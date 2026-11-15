# Engine storage

In-memory adapters for the storage ports the local rules engine needs: the game record (`gameStorage`), each round's event log (`eventStreamStorage`), and the snapshot each round started from (`roundSnapshotStorage`). The interfaces are the rules package's, re-exported from `@ports` as `EngineStorage`.

Composition builds one set with `createEngineStorage` and passes it to `CoreProvider`. Application never constructs these: it receives them through the port.

`composeRoundKey` names a round's entry in the event log and snapshot maps.

The maps live as long as the page. A persistent store would be another adapter behind the same port.
