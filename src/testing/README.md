# Testing

Import as `@testing`, and only from a spec (`*.test.ts`); lint refuses it anywhere else.

Test doubles for every port, so application can be tested without infrastructure. Each double implements the port's interface from `@ports`, so a port change breaks its double at compile time.

| Port                                           | Double                                                         | What the test does with it                                                                                                                                                      |
| ---------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Armies`, `CommandCards`, `UnitCards`, `Games` | `stubArmies`, `stubCommandCards`, `stubUnitCards`, `stubGames` | Pass the methods the test expects to be called. Any other method throws, naming itself.                                                                                         |
| `ServerPorts`                                  | `stubServerPorts`                                              | Every port unstubbed unless passed in.                                                                                                                                          |
| `GameSeat`, `GameBotVsBot`                     | `createFakeGameSeat`, `createFakeGameBotVsBot`                 | Play the server: `emit` a message, `setStatus`, `setOpen(false)` to refuse sends, `failConnects`. Read back `sent`, `steps()`, `snapshotRequests()`, `closed()`, `connectArgs`. |
| `AuthPort`                                     | `createFakeAuthPort`                                           | Signed in with a fixed token by default. `setState`, `setToken`; count `logins()`, `logouts()`.                                                                                 |
| `EngineStorage`                                | `createFakeEngineStorage`                                      | The in-memory adapter itself; there is nothing to fake.                                                                                                                         |

| `LocalGameSupplies` | `createFakeLocalGameSupplies` | The real random source and the mini starter armies for every mode. |

An unstubbed method throws rather than answering `undefined`: a test that reaches the outside world unexpectedly fails at the call, with the port and method in the message.
