import { mathRandom } from '@classicalmoser/prevail-rules/application';
import { getArmyCompositionStatus } from '@classicalmoser/prevail-rules/domain';
import type {
  Army,
  ArmyCompositionStatus,
  CommandCard,
  GameModeName,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import {
  useOwnedArmyByIdQuery,
  useUpdateOwnedArmyMutation,
} from '@application/queries';
import { createEffect, createMemo, createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { UseMutationResult } from '@tanstack/solid-query';
import {
  armyWithCommandCard,
  armyWithName,
  armyWithUnitCount,
  armyWithoutCommandCard,
  armyWithoutUnit,
  armyCardAction,
  commandCardAction,
  commandCardForCard,
  unitTypeForCard,
  armyBudgetIsMet,
  armyDraftLoadStep,
  generatedArmy,
  validateArmyShape,
} from '@authoring';
import type {
  ArmyCardAction,
  ArmyCardCatalogs,
  ArmyLensMode,
} from '@authoring';

/**
 * UI pairing of a persisted {@link Army} with a mode lens for composition
 * feedback. Mode compliance is not persisted and makes no long-term claim.
 */
interface ArmyDraft {
  /** The army as it would be saved. */
  army: Army;
  /** The mode whose limits the editor shows the army against. */
  gameMode: GameModeName;
}

/** Opening lens. The army does not store a mode; the editor only displays one. */
const openingArmyLens: ArmyLensMode = 'standard';

/**
 * What the army editor page reads and calls. Built by `useArmyEditor`; the
 * page reads accessors and calls the named edits, and never sets a signal.
 */
interface UseArmyEditorResult {
  /** True while the army is on its way and nothing is shown yet. */
  isLoading: Accessor<boolean>;
  /** The mode the budget is measured against; a lens, never saved. */
  gameMode: Accessor<ArmyLensMode>;
  /** Change the lens; the army itself is untouched. */
  setGameMode: (mode: ArmyLensMode) => void;
  /** The player's working copy of the army; undefined until hydrated. */
  draft: Accessor<Army | undefined>;
  /** Why the army could not be opened, in the player's words. */
  loadErrorMessage: Accessor<string | undefined>;
  /** Why the last save failed, in the player's words. Undefined while it has not. */
  saveErrorMessage: Accessor<string | undefined>;
  /** What the army holds that is not valid, shown above the editor. */
  shapeErrors: Accessor<readonly string[]>;
  /** Whether the army meets the lens mode's limits. */
  isModeValid: Accessor<boolean>;
  /** Cost, morale and card counts against the lens mode's limits. */
  budget: Accessor<ArmyCompositionStatus | undefined>;
  /** Check the draft and save it; shows the errors if it is not valid. */
  save: () => void;
  /** The save mutation, read for pending and failure state. */
  update: UseMutationResult<void, Error, Army>;
  /** Plain view for one card. The interface renders it and does not recompute it. */
  cardAction: (
    kind: 'unit' | 'command',
    id: string,
    catalogs: ArmyCardCatalogs,
  ) => ArmyCardAction | undefined;
  /**
   * Replace the draft's units and cards with a new legal list for the lens
   * mode, built from the catalogs. Nothing is saved until `save`.
   */
  generate: (catalogs: ArmyCardCatalogs) => void;
  /** Why the last generate made no army, in the player's words. */
  generateErrorMessage: Accessor<string | undefined>;
  /** Rename the army. */
  setName: (name: string) => void;
  /** Set how many of a unit type the army fields. */
  setUnitCount: (unitType: UnitType, count: number) => void;
  /** As `setUnitCount`, finding the unit type by id in the catalog. */
  setUnitCountById: (
    id: string,
    count: number,
    catalog: readonly UnitType[] | undefined,
  ) => void;
  /** Take a unit type out of the army. */
  removeUnit: (unitTypeId: string) => void;
  /** Add a command card to the army. */
  addCommandCard: (card: CommandCard) => void;
  /** As `addCommandCard`, finding the card by id in the catalog. */
  addCommandCardById: (
    id: string,
    catalog: readonly CommandCard[] | undefined,
  ) => void;
  /** Take the command card at this place in the army's list out. */
  removeCommandCard: (listIndex: number) => void;
  /** As `removeCommandCard`, finding the card's place by id. */
  removeCommandCardById: (id: string) => void;
}

/**
 * Load one owned army and keep a local draft.
 * Composition math lives in the rules' `getArmyCompositionStatus`. The next draft lives in
 * `armyDraftEdits`. The control view for one card lives in `armyCardAction`.
 * The mode is a local lens. It is not part of the route and it is not saved.
 * This hook hydrates, validates shape, and saves.
 */
// What this hook owns. The draft, the mode lens, the load error, the shape
// errors and the id the draft was seeded for are its signals, written only
// here: by the loading effect and by the named edits below. They live as long
// as the editor page. Unlike a card draft, the army draft is not parked: it is
// seeded once when the owned army arrives, replaced only when the route's id
// changes, and lost when the page closes. The saved army stays in the cache.
// TODO(composition): `shapeErrors` carries two different things, the reasons an army could not be opened and the reasons the last edit was refused; `loadErrorMessage` and `isModeValid` read it as both. Settle by two signals, one per cause.
// TODO(wrong): the draft is not parked across unmount as card drafts are (`createCardEditorSessions`), so leaving the army editor loses unsaved edits. Settle by whether an army draft should outlive its page; if so park it by id.
function useArmyEditor(
  armyId: Accessor<string | undefined>,
): UseArmyEditorResult {
  const owned = useOwnedArmyByIdQuery(armyId);
  const update = useUpdateOwnedArmyMutation();

  const [draft, setDraft] = createSignal<Army | undefined>();
  const [gameMode, setGameModeSignal] =
    createSignal<ArmyLensMode>(openingArmyLens);
  const [loadErrorMessage, setLoadErrorMessage] = createSignal<
    string | undefined
  >();
  const [shapeErrors, setShapeErrors] = createSignal<readonly string[]>([]);
  const [hydratedId, setHydratedId] = createSignal<string | undefined>();
  const [generateErrorMessage, setGenerateErrorMessage] = createSignal<
    string | undefined
  >();

  // The only writer of the lens, so the page can offer a mode picker without
  // being able to change the army.
  const setGameMode = (mode: ArmyLensMode): void => {
    setGameModeSignal(mode);
  };

  // This effect brings the player's working copy in step with the army the
  // route names and the server's copy of it. A memo would not do: the draft
  // is a copy the player edits, so it cannot be recomputed from the server.
  createEffect(() => {
    const id = armyId();

    // What to do with the draft is decided from plain values, so it can be
    // tested without Solid; this effect only writes the answer.
    const step = armyDraftLoadStep({
      routeId: id,
      hydratedId: hydratedId(),
      hasDraft: draft() !== undefined,
      pending: owned.isLoading || owned.isFetching,
      failed: owned.isError,
      army: owned.data,
    });

    // No army in the route: the editor is idle and holds nothing.
    if (step.kind === 'idle') {
      setDraft(undefined);
      setLoadErrorMessage(undefined);
      setShapeErrors([]);
      setHydratedId(undefined);
      return;
    }

    // Another army is on its way, so the last one's draft and messages go.
    if (step.kind === 'wait') {
      setDraft(undefined);
      setLoadErrorMessage(undefined);
      setShapeErrors([]);
      return;
    }

    // The author's working copy stands.
    if (step.kind === 'keep') {
      return;
    }

    // The army could not be loaded, and no draft of it was open.
    if (step.kind === 'failed') {
      setDraft(undefined);
      setLoadErrorMessage(
        'This army could not be loaded. Try again in a moment.',
      );
      setShapeErrors([]);
      setHydratedId(undefined);
      return;
    }

    // The server has no such army: it is archived or the link is wrong.
    if (step.kind === 'missing') {
      setDraft(undefined);
      setLoadErrorMessage(
        'This army was not found. It may have been archived.',
      );
      setShapeErrors([]);
      setHydratedId(undefined);
      return;
    }

    // A stored army may hold cards the current rules refuse; the player is
    // told what, rather than shown an army that cannot be saved.
    const shape = validateArmyShape(step.army);
    if (!shape.success) {
      setDraft(undefined);
      setLoadErrorMessage(
        'This army could not be opened. Some of what it holds is not valid:',
      );
      setShapeErrors(shape.messages);
      setHydratedId(undefined);
      return;
    }

    // First arrival of this army: its stored copy becomes the working copy.
    setLoadErrorMessage(undefined);
    setShapeErrors([]);
    setDraft(shape.data);
    setHydratedId(id);
  });

  // The one place an edit reaches the draft: every named edit builds the next
  // army and hands it here, so no invalid army is ever held.
  const applyLocalDraft = (next: Army): void => {
    const shape = validateArmyShape(next);

    // TODO(composition): an edit that fails the shape check is dropped; the player sees the messages but the control that was changed shows no sign it was refused. Settle by whether the pure edits in `armyDraftEdits` can produce an invalid army at all; if not, this is a second guard.
    if (!shape.success) {
      setShapeErrors(shape.messages);
      return;
    }
    setShapeErrors([]);
    setDraft(shape.data);
  };

  // Save writes the draft to the server. The draft stays on screen whatever
  // the outcome, so a failed save loses nothing.
  const save = (): void => {
    const army = draft();

    // No army is open, so there is nothing to save.
    if (army === undefined) {
      return;
    }

    // Checked again on save so only a valid army is ever sent.
    const shape = validateArmyShape(army);
    if (!shape.success) {
      setShapeErrors(shape.messages);
      return;
    }

    setShapeErrors([]);
    update.mutate(shape.data);
  };

  // What a card's control in the browser should offer for this army and lens:
  // add, remove or nothing, and why.
  const cardAction = (
    kind: 'unit' | 'command',
    id: string,
    catalogs: ArmyCardCatalogs,
  ): ArmyCardAction | undefined => {
    const current = draft();
    const mode = gameMode();

    // No army is open, so no card can be added to it.
    if (current === undefined) {
      return undefined;
    }
    const query = { army: current, mode, kind, id, catalogs };
    const action = armyCardAction(query);
    return action;
  };

  // The named edits below are the only writers of the draft. Each builds the
  // next army with a pure edit from @authoring and hands it to
  // `applyLocalDraft`, so the page cannot hold an army the rules refuse.
  const setName = (name: string): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }
    const next = armyWithName(current, name);
    applyLocalDraft(next);
  };

  const setUnitCount = (unitType: UnitType, count: number): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }
    const mode = gameMode();
    const next = armyWithUnitCount({ army: current, mode, unitType, count });

    // The lens mode's limits refuse this count (§3.1.4), so the army stands.
    if (next === undefined) {
      return;
    }
    applyLocalDraft(next);
  };

  const setUnitCountById = (
    id: string,
    count: number,
    catalog: readonly UnitType[] | undefined,
  ): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }
    const unitType = unitTypeForCard(current.units, catalog, id);

    // The card is in neither the army nor the catalog, so there is no unit
    // type to count.
    if (unitType === undefined) {
      return;
    }
    setUnitCount(unitType, count);
  };

  // A new list for the lens mode from the rules' list builder, to a taste
  // drawn at random, so each press gives a different kind of army. The draws
  // are real chance: a generated army is not replayed, so it needs no seed.
  const generate = (catalogs: ArmyCardCatalogs): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }

    // The builder chooses from the published cards, so it waits on both.
    if (catalogs.units === undefined || catalogs.commands === undefined) {
      setGenerateErrorMessage(
        'The cards are still loading. Try Generate again in a moment.',
      );
      return;
    }
    const next = generatedArmy({
      army: current,
      cards: catalogs.commands,
      mode: gameMode(),
      random: mathRandom,
      unitTypes: catalogs.units,
    });

    // The published cards cannot make a legal army of this type; the draft
    // stands.
    if (next === undefined) {
      setGenerateErrorMessage(
        'No legal army of this type could be built from the published cards.',
      );
      return;
    }
    setGenerateErrorMessage(undefined);
    applyLocalDraft(next);
  };

  const removeUnit = (unitTypeId: string): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }
    const next = armyWithoutUnit(current, unitTypeId);
    applyLocalDraft(next);
  };

  const addCommandCard = (card: CommandCard): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }
    const mode = gameMode();
    const next = armyWithCommandCard(current, mode, card);

    // The lens mode refuses this card (§3.1.5, §3.1.7), so the army stands.
    if (next === undefined) {
      return;
    }
    applyLocalDraft(next);
  };

  const addCommandCardById = (
    id: string,
    catalog: readonly CommandCard[] | undefined,
  ): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }
    const card = commandCardForCard(current.commandCards, catalog, id);

    // The id is in neither the army nor the catalog: no card to add.
    if (card === undefined) {
      return;
    }
    addCommandCard(card);
  };

  const removeCommandCard = (listIndex: number): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }
    const next = armyWithoutCommandCard(current, listIndex);
    applyLocalDraft(next);
  };

  const removeCommandCardById = (id: string): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }
    const mode = gameMode();
    const card = commandCardForCard(current.commandCards, undefined, id);
    if (card === undefined) {
      return;
    }
    const action = commandCardAction(current, mode, card);

    // The army does not hold this card, so there is nothing to remove.
    if (!action.inArmy) {
      return;
    }
    removeCommandCard(action.listIndex);
  };

  // How the army stands against the lens mode's limits (§3.1.3). A memo, since
  // it is worked out from the draft and the lens alone.
  const budget = createMemo((): ArmyCompositionStatus | undefined => {
    const army = draft();
    if (army === undefined) {
      return;
    }
    const mode = gameMode();
    const status = getArmyCompositionStatus(army, mode);
    return status;
  });

  // Whether the army can be fielded in the lens mode: within budget and with
  // nothing the shape check refused.
  const isModeValid = createMemo(() => {
    const met = armyBudgetIsMet(
      budget(),
      draft() !== undefined,
      shapeErrors().length > 0,
    );
    return met;
  });

  // The raw error is for a developer, not the player. The draft is kept, so
  // the player is told so.
  const saveErrorMessage = (): string | undefined => {
    if (!update.isError) {
      return undefined;
    }
    return 'The army could not be saved. Your changes are still here; try Save again.';
  };

  // The page shows a spinner until a draft or an error exists, so a
  // background refetch of an army already open shows none.
  const isLoading = (): boolean => {
    const id = armyId();

    // No army is chosen, so nothing is being waited on.
    if (id === undefined) {
      return false;
    }
    return (
      (owned.isLoading || owned.isFetching) &&
      draft() === undefined &&
      loadErrorMessage() === undefined
    );
  };

  return {
    isLoading,
    gameMode,
    setGameMode,
    draft,
    loadErrorMessage,
    saveErrorMessage,
    shapeErrors,
    isModeValid,
    budget,
    save,
    update,
    cardAction,
    generate,
    generateErrorMessage,
    setName,
    setUnitCount,
    setUnitCountById,
    removeUnit,
    addCommandCard,
    addCommandCardById,
    removeCommandCard,
    removeCommandCardById,
  };
}

export { type ArmyDraft, type UseArmyEditorResult, useArmyEditor };
