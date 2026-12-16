import type { ReactNode, SVGProps } from 'react';
import { cx } from '../../lib/classNames';
import styles from './icons.module.css';

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  size?: number;
};

type SvgIconProps = IconProps & { children: ReactNode };

/** Decorative stroke icon; hidden from assistive technology. */
export function SvgIcon({
  size = 24,
  strokeWidth = 1.8,
  viewBox = '0 0 24 24',
  children,
  ...rest
}: SvgIconProps) {
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function LeafIcon(props: IconProps) {
  return (
    <SvgIcon viewBox="0 0 32 32" {...props}>
      <path d="M25.8 5.2C16.7 5.4 10.2 8.9 8.4 15.1c-1.2 4 1.2 7.8 5.2 8.1 7.1.5 11.1-7.4 12.2-18Z" />
      <path d="M6 27c2.9-6.2 7.5-10.8 14-14.1" />
    </SvgIcon>
  );
}

type ChevronDirection = 'left' | 'right' | 'down';

export function ChevronIcon({
  direction,
  className,
  ...props
}: IconProps & { direction: ChevronDirection }) {
  return (
    <SvgIcon size={18} strokeWidth={2} className={cx(styles[direction], className)} {...props}>
      <path d="m15 18-6-6 6-6" />
    </SvgIcon>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </SvgIcon>
  );
}

export function CartIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6" />
      <circle cx="9.5" cy="19.5" r="1" />
      <circle cx="17.5" cy="19.5" r="1" />
    </SvgIcon>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.5 2" />
    </SvgIcon>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14" />
    </SvgIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="m5 12 4.5 4.5L19 7" />
    </SvgIcon>
  );
}
