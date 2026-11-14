import type {
  ArmyCardAction,
  CommandCardAction,
  UnitCardAction,
} from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '@interface/components/button';

const unitView = (
  action: ArmyCardAction | undefined,
): UnitCardAction | undefined => {
  if (action === undefined || action.kind !== 'unit') {
    return undefined;
  }
  return action;
};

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
  decreaseName: Accessor<string>;
  increaseName: Accessor<string>;
  count: Accessor<number>;
  canDecrease: Accessor<boolean>;
  canIncrease: Accessor<boolean>;
  onSetCount: (count: number) => void;
}): JSX.Element => (
  <div class="flex items-center gap-2">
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
  name: Accessor<string>;
  inArmy: Accessor<boolean>;
  canAdd: Accessor<boolean>;
  onAdd: () => void;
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
 * Renders the action view for one card.
 * The view is built in the application. This only chooses the buttons.
 */
const ArmyCardActionButtons = (props: {
  action: Accessor<ArmyCardAction | undefined>;
  showCost?: boolean;
  onSetUnitCount: (id: string, count: number) => void;
  onAddCommandCard: (id: string) => void;
  onRemoveCommandCard: (id: string) => void;
}): JSX.Element => (
  <Show when={props.action()}>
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
          <span class="font-medium tabular-nums">{props.action()?.cost}</span>
        </p>
      </Show>
      <Show
        when={unitView(props.action())}
        fallback={
          <ArmyCommandToggle
            name={() => {
              const view = commandView(props.action());
              if (view === undefined) {
                return '';
              }
              return view.toggleName;
            }}
            inArmy={() => {
              const view = commandView(props.action());
              if (view === undefined) {
                return false;
              }
              return view.inArmy;
            }}
            canAdd={() => {
              const view = commandView(props.action());
              if (view === undefined) {
                return false;
              }
              return view.canAdd;
            }}
            onAdd={() => {
              const view = commandView(props.action());
              if (view === undefined) {
                return;
              }
              props.onAddCommandCard(view.id);
            }}
            onRemove={() => {
              const view = commandView(props.action());
              if (view === undefined) {
                return;
              }
              props.onRemoveCommandCard(view.id);
            }}
          />
        }
      >
        <ArmyUnitCount
          decreaseName={() => {
            const view = unitView(props.action());
            if (view === undefined) {
              return '';
            }
            return view.decreaseName;
          }}
          increaseName={() => {
            const view = unitView(props.action());
            if (view === undefined) {
              return '';
            }
            return view.increaseName;
          }}
          count={() => {
            const view = unitView(props.action());
            if (view === undefined) {
              return 0;
            }
            return view.count;
          }}
          canDecrease={() => {
            const view = unitView(props.action());
            if (view === undefined) {
              return false;
            }
            return view.canDecrease;
          }}
          canIncrease={() => {
            const view = unitView(props.action());
            if (view === undefined) {
              return false;
            }
            return view.canIncrease;
          }}
          onSetCount={(count) => {
            const view = unitView(props.action());
            if (view === undefined) {
              return;
            }
            props.onSetUnitCount(view.id, count);
          }}
        />
      </Show>
    </div>
  </Show>
);

export { ArmyCardActionButtons, ArmyCommandToggle, ArmyUnitCount };
