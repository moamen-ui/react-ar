/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/*
 * Copyright (c) Facebook, Inc. and its affiliates.
 */

import {Page} from 'components/Layout/Page';
import {MDXComponents} from 'components/MDX/MDXComponents';
import sidebarLearn from '../sidebarLearn.json';

const {Intro, MaxWidth, p: P, a: A} = MDXComponents;

export default function NotFound() {
  return (
    <Page toc={[]} routeTree={sidebarLearn} meta={{title: 'حدث خطأ ما'}}>
      <MaxWidth>
        <Intro>
          <P>حدث خطأ كبير.</P>
          <P>نأسف لذلك.</P>
          <P>
            يمكنك، إن أردت،{' '}
            <A href="https://github.com/moamen-ui/taareeb/issues/new">
              الإبلاغ عن الخطأ.
            </A>
          </P>
        </Intro>
      </MaxWidth>
    </Page>
  );
}
