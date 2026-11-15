import { whiteMiniStarterArmy } from '@classicalmoser/prevail-rules/sampleValues';

import { armyDraftLoadStep } from './armyDraftLoadStep';
import type { ArmyDraftLoadInputs } from './armyDraftLoadStep';

/**
 * The editor's view of a settled load of army "a", with no draft yet. Each
 * case changes only the fields its fact is about. The starter army stands in
 * for any stored army: the step passes it through and never reads inside it.
 */
const settledLoad: ArmyDraftLoadInputs = {
  routeId: 'a',
  hydratedId: undefined,
  hasDraft: false,
  pending: false,
  failed: false,
  army: whiteMiniStarterArmy,
};

describe('armyDraftLoadStep function', () => {
  it('holds nothing when the route names no army', () => {
    expect.hasAssertions();

    expect(
      armyDraftLoadStep({ ...settledLoad, routeId: undefined }),
    ).toStrictEqual({ kind: 'idle' });
  }, 1000);

  it('seeds the draft from the first copy of an army to arrive', () => {
    expect.hasAssertions();

    expect(armyDraftLoadStep(settledLoad)).toStrictEqual({
      kind: 'seed',
      army: whiteMiniStarterArmy,
    });
  }, 1000);

  it('keeps the author’s edits when the same army arrives again', () => {
    expect.hasAssertions();

    // The draft was seeded from army "a" and has been edited since.
    const editing = { ...settledLoad, hydratedId: 'a', hasDraft: true };

    expect(armyDraftLoadStep(editing)).toStrictEqual({ kind: 'keep' });
  }, 1000);

  it('keeps the author’s edits while the open army refetches', () => {
    expect.hasAssertions();

    // A refetch on focus: the open army is fetched again under the draft.
    const refetching = {
      ...settledLoad,
      hydratedId: 'a',
      hasDraft: true,
      pending: true,
    };

    expect(armyDraftLoadStep(refetching)).toStrictEqual({ kind: 'keep' });
  }, 1000);

  it('clears the last army’s draft while a different army loads', () => {
    expect.hasAssertions();

    // The draft is army "b"'s; the route has moved on to army "a".
    const switching = {
      ...settledLoad,
      hydratedId: 'b',
      hasDraft: true,
      pending: true,
      army: undefined,
    };

    expect(armyDraftLoadStep(switching)).toStrictEqual({ kind: 'wait' });
  }, 1000);

  it('keeps the author’s edits when a refetch of the open army fails', () => {
    expect.hasAssertions();

    // The draft was seeded from army "a"; a refetch on focus then failed,
    // and the query still holds the copy it had.
    const refetchFailed = {
      ...settledLoad,
      hydratedId: 'a',
      hasDraft: true,
      failed: true,
    };

    expect(armyDraftLoadStep(refetchFailed)).toStrictEqual({ kind: 'keep' });
  }, 1000);

  it('says the army could not be loaded when its first fetch fails', () => {
    expect.hasAssertions();

    const firstFetchFailed = { ...settledLoad, failed: true, army: undefined };

    expect(armyDraftLoadStep(firstFetchFailed)).toStrictEqual({
      kind: 'failed',
    });
  }, 1000);

  it('says the army was not found when the server holds no such army', () => {
    expect.hasAssertions();

    expect(
      armyDraftLoadStep({ ...settledLoad, army: undefined }),
    ).toStrictEqual({ kind: 'missing' });
  }, 1000);
});
