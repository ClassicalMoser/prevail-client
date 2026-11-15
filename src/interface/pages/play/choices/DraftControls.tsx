import { Button } from '@interface/components';
import type { Accessor, JSX } from 'solid-js';

/** Shared Undo / Reset for staged seat drafts. */
// TODO(composition): no page mounts `DraftControls`; `PlayActionBar` draws its own Undo and Cancel. Mount it there or remove it.
export function DraftControls(props: {
  /** There is a staged step to take back. */
  canUndo: Accessor<boolean>;
  /** A choice is with the server. */
  choicePending: Accessor<boolean>;
  /** The player took back the last staged step. */
  onUndo: () => void;
  /** The player cleared the whole staged draft. */
  onReset: () => void;
}): JSX.Element {
  return (
    <div class="flex flex-wrap gap-2">
      {/* Undo is disabled, not hidden, so the pair keeps its place. */}
      <Button
        type="button"
        size="sm"
        variant="bronze"
        disabled={!props.canUndo()}
        onClick={props.onUndo}
      >
        Undo
      </Button>
      {/* Reset is disabled while a choice is in flight. */}
      <Button
        type="button"
        size="sm"
        variant="bronze"
        disabled={props.choicePending()}
        onClick={props.onReset}
      >
        Reset
      </Button>
    </div>
  );
}
