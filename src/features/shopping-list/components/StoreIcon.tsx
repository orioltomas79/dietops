import type { ReactElement } from 'react';
import { SvgIcon, type IconProps } from '../../../components/icons/icons';
import type { StoreId } from '../types';

export function StoreIcon({ storeId, ...props }: IconProps & { storeId: StoreId }) {
  return <SvgIcon {...props}>{STORE_ICON_PATHS[storeId]}</SvgIcon>;
}

const STORE_ICON_PATHS: Record<StoreId, ReactElement> = {
  supermercado: (
    <>
      <path d="M4 9v11h16V9M3 4h18l-1 5H4L3 4Z" />
      <path d="M8 20v-6h5v6" />
    </>
  ),
  fruteria: (
    <>
      <path d="M12 8c-1.4-2.1-4.4-1.9-5.5.4-1.7 3.5 1.8 10.9 5.5 11.6 3.7-.7 7.2-8.1 5.5-11.6C16.4 6.1 13.4 5.9 12 8Z" />
      <path d="M12 8c0-2.4 1.4-4 4-4" />
    </>
  ),
  carniceria: (
    <>
      <path d="M14.5 4.5c2.3-2.3 5.4.8 3.1 3.1l-2.1 2.1a3.8 3.8 0 0 1-1.1 4.1l-4.1 4.1a4.2 4.2 0 0 1-6-6l4.1-4.1a3.8 3.8 0 0 1 4.1-1.1l2-2.2Z" />
      <path d="m7.5 14.5 2 2" />
    </>
  ),
  pescaderia: (
    <>
      <path d="M20.5 12c-4.2-5.3-9.8-5.3-14 0 4.2 5.3 9.8 5.3 14 0Z" />
      <path d="M6.5 12 3 8.5v7L6.5 12ZM15.5 10.5h.01" />
    </>
  ),
  panaderia: (
    <>
      <path d="M5 19c-2.7-2.7-1-7.2 2.4-7.4C6.5 8.5 9.7 6 12 8.1c2.3-2.1 5.5.4 4.6 3.5 3.4.2 5.1 4.7 2.4 7.4H5Z" />
      <path d="M8 12.5 9.5 15M12 11.5l1 3M16 12.5 14.5 15" />
    </>
  ),
};
