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

const markIconSrc = (icon: CardListIcon): string | undefined => {
  if (icon === 'none') {
    return undefined;
  }
  return statIconSrc[icon];
};

export { markIconSrc };
