import type { ReactElement } from 'react';
import { SvgIcon, type IconProps } from '../../../components/icons/icons';
import type { MealType } from '../types';

export function MealTypeIcon({ type, ...props }: IconProps & { type: MealType }) {
  return <SvgIcon {...props}>{MEAL_ICON_PATHS[type]}</SvgIcon>;
}

const MEAL_ICON_PATHS: Record<MealType, ReactElement> = {
  breakfast: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
    </>
  ),
  lunch: (
    <>
      <path d="M4 12h16a8 8 0 0 1-16 0Z" />
      <path d="M8 9c0-1 1-1.5 1-2.5S8 5 8 4M12 9c0-1 1-1.5 1-2.5S12 5 12 4M16 9c0-1 1-1.5 1-2.5S16 5 16 4" />
    </>
  ),
  afternoon: (
    <>
      <path d="M5 7h12v8a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V7Z" />
      <path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2" />
    </>
  ),
  dinner: (
    <>
      <path d="M20 15.2A8.5 8.5 0 0 1 8.8 4a8.5 8.5 0 1 0 11.2 11.2Z" />
      <path d="m16.5 4 .4 1.2L18 5.5l-1.1.4-.4 1.1-.4-1.1-1.1-.4 1.1-.3.4-1.2Z" />
    </>
  ),
};
