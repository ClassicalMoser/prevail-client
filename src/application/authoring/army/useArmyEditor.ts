import type {
  Army,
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
  isGameModeName,
  projectArmyBudget,
  validateArmyShape,
} from '@authoring';
import type {
  ArmyCardAction,
  ArmyCardCatalogs,
  ArmyLensMode,
  ArmyBudgetProjection,
} from '@authoring';

/**
 * UI pairing of a persisted {@link Army} with a mode lens for composition
 * feedback. Mode compliance is not persisted and makes no long-term claim.
 */
interface ArmyDraft {
  army: Army;
  gameMode: GameModeName;
}

/** Opening lens. The army does not store a mode; the editor only displays one. */
const openingArmyLens: ArmyLensMode = 'standard';

interface UseArmyEditorResult {
  isLoading: Accessor<boolean>;
  gameMode: Accessor<ArmyLensMode>;
  setGameMode: (mode: ArmyLensMode) => void;
  draft: Accessor<Army | undefined>;
  /** Why the army could not be opened, in the player's words. */
  loadErrorMessage: Accessor<string | undefined>;
  /** Why the last save failed, in the player's words. Undefined while it has not. */
  saveErrorMessage: Accessor<string | undefined>;
  shapeErrors: Accessor<readonly string[]>;
  isModeValid: Accessor<boolean>;
  budget: Accessor<ArmyBudgetProjection | undefined>;
  save: () => void;
  update: UseMutationResult<void, Error, Army>;
  /** Plain view for one card. The interface renders it and does not recompute it. */
  cardAction: (
    kind: 'unit' | 'command',
    id: string,
    catalogs: ArmyCardCatalogs,
  ) => ArmyCardAction | undefined;
  setName: (name: string) => void;
  setUnitCount: (unitType: UnitType, count: number) => void;
  setUnitCountById: (
    id: string,
    count: number,
    catalog: readonly UnitType[] | undefined,
  ) => void;
  removeUnit: (unitTypeId: string) => void;
  addCommandCard: (card: CommandCard) => void;
  addCommandCardById: (
    id: string,
    catalog: readonly CommandCard[] | undefined,
  ) => void;
  removeCommandCard: (listIndex: number) => void;
  removeCommandCardById: (id: string) => void;
}

/**
 * Load one owned army and keep a local draft.
 * Composition math lives in `projectArmyBudget`. The next draft lives in
 * `armyDraftEdits`. The control view for one card lives in `armyCardAction`.
 * The mode is a local lens. It is not part of the route and it is not saved.
 * This hook hydrates, validates shape, and saves.
 */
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

  const setGameMode = (mode: ArmyLensMode): void => {
    setGameModeSignal(mode);
  };

  createEffect(() => {
    const id = armyId();

    if (id === undefined) {
      setDraft(undefined);
      setLoadErrorMessage(undefined);
      setShapeErrors([]);
      setHydratedId(undefined);
      return;
    }

    if (owned.isLoading || owned.isFetching) {
      if (hydratedId() !== id) {
        setDraft(undefined);
        setLoadErrorMessage(undefined);
        setShapeErrors([]);
      }
      return;
    }

    if (owned.isError) {
      setDraft(undefined);
      setLoadErrorMessage(
        'This army could not be loaded. Try again in a moment.',
      );
      setShapeErrors([]);
      setHydratedId(undefined);
      return;
    }

    const entry = owned.data;
    if (entry === undefined) {
      setDraft(undefined);
      setLoadErrorMessage(
        'This army was not found. It may have been archived.',
      );
      setShapeErrors([]);
      setHydratedId(undefined);
      return;
    }

    // Keep local edits after hydrate; only re-seed when id changes.
    if (hydratedId() === id && draft() !== undefined) {
      return;
    }

    const shape = validateArmyShape(entry);
    if (!shape.success) {
      setDraft(undefined);
      setLoadErrorMessage(
        'This army could not be opened. Some of what it holds is not valid:',
      );
      setShapeErrors(shape.messages);
      setHydratedId(undefined);
      return;
    }

    setLoadErrorMessage(undefined);
    setShapeErrors([]);
    setDraft(shape.data);
    setHydratedId(id);
  });

  const applyLocalDraft = (next: Army): void => {
    const shape = validateArmyShape(next);
    if (!shape.success) {
      setShapeErrors(shape.messages);
      return;
    }
    setShapeErrors([]);
    setDraft(shape.data);
  };

  const save = (): void => {
    const army = draft();
    if (army === undefined) {
      return;
    }

    const shape = validateArmyShape(army);
    if (!shape.success) {
      setShapeErrors(shape.messages);
      return;
    }

    setShapeErrors([]);
    update.mutate(shape.data);
  };

  const cardAction = (
    kind: 'unit' | 'command',
    id: string,
    catalogs: ArmyCardCatalogs,
  ): ArmyCardAction | undefined => {
    const current = draft();
    const mode = gameMode();
    if (current === undefined) {
      return undefined;
    }
    const query = { army: current, mode, kind, id, catalogs };
    const action = armyCardAction(query);
    return action;
  };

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
    if (unitType === undefined) {
      return;
    }
    setUnitCount(unitType, count);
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
    if (!action.inArmy) {
      return;
    }
    removeCommandCard(action.listIndex);
  };

  const budget = createMemo((): ArmyBudgetProjection | undefined => {
    const army = draft();
    if (army === undefined) {
      return;
    }
    const mode = gameMode();
    const projection = projectArmyBudget(army, mode);
    return projection;
  });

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

  const isLoading = (): boolean => {
    const id = armyId();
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

export {
  isGameModeName,
  type ArmyDraft,
  type ArmyBudgetProjection,
  type UseArmyEditorResult,
  useArmyEditor,
};
