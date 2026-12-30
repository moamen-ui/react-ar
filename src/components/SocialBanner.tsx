/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {useRouter} from 'next/router';
import {cleanPath, isOwnPage} from 'utils/paths';
import {ExternalLink} from './ExternalLink';

// Date and short commit of the English docs this translation is based on.
// They change with each sync.
const SOURCE_DATE = '7 ديسمبر 2026';
const SOURCE_SHA = '3d9862b';

/** Always visible: this site is an unofficial translation. */
export default function SocialBanner() {
  const asPath = cleanPath(useRouter().asPath);
  const path = isOwnPage(asPath) ? '/' : asPath;
  return (
    <div className="h-8 shrink-0 w-full px-2 flex items-center justify-center whitespace-nowrap bg-gray-100 dark:bg-gray-700 text-xs xs:text-sm text-secondary dark:text-secondary-dark">
      <span>
        {`ترجمة غير رسمية لنسخة ${SOURCE_DATE} (\u2066${SOURCE_SHA}\u2069) من`}{' '}
        <ExternalLink
          className="text-link dark:text-link-dark hover:underline"
          href={'https://react.dev' + path}>
          <bdi dir="ltr">react.dev</bdi>
        </ExternalLink>
      </span>
    </div>
  );
}
