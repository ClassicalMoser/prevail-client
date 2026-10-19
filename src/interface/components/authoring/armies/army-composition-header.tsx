import { gameModeLabel } from '@application';
import type { ArmyBudgetProjection } from '@application';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Badge } from '@interface/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/card';

const reqVariant = (ok: boolean): 'outline' | 'secondary' | 'destructive' =>
  ok ? 'outline' : 'destructive';

export const ArmyCompositionHeader = (props: {
  gameMode: Accessor<string | undefined>;
  budget: Accessor<ArmyBudgetProjection | undefined>;
  isModeValid: Accessor<boolean>;
}): JSX.Element => (
  <Card>
    <CardHeader>
      <CardTitle>Composition</CardTitle>
      <CardDescription>
        Checking against{' '}
        <span class="font-medium text-foreground">
          <Show when={props.gameMode()} fallback="—">
            {(mode) => gameModeLabel(mode())}
          </Show>
        </span>{' '}
        rules. Mode legality is authoring feedback only — it is not saved with
        the army.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Show when={props.budget()}>
        {(budget) => (
          <div
            class="flex flex-wrap gap-2"
            aria-live="polite"
            aria-label="Army composition requirements"
          >
            <Show when={budget().rules.maxArmyCost !== null}>
              <Badge variant={reqVariant(budget().satisfied.cost)}>
                Cost {budget().totalCost} / {budget().rules.maxArmyCost}
              </Badge>
            </Show>
            <Show when={budget().rules.minMoraleValue !== null}>
              <Badge variant={reqVariant(budget().satisfied.morale)}>
                Morale {budget().totalMorale} / {budget().rules.minMoraleValue}+
              </Badge>
            </Show>
            <Badge variant={reqVariant(budget().satisfied.unitTypes)}>
              Unit types {budget().unitTypeSlotsUsed}/
              {budget().unitTypeSlotsMax}
            </Badge>
            <Show when={budget().commandCardMax !== undefined}>
              <Badge variant={reqVariant(budget().satisfied.commandTotal)}>
                Command cards {budget().commandCardCount}/
                {budget().commandCardMax}
              </Badge>
            </Show>
            <Show when={budget().rules.cardsPerInitiative !== null}>
              <For each={Object.entries(budget().cardsByInitiative)}>
                {([initiative, count]) => (
                  <Badge
                    variant={
                      budget().satisfied.byInitiative[Number(initiative)]
                        ? 'secondary'
                        : 'destructive'
                    }
                  >
                    Init {initiative}: {count}/
                    {budget().rules.cardsPerInitiative}
                  </Badge>
                )}
              </For>
            </Show>
            <Badge variant={props.isModeValid() ? 'default' : 'destructive'}>
              {props.isModeValid() ? 'Legal for mode' : 'Not legal yet'}
            </Badge>
          </div>
        )}
      </Show>
    </CardContent>
  </Card>
);
