import type {
  ArmyCardAction,
  CommandCardAction,
  UnitCardAction,
} from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '@interface/components/button';

/**
 * The action view as a unit's, or `undefined` for a command card or no view.
 */
const unitView = (
  action: ArmyCardAction | undefined,
): UnitCardAction | undefined => {
  if (action === undefined || action.kind !== 'unit') {
    return undefined;
  }
  return action;
};

/**
 * The action view as a command card's, or `undefined` for a unit or no view.
 */
const commandView = (
  action: ArmyCardAction | undefined,
): CommandCardAction | undefined => {
  if (action === undefined || action.kind !== 'command') {
    return undefined;
  }
  return action;
};

/**
 * The same unit count on the army and in the browser.
 * Zero stays a count. There is no separate add control.
 * Whether the buttons are enabled, and their names, come from the action view.
 */
const ArmyUnitCount = (props: {
  /** The decrease button's accessible name, from application. */
  decreaseName: Accessor<string>;
  /** The increase button's accessible name, from application. */
  increaseName: Accessor<string>;
  /** How many of the unit the army holds. */
  count: Accessor<number>;
  /** The army may drop one; off at zero. */
  canDecrease: Accessor<boolean>;
  /** The army may take one more, within the unit's limit and the budget. */
  canIncrease: Accessor<boolean>;
  /** Sets the count; the editor hook decides whether it is allowed. */
  onSetCount: (count: number) => void;
}): JSX.Element => (
  <div class="flex items-center gap-2">
    {/* Disabled, not hidden, at a limit: the control stays where the */}
    {/* author's hand is and its name says what it does. The sign is the */}
    {/* visible word; the name says what it changes. Bronze lowers, silver */}
    {/* adds (the army's main action). */}
    <Button
      type="button"
      variant="bronze"
      size="icon-sm"
      aria-label={props.decreaseName()}
      disabled={!props.canDecrease()}
      onClick={() => {
        props.onSetCount(props.count() - 1);
      }}
    >
      −
    </Button>
    <span class="w-6 text-center text-sm tabular-nums">{props.count()}</span>
    <Button
      type="button"
      variant="silver"
      size="icon-sm"
      aria-label={props.increaseName()}
      disabled={!props.canIncrease()}
      onClick={() => {
        props.onSetCount(props.count() + 1);
      }}
    >
      +
    </Button>
  </div>
);

/**
 * The same add or remove on the army and in the browser. One button whose
 * word, metal, and action follow whether the card is in the army: swapping
 * two buttons unmounted the one pressed and dropped focus to the page.
 */
const ArmyCommandToggle = (props: {
  /** The button's accessible name, from application. */
  name: Accessor<string>;
  /** Whether the card is in the army, so the button removes it. */
  inArmy: Accessor<boolean>;
  /** The army may take the card; only matters while it is not in. */
  canAdd: Accessor<boolean>;
  /** Adds the card. */
  onAdd: () => void;
  /** Removes the card. */
  onRemove: () => void;
}): JSX.Element => (
  <Button
    type="button"
    variant={props.inArmy() ? 'bronze' : 'silver'}
    size="sm"
    aria-label={props.name()}
    disabled={!props.inArmy() && !props.canAdd()}
    onClick={() => {
      if (props.inArmy()) {
        props.onRemove();
        return;
      }
      props.onAdd();
    }}
  >
    {props.inArmy() ? 'Remove' : 'Add'}
  </Button>
);

/**
 * What every row's buttons read and do, as one object. The page builds it
 * once; the lists hand it to each row, rather than four props apiece.
 */
interface ArmyRowActions {
  /** The action view for one card, built in the application. */
  view: (kind: 'unit' | 'command', id: string) => ArmyCardAction | undefined;
  /** Sets how many of a unit the army holds. */
  setUnitCount: (id: string, count: number) => void;
  /** Puts a command card in the army. */
  addCommandCard: (id: string) => void;
  /** Takes a command card out of the army. */
  removeCommandCard: (id: string) => void;
}

/**
 * Renders the action view for one card.
 * The view is built in the application. This only chooses the buttons.
 */
const ArmyCardActionButtons = (props: {
  /** Which card this row is for. */
  card: Accessor<{ kind: 'unit' | 'command'; id: string }>;
  /** What the buttons read and do; built once by `ArmyEditorPage`. */
  actions: ArmyRowActions;
  /** Show the card's cost beside the buttons, as the pinned card does. */
  showCost?: boolean;
}): JSX.Element => {
  const action = (): ArmyCardAction | undefined =>
    props.actions.view(props.card().kind, props.card().id);
  return (
    // No action view (the catalog has not loaded the card), so no buttons.
    <Show when={action()}>
      {/* `contents` when there is no cost: the buttons then lay out as */}
      {/* direct children of the row, not in a box of their own. */}
      <div
        class={
          props.showCost === true
            ? 'flex w-full items-center justify-between gap-3'
            : 'contents'
        }
      >
        <Show when={props.showCost === true}>
          <p class="text-sm">
            <span class="text-muted-foreground">Cost </span>
            <span class="font-medium tabular-nums">{action()?.cost}</span>
          </p>
        </Show>
        <Show
          when={unitView(action())}
          fallback={
            <ArmyCommandToggle
              name={() => {
                const view = commandView(action());
                if (view === undefined) {
                  return '';
                }
                return view.toggleName;
              }}
              inArmy={() => {
                const view = commandView(action());
                if (view === undefined) {
                  return false;
                }
                return view.inArmy;
              }}
              canAdd={() => {
                const view = commandView(action());
                if (view === undefined) {
                  return false;
                }
                return view.canAdd;
              }}
              onAdd={() => {
                const view = commandView(action());
                if (view === undefined) {
                  return;
                }
                props.actions.addCommandCard(view.id);
              }}
              onRemove={() => {
                const view = commandView(action());
                if (view === undefined) {
                  return;
                }
                props.actions.removeCommandCard(view.id);
              }}
            />
          }
        >
          <ArmyUnitCount
            decreaseName={() => {
              const view = unitView(action());
              if (view === undefined) {
                return '';
              }
              return view.decreaseName;
            }}
            increaseName={() => {
              const view = unitView(action());
              if (view === undefined) {
                return '';
              }
              return view.increaseName;
            }}
            count={() => {
              const view = unitView(action());
              if (view === undefined) {
                return 0;
              }
              return view.count;
            }}
            canDecrease={() => {
              const view = unitView(action());
              if (view === undefined) {
                return false;
              }
              return view.canDecrease;
            }}
            canIncrease={() => {
              const view = unitView(action());
              if (view === undefined) {
                return false;
              }
              return view.canIncrease;
            }}
            onSetCount={(count) => {
              const view = unitView(action());
              if (view === undefined) {
                return;
              }
              props.actions.setUnitCount(view.id, count);
            }}
          />
        </Show>
      </div>
    </Show>
  );
};

export {
  ArmyCardActionButtons,
  ArmyCommandToggle,
  type ArmyRowActions,
  ArmyUnitCount,
};
