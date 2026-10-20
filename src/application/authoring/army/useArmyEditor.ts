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
  armyCanAddUnit,
  armyWithCommandCard,
  armyWithName,
  armyWithUnitCount,
  armyWithoutCommandCard,
  armyWithoutUnit,
} from './armyDraftEdits';
import {
  armyBudgetIsMet,
  isGameModeName,
  projectArmyBudget,
} from './projectArmyBudget';
import type { ArmyBudgetProjection } from './projectArmyBudget';
import { maxCopiesForUnit, canAddCommandCard } from './armyEditLimits';
import { validateArmyShape } from './validateArmyDraft';

/**
 * UI pairing of a persisted {@link Army} with a mode lens for composition
 * feedback. Mode compliance is not persisted and makes no long-term claim.
 */
interface ArmyDraft {
  army: Army;
  gameMode: GameModeName;
}

interface UseArmyEditorResult {
  isLoading: Accessor<boolean>;
  gameMode: Accessor<GameModeName | undefined>;
  draft: Accessor<Army | undefined>;
  loadErrorMessage: Accessor<string | undefined>;
  shapeErrors: Accessor<readonly string[]>;
  isModeValid: Accessor<boolean>;
  budget: Accessor<ArmyBudgetProjection | undefined>;
  save: () => void;
  update: UseMutationResult<void, Error, Army>;
  maxCopiesFor: (unitType: UnitType) => number;
  canAddUnit: (unitType: UnitType) => boolean;
  canAddCommand: (card: CommandCard) => boolean;
  setName: (name: string) => void;
  setUnitCount: (unitType: UnitType, count: number) => void;
  removeUnit: (unitTypeId: string) => void;
  addCommandCard: (card: CommandCard) => void;
  removeCommandCard: (listIndex: number) => void;
}

/**
 * Load one owned army and keep a local draft.
 * Composition math and the next-draft edits live in `projectArmyBudget` and
 * `armyDraftEdits`. This hook hydrates, validates shape, and saves.
 */
function useArmyEditor(
  armyId: Accessor<string | undefined>,
  gameModeParam: Accessor<string | undefined>,
): UseArmyEditorResult {
  const owned = useOwnedArmyByIdQuery(armyId);
  const update = useUpdateOwnedArmyMutation();

  const [draft, setDraft] = createSignal<Army | undefined>();
  const [gameMode, setGameMode] = createSignal<GameModeName | undefined>();
  const [loadErrorMessage, setLoadErrorMessage] = createSignal<
    string | undefined
  >();
  const [shapeErrors, setShapeErrors] = createSignal<readonly string[]>([]);
  const [hydratedId, setHydratedId] = createSignal<string | undefined>();

  createEffect(() => {
    const id = armyId();
    const modeRaw = gameModeParam();

    if (id === undefined || modeRaw === undefined) {
      setDraft(undefined);
      setGameMode(undefined);
      setLoadErrorMessage(undefined);
      setShapeErrors([]);
      setHydratedId(undefined);
      return;
    }

    if (!isGameModeName(modeRaw)) {
      setDraft(undefined);
      setGameMode(undefined);
      setLoadErrorMessage('That game mode is not supported.');
      setShapeErrors([]);
      setHydratedId(undefined);
      return;
    }

    setGameMode(modeRaw);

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
        owned.error instanceof Error
          ? owned.error.message
          : 'Failed to load army.',
      );
      setShapeErrors([]);
      setHydratedId(undefined);
      return;
    }

    const entry = owned.data;
    if (entry === undefined) {
      setDraft(undefined);
      setLoadErrorMessage('Army not found.');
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
      setLoadErrorMessage('Army failed shape validation on load.');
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

  const canAddUnit = (unitType: UnitType): boolean => {
    const current = draft();
    const mode = gameMode();
    if (current === undefined || mode === undefined) {
      return false;
    }
    const allowed = armyCanAddUnit(current, mode, unitType);
    return allowed;
  };

  const canAddCommand = (card: CommandCard): boolean => {
    const current = draft();
    const mode = gameMode();
    if (current === undefined || mode === undefined) {
      return false;
    }
    const allowed = canAddCommandCard(current, mode, card);
    return allowed;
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
    const mode = gameMode();
    if (current === undefined || mode === undefined) {
      return;
    }
    const next = armyWithUnitCount({ army: current, mode, unitType, count });
    if (next === undefined) {
      return;
    }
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
    const mode = gameMode();
    if (current === undefined || mode === undefined) {
      return;
    }
    const next = armyWithCommandCard(current, mode, card);
    if (next === undefined) {
      return;
    }
    applyLocalDraft(next);
  };

  const removeCommandCard = (listIndex: number): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }
    const next = armyWithoutCommandCard(current, listIndex);
    applyLocalDraft(next);
  };

  const budget = createMemo((): ArmyBudgetProjection | undefined => {
    const army = draft();
    const mode = gameMode();
    if (army === undefined || mode === undefined) {
      return;
    }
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
    draft,
    loadErrorMessage,
    shapeErrors,
    isModeValid,
    budget,
    save,
    update,
    maxCopiesFor: maxCopiesForUnit,
    canAddUnit,
    canAddCommand,
    setName,
    setUnitCount,
    removeUnit,
    addCommandCard,
    removeCommandCard,
  };
}

export {
  isGameModeName,
  type ArmyDraft,
  type ArmyBudgetProjection,
  type UseArmyEditorResult,
  useArmyEditor,
};
