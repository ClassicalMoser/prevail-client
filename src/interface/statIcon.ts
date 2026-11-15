import type { CardListIcon } from '@application';
import AttackIcon from '../assets/Icons/Attack Icon.svg';
import CommanderIcon from '../assets/Icons/Commander Icon.svg';
import DefenseIcon from '../assets/Icons/Defense Icon.svg';
import FlexibilityIcon from '../assets/Icons/Flexibility Icon.svg';
import MoraleIcon from '../assets/Icons/Morale Icon.svg';
import RangeIcon from '../assets/Icons/Ranged Icon.svg';
import RetreatIcon from '../assets/Icons/Retreat Icon.svg';
import ReverseIcon from '../assets/Icons/Reverse Icon.svg';
import RoutIcon from '../assets/Icons/Rout Icon.svg';
import SpeedIcon from '../assets/Icons/Speed Icon.svg';

/** The artwork for each stat and for the commander's reach. */
// TODO(composition): `modifier.tsx` imports three of the same icons by its own path; one table of stat icons would serve both. What would settle it: remove `modifier.tsx` (unused) or have it read this.
const statIconSrc: Record<Exclude<CardListIcon, 'none'>, string> = {
  attack: AttackIcon,
  range: RangeIcon,
  speed: SpeedIcon,
  flexibility: FlexibilityIcon,
  defense: DefenseIcon,
  morale: MoraleIcon,
  reverse: ReverseIcon,
  retreat: RetreatIcon,
  rout: RoutIcon,
  commander: CommanderIcon,
};

/**
 * The image for a mark's icon. A text mark has none and answers undefined, so
 * the row draws its words alone. Used by `card-list-marks`.
 */
const markIconSrc = (icon: CardListIcon): string | undefined => {
  // A mark with no icon is lettered text, so there is no image to show.
  if (icon === 'none') {
    return undefined;
  }

  // The caller gets the file the row shows beside the mark's text.
  return statIconSrc[icon];
};

export { markIconSrc };
