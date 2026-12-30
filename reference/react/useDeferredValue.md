---
title: useDeferredValue
---

<Intro>

`useDeferredValue` هو Hook في React يتيح لك تأجيل تحديث جزء من واجهة المستخدم.

```js
const deferredValue = useDeferredValue(value)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useDeferredValue(value, initialValue?)` {/*usedeferredvalue*/}

استدعِ `useDeferredValue` في المستوى الأعلى من الـ component للحصول على نسخة مؤجَّلة من القيمة.

```js
import { useState, useDeferredValue } from 'react';

function SearchPage() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  // ...
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `value`: القيمة التي تريد تأجيلها. يمكن أن تكون من أي نوع (type).
* **اختياري** `initialValue`: قيمة تُستخدم أثناء الـ render الأول للـ component. إذا حذفت هذا الخيار، فلن يؤجّل `useDeferredValue` شيئًا أثناء الـ render الأول، لأنه لا توجد نسخة سابقة من `value` يمكنه عمل render لها بدلًا منها.


#### القيمة المُرجعة {/*returns*/}

- `currentValue`: أثناء الـ render الأول، تكون القيمة المؤجَّلة المُرجعة هي `initialValue`، أو القيمة نفسها التي مرّرتها. وأثناء التحديثات، يحاول React أولًا عمل re-render بالقيمة القديمة (فيُرجع القيمة القديمة)، ثم يحاول عمل re-render آخر في الخلفية بالقيمة الجديدة (فيُرجع القيمة المحدَّثة).

#### محاذير {/*caveats*/}

- عندما يكون التحديث داخل Transition، يُرجع `useDeferredValue` دائمًا القيمة الجديدة `value` ولا ينشئ render مؤجَّلًا، لأن التحديث مؤجَّل أصلًا.

- يجب أن تكون القيم التي تمرّرها إلى `useDeferredValue` إما قيمًا أولية (primitive) مثل السلاسل النصية (string) والأرقام، وإما كائنات (object) أُنشئت خارج الـ render. إذا أنشأت كائنًا جديدًا أثناء الـ render ومرّرته فورًا إلى `useDeferredValue`، فسيكون مختلفًا في كل render، مما يسبب re-renders غير ضرورية في الخلفية.

- عندما يتلقى `useDeferredValue` قيمة مختلفة (بالمقارنة باستخدام [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is))، فإنه إضافةً إلى الـ render الحالي (الذي ما زال يستخدم القيمة السابقة) يجدول re-render في الخلفية بالقيمة الجديدة. والـ re-render في الخلفية قابل للمقاطعة: فإذا حدث تحديث آخر لـ`value`، يعيد React عمل الـ re-render في الخلفية من البداية. فمثلًا، إذا كان المستخدم يكتب في حقل إدخال بسرعة تفوق سرعة عمل re-render لمخطط بياني يتلقى قيمته المؤجَّلة، فلن يحدث re-render للمخطط إلا بعد أن يتوقف المستخدم عن الكتابة.

- يتكامل `useDeferredValue` مع [`<Suspense>`.](/reference/react/Suspense) فإذا تسبب التحديث في الخلفية الناتج عن قيمة جديدة في عمل suspend للواجهة، فلن يرى المستخدم الـ fallback. بل سيرى القيمة المؤجَّلة القديمة إلى أن تُحمَّل البيانات.

- لا يمنع `useDeferredValue` بحد ذاته الطلبات الشبكية (request) الإضافية.

- لا يسبب `useDeferredValue` نفسه أي تأخير ثابت. فبمجرد أن ينتهي React من الـ re-render الأصلي، يبدأ فورًا العمل على الـ re-render في الخلفية بالقيمة المؤجَّلة الجديدة. وأي تحديثات تسببها الأحداث (event)، مثل الكتابة، ستقاطع الـ re-render في الخلفية وتأخذ الأولوية عليه.

- الـ re-render في الخلفية الناتج عن `useDeferredValue` لا يُشغّل الـ Effects إلا بعد عمل commit له على الشاشة. وإذا عمل الـ re-render في الخلفية suspend، فستعمل الـ Effects الخاصة به بعد تحميل البيانات وتحديث الواجهة.

---

## الاستخدام {/*usage*/}

### عرض محتوى قديم أثناء تحميل المحتوى الجديد {/*showing-stale-content-while-fresh-content-is-loading*/}

استدعِ `useDeferredValue` في المستوى الأعلى من الـ component لتأجيل تحديث جزء من واجهتك.

```js [[1, 5, "query"], [2, 5, "deferredQuery"]]
import { useState, useDeferredValue } from 'react';

function SearchPage() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  // ...
}
```

أثناء الـ render الأول، ستكون <CodeStep step={2}>القيمة المؤجَّلة</CodeStep> نفسها <CodeStep step={1}>القيمة</CodeStep> التي مرّرتها.

وأثناء التحديثات، ستتأخر <CodeStep step={2}>القيمة المؤجَّلة</CodeStep> عن آخر <CodeStep step={1}>قيمة</CodeStep>. وتحديدًا، سيعمل React أولًا re-render *دون* تحديث القيمة المؤجَّلة، ثم يحاول عمل re-render بالقيمة المستلمة حديثًا في الخلفية.

**لنستعرض مثالًا لنرى متى يكون ذلك مفيدًا.**

<Note>

يفترض هذا المثال أنك تستخدم مصدر بيانات [يفعّل حدّ Suspense (Suspense boundary)](/reference/react/Suspense#what-activates-a-suspense-boundary)، مثل Promise تقرأه باستخدام [`use`](/reference/react/use).

[اعرف المزيد عن Suspense.](/reference/react/Suspense)

</Note>


في هذا المثال، يعمل الـ component `SearchResults` [suspend](/reference/react/Suspense#displaying-a-fallback-while-content-is-loading) أثناء جلب نتائج البحث. جرّب كتابة `"a"`، وانتظر ظهور النتائج، ثم عدّلها إلى `"ab"`. ستُستبدل نتائج `"a"` بالـ fallback الذي يظهر أثناء التحميل.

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
    setTimeout(resolve, 1000);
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

ومن أنماط الواجهة البديلة الشائعة *تأجيل* تحديث قائمة النتائج مع الاستمرار في عرض النتائج السابقة إلى أن تصبح النتائج الجديدة جاهزة. استدعِ `useDeferredValue` لتمرير نسخة مؤجَّلة من الاستعلام إلى الأسفل:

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

سيتحدث `query` فورًا، لذا سيعرض حقل الإدخال القيمة الجديدة. أما `deferredQuery` فسيحتفظ بقيمته السابقة إلى أن تُحمَّل البيانات، لذا سيعرض `SearchResults` النتائج القديمة لوقت قصير.

اكتب `"a"` في المثال أدناه، وانتظر تحميل النتائج، ثم عدّل الحقل إلى `"ab"`. لاحظ أنك ترى الآن قائمة النتائج القديمة بدلًا من الـ fallback الخاص بـ Suspense إلى أن تُحمَّل النتائج الجديدة:

<Sandpack>

```js src/App.js
import { Suspense, useState, useDeferredValue } from 'react';
import SearchResults from './SearchResults.js';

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
    setTimeout(resolve, 1000);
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

<DeepDive>

#### كيف يعمل تأجيل القيمة في الخلفية؟ {/*how-does-deferring-a-value-work-under-the-hood*/}

يمكنك تخيّل ما يحدث على خطوتين:

1. **أولًا، يعمل React re-render بالقيمة الجديدة `query` (`"ab"`) لكن مع القيمة القديمة `deferredQuery` (ما زالت `"a"`).** القيمة `deferredQuery` التي تمرّرها إلى قائمة النتائج *مؤجَّلة:* فهي «تتأخر» عن القيمة `query`.

2. **في الخلفية، يحاول React عمل re-render مع تحديث *كلٍّ من* `query` و`deferredQuery` إلى `"ab"`.** فإذا اكتمل هذا الـ re-render، يعرضه React على الشاشة. أما إذا عمل suspend (لأن نتائج `"ab"` لم تُحمَّل بعد)، فسيتخلى React عن محاولة الـ render هذه، ويعيد هذا الـ re-render بعد تحميل البيانات. وسيستمر المستخدم في رؤية القيمة المؤجَّلة القديمة إلى أن تصبح البيانات جاهزة.

يمكن مقاطعة الـ render المؤجَّل «في الخلفية». فمثلًا، إذا كتبت في حقل الإدخال مرة أخرى، سيتخلى React عنه ويبدأ من جديد بالقيمة الجديدة. سيستخدم React دائمًا أحدث قيمة مُمرَّرة.

لاحظ أنه ما زال هناك طلب شبكي (request) لكل ضغطة مفتاح. فما يُؤجَّل هنا هو عرض النتائج (إلى أن تصبح جاهزة)، لا الطلبات الشبكية نفسها. وحتى إن واصل المستخدم الكتابة، تُحفظ الاستجابات (response) لكل ضغطة مفتاح في الـ cache، لذا فإن الضغط على Backspace فوري ولا يجلب البيانات مرة أخرى.

</DeepDive>

---

### الإشارة إلى أن المحتوى قديم {/*indicating-that-the-content-is-stale*/}

في المثال أعلاه، لا يوجد ما يدل على أن قائمة النتائج لأحدث استعلام ما زالت قيد التحميل. وقد يربك ذلك المستخدم إذا استغرق تحميل النتائج الجديدة وقتًا. ولكي يتضح للمستخدم أكثر أن قائمة النتائج لا تطابق أحدث استعلام، يمكنك إضافة إشارة مرئية عند عرض قائمة النتائج القديمة:

```js {2}
<div style={{
  opacity: query !== deferredQuery ? 0.5 : 1,
}}>
  <SearchResults query={deferredQuery} />
</div>
```

بعد هذا التغيير، بمجرد أن تبدأ الكتابة، تخفت قائمة النتائج القديمة قليلًا إلى أن تُحمَّل القائمة الجديدة. ويمكنك أيضًا إضافة انتقال CSS (CSS transition) لتأخير الإخفات بحيث يبدو تدريجيًا، كما في المثال أدناه:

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
        <div style={{
          opacity: isStale ? 0.5 : 1,
          transition: isStale ? 'opacity 0.2s 0.2s linear' : 'opacity 0s 0s linear'
        }}>
          <SearchResults query={deferredQuery} />
        </div>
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
    setTimeout(resolve, 1000);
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

---

### تأجيل re-render لجزء من الواجهة {/*deferring-re-rendering-for-a-part-of-the-ui*/}

يمكنك أيضًا استخدام `useDeferredValue` كتحسين للأداء. وهو مفيد عندما يكون جزء من واجهتك بطيئًا في عمل re-render، ولا توجد طريقة سهلة لتحسينه، وتريد منعه من حجب بقية الواجهة.

تخيّل أن لديك حقل نص بالإضافة إلى component (مثل مخطط بياني أو قائمة طويلة) يحدث له re-render عند كل ضغطة مفتاح:

```js
function App() {
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <SlowList text={text} />
    </>
  );
}
```

أولًا، حسّن `SlowList` بحيث يتخطى الـ re-render عندما تكون الـ props الخاصة به نفسها. ولفعل ذلك، [غلّفه بـ`memo`:](/reference/react/memo#skipping-re-rendering-when-props-are-unchanged)

```js {1,3}
const SlowList = memo(function SlowList({ text }) {
  // ...
});
```

لكن هذا لا يفيد إلا إذا كانت الـ props الخاصة بـ `SlowList` *نفسها* كما في الـ render السابق. والمشكلة التي تواجهها الآن هي أنه بطيء عندما تكون *مختلفة،* وعندما تحتاج فعلًا إلى عرض ناتج مرئي مختلف.

وبشكل محدد، المشكلة الرئيسية في الأداء هي أنه كلما كتبت في حقل الإدخال، يتلقى `SlowList` props جديدة، فتصبح الكتابة متقطعة بسبب عمل re-render لشجرته كاملة. في هذه الحالة، يتيح لك `useDeferredValue` إعطاء الأولوية لتحديث حقل الإدخال (الذي يجب أن يكون سريعًا) على تحديث قائمة النتائج (المسموح لها بأن تكون أبطأ):

```js {3,7}
function App() {
  const [text, setText] = useState('');
  const deferredText = useDeferredValue(text);
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <SlowList text={deferredText} />
    </>
  );
}
```

هذا لا يجعل عمل re-render لـ `SlowList` أسرع. لكنه يخبر React بأنه يمكن خفض أولوية عمل re-render للقائمة حتى لا تحجب ضغطات المفاتيح. ستتأخر القائمة عن حقل الإدخال ثم «تلحق به». وكما في السابق، سيحاول React تحديث القائمة بأسرع ما يمكن، لكنه لن يمنع المستخدم من الكتابة.

<Recipes titleText="الفرق بين useDeferredValue وعمل re-render غير محسَّن" titleId="examples">

#### عمل re-render مؤجَّل للقائمة {/*deferred-re-rendering-of-the-list*/}

في هذا المثال، يُبطَّأ كل عنصر في الـ component `SlowList` **بشكل مصطنع** لترى كيف يتيح لك `useDeferredValue` إبقاء حقل الإدخال سريع الاستجابة. اكتب في حقل الإدخال ولاحظ أن الكتابة سلسة بينما «تتأخر» القائمة عنه.

<Sandpack>

```js
import { useState, useDeferredValue } from 'react';
import SlowList from './SlowList.js';

export default function App() {
  const [text, setText] = useState('');
  const deferredText = useDeferredValue(text);
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <SlowList text={deferredText} />
    </>
  );
}
```

```js {expectedErrors: {'react-compiler': [19, 20]}} src/SlowList.js
import { memo } from 'react';

const SlowList = memo(function SlowList({ text }) {
  // Log once. The actual slowdown is inside SlowItem.
  console.log('[ARTIFICIALLY SLOW] Rendering 250 <SlowItem />');

  let items = [];
  for (let i = 0; i < 250; i++) {
    items.push(<SlowItem key={i} text={text} />);
  }
  return (
    <ul className="items">
      {items}
    </ul>
  );
});

function SlowItem({ text }) {
  let startTime = performance.now();
  while (performance.now() - startTime < 1) {
    // Do nothing for 1 ms per item to emulate extremely slow code
  }

  return (
    <li className="item">
      Text: {text}
    </li>
  )
}

export default SlowList;
```

```css
.items {
  padding: 0;
  max-height: 300px;
  overflow: auto;
}

.item {
  list-style: none;
  display: block;
  height: 40px;
  padding: 5px;
  margin-top: 10px;
  border-radius: 4px;
  border: 1px solid #aaa;
}
```

</Sandpack>

<Solution />

#### عمل re-render غير محسَّن للقائمة {/*unoptimized-re-rendering-of-the-list*/}

في هذا المثال، يُبطَّأ كل عنصر في الـ component `SlowList` **بشكل مصطنع**، لكن لا يوجد `useDeferredValue`.

لاحظ كيف تبدو الكتابة في حقل الإدخال متقطعة جدًا. والسبب أنه بدون `useDeferredValue`، تُجبر كل ضغطة مفتاح القائمة كاملة على عمل re-render فورًا بطريقة غير قابلة للمقاطعة.

<Sandpack>

```js
import { useState } from 'react';
import SlowList from './SlowList.js';

export default function App() {
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <SlowList text={text} />
    </>
  );
}
```

```js {expectedErrors: {'react-compiler': [19, 20]}} src/SlowList.js
import { memo } from 'react';

const SlowList = memo(function SlowList({ text }) {
  // Log once. The actual slowdown is inside SlowItem.
  console.log('[ARTIFICIALLY SLOW] Rendering 250 <SlowItem />');

  let items = [];
  for (let i = 0; i < 250; i++) {
    items.push(<SlowItem key={i} text={text} />);
  }
  return (
    <ul className="items">
      {items}
    </ul>
  );
});

function SlowItem({ text }) {
  let startTime = performance.now();
  while (performance.now() - startTime < 1) {
    // Do nothing for 1 ms per item to emulate extremely slow code
  }

  return (
    <li className="item">
      Text: {text}
    </li>
  )
}

export default SlowList;
```

```css
.items {
  padding: 0;
  max-height: 300px;
  overflow: auto;
}

.item {
  list-style: none;
  display: block;
  height: 40px;
  padding: 5px;
  margin-top: 10px;
  border-radius: 4px;
  border: 1px solid #aaa;
}
```

</Sandpack>

<Solution />

</Recipes>

<Pitfall>

يتطلب هذا التحسين أن يكون `SlowList` مغلَّفًا بـ[`memo`.](/reference/react/memo) والسبب أنه كلما تغيّر `text`، يحتاج React إلى أن يعمل re-render للـ component الأب (parent) بسرعة. وأثناء الـ re-render ذلك، ما زال `deferredText` يحمل قيمته السابقة، لذا يستطيع `SlowList` تخطي الـ re-render (فالـ props الخاصة به لم تتغير). وبدون [`memo`،](/reference/react/memo) سيضطر إلى عمل re-render على أي حال، فيفقد التحسين معناه.

</Pitfall>

<DeepDive>

#### ما الفرق بين تأجيل القيمة وتقنيتي debouncing وthrottling؟ {/*how-is-deferring-a-value-different-from-debouncing-and-throttling*/}

هناك تقنيتان شائعتان للتحسين ربما استخدمتهما سابقًا في هذا السيناريو:

- تعني *Debouncing* أن تنتظر حتى يتوقف المستخدم عن الكتابة (مثلًا لمدة ثانية) قبل تحديث القائمة.
- وتعني *Throttling* أن تحدّث القائمة بين حين وآخر (مثلًا مرة واحدة في الثانية على الأكثر).

ورغم أن هاتين التقنيتين مفيدتان في بعض الحالات، فإن `useDeferredValue` أنسب لتحسين الـ render لأنه متكامل بعمق مع React نفسه ويتكيف مع جهاز المستخدم.

وعلى عكس debouncing أو throttling، لا يتطلب اختيار أي تأخير ثابت. فإذا كان جهاز المستخدم سريعًا (مثل حاسوب محمول قوي)، سيحدث الـ re-render المؤجَّل تقريبًا فورًا ولن يكون ملحوظًا. وإذا كان جهاز المستخدم بطيئًا، ستتأخر القائمة عن حقل الإدخال بما يتناسب مع بطء الجهاز.

كذلك، وعلى عكس debouncing أو throttling، فإن الـ re-renders المؤجَّلة التي يجريها `useDeferredValue` قابلة للمقاطعة افتراضيًا. ويعني هذا أنه إذا كان React في منتصف عمل re-render لقائمة كبيرة وضغط المستخدم مفتاحًا آخر، فسيتخلى React عن ذلك الـ re-render، ويعالج ضغطة المفتاح، ثم يبدأ الـ render في الخلفية مرة أخرى. أما debouncing وthrottling فما زالا ينتجان تجربة متقطعة لأنهما *حاجبان:* فهما يؤجلان فقط اللحظة التي يحجب فيها الـ render ضغطة المفتاح.

وإذا كان العمل الذي تحسّنه لا يحدث أثناء الـ render، فما زال debouncing وthrottling مفيدين. فمثلًا، يمكنهما أن يقلّلا عدد الطلبات الشبكية (request) التي ترسلها. ويمكنك أيضًا استخدام هاتين التقنيتين معًا.

</DeepDive>
