import * as React from 'react';

const ARABIC = /[\u0600-\u06FF]/;

export function isArabic(text: string): boolean {
  return ARABIC.test(text);
}

/**
 * Titles such as `<Suspense>` or `react@19.3` keep their left-to-right order
 * inside the right-to-left page, also as a part of an Arabic title.
 */
export function BidiText({children}: {children: string}) {
  if (!isArabic(children)) {
    return <bdi dir="ltr">{children}</bdi>;
  }
  return (
    <>
      {children.split(/(<[^>]*>)/).map((part, i) =>
        i % 2 === 1 ? (
          <bdi key={i} dir="ltr">
            {part}
          </bdi>
        ) : (
          part
        )
      )}
    </>
  );
}
