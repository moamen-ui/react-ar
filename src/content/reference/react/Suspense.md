---
title: <Suspense>
---

<Intro>

يتيح لك `<Suspense>` عرض fallback إلى أن ينتهي تحميل الـ children الخاصة به.


```js
<Suspense fallback={<Loading />}>
  <SomeComponent />
</Suspense>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<Suspense>` {/*suspense*/}

#### الـ props {/*props*/}
* `children`: واجهة المستخدم الفعلية التي تنوي عمل render لها. إذا عمل `children` suspend أثناء الـ render، فسينتقل حد Suspense إلى عمل render لـ `fallback`.
* `fallback`: واجهة بديلة تُعرض بدل الواجهة الفعلية إذا لم يكتمل تحميلها. تُقبل أي عقدة (node) React صالحة، لكن عمليًا يكون الـ fallback عرضًا خفيفًا يشغل المكان، مثل مؤشر تحميل دوّار أو عنصر نائب هيكلي (skeleton). ينتقل Suspense تلقائيًا إلى `fallback` عندما يعمل `children` suspend، ويعود إلى `children` عندما تصبح البيانات جاهزة. وإذا عمل `fallback` نفسه suspend أثناء الـ render، فسيفعّل أقرب حد Suspense أب (parent) له.
* <ExperimentalBadge /> **اختياري** `defer`: قيمة منطقية (boolean). عندما تكون `true`، قد يعرض React الـ `fallback` أولًا ثم يعمل render أو stream لـ `children` لاحقًا، حتى لو لم يعمل أي شيء فيه suspend. استخدمها للمحتوى المكلف في الـ render. القيمة الافتراضية `false`.

#### محاذير {/*caveats*/}

- لا يكتشف Suspense متى تُجلب البيانات داخل Effect أو معالج حدث (event handler). ولا يُفعَّل إلا في [الحالات المذكورة أدناه.](#what-activates-a-suspense-boundary)
- لا يحتفظ React بأي حالة (state) لعمليات الـ render التي عمل الـ component فيها suspend قبل أن يتمكن من عمل mount للمرة الأولى. وعندما يكتمل تحميل الـ component، سيعيد React محاولة عمل render للشجرة (tree) التي حدث فيها suspend من الصفر.
- إذا كان Suspense يعرض محتوى للشجرة، ثم حدث suspend مرة أخرى، فسيُعرض `fallback` من جديد، ما لم يكن التحديث الذي تسبب في ذلك ناتجًا عن [`startTransition`](/reference/react/startTransition) أو [`useDeferredValue`](/reference/react/useDeferredValue).
- يُظهر React المحتوى الذي حدث فيه suspend مرة واحدة كحد أقصى كل 300ms، تُقاس من آخر إظهار. والحدود التي تصبح جاهزة خلال تلك المدة [تُظهَر معًا](/blog/2025/10/01/react-19-2#batching-suspense-boundaries-for-ssr) بدلًا من إظهارها واحدًا تلو الآخر.
- إذا احتاج React إلى إخفاء المحتوى المرئي بالفعل لأنه عمل suspend مرة أخرى، فسينظّف [الـ layout Effects](/reference/react/useLayoutEffect) في شجرة المحتوى. وعندما يصبح المحتوى جاهزًا للعرض مجددًا، سيشغّل React الـ layout Effects مرة أخرى. وهذا يضمن ألا تحاول الـ Effects التي تقيس تخطيط الـ DOM ذلك أثناء إخفاء المحتوى.
- يتضمن React تحسينات داخلية مثل *Streaming Server Rendering* و*Selective Hydration* متكاملة مع Suspense. اقرأ [نظرة معمارية عامة](https://github.com/reactwg/react-18/discussions/37) وشاهد [محاضرة تقنية](https://www.youtube.com/watch?v=pj5N-Khihgc) لمعرفة المزيد.

---

### ما الذي يفعّل حد Suspense {/*what-activates-a-suspense-boundary*/}

ينتظر حد Suspense حتى يصبح محتواه جاهزًا قبل أن يُظهره. وأي مما يلي يمنع الحد من إظهار محتواه:

- عمل lazy loading لشيفرة الـ component باستخدام [`lazy`](/reference/react/lazy).
- قراءة Promise باستخدام [`use`](/reference/react/use)، بما في ذلك البيانات التي تصل بالـ stream من [الـ Server Components](/reference/rsc/server-components) أو المحمَّلة عبر [إطار عمل (framework) يدعم Suspense](#suspense-enabled-frameworks).
- تحميل ورقة أنماط تُعرض باستخدام [`<link rel="stylesheet">` مع الـ prop `precedence`.](/reference/react-dom/components/link#special-rendering-behavior) يحجب React الحد إلى أن تُحمَّل ورقة الأنماط أو تنقضي مهلة زمنية معينة. [اطّلع على مثال أدناه.](#waiting-for-a-stylesheet-to-load)
- انتظار وصول HTML الخاص بحد كبير أثناء الـ streaming server rendering. إرسال HTML يستغرق وقتًا، لذا فإن الحد الذي يحتوي محتوى كافيًا يُفعَّل حتى لو لم يعمل أي شيء فيه suspend. ويُظهر React المحتوى كلما وصل HTML.
- تحميل الخطوط. لا ينتظر Suspense الخطوط افتراضيًا، لكن عندما يحرّك [`<ViewTransition>`](/reference/react/ViewTransition) إظهار حد ما، ينتظر React حتى 500 ms لتحميل الخطوط الجديدة، حتى لا يومض النص بخط بديل. [اطّلع على مثال أدناه.](#waiting-for-a-font-to-load)
- تحميل الصور. لا ينتظر Suspense الصور افتراضيًا، لكن عندما يحرّك [`<ViewTransition>`](/reference/react/ViewTransition) إظهار حد ما، ينتظر React حتى 500 ms لتحميل الصور المرئية قبل بدء الحركة. ويؤدي ضبط `loading="lazy"` أو إضافة معالج `onLoad` إلى استثناء صورة بعينها. [اطّلع على مثال أدناه.](#waiting-for-an-image-to-load)
- <ExperimentalBadge /> تنفيذ عمل الـ render المرتبط بالمعالج (CPU-bound) داخل حد [`<Suspense defer>`](#props).

<Note>

#### أطر العمل التي تدعم Suspense {/*suspense-enabled-frameworks*/}

يوفر *إطار العمل (framework) الذي يدعم Suspense* طريقة لقراءة البيانات في الـ component بحيث يُفعَّل أقرب حد Suspense. وتعتمد الطريقة الدقيقة لتحميل بياناتك على إطار العمل لديك، وستجد التفاصيل في توثيقه. وفي الخلفية، يحتفظ إطار العمل الذي يدعم Suspense بـ cache للـ Promises، ويستدعي [`use`](/reference/react/use) لعمل suspend على Promise.

ومن دون إطار عمل، يمكنك قراءة Promise باستخدام `use` مباشرةً، بشرط أن يكون الـ Promise [محفوظًا في cache بحيث يُعاد استخدام النسخة نفسها بين عمليات الـ render.](/reference/react/use#caching-promises-for-client-components)

</Note>

---

## الاستخدام {/*usage*/}

### عرض fallback أثناء تحميل المحتوى {/*displaying-a-fallback-while-content-is-loading*/}

يمكنك تغليف أي جزء من تطبيقك بحد Suspense:

```js [[1, 1, "<Loading />"], [2, 2, "<Albums />"]]
<Suspense fallback={<Loading />}>
  <Albums />
</Suspense>
```

سيعرض React <CodeStep step={1}>الـ fallback الخاص بالتحميل</CodeStep> إلى أن تُحمَّل كل الشيفرة والبيانات التي تحتاج إليها <CodeStep step={2}>الـ children</CodeStep>.

في المثال أدناه، يعمل الـ component `Albums` *suspend* أثناء جلب قائمة الألبومات. وإلى أن يصبح جاهزًا لعمل render، ينتقل أقرب حد Suspense في الأعلى إلى عرض الـ fallback، أي الـ component `Loading` الخاص بك. ثم عندما تُحمَّل البيانات، يخفي React الـ fallback `Loading` ويعمل render للـ component `Albums` مع بياناته.

<Sandpack>

```js src/App.js hidden
import { useState } from 'react';
import ArtistPage from './ArtistPage.js';

export default function App() {
  const [show, setShow] = useState(false);
  if (show) {
    return (
      <ArtistPage
        artist={{
          id: 'the-beatles',
          name: 'The Beatles',
        }}
      />
    );
  } else {
    return (
      <button onClick={() => setShow(true)}>
        Open The Beatles artist page
      </button>
    );
  }
}
```

```js src/ArtistPage.js active
import { Suspense } from 'react';
import Albums from './Albums.js';

export default function ArtistPage({ artist }) {
  return (
    <>
      <h1>{artist.name}</h1>
      <Suspense fallback={<Loading />}>
        <Albums artistId={artist.id} />
      </Suspense>
    </>
  );
}

function Loading() {
  return <h2>🌀 Loading...</h2>;
}
```

```js src/Albums.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Albums({ artistId }) {
  const albums = use(fetchData(`/${artistId}/albums`));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/the-beatles/albums') {
    return await getAlbums();
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 3000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];
}
```

</Sandpack>

في المقابل، الشيفرة التي تجلب البيانات خارج `use`، مثل داخل Effect، لا تفعّل الحد:

<Sandpack>

```js src/App.js hidden
import { useState } from 'react';
import ArtistPage from './ArtistPage.js';

export default function App() {
  const [show, setShow] = useState(false);
  if (show) {
    return (
      <ArtistPage
        artist={{
          id: 'the-beatles',
          name: 'The Beatles',
        }}
      />
    );
  } else {
    return (
      <button onClick={() => setShow(true)}>
        Open The Beatles artist page
      </button>
    );
  }
}
```

```js src/ArtistPage.js active
import { Suspense } from 'react';
import EffectAlbums from './EffectAlbums.js';

export default function ArtistPage({ artist }) {
  return (
    <>
      <h1>{artist.name}</h1>
      <Suspense fallback={<Loading />}>
        <EffectAlbums artistId={artist.id} />
      </Suspense>
    </>
  );
}

function Loading() {
  return <h2>🌀 Loading...</h2>;
}
```

```js src/EffectAlbums.js
import { useState, useEffect } from 'react';
import { fetchData } from './data.js';

export default function EffectAlbums({ artistId }) {
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    let active = true;
    fetchData(`/${artistId}/albums`).then(result => {
      if (active) {
        setAlbums(result);
      }
    });
    return () => {
      active = false;
    };
  }, [artistId]);

  // Suspense can't see this fetch, so its fallback never
  // shows. The list stays empty until the data arrives.
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/the-beatles/albums') {
    return await getAlbums();
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 3000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];
}
```

</Sandpack>

أثناء الـ streaming server rendering، يُفعَّل الحد أيضًا ما دام HTML الخاص به لا يزال يصل بالـ stream. ومع أي API خاص بالـ streaming server rendering، يرسل React [الـ shell](/reference/react-dom/server/renderToPipeableStream#specifying-what-goes-into-the-shell) مع `fallback` أولًا، ثم يعمل stream لـ HTML كل حد ويستبدل `fallback` الخاص به عند وصول ذلك المحتوى. اضغط "Render the page" لمشاهدة الصفحة وهي تصل بالـ stream:

<Sandpack>

```js src/App.js hidden
```

```html public/index.html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Streaming SSR</title>
</head>
<body>
  <button id="render">Render the page</button>
  <br /><br />
  <iframe id="container" style="width: 100%; height: 180px; border: 1px solid #aaa;"></iframe>
</body>
</html>
```

```js src/index.js
import { flushReadableStreamToFrame } from './demo-helpers.js';
import { Suspense, use } from 'react';
import { renderToReadableStream } from 'react-dom/server';

let posts = null;

function Posts() {
  const text = use(posts.promise);
  return <p>{text}</p>;
}

function ProfilePage() {
  return (
    <html>
      <body>
        <h1>Alice</h1>
        <p>Photographer and traveler.</p>
        <Suspense fallback={<p>⌛ Loading posts...</p>}>
          <Posts />
        </Suspense>
      </body>
    </html>
  );
}

async function main(frame) {
  posts = Promise.withResolvers();
  const stream = await renderToReadableStream(<ProfilePage />);

  // The posts resolve after the shell has streamed, so React
  // streams their HTML in and swaps out the fallback.
  setTimeout(() => {
    posts.resolve(
      'Just got back from two weeks along the coast. The drive ' +
      'was longer than expected, but every stop was worth it. ' +
      'A full write-up and more photos are coming soon.'
    );
  }, 1500);

  await flushReadableStreamToFrame(stream, frame);
}

document.getElementById('render').addEventListener('click', () => {
  main(document.getElementById('container'));
});
```

```js src/demo-helpers.js hidden
export async function flushReadableStreamToFrame(readable, frame) {
  const doc = frame.contentWindow.document;
  const decoder = new TextDecoder();
  const reader = readable.getReader();

  while (true) {
    const {done, value} = await reader.read();
    if (done) {
      break;
    }
    doc.write(decoder.decode(value, {stream: true}));
  }

  doc.write(decoder.decode());
  doc.close();
}
```

</Sandpack>

---

### إظهار المحتوى معًا دفعة واحدة {/*revealing-content-together-at-once*/}

افتراضيًا، تُعامَل الشجرة (tree) كلها داخل Suspense على أنها وحدة واحدة. فمثلًا، حتى لو عمل *واحد فقط* من هذه الـ components suspend بانتظار بيانات ما، فسيحل مؤشر التحميل محلها *كلها* معًا:

```js {2-5}
<Suspense fallback={<Loading />}>
  <Biography />
  <Panel>
    <Albums />
  </Panel>
</Suspense>
```

ثم، بعد أن تصبح كلها جاهزة للعرض، ستظهر كلها معًا دفعة واحدة.

في المثال أدناه، يجلب كلٌّ من `Biography` و`Albums` بعض البيانات. لكن بما أنهما مجمّعان تحت حد Suspense واحد، فإن هذه الـ components "تظهر فجأة" دائمًا معًا في الوقت نفسه.

<Sandpack>

```js src/App.js hidden
import { useState } from 'react';
import ArtistPage from './ArtistPage.js';

export default function App() {
  const [show, setShow] = useState(false);
  if (show) {
    return (
      <ArtistPage
        artist={{
          id: 'the-beatles',
          name: 'The Beatles',
        }}
      />
    );
  } else {
    return (
      <button onClick={() => setShow(true)}>
        Open The Beatles artist page
      </button>
    );
  }
}
```

```js src/ArtistPage.js active
import { Suspense } from 'react';
import Albums from './Albums.js';
import Biography from './Biography.js';
import Panel from './Panel.js';

export default function ArtistPage({ artist }) {
  return (
    <>
      <h1>{artist.name}</h1>
      <Suspense fallback={<Loading />}>
        <Biography artistId={artist.id} />
        <Panel>
          <Albums artistId={artist.id} />
        </Panel>
      </Suspense>
    </>
  );
}

function Loading() {
  return <h2>🌀 Loading...</h2>;
}
```

```js src/Panel.js
export default function Panel({ children }) {
  return (
    <section className="panel">
      {children}
    </section>
  );
}
```

```js src/Biography.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Biography({ artistId }) {
  const bio = use(fetchData(`/${artistId}/bio`));
  return (
    <section>
      <p className="bio">{bio}</p>
    </section>
  );
}
```

```js src/Albums.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Albums({ artistId }) {
  const albums = use(fetchData(`/${artistId}/albums`));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/the-beatles/albums') {
    return await getAlbums();
  } else if (url === '/the-beatles/bio') {
    return await getBio();
  } else {
    throw Error('Not implemented');
  }
}

async function getBio() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1500);
  });

  return `The Beatles were an English rock band,
    formed in Liverpool in 1960, that comprised
    John Lennon, Paul McCartney, George Harrison
    and Ringo Starr.`;
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 3000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];
}
```

```css
.bio { font-style: italic; }

.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}
```

</Sandpack>

ليس من الضروري أن تكون الـ components التي تحمّل البيانات أبناءً مباشرين (child) لحد Suspense. فمثلًا، يمكنك نقل `Biography` و`Albums` إلى component جديد `Details`. هذا لا يغيّر السلوك. فـ `Biography` و`Albums` يشتركان في أقرب حد Suspense أب (parent)، لذا يُنسَّق إظهارهما معًا.

```js {2,8-11}
<Suspense fallback={<Loading />}>
  <Details artistId={artist.id} />
</Suspense>

function Details({ artistId }) {
  return (
    <>
      <Biography artistId={artistId} />
      <Panel>
        <Albums artistId={artistId} />
      </Panel>
    </>
  );
}
```

---

### إظهار المحتوى المتداخل أثناء تحميله {/*revealing-nested-content-as-it-loads*/}

عندما يعمل component suspend، يعرض أقرب component Suspense أب (parent) الـ fallback. يتيح لك هذا وضع عدة components Suspense بعضها داخل بعض لإنشاء تسلسل تحميل. ويُملأ الـ fallback الخاص بكل حد Suspense عندما يتوفر المستوى التالي من المحتوى. فمثلًا، يمكنك إعطاء قائمة الألبومات fallback خاصًا بها:

```js {3,7}
<Suspense fallback={<BigSpinner />}>
  <Biography />
  <Suspense fallback={<AlbumsGlimmer />}>
    <Panel>
      <Albums />
    </Panel>
  </Suspense>
</Suspense>
```

بهذا التغيير، لا يحتاج عرض `Biography` إلى "انتظار" تحميل `Albums`.

سيكون التسلسل كالتالي:

1. إذا لم يُحمَّل `Biography` بعد، يُعرض `BigSpinner` بدلًا من منطقة المحتوى بأكملها.
2. بمجرد أن ينتهي `Biography` من التحميل، يُستبدل `BigSpinner` بالمحتوى.
3. إذا لم يُحمَّل `Albums` بعد، يُعرض `AlbumsGlimmer` بدلًا من `Albums` وأبيه `Panel`.
4. وأخيرًا، بمجرد أن ينتهي `Albums` من التحميل، يحل محل `AlbumsGlimmer`.

<Sandpack>

```js src/App.js hidden
import { useState } from 'react';
import ArtistPage from './ArtistPage.js';

export default function App() {
  const [show, setShow] = useState(false);
  if (show) {
    return (
      <ArtistPage
        artist={{
          id: 'the-beatles',
          name: 'The Beatles',
        }}
      />
    );
  } else {
    return (
      <button onClick={() => setShow(true)}>
        Open The Beatles artist page
      </button>
    );
  }
}
```

```js src/ArtistPage.js active
import { Suspense } from 'react';
import Albums from './Albums.js';
import Biography from './Biography.js';
import Panel from './Panel.js';

export default function ArtistPage({ artist }) {
  return (
    <>
      <h1>{artist.name}</h1>
      <Suspense fallback={<BigSpinner />}>
        <Biography artistId={artist.id} />
        <Suspense fallback={<AlbumsGlimmer />}>
          <Panel>
            <Albums artistId={artist.id} />
          </Panel>
        </Suspense>
      </Suspense>
    </>
  );
}

function BigSpinner() {
  return <h2>🌀 Loading...</h2>;
}

function AlbumsGlimmer() {
  return (
    <div className="glimmer-panel">
      <div className="glimmer-line" />
      <div className="glimmer-line" />
      <div className="glimmer-line" />
    </div>
  );
}
```

```js src/Panel.js
export default function Panel({ children }) {
  return (
    <section className="panel">
      {children}
    </section>
  );
}
```

```js src/Biography.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Biography({ artistId }) {
  const bio = use(fetchData(`/${artistId}/bio`));
  return (
    <section>
      <p className="bio">{bio}</p>
    </section>
  );
}
```

```js src/Albums.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Albums({ artistId }) {
  const albums = use(fetchData(`/${artistId}/albums`));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/the-beatles/albums') {
    return await getAlbums();
  } else if (url === '/the-beatles/bio') {
    return await getBio();
  } else {
    throw Error('Not implemented');
  }
}

async function getBio() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 500);
  });

  return `The Beatles were an English rock band,
    formed in Liverpool in 1960, that comprised
    John Lennon, Paul McCartney, George Harrison
    and Ringo Starr.`;
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 3000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];
}
```

```css
.bio { font-style: italic; }

.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-panel {
  border: 1px dashed #aaa;
  background: linear-gradient(90deg, rgba(221,221,221,1) 0%, rgba(255,255,255,1) 100%);
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-line {
  display: block;
  width: 60%;
  height: 20px;
  margin: 10px;
  border-radius: 4px;
  background: #f0f0f0;
}
```

</Sandpack>

تتيح لك حدود Suspense تحديد أي أجزاء من واجهتك يجب أن "تظهر فجأة" دائمًا معًا في الوقت نفسه، وأيها يجب أن تكشف المزيد من المحتوى تدريجيًا عبر سلسلة من حالات التحميل (loading state). ويمكنك إضافة حدود Suspense أو نقلها أو حذفها في أي مكان في الشجرة (tree) دون التأثير في سلوك بقية تطبيقك.

لا تضع حد Suspense حول كل component. ينبغي ألا تكون حدود Suspense أدق من تسلسل التحميل الذي تريد أن يمر به المستخدم. وإذا كنت تعمل مع مصمّم، فاسأله أين ينبغي وضع حالات التحميل، فمن المرجح أنه أدرجها بالفعل في مخططاته التصميمية.

---

### عرض محتوى قديم أثناء تحميل المحتوى الجديد {/*showing-stale-content-while-fresh-content-is-loading*/}

في هذا المثال، يعمل الـ component `SearchResults` suspend أثناء جلب نتائج البحث. اكتب `"a"`، وانتظر النتائج، ثم عدّلها إلى `"ab"`. ستُستبدل نتائج `"a"` بالـ fallback الخاص بالتحميل.

<Sandpack>

```js src/App.js
import { Suspense, useState } from 'react';
import SearchResults from './SearchResults.js';

export default function App() {
  const [query, setQuery] = useState('');
  return (
    <>
      <label>
        Search albums:
        <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <Suspense fallback={<h2>Loading...</h2>}>
        <SearchResults query={query} />
      </Suspense>
    </>
  );
}
```

```js src/SearchResults.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function SearchResults({ query }) {
  if (query === '') {
    return null;
  }
  const albums = use(fetchData(`/search?q=${query}`));
  if (albums.length === 0) {
    return <p>No matches for <i>"{query}"</i></p>;
  }
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/search?q=')) {
    return await getSearchResults(url.slice('/search?q='.length));
  } else {
    throw Error('Not implemented');
  }
}

async function getSearchResults(query) {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 500);
  });

  const allAlbums = [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];

  const lowerQuery = query.trim().toLowerCase();
  return allAlbums.filter(album => {
    const lowerTitle = album.title.toLowerCase();
    return (
      lowerTitle.startsWith(lowerQuery) ||
      lowerTitle.indexOf(' ' + lowerQuery) !== -1
    )
  });
}
```

```css
input { margin: 10px; }
```

</Sandpack>

نمط واجهة شائع بديل هو *تأجيل* تحديث القائمة والاستمرار في عرض النتائج السابقة إلى أن تصبح النتائج الجديدة جاهزة. يتيح لك الـ Hook [`useDeferredValue`](/reference/react/useDeferredValue) تمرير نسخة مؤجَّلة من الاستعلام إلى الأسفل:

```js {3,11}
export default function App() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  return (
    <>
      <label>
        Search albums:
        <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <Suspense fallback={<h2>Loading...</h2>}>
        <SearchResults query={deferredQuery} />
      </Suspense>
    </>
  );
}
```

ستُحدَّث قيمة `query` فورًا، فيعرض حقل الإدخال القيمة الجديدة. لكن `deferredQuery` سيحتفظ بقيمته السابقة إلى أن تُحمَّل البيانات، لذا سيعرض `SearchResults` النتائج القديمة لوقت قصير.

ولتوضيح ذلك أكثر للمستخدم، يمكنك إضافة إشارة بصرية عند عرض قائمة النتائج القديمة:

```js {2}
<div style={{
  opacity: query !== deferredQuery ? 0.5 : 1
}}>
  <SearchResults query={deferredQuery} />
</div>
```

أدخل `"a"` في المثال أدناه، وانتظر تحميل النتائج، ثم عدّل الحقل إلى `"ab"`. لاحظ أنك بدلًا من الـ fallback الخاص بـ Suspense، ترى الآن قائمة النتائج القديمة باهتة إلى أن تُحمَّل النتائج الجديدة:


<Sandpack>

```js src/App.js
import { Suspense, useState, useDeferredValue } from 'react';
import SearchResults from './SearchResults.js';

export default function App() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;
  return (
    <>
      <label>
        Search albums:
        <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <Suspense fallback={<h2>Loading...</h2>}>
        <div style={{ opacity: isStale ? 0.5 : 1 }}>
          <SearchResults query={deferredQuery} />
        </div>
      </Suspense>
    </>
  );
}
```

```js src/SearchResults.js hidden
import {use} from 'react';
import { fetchData } from './data.js';

export default function SearchResults({ query }) {
  if (query === '') {
    return null;
  }
  const albums = use(fetchData(`/search?q=${query}`));
  if (albums.length === 0) {
    return <p>No matches for <i>"{query}"</i></p>;
  }
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/search?q=')) {
    return await getSearchResults(url.slice('/search?q='.length));
  } else {
    throw Error('Not implemented');
  }
}

async function getSearchResults(query) {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 500);
  });

  const allAlbums = [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];

  const lowerQuery = query.trim().toLowerCase();
  return allAlbums.filter(album => {
    const lowerTitle = album.title.toLowerCase();
    return (
      lowerTitle.startsWith(lowerQuery) ||
      lowerTitle.indexOf(' ' + lowerQuery) !== -1
    )
  });
}
```

```css
input { margin: 10px; }
```

</Sandpack>

<Note>

تتيح لك كلٌّ من القيم المؤجَّلة و[الـ Transitions](#preventing-already-revealed-content-from-hiding) تجنب عرض الـ fallback الخاص بـ Suspense لصالح مؤشرات مضمّنة (inline). تُعلِّم الـ Transitions التحديث كله على أنه غير عاجل، ولذلك تستخدمها عادةً أطر العمل (framework) ومكتبات الـ router للتنقل. أما القيم المؤجَّلة فهي مفيدة غالبًا في شيفرة التطبيق حيث تريد تعليم جزء من الواجهة على أنه غير عاجل وجعله "يتأخر" عن بقية الواجهة.

</Note>

---

### منع المحتوى الذي أُظهر بالفعل من الاختفاء {/*preventing-already-revealed-content-from-hiding*/}

عندما يعمل component suspend، ينتقل أقرب حد Suspense أب (parent) إلى عرض الـ fallback. وقد يؤدي هذا إلى تجربة مستخدم مزعجة إذا كان يعرض بعض المحتوى بالفعل. جرّب الضغط على هذا الزر:

<Sandpack>

```js src/App.js
import { Suspense, useState } from 'react';
import IndexPage from './IndexPage.js';
import ArtistPage from './ArtistPage.js';
import Layout from './Layout.js';

export default function App() {
  return (
    <Suspense fallback={<BigSpinner />}>
      <Router />
    </Suspense>
  );
}

function Router() {
  const [page, setPage] = useState('/');

  function navigate(url) {
    setPage(url);
  }

  let content;
  if (page === '/') {
    content = (
      <IndexPage navigate={navigate} />
    );
  } else if (page === '/the-beatles') {
    content = (
      <ArtistPage
        artist={{
          id: 'the-beatles',
          name: 'The Beatles',
        }}
      />
    );
  }
  return (
    <Layout>
      {content}
    </Layout>
  );
}

function BigSpinner() {
  return <h2>🌀 Loading...</h2>;
}
```

```js src/Layout.js
export default function Layout({ children }) {
  return (
    <div className="layout">
      <section className="header">
        Music Browser
      </section>
      <main>
        {children}
      </main>
    </div>
  );
}
```

```js src/IndexPage.js
export default function IndexPage({ navigate }) {
  return (
    <button onClick={() => navigate('/the-beatles')}>
      Open The Beatles artist page
    </button>
  );
}
```

```js src/ArtistPage.js
import { Suspense } from 'react';
import Albums from './Albums.js';
import Biography from './Biography.js';
import Panel from './Panel.js';

export default function ArtistPage({ artist }) {
  return (
    <>
      <h1>{artist.name}</h1>
      <Biography artistId={artist.id} />
      <Suspense fallback={<AlbumsGlimmer />}>
        <Panel>
          <Albums artistId={artist.id} />
        </Panel>
      </Suspense>
    </>
  );
}

function AlbumsGlimmer() {
  return (
    <div className="glimmer-panel">
      <div className="glimmer-line" />
      <div className="glimmer-line" />
      <div className="glimmer-line" />
    </div>
  );
}
```

```js src/Albums.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Albums({ artistId }) {
  const albums = use(fetchData(`/${artistId}/albums`));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/Biography.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Biography({ artistId }) {
  const bio = use(fetchData(`/${artistId}/bio`));
  return (
    <section>
      <p className="bio">{bio}</p>
    </section>
  );
}
```

```js src/Panel.js
export default function Panel({ children }) {
  return (
    <section className="panel">
      {children}
    </section>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/the-beatles/albums') {
    return await getAlbums();
  } else if (url === '/the-beatles/bio') {
    return await getBio();
  } else {
    throw Error('Not implemented');
  }
}

async function getBio() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 500);
  });

  return `The Beatles were an English rock band,
    formed in Liverpool in 1960, that comprised
    John Lennon, Paul McCartney, George Harrison
    and Ringo Starr.`;
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 3000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];
}
```

```css
main {
  min-height: 200px;
  padding: 10px;
}

.layout {
  border: 1px solid black;
}

.header {
  background: #222;
  padding: 10px;
  text-align: center;
  color: white;
}

.bio { font-style: italic; }

.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-panel {
  border: 1px dashed #aaa;
  background: linear-gradient(90deg, rgba(221,221,221,1) 0%, rgba(255,255,255,1) 100%);
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-line {
  display: block;
  width: 60%;
  height: 20px;
  margin: 10px;
  border-radius: 4px;
  background: #f0f0f0;
}
```

</Sandpack>

عندما ضغطت على الزر، عرض الـ component `Router` الـ component `ArtistPage` بدلًا من `IndexPage`. وعمل أحد الـ components داخل `ArtistPage` suspend، فبدأ أقرب حد Suspense بعرض الـ fallback. وكان أقرب حد Suspense قريبًا من الجذر (root)، فاستُبدل تخطيط الموقع كله بـ `BigSpinner`.

لمنع ذلك، يمكنك تعليم تحديث حالة (state) التنقل على أنه *Transition* باستخدام [`startTransition`:](/reference/react/startTransition)

```js {5,7}
function Router() {
  const [page, setPage] = useState('/');

  function navigate(url) {
    startTransition(() => {
      setPage(url);
    });
  }
  // ...
```

يخبر هذا React أن انتقال الحالة غير عاجل، وأن الأفضل الاستمرار في عرض الصفحة السابقة بدلًا من إخفاء أي محتوى أُظهر بالفعل. والآن "ينتظر" النقر على الزر تحميل `Biography`:

<Sandpack>

```js src/App.js
import { Suspense, startTransition, useState } from 'react';
import IndexPage from './IndexPage.js';
import ArtistPage from './ArtistPage.js';
import Layout from './Layout.js';

export default function App() {
  return (
    <Suspense fallback={<BigSpinner />}>
      <Router />
    </Suspense>
  );
}

function Router() {
  const [page, setPage] = useState('/');

  function navigate(url) {
    startTransition(() => {
      setPage(url);
    });
  }

  let content;
  if (page === '/') {
    content = (
      <IndexPage navigate={navigate} />
    );
  } else if (page === '/the-beatles') {
    content = (
      <ArtistPage
        artist={{
          id: 'the-beatles',
          name: 'The Beatles',
        }}
      />
    );
  }
  return (
    <Layout>
      {content}
    </Layout>
  );
}

function BigSpinner() {
  return <h2>🌀 Loading...</h2>;
}
```

```js src/Layout.js
export default function Layout({ children }) {
  return (
    <div className="layout">
      <section className="header">
        Music Browser
      </section>
      <main>
        {children}
      </main>
    </div>
  );
}
```

```js src/IndexPage.js
export default function IndexPage({ navigate }) {
  return (
    <button onClick={() => navigate('/the-beatles')}>
      Open The Beatles artist page
    </button>
  );
}
```

```js src/ArtistPage.js
import { Suspense } from 'react';
import Albums from './Albums.js';
import Biography from './Biography.js';
import Panel from './Panel.js';

export default function ArtistPage({ artist }) {
  return (
    <>
      <h1>{artist.name}</h1>
      <Biography artistId={artist.id} />
      <Suspense fallback={<AlbumsGlimmer />}>
        <Panel>
          <Albums artistId={artist.id} />
        </Panel>
      </Suspense>
    </>
  );
}

function AlbumsGlimmer() {
  return (
    <div className="glimmer-panel">
      <div className="glimmer-line" />
      <div className="glimmer-line" />
      <div className="glimmer-line" />
    </div>
  );
}
```

```js src/Albums.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Albums({ artistId }) {
  const albums = use(fetchData(`/${artistId}/albums`));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/Biography.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Biography({ artistId }) {
  const bio = use(fetchData(`/${artistId}/bio`));
  return (
    <section>
      <p className="bio">{bio}</p>
    </section>
  );
}
```

```js src/Panel.js
export default function Panel({ children }) {
  return (
    <section className="panel">
      {children}
    </section>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/the-beatles/albums') {
    return await getAlbums();
  } else if (url === '/the-beatles/bio') {
    return await getBio();
  } else {
    throw Error('Not implemented');
  }
}

async function getBio() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 500);
  });

  return `The Beatles were an English rock band,
    formed in Liverpool in 1960, that comprised
    John Lennon, Paul McCartney, George Harrison
    and Ringo Starr.`;
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 3000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];
}
```

```css
main {
  min-height: 200px;
  padding: 10px;
}

.layout {
  border: 1px solid black;
}

.header {
  background: #222;
  padding: 10px;
  text-align: center;
  color: white;
}

.bio { font-style: italic; }

.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-panel {
  border: 1px dashed #aaa;
  background: linear-gradient(90deg, rgba(221,221,221,1) 0%, rgba(255,255,255,1) 100%);
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-line {
  display: block;
  width: 60%;
  height: 20px;
  margin: 10px;
  border-radius: 4px;
  background: #f0f0f0;
}
```

</Sandpack>

لا ينتظر الـ Transition تحميل *كل* المحتوى. بل ينتظر فقط بالقدر الكافي لتجنب إخفاء المحتوى الذي أُظهر بالفعل. فمثلًا، كان `Layout` الخاص بالموقع قد أُظهر بالفعل، لذا سيكون من السيئ إخفاؤه خلف مؤشر تحميل دوّار. أما حد `Suspense` المتداخل (nested) حول `Albums` فهو جديد، لذلك لا ينتظره الـ Transition.

<Note>

يُتوقع من الـ routers التي تدعم Suspense أن تغلّف تحديثات التنقل في Transitions افتراضيًا.

</Note>

---

### الإشارة إلى أن Transition يحدث {/*indicating-that-a-transition-is-happening*/}

في المثال أعلاه، بمجرد النقر على الزر لا توجد أي إشارة بصرية إلى أن تنقلًا قيد التنفيذ. ولإضافة مؤشر، يمكنك استبدال [`startTransition`](/reference/react/startTransition) بـ [`useTransition`](/reference/react/useTransition) الذي يعطيك قيمة منطقية (boolean) `isPending`. وفي المثال أدناه تُستخدم لتغيير تنسيق ترويسة الموقع أثناء حدوث الـ Transition:

<Sandpack>

```js src/App.js
import { Suspense, useState, useTransition } from 'react';
import IndexPage from './IndexPage.js';
import ArtistPage from './ArtistPage.js';
import Layout from './Layout.js';

export default function App() {
  return (
    <Suspense fallback={<BigSpinner />}>
      <Router />
    </Suspense>
  );
}

function Router() {
  const [page, setPage] = useState('/');
  const [isPending, startTransition] = useTransition();

  function navigate(url) {
    startTransition(() => {
      setPage(url);
    });
  }

  let content;
  if (page === '/') {
    content = (
      <IndexPage navigate={navigate} />
    );
  } else if (page === '/the-beatles') {
    content = (
      <ArtistPage
        artist={{
          id: 'the-beatles',
          name: 'The Beatles',
        }}
      />
    );
  }
  return (
    <Layout isPending={isPending}>
      {content}
    </Layout>
  );
}

function BigSpinner() {
  return <h2>🌀 Loading...</h2>;
}
```

```js src/Layout.js
export default function Layout({ children, isPending }) {
  return (
    <div className="layout">
      <section className="header" style={{
        opacity: isPending ? 0.7 : 1
      }}>
        Music Browser
      </section>
      <main>
        {children}
      </main>
    </div>
  );
}
```

```js src/IndexPage.js
export default function IndexPage({ navigate }) {
  return (
    <button onClick={() => navigate('/the-beatles')}>
      Open The Beatles artist page
    </button>
  );
}
```

```js src/ArtistPage.js
import { Suspense } from 'react';
import Albums from './Albums.js';
import Biography from './Biography.js';
import Panel from './Panel.js';

export default function ArtistPage({ artist }) {
  return (
    <>
      <h1>{artist.name}</h1>
      <Biography artistId={artist.id} />
      <Suspense fallback={<AlbumsGlimmer />}>
        <Panel>
          <Albums artistId={artist.id} />
        </Panel>
      </Suspense>
    </>
  );
}

function AlbumsGlimmer() {
  return (
    <div className="glimmer-panel">
      <div className="glimmer-line" />
      <div className="glimmer-line" />
      <div className="glimmer-line" />
    </div>
  );
}
```

```js src/Albums.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Albums({ artistId }) {
  const albums = use(fetchData(`/${artistId}/albums`));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/Biography.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Biography({ artistId }) {
  const bio = use(fetchData(`/${artistId}/bio`));
  return (
    <section>
      <p className="bio">{bio}</p>
    </section>
  );
}
```

```js src/Panel.js
export default function Panel({ children }) {
  return (
    <section className="panel">
      {children}
    </section>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/the-beatles/albums') {
    return await getAlbums();
  } else if (url === '/the-beatles/bio') {
    return await getBio();
  } else {
    throw Error('Not implemented');
  }
}

async function getBio() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 500);
  });

  return `The Beatles were an English rock band,
    formed in Liverpool in 1960, that comprised
    John Lennon, Paul McCartney, George Harrison
    and Ringo Starr.`;
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 3000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];
}
```

```css
main {
  min-height: 200px;
  padding: 10px;
}

.layout {
  border: 1px solid black;
}

.header {
  background: #222;
  padding: 10px;
  text-align: center;
  color: white;
}

.bio { font-style: italic; }

.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-panel {
  border: 1px dashed #aaa;
  background: linear-gradient(90deg, rgba(221,221,221,1) 0%, rgba(255,255,255,1) 100%);
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-line {
  display: block;
  width: 60%;
  height: 20px;
  margin: 10px;
  border-radius: 4px;
  background: #f0f0f0;
}
```

</Sandpack>

---

### إعادة ضبط حدود Suspense عند التنقل {/*resetting-suspense-boundaries-on-navigation*/}

أثناء الـ Transition، يتجنب React إخفاء المحتوى الذي أُظهر بالفعل. لكن عندما تتنقل إلى محتوى *مختلف*، مثل الملف الشخصي لمستخدم آخر، ستريد أن يعرض الحد الـ fallback بدلًا من المحتوى السابق. يمكنك التعبير عن ذلك باستخدام `key`:

```js
<ProfilePage key={queryParams.id} />
```

مع `key` مختلف، يعامل React الملفات الشخصية على أنها محتوى مختلف ويعيد ضبط حد Suspense أثناء التنقل. يمكن وضع `key` على الحد نفسه أو على component فوقه. وينبغي للـ routers المتكاملة مع Suspense أن تفعل ذلك تلقائيًا.

في المثال أدناه، يحمّل فتح صفحة الملف الشخصي الملف الأول. والضغط على "Bob" ينقلك إلى ملف شخصي مختلف، ويعيد `key` ضبط الحد، فيظهر الـ fallback بدلًا من نبذة المستخدم السابق. جرّب إزالة `key`: ستبقى النبذة السابقة ظاهرة أثناء تحميل التالية:

<Sandpack>

```js src/App.js hidden
import { useState } from 'react';
import ProfilePage from './ProfilePage.js';

export default function App() {
  const [show, setShow] = useState(false);
  if (show) {
    return <ProfilePage />;
  }
  return (
    <button onClick={() => setShow(true)}>
      Open profile page
    </button>
  );
}
```

```js src/ProfilePage.js active
import { Suspense, useState, startTransition } from 'react';
import Bio from './Bio.js';
import { fetchBio } from './data.js';

export default function ProfilePage() {
  const [user, setUser] = useState(() => ({
    id: 'alice',
    bioPromise: fetchBio('alice'),
  }));
  function navigate(id) {
    startTransition(() => {
      setUser({ id, bioPromise: fetchBio(id) });
    });
  }
  return (
    <>
      <button onClick={() => navigate('alice')}>
        Alice
      </button>
      <button onClick={() => navigate('bob')}>
        Bob
      </button>
      <Suspense key={user.id} fallback={<p>⌛ Loading profile...</p>}>
        <Bio bioPromise={user.bioPromise} />
      </Suspense>
    </>
  );
}
```

```js src/Bio.js
import { use } from 'react';

export default function Bio({ bioPromise }) {
  const bio = use(bioPromise);
  return <p>{bio}</p>;
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.

export async function fetchBio(userId) {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1500);
  });

  return userId === 'alice'
    ? 'Alice is a photographer and traveler.'
    : 'Bob collects vintage synthesizers.';
}
```

```css
button {
  margin-right: 8px;
}
```

</Sandpack>

---

### توفير fallback لأخطاء الخادم والمحتوى الخاص بالعميل فقط {/*providing-a-fallback-for-server-errors-and-client-only-content*/}

إذا استخدمت إحدى [الـ APIs الخاصة بالـ streaming server rendering](/reference/react-dom/server) (أو إطار عمل (framework) يعتمد عليها)، فسيستخدم React حدود `<Suspense>` لديك أيضًا لمعالجة الأخطاء على الخادم (server). فإذا رمى component خطأً على الخادم، فلن يلغي React الـ render على الخادم. بل سيبحث عن أقرب component `<Suspense>` فوقه ويضمّن الـ fallback الخاص به (مثل مؤشر تحميل دوّار) في HTML الذي يولّده الخادم. وسيرى المستخدم مؤشر التحميل في البداية.

وعلى العميل (client)، سيحاول React عمل render للـ component نفسه مرة أخرى. فإذا حدث فيه خطأ على العميل أيضًا، فسيرمي React الخطأ ويعرض أقرب [Error Boundary.](/reference/react/Component#static-getderivedstatefromerror) أما إذا لم يحدث خطأ على العميل، فلن يعرض React الخطأ للمستخدم لأن المحتوى عُرض في النهاية بنجاح.

يمكنك استخدام هذا لاستثناء بعض الـ components من الـ render على الخادم. للقيام بذلك، ارمِ خطأً في بيئة الخادم ثم غلّفها بحد `<Suspense>` لاستبدال HTML الخاص بها بـ fallbacks:

```js
<Suspense fallback={<Loading />}>
  <Chat />
</Suspense>

function Chat() {
  if (typeof window === 'undefined') {
    throw Error('Chat should only render on the client.');
  }
  // ...
}
```

سيتضمن HTML الذي يولّده الخادم مؤشر التحميل. وسيُستبدل بالـ component `Chat` على العميل.

---

### توفير fallback للمحتوى الخاص بالمتصفح فقط {/*providing-a-fallback-for-browser-only-content*/}

يمكن لحد Suspense أن يوفر fallback لـ component يعمل في المتصفح فقط. غلّف الـ component بـ `<Suspense>` واستدعِ [`use(browser())`](/reference/react/use#use-browser) بداخله.

اضغط **Reload** لترى الـ fallback الخاص بالتحميل في HTML الأولي. وبعد الـ hydration، يعرض React المسوّدة المحمَّلة من `localStorage`.

<Sandpack>

```js src/App.js active
import { Suspense, use, useState } from 'react';
import { browser } from 'react-dom';

function SavedDraft() {
  use(browser('The draft is stored in localStorage.'));
  const [draft, setDraft] = useState(
    () => localStorage.getItem('draft') ?? ''
  );

  function handleChange(event) {
    const nextDraft = event.target.value;
    setDraft(nextDraft);
    localStorage.setItem('draft', nextDraft);
  }

  return (
    <label>
      Draft:
      <textarea
        value={draft}
        onChange={handleChange}
        rows={4}
        cols={30}
      />
    </label>
  );
}

export default function App() {
  return (
    <>
      <h1>Saved draft</h1>
      <Suspense fallback={<p>Loading draft...</p>}>
        <SavedDraft />
      </Suspense>
    </>
  );
}
```

```js src/Document.js hidden
import App from './App.js';

export default function Document() {
  return (
    <html lang="en">
      <head>
        <title>Saved draft</title>
        <style>{`
          h1 { font-size: 24px; margin-top: 0; }
          label, textarea { display: block; }
          textarea { margin-top: 5px; }
        `}</style>
      </head>
      <body>
        <App />
      </body>
    </html>
  );
}
```

```js src/index.js hidden
import { hydrateRoot } from 'react-dom/client';
import { renderToReadableStream } from 'react-dom/server';
import Document from './Document.js';
import { flushReadableStreamToFrame } from './demo-helpers.js';
import './styles.css';

async function main(frame) {
  const stream = await renderToReadableStream(<Document />);
  await flushReadableStreamToFrame(stream, frame);

  // Wait so both the fallback and hydrated content are visible.
  await new Promise(resolve => setTimeout(resolve, 1200));
  hydrateRoot(frame.contentDocument, <Document />);
}

main(document.getElementById('preview'));
```

```js src/demo-helpers.js hidden
export async function flushReadableStreamToFrame(readable, frame) {
  const doc = frame.contentWindow.document;
  const decoder = new TextDecoder();
  const reader = readable.getReader();

  while (true) {
    const {done, value} = await reader.read();
    if (done) {
      break;
    }
    doc.write(decoder.decode(value, {stream: true}));
  }

  doc.write(decoder.decode());
  doc.close();
}
```

```html public/index.html hidden
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Browser-only rendering</title>
</head>
<body>
  <iframe id="preview" title="Rendered page"></iframe>
</body>
</html>
```

```css src/styles.css hidden
iframe {
  width: 100%;
  height: 160px;
  border: 0;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

</Sandpack>

أثناء الـ server rendering، يضمّن React الـ fallback الخاص بحد Suspense في HTML. وفي المتصفح، يستبدل React الـ fallback بالمسوّدة المحفوظة.

---

### انتظار تحميل ورقة أنماط {/*waiting-for-a-stylesheet-to-load*/}

ورقة الأنماط التي تُعرض باستخدام [`<link rel="stylesheet">` مع الـ prop `precedence`](/reference/react-dom/components/link#special-rendering-behavior) تحجب حد Suspense إلى أن تُحمَّل أو تنقضي مهلة زمنية معينة، كي لا يظهر المحتوى بلا تنسيق.

في المثال أدناه، يعرض الـ component `Card` ورقة أنماط مع `precedence`. اضغط "Show card": يعرض React الـ fallback إلى أن تُحمَّل ورقة الأنماط، ثم يُظهر البطاقة مع تطبيق أنماطها.

وللمقارنة، ينفّذ الزر الثاني التحديث نفسه دون React، في مستند منفصل. لا شيء ينتظر ورقة الأنماط، فيظهر نص البطاقة أولًا بخط بديل ثم يتبدّل:

<Sandpack>

```js
import { Suspense, useState, startTransition } from 'react';
import { freshStylesheetUrl } from './styles.js';
import VanillaCard from './VanillaCard.js';

function Card({ href }) {
  return (
    <>
      <link rel="stylesheet" href={href} precedence="default" />
      <div className="fancy-card">This card uses a font from the stylesheet.</div>
    </>
  );
}

export default function App() {
  const [href, setHref] = useState(null);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setHref(freshStylesheetUrl());
          });
        }}>
        Show card
      </button>
      {href && (
        <Suspense fallback={<p>⌛ Loading styles...</p>}>
          <Card href={href} />
        </Suspense>
      )}
      <hr />
      <VanillaCard />
    </>
  );
}
```

```js src/VanillaCard.js
import { useRef } from 'react';
import { freshStylesheetUrl } from './styles.js';

export default function VanillaCard() {
  const ref = useRef(null);
  function show() {
    const doc = ref.current.contentWindow.document;
    doc.open();
    doc.write(`
      <style>
        body { margin: 0; }
        .fancy-card {
          padding: 20px;
          border-radius: 8px;
          color: white;
          font-family: 'Caveat', sans-serif;
          font-size: 24px;
          background: linear-gradient(135deg, #087ea4, #2b3491);
        }
      </style>
      <div class="fancy-card">This card uses a font from the stylesheet.</div>
      <link rel="stylesheet" href="${freshStylesheetUrl()}">
    `);
    doc.close();
  }
  return (
    <>
      <button onClick={show}>Show card (without React)</button>
      <iframe ref={ref} title="Vanilla card" className="vanilla-frame" />
    </>
  );
}
```

```js src/styles.js hidden
// Add a unique parameter so the stylesheet isn't cached,
// and every run shows the loading state.
export function freshStylesheetUrl() {
  return (
    'https://fonts.googleapis.com/css2?family=Caveat&display=swap' +
    '&t=' +
    Date.now()
  );
}
```

```css
#root {
  min-height: 300px;
}
button {
  margin-right: 8px;
}
hr {
  margin: 16px 0;
}
.fancy-card {
  margin-top: 1em;
  padding: 20px;
  border-radius: 8px;
  color: white;
  font-family: 'Caveat', sans-serif;
  font-size: 24px;
  background: linear-gradient(135deg, #087ea4, #2b3491);
}
.vanilla-frame {
  display: block;
  margin-top: 1em;
  border: none;
  width: 100%;
  height: 90px;
}
```

</Sandpack>

---

### تحريك محتوى Suspense {/*animating-from-suspense-content*/}

يعمل Suspense مع [`<ViewTransition>`](/reference/react/ViewTransition) لتحريك التبديل من الـ fallback إلى المحتوى. غلّف الحد بـ `<ViewTransition>`، فيعامل React التبديل على أنه تحديث، ويمزج تدريجيًا (cross-fade) بين الـ fallback والمحتوى افتراضيًا:

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}

export function VideoPlaceholder() {
  const video = {image: 'loading'};
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title loading" />
          <div className="video-description loading" />
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition, Suspense} from 'react';
import {Video, VideoPlaceholder} from './Video';
import {useLazyVideoData} from './data';

function LazyVideo() {
  const video = useLazyVideoData();
  return <Video video={video} />;
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>
      {showItem ? (
        <ViewTransition>
          <Suspense fallback={<VideoPlaceholder />}>
            <LazyVideo />
          </Suspense>
        </ViewTransition>
      ) : null}
    </>
  );
}
```

```js src/data.js hidden
import {use} from 'react';

let cache = null;

function fetchVideo() {
  if (!cache) {
    cache = new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: '1',
          title: 'First video',
          description: 'Video description',
          image: 'blue',
        });
      }, 1000);
    });
  }
  return cache;
}

export function useLazyVideoData() {
  return use(fetchVideo());
}
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.loading {
  background-image: linear-gradient(
    90deg,
    rgba(173, 216, 230, 0.3) 25%,
    rgba(135, 206, 250, 0.5) 50%,
    rgba(173, 216, 230, 0.3) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-title.loading {
  height: 20px;
  width: 80px;
  border-radius: 0.5rem;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
  border-radius: 0.5rem;
}
.video-description.loading {
  height: 15px;
  width: 100px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

<Note>

يحدد موضع `<ViewTransition>` بالنسبة إلى الحد ما إذا كان الـ fallback والمحتوى سيمتزجان تدريجيًا بوصفهما تحديثًا واحدًا، أم سيتحركان بحركتَي خروج ودخول منفصلتين. ويمكنك أيضًا [تخصيص الحركة](/reference/react/ViewTransition#customizing-animations) باستخدام أصناف (class) View Transition.

[اعرف المزيد عن تحريك محتوى Suspense.](/reference/react/ViewTransition#animating-from-suspense-content)

</Note>

---

### انتظار تحميل خط {/*waiting-for-a-font-to-load*/}

عندما يحرّك [`<ViewTransition>`](/reference/react/ViewTransition) إظهار حد Suspense، ينتظر React حتى 500 ms للخطوط الجديدة التي يُدخلها المحتوى، حتى لا يومض النص بخط بديل. يحدث هذا فقط أثناء تحديث `<ViewTransition>`.

في المثال أدناه، حد Suspense مغلَّف بـ `<ViewTransition>`، ويعمل الـ component `Quote` suspend أثناء تحميل بياناته. ويؤدي عمل render للاقتباس إلى تحميل ورقة أنماط تُدخل الخط. يُبقي React الـ fallback ظاهرًا أثناء تحميل ورقة الأنماط والخط. وإذا حُمّل الخط ضمن مهلة 500 ms، فسيظهر الاقتباس بخطه مباشرةً.

وللمقارنة، ينفّذ الزر الثاني التحديث نفسه دون React. لا شيء ينتظر الخط، فيظهر النص أولًا بخط بديل ثم يتبدّل:

<Sandpack>

```js
import {
  ViewTransition,
  Suspense,
  use,
  useState,
  startTransition,
} from 'react';
import { fetchQuote } from './data.js';
import {
  freshFontUrl,
  freshStylesheetUrl,
} from './font.js';
import VanillaQuote from './VanillaQuote.js';

function Quote({ stylesheet }) {
  const quote = use(fetchQuote());
  return (
    <>
      <link
        rel="stylesheet"
        href={stylesheet}
        precedence="default"
      />
      <p className="quote fancy">{quote}</p>
    </>
  );
}

export default function App() {
  const [stylesheet, setStylesheet] = useState(null);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setStylesheet(freshStylesheetUrl());
          });
        }}>
        Show quote
      </button>
      {stylesheet && (
        <ViewTransition>
          <Suspense fallback={<p className="quote">⌛ Loading quote...</p>}>
            <Quote stylesheet={stylesheet} />
          </Suspense>
        </ViewTransition>
      )}
      <hr />
      <VanillaQuote />
    </>
  );
}
```

```js src/VanillaQuote.js
import { useRef } from 'react';
import { freshFontUrl } from './font.js';

export default function VanillaQuote() {
  const ref = useRef(null);
  function show() {
    const style = document.createElement('style');
    style.textContent = `@font-face {
      font-family: 'VanillaFancy';
      src: url(${freshFontUrl()}) format('woff2');
      font-display: swap;
    }`;
    document.head.appendChild(style);
    ref.current.innerHTML = `<p class="quote vanilla-fancy">The best way to predict the future is to invent it.</p>`;
  }
  return (
    <>
      <button onClick={show}>Show quote (without React)</button>
      <div ref={ref} />
    </>
  );
}
```

```js src/font.js hidden
export function freshStylesheetUrl() {
  // Add a unique parameter so the stylesheet isn't cached.
  return (
    'https://fonts.googleapis.com/css2?family=Caveat&display=swap' +
    '&t=' +
    Date.now()
  );
}

export function freshFontUrl() {
  // Add a unique parameter so the font isn't cached.
  return (
    'https://fonts.gstatic.com/s/caveat/v23/WnznHAc5bAfYB2QRah7pcpNvOx-pjfJ9eIWpYT5Kmgq3sw.woff2' +
    '?t=' +
    Date.now()
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = null;

export function fetchQuote() {
  if (!cache) {
    cache = new Promise((resolve) => {
      // Add a fake delay to make waiting noticeable.
      setTimeout(() => {
        resolve(
          'The best way to predict the future is to invent it.'
        );
      }, 500);
    });
  }
  return cache;
}
```

```css
#root {
  min-height: 260px;
}
.quote {
  font-size: 20px;
  margin-top: 1em;
}
.fancy {
  font-family: 'Caveat', sans-serif;
}
.vanilla-fancy {
  font-family: 'VanillaFancy', sans-serif;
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

---

### انتظار تحميل صورة {/*waiting-for-an-image-to-load*/}

عندما يُظهر حد Suspense محتوى داخل [`<ViewTransition>`](/reference/react/ViewTransition)، ينتظر React حتى 500 ms لتحميل الصور المرئية قبل بدء الحركة. ويؤدي ضبط `loading="lazy"` أو إضافة معالج `onLoad` إلى استثناء الصورة.

قارن بين الحد نفسه داخل `<ViewTransition>` وخارجه. في الداخل، يُبقي React هيكل الملف الشخصي (skeleton) ظاهرًا لمدة تصل إلى 500 ms أثناء تحميل الصورة، فيمكن إظهار البطاقة وصورتها في مكانها بالفعل. وفي الخارج، يتوقف Suspense عن عرض الهيكل بمجرد أن يُحَلّ الـ Promise. فإذا كانت الصورة لا تزال تُحمَّل، فستظهر البطاقة أولًا ثم تظهر الصورة فجأة بعد ذلك:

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

---

### تنسيق الخطوط والصور وأوراق الأنماط {/*coordinating-fonts-images-and-stylesheets*/}

يمكن لحد Suspense انتظار البيانات وأوراق الأنماط والخطوط والصور في آنٍ واحد. ولا يحدث انتظار الخطوط والصور إلا أثناء تحديث [`<ViewTransition>`](/reference/react/ViewTransition). في المثال أدناه، يعمل الـ component `ProfileCard` suspend أثناء تحميل بياناته، ويعرض ورقة أنماط مع `precedence`، ونصًا بخط جديد، وصورة شخصية. يُبقي React الهيكل (skeleton) ظاهرًا أثناء تحميل البيانات وورقة الأنماط. ثم ينتظر إظهار `<ViewTransition>` الخط والصورة، فتظهر البطاقة مكتملة.

وللمقارنة، تحمّل النسخة التي لا تستخدم React البيانات نفسها وتُظهر كيف يصل كل مورد في توقيته الخاص:

<Sandpack>

```js
import { ViewTransition, Suspense, use, useState, startTransition } from 'react';
import { fetchQuote } from './data.js';
import { freshStylesheetUrl, freshImageUrl } from './resources.js';
import VanillaProfileCard from './VanillaProfileCard.js';

function ProfileCard({ resources }) {
  const quote = use(resources.quotePromise);
  return (
    <>
      <link rel="stylesheet" href={resources.stylesheet} precedence="default" />
      <div className="profile-card">
        <img src={resources.image} alt="" width={80} height={80} />
        <div>
          <p className="name">Jack Pope</p>
          <p className="bio">{quote}</p>
        </div>
      </div>
    </>
  );
}

function ProfileCardPlaceholder() {
  return (
    <div className="profile-card">
      <div className="avatar-placeholder" />
      <div>
        <p className="name name-placeholder">&nbsp;</p>
        <p className="bio bio-placeholder">&nbsp;</p>
      </div>
    </div>
  );
}

export default function App() {
  const [resources, setResources] = useState(null);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setResources({
              quotePromise: fetchQuote(),
              stylesheet: freshStylesheetUrl(),
              image: freshImageUrl(),
            });
          });
        }}>
        Show profile
      </button>
      {resources && (
        <ViewTransition>
          <Suspense fallback={<ProfileCardPlaceholder />}>
            <ProfileCard resources={resources} />
          </Suspense>
        </ViewTransition>
      )}
      <hr />
      <VanillaProfileCard />
    </>
  );
}
```

```js src/VanillaProfileCard.js
import { useRef } from 'react';
import { fetchQuote } from './data.js';
import { freshStylesheetUrl, freshImageUrl } from './resources.js';

export default function VanillaProfileCard() {
  const ref = useRef(null);
  async function show() {
    const doc = ref.current.contentWindow.document;
    doc.open();
    doc.write(`
      <style>
        body { margin: 0; font-family: sans-serif; }
        .profile-card { display: flex; gap: 12px; align-items: center; }
        .profile-card img { border-radius: 50%; background: #dfe3e9; }
        .name { margin: 0 0 4px; font-family: 'Caveat', sans-serif; font-size: 22px; line-height: 28px; font-weight: bold; }
        .bio { margin: 0; font-family: 'Caveat', sans-serif; font-size: 20px; line-height: 26px; }
        .avatar-placeholder { width: 80px; height: 80px; border-radius: 50%; background: #dfe3e9; }
        .name-placeholder, .bio-placeholder { border-radius: 4px; background: #dfe3e9; color: transparent; }
        .name-placeholder { width: 90px; }
        .bio-placeholder { width: 220px; height: 52px; }
      </style>
      <div class="profile-card">
        <div class="avatar-placeholder"></div>
        <div>
          <p class="name name-placeholder">&nbsp;</p>
          <p class="bio bio-placeholder">&nbsp;</p>
        </div>
      </div>
    `);
    doc.close();

    const quote = await fetchQuote();
    doc.body.innerHTML = `
      <div class="profile-card">
        <img src="${freshImageUrl()}" alt="" width="80" height="80" />
        <div>
          <p class="name">Jack Pope</p>
          <p class="bio">${quote}</p>
        </div>
      </div>`;
    const stylesheet = doc.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = freshStylesheetUrl();
    doc.head.appendChild(stylesheet);
  }
  return (
    <>
      <button onClick={show}>Show profile (without React)</button>
      <iframe ref={ref} title="Vanilla profile card" className="vanilla-frame" />
    </>
  );
}
```

```js src/resources.js hidden
// Add a unique parameter so the resources aren't cached,
// and every run shows the loading state.
export function freshStylesheetUrl() {
  return (
    'https://fonts.googleapis.com/css2?family=Caveat&display=swap' +
    '&t=' +
    Date.now()
  );
}

export function freshImageUrl() {
  return 'https://react.dev/images/team/jack-pope.jpg?t=' + Date.now();
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.

export async function fetchQuote() {
  // Add a fake delay to make waiting noticeable.
  await new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
  return 'The best way to predict the future is to invent it.';
}
```

```css
#root {
  min-height: 320px;
}
button {
  margin-right: 8px;
}
hr {
  margin: 16px 0;
}
.profile-card {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 1em;
}
.profile-card img {
  border-radius: 50%;
  background: #dfe3e9;
}
.name {
  margin: 0 0 4px;
  font-family: 'Caveat', sans-serif;
  font-size: 22px;
  line-height: 28px;
  font-weight: bold;
}
.bio {
  margin: 0;
  font-family: 'Caveat', sans-serif;
  font-size: 20px;
  line-height: 26px;
}
.profile-card img {
  display: block;
}
.avatar-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #dfe3e9;
}
.name-placeholder,
.bio-placeholder {
  border-radius: 4px;
  background: #dfe3e9;
  color: transparent;
}
.name-placeholder {
  width: 90px;
}
.bio-placeholder {
  width: 220px;
  height: 52px;
}
.vanilla-frame {
  display: block;
  margin-top: 1em;
  border: none;
  width: 100%;
  height: 110px;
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

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### كيف أمنع استبدال الواجهة بـ fallback أثناء تحديث؟ {/*preventing-unwanted-fallbacks*/}

استبدال واجهة مرئية بـ fallback يُنتج تجربة مستخدم مزعجة. قد يحدث هذا عندما يتسبب تحديث في أن يعمل component suspend، بينما يعرض أقرب حد Suspense محتوى للمستخدم بالفعل.

لمنع حدوث ذلك، [علّم التحديث على أنه غير عاجل باستخدام `startTransition`](#preventing-already-revealed-content-from-hiding). أثناء الـ Transition، سينتظر React إلى أن تُحمَّل بيانات كافية لمنع ظهور fallback غير مرغوب فيه:

```js {2-3,5}
function handleNextPageClick() {
  // If this update suspends, don't hide the already displayed content
  startTransition(() => {
    setCurrentPage(currentPage + 1);
  });
}
```

سيتجنب هذا إخفاء المحتوى الموجود. لكن أي حدود `Suspense` جديدة يعمل React لها render ستظل تعرض الـ fallbacks فورًا، لتجنب حجب الواجهة ولتتيح للمستخدم رؤية المحتوى كلما توفر.

**لن يمنع React الـ fallbacks غير المرغوب فيها إلا أثناء التحديثات غير العاجلة**. ولن يؤخر الـ render إذا كان ناتجًا عن تحديث عاجل. عليك تفعيل ذلك صراحةً باستخدام API مثل [`startTransition`](/reference/react/startTransition) أو [`useDeferredValue`](/reference/react/useDeferredValue).

إذا كان الـ router لديك متكاملًا مع Suspense، فيجب أن يغلّف تحديثاته في [`startTransition`](/reference/react/startTransition) تلقائيًا.
