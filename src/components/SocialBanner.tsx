/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {useRouter} from 'next/router';
import {cleanPath} from 'utils/paths';
import {ExternalLink} from './ExternalLink';

/** Always visible: this site is an unofficial translation. */
export default function SocialBanner() {
  const path = cleanPath(useRouter().asPath);
  return (
    <div className="h-8 shrink-0 w-full px-2 flex items-center justify-center whitespace-nowrap bg-gray-100 dark:bg-gray-700 text-xs xs:text-sm text-secondary dark:text-secondary-dark">
      <span>
        ترجمة عربية غير رسمية من المجتمع، والأصل على{' '}
        <ExternalLink
          className="text-link dark:text-link-dark hover:underline"
          href={'https://react.dev' + path}>
          <bdi dir="ltr">react.dev</bdi>
        </ExternalLink>
      </span>
    </div>
  );
}
