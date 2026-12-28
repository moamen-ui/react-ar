---
title: "<img>"
---

<Intro>

يتيح لك [المكوّن المدمج في المتصفح `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img) تضمين صورة.

```js
<img src="photo.jpg" alt="A person walking through a park" />
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<img>` {/*img*/}

لعرض صورة، صيّر [المكوّن المدمج في المتصفح `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img).

```js
<img src="photo.jpg" alt="A person walking through a park" />
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الخصائص {/*props*/}

يدعم `<img>` جميع [خصائص العناصر الشائعة.](/reference/react-dom/components/common#common-props)

* `alt`: سلسلة نصية. تحدد نصًا بديلًا للصورة. استخدم سلسلة فارغة للصورة الزخرفية البحتة.
* `crossOrigin`: سلسلة نصية. تحدد [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المستخدمة عند جلب الصورة. القيم الممكنة هي `anonymous` و`use-credentials`.
* `decoding`: سلسلة نصية. تقترح ما إذا كان على المتصفح أن ينتظر فك ترميز الصورة قبل عرض المحتوى الآخر. القيم الممكنة هي `async` و`sync` و`auto` (الافتراضية).
* `fetchPriority`: سلسلة نصية. تقترح أولوية نسبية لجلب الصورة. القيم الممكنة هي `high` و`low` و`auto` (الافتراضية). أثناء التصيير على الخادم، يمنع `fetchPriority="low"` أيضًا React من [التحميل المسبق التلقائي للصورة.](#controlling-image-preloading-during-server-rendering)
* `height`: رقم أو سلسلة نصية. تحدد الارتفاع المصيَّر للصورة.
* `loading`: سلسلة نصية. تحدد ما إذا كان على المتصفح تأجيل تحميل الصورة حتى تقترب من منفذ العرض (viewport). القيم الممكنة هي `eager` (الافتراضية) و`lazy`. ضبط `loading="lazy"` يمنع React من [التحميل المسبق التلقائي للصورة.](#controlling-image-preloading-during-server-rendering)
* `onError`: دالة [معالج حدث](/reference/react-dom/components/common#event-handler). تُطلق عندما يفشل تحميل الصورة.
* `onLoad`: دالة [معالج حدث](/reference/react-dom/components/common#event-handler). تُطلق عندما ينتهي تحميل الصورة. تمرير `onLoad` يمنع React من [انتظار الصورة أثناء تحديث انتقال العرض (View Transition) المصيَّر على العميل.](#waiting-for-an-image-during-a-view-transition)
* `referrerPolicy`: سلسلة نصية. تحدد [معلومات المُحيل (referrer)](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img#referrerpolicy) التي تُرسَل عند جلب الصورة.
* `sizes`: سلسلة نصية. تحدد أحجام الصورة لتخطيطات الصفحة المختلفة. تُستخدم مع `srcSet`.
* `src`: سلسلة نصية. تحدد عنوان URL للصورة.
* `srcSet`: سلسلة نصية. تحدد مصدرًا مرشحًا واحدًا أو أكثر للصورة ليختار المتصفح من بينها.
* `useMap`: سلسلة نصية. تربط الصورة بـ [خريطة صور من جهة العميل](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/map).
* `width`: رقم أو سلسلة نصية. تحدد العرض المصيَّر للصورة.

#### محاذير {/*caveats*/}

* لا تمرر سلسلة فارغة إلى `src`. فقد يتسبب ذلك في أن يطلب المتصفح الصفحة الحالية مرة أخرى. يحذّر React أثناء التطوير ويحذف السمة. ولعدم تصيير أي صورة، احذف `<img>` أو مرر `null` إلى `src`.
* لا يمكن أن يكون لـ `<img>` أبناء (children) ولا أن يستخدم `dangerouslySetInnerHTML`. يرمي React خطأً إذا مررت أيًّا منهما.
* لا يمنع `fetchPriority="low"` React من انتظار تحميل الصورة أثناء تحديث انتقال العرض (View Transition) المصيَّر على العميل. استخدم `loading="lazy"` أو معالج `onLoad` لتعطيل هذا السلوك.

---

## الاستخدام {/*usage*/}

### عرض صورة {/*displaying-an-image*/}

مرر عنوان URL للصورة إلى `src` ووصفًا نصيًا إلى `alt`:

<Sandpack>

```js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
      alt="Hedy Lamarr"
      width={100}
      height={100}
    />
  );
}
```

```css
img {
  border-radius: 50%;
  object-fit: cover;
}
```

</Sandpack>

حدد `width` و`height` عندما تعرف أبعاد الصورة، ليتمكن المتصفح من حجز المساحة قبل تحميل الصورة. وللصورة الزخرفية، مرر `alt=""` لتتجاهلها قارئات الشاشة.

---

### التحكم في التحميل المسبق للصور أثناء التصيير على الخادم {/*controlling-image-preloading-during-server-rendering*/}

أثناء التصيير على الخادم، يولّد React تلقائيًا تلميح تحميل مسبق (preload) لـ `<img>` افتراضيًا. قد يتيح ذلك للمتصفح أن يبدأ جلب الصورة قبل أن يصادف `<img>` في HTML المصيَّر.

أضف `loading="lazy"` أو `fetchPriority="low"` إلى الصورة التي لا ينبغي أن تحصل على هذا التلميح:

```js
function ProductPage() {
  return (
    <>
      <img src="hero.jpg" alt="Featured product" />
      <img src="thumbnail.jpg" alt="Related product" loading="lazy" />
      <img src="secondary.jpg" alt="Another product" fetchPriority="low" />
    </>
  );
}
```

في هذا المثال، يولّد React تلميح تحميل مسبق لـ `hero.jpg` فقط. وبحسب واجهة الخادم البرمجية أو إطار العمل، قد يصيّر React ما يعادل هذا العنصر:

```html
<link rel="preload" as="image" href="hero.jpg" />
```

وقد يوفر React التلميح نفسه بدلًا من ذلك في ترويسة الاستجابة `Link`. أما الصورتان الأخريان فتحتفظان بالخاصيتين `loading` و`fetchPriority` في HTML المصيَّر، لكن React لا يولّد لهما تلميحات تحميل مسبق. تطلب الخاصية `loading="lazy"` من المتصفح تأجيل تحميل الصورة حتى تقترب من منفذ العرض. أما الخاصية `fetchPriority="low"` فتسمح للصورة بالتحميل فورًا، لكنها تخبر المتصفح بجلبها بأولوية أقل.

كما لا يحمّل React الصورة مسبقًا تلقائيًا عندما تكون داخل عنصر `<picture>` أو `<noscript>`، أو عندما يكون `src` أو `srcSet` عنوان بيانات (data URL).

إذا صيّرت صورة عبر إطار عمل أو مكتبة مكوّنات، فراجع وثائقها لمعرفة السلوك الافتراضي. فـ React يقرر ما إذا كان سيولّد تحميلًا مسبقًا تلقائيًا بناءً على خصائص `<img>` الأساسي. فمثلًا، قد يضيف مكوّن الصورة `loading="lazy"` افتراضيًا ويوفر خيارًا منفصلًا للتحميل المسبق الصريح لصور مختارة.

لإنشاء تلميح تحميل مسبق صريح، استدعِ [`preload`](/reference/react-dom/preload).

---

### انتظار صورة أثناء انتقال العرض (View Transition) {/*waiting-for-an-image-during-a-view-transition*/}

أثناء تحديث [`<ViewTransition>`](/reference/react/ViewTransition)، ينتظر React حتى 500 مللي ثانية لتحميل الصور المرئية قبل بدء الرسم المتحرك. ويشمل ذلك عناصر `<img>` المصيَّرة حديثًا والصور الموجودة التي يتغير `src` أو `srcSet` لها. ضبط `loading="lazy"` أو إضافة معالج `onLoad` يستثني الصورة من هذا السلوك.

قارن كيف تظهر الصورة نفسها عندما يكشف حدّ Suspense محتواه داخل `<ViewTransition>` وخارجه:

<Sandpack>

```js
import {
  ViewTransition,
  Suspense,
  use,
  useState,
} from 'react';
import { fetchImageSrc } from './image.js';

function Profile({ cacheKey }) {
  const src = use(fetchImageSrc(cacheKey));
  return (
    <div className="card">
      <img src={src} alt="" width={80} height={80} />
      <p>Jack Pope</p>
    </div>
  );
}

function ProfilePlaceholder() {
  return (
    <div className="card">
      <div className="avatar-placeholder" />
      <p className="name-placeholder">&nbsp;</p>
    </div>
  );
}

export default function App() {
  const [showWithTransition, setShowWithTransition] =
    useState(false);
  const [showWithoutTransition, setShowWithoutTransition] =
    useState(false);
  return (
    <>
      <button onClick={() => setShowWithTransition(true)}>
        Show profile with View Transition
      </button>
      {showWithTransition && (
        <ViewTransition>
          <Suspense fallback={<ProfilePlaceholder />}>
            <Profile cacheKey="with-transition" />
          </Suspense>
        </ViewTransition>
      )}
      <hr />
      <button onClick={() => setShowWithoutTransition(true)}>
        Show profile without View Transition
      </button>
      {showWithoutTransition && (
        <Suspense fallback={<ProfilePlaceholder />}>
          <Profile cacheKey="without-transition" />
        </Suspense>
      )}
    </>
  );
}
```

```js src/image.js hidden
// Normally, the caching logic would be inside a framework.
const cache = new Map();

export function fetchImageSrc(cacheKey) {
  if (!cache.has(cacheKey)) {
    cache.set(cacheKey, loadImageSrc());
  }
  return cache.get(cacheKey);
}

async function loadImageSrc() {
  // Delay the response so the Suspense fallback is visible.
  await new Promise(resolve => setTimeout(resolve, 1000));
  // Add a unique parameter so the image isn't cached.
  return 'https://react.dev/images/team/jack-pope.jpg?t=' + Date.now();
}
```

```css
#root {
  min-height: 390px;
}
.card {
  margin-top: 1em;
}
.card img {
  display: block;
  border-radius: 50%;
  background: #dfe3e9;
}
.card p {
  font-weight: bold;
}
.avatar-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #dfe3e9;
}
.name-placeholder {
  width: 90px;
  border-radius: 4px;
  background: #dfe3e9;
}
hr {
  margin: 16px 0;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

مع `<ViewTransition>`، يُبقي React الهيكل الأولي (skeleton) ظاهرًا حتى 500 مللي ثانية أثناء تحميل الصورة، فيمكن كشف البطاقة وصورتها في مكانها بالفعل. وبدون `<ViewTransition>`، يتوقف Suspense عن عرض الهيكل الأولي بمجرد أن يُحَل الوعد (Promise). وإذا كانت الصورة لا تزال قيد التحميل، تظهر البطاقة أولًا ثم تظهر الصورة فجأة بعد ذلك.