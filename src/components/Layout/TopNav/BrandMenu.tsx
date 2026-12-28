/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import * as ContextMenu from '@radix-ui/react-context-menu';
import {IconCopy} from 'components/Icon/IconCopy';
import {IconDownload} from 'components/Icon/IconDownload';
import {asset} from 'utils/paths';

function MenuItem({
  children,
  onSelect,
}: {
  children: React.ReactNode;
  onSelect?: () => void;
}) {
  return (
    <ContextMenu.Item
      className="flex items-center hover:bg-border dark:hover:bg-border-dark ps-6 pe-4 py-2 w-full text-base cursor-pointer"
      onSelect={onSelect}>
      {children}
    </ContextMenu.Item>
  );
}

function DownloadMenuItem({
  fileName,
  href,
  children,
}: {
  fileName: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a download={fileName} href={href} className="flex items-center w-full">
      <MenuItem>{children}</MenuItem>
    </a>
  );
}

export default function BrandMenu({children}: {children: React.ReactNode}) {
  return (
    <ContextMenu.Root dir="rtl">
      <ContextMenu.Trigger className="flex items-center">
        {children}
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content
          className="hidden lg:block z-50 mt-6 bg-wash border border-border dark:border-border-dark dark:bg-wash-dark rounded min-w-56 overflow-hidden shadow"
          // @ts-ignore
          sideOffset={0}
          align="end">
          <ContextMenu.Label className="ps-4 pt-2 text-base text-tertiary dark:text-tertiary-dark">
            الوضع الداكن
          </ContextMenu.Label>
          <DownloadMenuItem
            fileName="react_logo_dark.svg"
            href={asset('/images/brand/logo_dark.svg')}>
            <span className="w-8">
              <IconDownload />
            </span>
            <span>الشعار SVG</span>
          </DownloadMenuItem>
          <DownloadMenuItem
            fileName="react_wordmark_dark.svg"
            href={asset('/images/brand/wordmark_dark.svg')}>
            <span className="w-8">
              <IconDownload />
            </span>
            <span>الشعار النصي SVG</span>
          </DownloadMenuItem>
          <MenuItem
            onSelect={async () => {
              await navigator.clipboard.writeText('#58C4DC');
            }}>
            <span className="w-8">
              <IconCopy />
            </span>
            <span>انسخ لون الوضع الداكن</span>
          </MenuItem>
          <ContextMenu.Label className="ps-4 text-base text-tertiary dark:text-tertiary-dark">
            الوضع الفاتح
          </ContextMenu.Label>
          <DownloadMenuItem
            fileName="react_logo_light.svg"
            href={asset('/images/brand/logo_light.svg')}>
            <span className="w-8">
              <IconDownload />
            </span>
            <span>الشعار SVG</span>
          </DownloadMenuItem>
          <DownloadMenuItem
            fileName="react_wordmark_light.svg"
            href={asset('/images/brand/wordmark_light.svg')}>
            <span className="w-8">
              <IconDownload />
            </span>
            <span>الشعار النصي SVG</span>
          </DownloadMenuItem>
          <MenuItem
            onSelect={async () => {
              await navigator.clipboard.writeText('#087EA4');
            }}>
            <span className="w-8">
              <IconCopy />
            </span>
            <span>انسخ لون الوضع الفاتح</span>
          </MenuItem>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
