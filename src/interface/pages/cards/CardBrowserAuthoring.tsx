import {
  cardListLabel,
  cardsAbsentFromCurrent,
  useAllCommandCardsQuery,
  useAllUnitCardsQuery,
  useAuth,
  useCertifyLatestCommandCardVersionsMutation,
  useCertifyLatestUnitCardVersionsMutation,
  useCreateEmptyCommandCardMutation,
  useCreateEmptyUnitCardMutation,
  useDeleteEmptyCommandCardsMutation,
  useDeleteEmptyUnitCardsMutation,
} from '@application';
import { Button, buttonVariants } from '@interface/components';
import type { PublishedCardKind } from '@interface/lib';
import { Link, useNavigate } from '@tanstack/solid-router';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Drafts and stored cards the current published set does not include.
 * Edit opens the stored body. The editor recovers it when the schema has moved on.
 */
function UnpublishedCardList(props: {
  kind: Accessor<PublishedCardKind>;
  currentIds: Accessor<ReadonlySet<string>>;
}): JSX.Element {
  const auth = useAuth();
  const commandListed = useAllCommandCardsQuery({
    enabled: () => auth.isAuthenticated(),
  });
  const unitListed = useAllUnitCardsQuery({
    enabled: () => auth.isAuthenticated(),
  });

  const absent = (): ReturnType<typeof cardsAbsentFromCurrent> => {
    const listed =
      props.kind() === 'command' ? commandListed.data : unitListed.data;
    const missing = cardsAbsentFromCurrent(listed ?? [], props.currentIds());
    return missing;
  };

  return (
    <Show
      when={!auth.isLoading() && auth.isAuthenticated() && absent().length > 0}
    >
      <section aria-labelledby="unpublished-cards-heading">
        <h2 id="unpublished-cards-heading" class="heading mb-2 text-sm">
          Unpublished
        </h2>
        <p class="text-muted-foreground mb-3 text-sm">
          These are not in the current published set. Edit opens the stored
          card.
        </p>
        <ul class="flex flex-col gap-2">
          <For each={absent()}>
            {(item) => (
              <li class="record flex items-center justify-between gap-3 rounded-sm px-3 py-2">
                <span class="text-sm">{cardListLabel(item)}</span>
                <Show
                  when={props.kind() === 'command'}
                  fallback={
                    <Link
                      to="/unit-cards/$cardId"
                      params={{ cardId: item.id }}
                      class={buttonVariants({ variant: 'bronze', size: 'sm' })}
                    >
                      Edit
                    </Link>
                  }
                >
                  <Link
                    to="/command-cards/$cardId"
                    params={{ cardId: item.id }}
                    class={buttonVariants({ variant: 'bronze', size: 'sm' })}
                  >
                    Edit
                  </Link>
                </Show>
              </li>
            )}
          </For>
        </ul>
      </section>
    </Show>
  );
}

function CardBrowserAuthoring(props: {
  kind: Accessor<PublishedCardKind>;
}): JSX.Element {
  const auth = useAuth();
  const navigate = useNavigate();
  const commandListed = useAllCommandCardsQuery({
    enabled: () => auth.isAuthenticated(),
  });
  const unitListed = useAllUnitCardsQuery({
    enabled: () => auth.isAuthenticated(),
  });
  const createCommand = useCreateEmptyCommandCardMutation();
  const createUnit = useCreateEmptyUnitCardMutation();
  const certifyCommand = useCertifyLatestCommandCardVersionsMutation();
  const certifyUnit = useCertifyLatestUnitCardVersionsMutation();
  const cleanupCommand = useDeleteEmptyCommandCardsMutation();
  const cleanupUnit = useDeleteEmptyUnitCardsMutation();

  const hasEmpty = (): boolean => {
    const listed =
      props.kind() === 'command' ? commandListed.data : unitListed.data;
    const empty = (listed ?? []).some((item) => item.version === null);
    return empty;
  };

  const isCreating = (): boolean =>
    props.kind() === 'command' ? createCommand.isPending : createUnit.isPending;

  const isCertifying = (): boolean =>
    props.kind() === 'command'
      ? certifyCommand.isPending
      : certifyUnit.isPending;

  const isCleaning = (): boolean =>
    props.kind() === 'command'
      ? cleanupCommand.isPending
      : cleanupUnit.isPending;

  const startDraft = (): void => {
    if (props.kind() === 'command') {
      createCommand.mutate(undefined, {
        onSuccess: (cardId) => {
          navigate({
            to: '/command-cards/$cardId',
            params: { cardId },
          });
        },
      });
      return;
    }
    createUnit.mutate(undefined, {
      onSuccess: (cardId) => {
        navigate({
          to: '/unit-cards/$cardId',
          params: { cardId },
        });
      },
    });
  };

  const certify = (): void => {
    if (props.kind() === 'command') {
      certifyCommand.mutate();
      return;
    }
    certifyUnit.mutate();
  };

  const cleanupEmpty = (): void => {
    if (props.kind() === 'command') {
      cleanupCommand.mutate();
      return;
    }
    cleanupUnit.mutate();
  };

  return (
    <Show when={!auth.isLoading() && auth.isAuthenticated()}>
      {/* Right-aligned, and a row that wraps goes above the last, so the main action (New draft, last) keeps the bottom right corner. */}
      <div class="flex flex-wrap-reverse justify-end gap-2">
        <Button
          type="button"
          variant="bronze"
          size="sm"
          disabled={isCertifying()}
          onClick={certify}
        >
          {isCertifying() ? 'Certifying…' : 'Certify Latest'}
        </Button>
        <Button
          type="button"
          variant="iron"
          size="sm"
          disabled={isCleaning() || !hasEmpty()}
          onClick={cleanupEmpty}
        >
          {isCleaning() ? 'Cleaning up…' : 'Cleanup Empty'}
        </Button>
        <Button
          type="button"
          variant="silver"
          size="sm"
          disabled={isCreating()}
          onClick={startDraft}
        >
          {isCreating() ? 'Creating…' : 'New Draft'}
        </Button>
      </div>
    </Show>
  );
}

export { CardBrowserAuthoring, UnpublishedCardList };
