import type { PlayChoiceListItem } from '@ports';
import type { ChoiceListItem } from '@selection';

/**
 * Button labels for a resolve-phase list.
 * Drops the domain event off the public item shape's extra fields and keeps
 * the event the click handler submits. Callers that are not list choices
 * pass an empty list and the presenter still writes `items`.
 */
function listItems(items: readonly ChoiceListItem[]): PlayChoiceListItem[] {
  // The selection layer's items carry the same three fields; the port's shape
  // is copied so the interface does not depend on `@selection`.
  const listed = items.map((item) => {
    const listItem: PlayChoiceListItem = {
      event: item.event,
      id: item.id,
      label: item.label,
    };
    return listItem;
  });
  // The buttons the rail shows, each submitting its own event.
  return listed;
}

export { listItems };
