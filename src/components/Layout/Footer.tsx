/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/*
 * Copyright (c) Facebook, Inc. and its affiliates.
 */

import * as React from 'react';
import NextLink from 'next/link';
import cn from 'classnames';
import {ExternalLink} from 'components/ExternalLink';
import {IconFacebookCircle} from 'components/Icon/IconFacebookCircle';
import {IconTwitter} from 'components/Icon/IconTwitter';
import {IconBsky} from 'components/Icon/IconBsky';
import {IconGitHub} from 'components/Icon/IconGitHub';
import {Logo} from 'components/Logo';

export function Footer() {
  const socialLinkClasses = 'hover:text-primary dark:text-primary-dark';
  return (
    <footer className={cn('text-secondary dark:text-secondary-dark')}>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-x-12 gap-y-8 max-w-7xl mx-auto">
        <div className="col-span-2 md:col-span-1 justify-items-start mt-3.5">
          <div className="flex items-center gap-3">
            <Logo className="w-10 h-10 shrink-0 text-brand dark:text-brand-dark" />
            <div className="leading-snug">
              <div className="text-lg font-bold text-primary dark:text-primary-dark">
                React بالعربية
              </div>
              <div className="text-sm">موقع غير رسمي</div>
            </div>
          </div>
          <div className="text-xs leading-normal mt-4 pe-0.5">
            المحتوى الأصلي:{' '}
            <span className="block text-left rtl:text-right" dir="ltr">
              Copyright &copy; React a Series of LF Projects, LLC and its
              contributors.
            </span>
          </div>
        </div>
        <div className="flex flex-col">
          <FooterLink href="/learn" isHeader={true}>
            تعلّم React
          </FooterLink>
          <FooterLink href="/learn/">بداية سريعة</FooterLink>
          <FooterLink href="/learn/installation">التثبيت</FooterLink>
          <FooterLink href="/learn/describing-the-ui">
            وصف واجهات المستخدم
          </FooterLink>
          <FooterLink href="/learn/adding-interactivity">
            إضافة التفاعلية
          </FooterLink>
          <FooterLink href="/learn/managing-state">إدارة الحالة</FooterLink>
          <FooterLink href="/learn/escape-hatches">مخارج الطوارئ</FooterLink>
        </div>
        <div className="flex flex-col">
          <FooterLink href="/reference/react" isHeader={true}>
            مرجع الواجهات البرمجية
          </FooterLink>
          <FooterLink href="/reference/react">واجهات React البرمجية</FooterLink>
          <FooterLink href="/reference/react-dom">
            واجهات React DOM البرمجية
          </FooterLink>
        </div>
        <div className="md:col-start-2 xl:col-start-4 flex flex-col">
          <FooterLink href="/community" isHeader={true}>
            المجتمع
          </FooterLink>
          <FooterLink href="https://github.com/react/react/blob/main/CODE_OF_CONDUCT.md">
            قواعد السلوك
          </FooterLink>
          <FooterLink href="/community/team">تعرّف على الفريق</FooterLink>
          <FooterLink href="/community/docs-contributors">
            المساهمون في الوثائق
          </FooterLink>
          <FooterLink href="/community/acknowledgements">شكر وتقدير</FooterLink>
        </div>
        <div className="flex flex-col">
          <FooterLink isHeader={true}>المزيد</FooterLink>
          <FooterLink href="/blog">المدونة</FooterLink>
          <FooterLink href="https://reactnative.dev/">React Native</FooterLink>
          <div className="flex flex-row items-center mt-8 gap-x-2">
            <ExternalLink
              aria-label="React على Facebook"
              href="https://www.facebook.com/react"
              className={socialLinkClasses}>
              <IconFacebookCircle />
            </ExternalLink>
            <ExternalLink
              aria-label="React على Twitter"
              href="https://twitter.com/reactjs"
              className={socialLinkClasses}>
              <IconTwitter />
            </ExternalLink>
            <ExternalLink
              aria-label="React على Bluesky"
              href="https://bsky.app/profile/react.dev"
              className={socialLinkClasses}>
              <IconBsky />
            </ExternalLink>
            <ExternalLink
              aria-label="React على GitHub"
              href="https://github.com/react/react"
              className={socialLinkClasses}>
              <IconGitHub />
            </ExternalLink>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-12 text-sm leading-normal">
        هذا الموقع ترجمة عربية غير رسمية لموقع{' '}
        <FooterTextLink href="https://react.dev">react.dev</FooterTextLink>.
        تُرجم بأدوات الذكاء الاصطناعي، ويضم صفحات من ترجمة المجتمع{' '}
        <FooterTextLink href="https://github.com/reactjs/ar.react.dev">
          reactjs/ar.react.dev
        </FooterTextLink>
        . المحتوى الأصلي من Meta والمساهمين، وهو مرخّص بموجب{' '}
        <FooterTextLink href="https://creativecommons.org/licenses/by/4.0/">
          CC BY 4.0
        </FooterTextLink>
        . التغييرات: تُرجم المحتوى إلى العربية. نعدّ الزيارات بأداة GoatCounter دون
        ملفات تعريف ارتباط. من إعداد مشروع تعريب:{' '}
        <FooterTextLink href="https://github.com/moamen-ui/taareeb">
          github.com/moamen-ui/taareeb
        </FooterTextLink>
      </div>
    </footer>
  );
}

function FooterTextLink({href, children}: {href: string; children: string}) {
  return (
    <ExternalLink
      href={href}
      className="text-link dark:text-link-dark hover:underline">
      <bdi dir="ltr">{children}</bdi>
    </ExternalLink>
  );
}

function FooterLink({
  href,
  children,
  isHeader = false,
}: {
  href?: string;
  children: React.ReactNode;
  isHeader?: boolean;
}) {
  const classes = cn('border-b inline-block border-transparent', {
    'text-sm text-primary dark:text-primary-dark': !isHeader,
    'text-md text-secondary dark:text-secondary-dark my-2 font-bold': isHeader,
    'hover:border-gray-10': href,
  });

  if (!href) {
    return <div className={classes}>{children}</div>;
  }

  if (href.startsWith('https://')) {
    return (
      <div>
        <ExternalLink href={href} className={classes}>
          {children}
        </ExternalLink>
      </div>
    );
  }

  return (
    <div>
      <NextLink href={href} className={classes}>
        {children}
      </NextLink>
    </div>
  );
}
