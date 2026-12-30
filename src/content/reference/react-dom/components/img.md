---
title: "<img>"
---

<Intro>

يتيح لك [الـ component المدمج في المتصفح `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img) تضمين صورة.

```js
<img src="photo.jpg" alt="A person walking through a park" />
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<img>` {/*img*/}

لعرض صورة، اعرض [الـ component المدمج في المتصفح `<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img).

```js
<img src="photo.jpg" alt="A person walking through a park" />
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<img>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

* `alt`: سلسلة نصية (string). تحدد نصًا بديلًا للصورة. استخدم سلسلة فارغة للصورة الزخرفية البحتة.
* `crossOrigin`: سلسلة نصية. تحدد [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المستخدمة عند جلب الصورة. القيم الممكنة هي `anonymous` و`use-credentials`.
* `decoding`: سلسلة نصية. تقترح ما إذا كان على المتصفح أن ينتظر فك ترميز الصورة قبل عرض المحتوى الآخر. القيم الممكنة هي `async` و`sync` و`auto` (الافتراضية).
* `fetchPriority`: سلسلة نصية. تقترح أولوية نسبية لجلب الصورة. القيم الممكنة هي `high` و`low` و`auto` (الافتراضية). أثناء server rendering، يمنع `fetchPriority="low"` أيضًا React من [الـ preload التلقائي للصورة.](#controlling-image-preloading-during-server-rendering)
* `height`: رقم أو سلسلة نصية. تحدد الارتفاع المعروض للصورة.
* `loading`: سلسلة نصية. تحدد ما إذا كان على المتصفح تأجيل تحميل الصورة حتى تقترب من منفذ العرض (viewport). القيم الممكنة هي `eager` (الافتراضية) و`lazy`. ضبط `loading="lazy"` يمنع React من [الـ preload التلقائي للصورة.](#controlling-image-preloading-during-server-rendering)
* `onError`: دالة (function) [معالج الحدث (event handler)](/reference/react-dom/components/common#event-handler). تُطلق عندما يفشل تحميل الصورة.
* `onLoad`: دالة [معالج الحدث](/reference/react-dom/components/common#event-handler). تُطلق عندما ينتهي تحميل الصورة. تمرير `onLoad` يمنع React من [انتظار الصورة أثناء تحديث View Transition الذي يحدث عبر client rendering.](#waiting-for-an-image-during-a-view-transition)
* `referrerPolicy`: سلسلة نصية. تحدد [معلومات المُحيل (referrer)](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img#referrerpolicy) التي تُرسَل عند جلب الصورة.
* `sizes`: سلسلة نصية. تحدد أحجام الصورة لتخطيطات الصفحة المختلفة. تُستخدم مع `srcSet`.
* `src`: سلسلة نصية. تحدد عنوان URL للصورة.
* `srcSet`: سلسلة نصية. تحدد مصدرًا مرشحًا واحدًا أو أكثر للصورة ليختار المتصفح من بينها.
* `useMap`: سلسلة نصية. تربط الصورة بـ [خريطة صور من جهة العميل (client)](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/map).
* `width`: رقم أو سلسلة نصية. تحدد العرض المعروض للصورة.

#### محاذير {/*caveats*/}

* لا تمرر سلسلة فارغة (string) إلى `src`. فقد يتسبب ذلك في أن يطلب المتصفح الصفحة الحالية مرة أخرى. يحذّر React أثناء التطوير ويحذف السمة (attribute). ولعدم عرض أي صورة، احذف `<img>` أو مرر `null` إلى `src`.
* لا يمكن أن يحتوي `<img>` على children ولا أن يستخدم `dangerouslySetInnerHTML`. يرمي React خطأً إذا مررت أيًّا منهما.
* لا يمنع `fetchPriority="low"` React من انتظار تحميل الصورة أثناء تحديث View Transition الذي يحدث عبر client rendering. استخدم `loading="lazy"` أو معالج `onLoad` لتعطيل هذا السلوك.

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

### التحكم في preload الصور أثناء server rendering {/*controlling-image-preloading-during-server-rendering*/}

أثناء server rendering، يولّد React تلقائيًا تلميح preload لـ `<img>` افتراضيًا. قد يتيح ذلك للمتصفح أن يبدأ جلب الصورة قبل أن يصادف `<img>` في HTML الناتج.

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

في هذا المثال، يولّد React تلميح preload لـ `hero.jpg` فقط. وبحسب الـ API الخاص بالخادم (server) أو إطار العمل (framework)، قد يعرض React ما يعادل هذا العنصر (element):

```html
<link rel="preload" as="image" href="hero.jpg" />
```

وقد يوفر React التلميح نفسه بدلًا من ذلك في ترويسة الاستجابة (response) `Link`. أما الصورتان الأخريان فتحتفظان بالـ props `loading` و`fetchPriority` في HTML الناتج، لكن React لا يولّد لهما تلميحات preload. يطلب الـ prop `loading="lazy"` من المتصفح تأجيل تحميل الصورة حتى تقترب من منفذ العرض. أما الـ prop `fetchPriority="low"` فيسمح للصورة بالتحميل فورًا، لكنه يخبر المتصفح بجلبها بأولوية أقل.

كما لا يعمل React preload للصورة تلقائيًا عندما تكون داخل عنصر `<picture>` أو `<noscript>`، أو عندما يكون `src` أو `srcSet` عنوان بيانات (data URL).

إذا عرضت صورة عبر إطار عمل أو مكتبة من الـ components، فراجع وثائقها لمعرفة السلوك الافتراضي. فـ React يقرر ما إذا كان سيولّد preload تلقائيًا بناءً على الـ props الخاصة بـ `<img>` الأساسي. فمثلًا، قد يضيف الـ component الخاص بالصور `loading="lazy"` افتراضيًا ويوفر خيارًا منفصلًا لعمل preload صريح لصور مختارة.

لإنشاء تلميح preload صريح، استدعِ [`preload`](/reference/react-dom/preload).

---

### انتظار صورة أثناء View Transition {/*waiting-for-an-image-during-a-view-transition*/}

أثناء تحديث [`<ViewTransition>`](/reference/react/ViewTransition)، ينتظر React حتى 500 مللي ثانية لتحميل الصور المرئية قبل بدء الرسم المتحرك. ويشمل ذلك عناصر `<img>` المعروضة حديثًا والصور الموجودة التي يتغير `src` أو `srcSet` لها. ضبط `loading="lazy"` أو إضافة معالج `onLoad` يستثني الصورة من هذا السلوك.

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

مع `<ViewTransition>`، يُبقي React الهيكل الأولي (skeleton) ظاهرًا حتى 500 مللي ثانية أثناء تحميل الصورة، فيمكن كشف البطاقة وصورتها في مكانها بالفعل. وبدون `<ViewTransition>`، يتوقف Suspense عن عرض الهيكل الأولي بمجرد أن يُحَل الـ Promise. وإذا كانت الصورة لا تزال قيد التحميل، تظهر البطاقة أولًا ثم تظهر الصورة فجأة بعد ذلك.
