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
import Head from 'next/head';
import {withRouter, Router} from 'next/router';
import {asset, cleanPath, isOwnPage, siteUrl} from 'utils/paths';

export interface SeoProps {
  title: string;
  titleForTitleTag: undefined | string;
  description?: string;
  image?: string;
  // jsonld?: JsonLDType | Array<JsonLDType>;
  children?: React.ReactNode;
  isHomePage: boolean;
}

export const Seo = withRouter(
  ({
    title,
    titleForTitleTag,
    image = '/images/social.png',
    router,
    children,
    isHomePage,
  }: SeoProps & {router: Router}) => {
    const path = cleanPath(router.asPath);
    const canonicalUrl = siteUrl + (path === '/' ? '/' : path + '/');
    const originalUrl = 'https://react.dev' + path;
    // Allow setting a different title for Google results
    const pageTitle =
      (titleForTitleTag ?? title) + (isHomePage ? '' : ' – React');
    // Twitter's meta parser is not very good.
    const twitterTitle = pageTitle.replace(/[<>]/g, '');
    let description = isHomePage
      ? 'React هي مكتبة واجهات المستخدم للويب والتطبيقات الأصلية. ابنِ واجهات المستخدم من قطع مستقلة تُسمّى components، مكتوبة بلغة JavaScript. صُمِّم React ليتيح لك أن تجمع بسلاسة الـ components التي كتبها أشخاص وفرق ومؤسسات مستقلة. ترجمة عربية غير رسمية.'
      : 'مكتبة واجهات المستخدم للويب والتطبيقات الأصلية (ترجمة عربية غير رسمية)';
    return (
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {title != null && <title key="title">{pageTitle}</title>}
        {isHomePage && (
          // Let Google figure out a good description for each page.
          <meta name="description" key="description" content={description} />
        )}
        <link rel="canonical" href={canonicalUrl} />
        <link rel="alternate" href={canonicalUrl} hrefLang="ar" />
        {!isOwnPage(path) && (
          <link rel="alternate" href={originalUrl} hrefLang="en" />
        )}
        {!isOwnPage(path) && (
          <link rel="alternate" href={originalUrl} hrefLang="x-default" />
        )}
        <meta property="og:type" key="og:type" content="website" />
        <meta property="og:url" key="og:url" content={canonicalUrl} />
        {title != null && (
          <meta property="og:title" content={pageTitle} key="og:title" />
        )}
        {description != null && (
          <meta
            property="og:description"
            key="og:description"
            content={description}
          />
        )}
        <meta property="og:image" key="og:image" content={siteUrl + image} />
        <meta
          name="twitter:card"
          key="twitter:card"
          content="summary_large_image"
        />
        {title != null && (
          <meta
            name="twitter:title"
            key="twitter:title"
            content={twitterTitle}
          />
        )}
        {description != null && (
          <meta
            name="twitter:description"
            key="twitter:description"
            content={description}
          />
        )}
        <meta
          name="twitter:image"
          key="twitter:image"
          content={siteUrl + image}
        />
        <link
          rel="preload"
          href={asset('/fonts/thmanyah/thmanyahsans-Regular.woff2')}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href={asset('/fonts/thmanyah/thmanyahsans-Medium.woff2')}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href={asset('/fonts/thmanyah/thmanyahsans-Bold.woff2')}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href={asset('/fonts/Source-Code-Pro-Regular.woff2')}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {children}
      </Head>
    );
  }
);
