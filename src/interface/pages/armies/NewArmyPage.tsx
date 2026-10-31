import { useCreateOwnedArmyMutation } from '@application';
import { useNavigate } from '@tanstack/solid-router';
import { createSignal, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/** Creates an owned army, then opens the editor. The mode lens lives on that page. */
export function NewArmyPage(): JSX.Element {
  const create = useCreateOwnedArmyMutation();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = createSignal<string | undefined>();

  onMount(() => {
    create.mutate(undefined, {
      onSuccess: (armyId) => {
        navigate({
          to: '/armies/$armyId',
          params: { armyId },
          replace: true,
        });
      },
      onError: (error) => {
        console.error(error);
        setErrorMessage(error.message);
      },
    });
  });

  return (
    <Show
      when={errorMessage()}
      fallback={<p class="text-muted-foreground p-4">Creating army…</p>}
    >
      {(message) => <p class="text-destructive p-4">{message()}</p>}
    </Show>
  );
}
