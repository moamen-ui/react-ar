---
title: cache
---

<RSC>

`cache` مخصصة للاستخدام مع [الـ Server Components في React](/reference/rsc/server-components) فقط.

</RSC>

<Intro>

تتيح لك `cache` عمل cache لنتيجة جلب بيانات أو عملية حسابية.

```js
const cachedFn = cache(fn);
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `cache(fn)` {/*cache*/}

استدعِ `cache` خارج أي component لإنشاء نسخة من الدالة (function) يُعمل لها cache.

```js {4,7}
import {cache} from 'react';
import calculateMetrics from 'lib/metrics';

const getMetrics = cache(calculateMetrics);

function Chart({data}) {
  const report = getMetrics(data);
  // ...
}
```

عند استدعاء `getMetrics` للمرة الأولى بالقيمة `data`، ستستدعي `calculateMetrics(data)` وتخزّن النتيجة في الـ cache. وإذا استُدعيت `getMetrics` مرة أخرى بالقيمة `data` نفسها، فستُرجع النتيجة المحفوظة في الـ cache بدلًا من استدعاء `calculateMetrics(data)` من جديد.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

- `fn`: الدالة (function) التي تريد عمل cache لنتائجها. يمكن لـ `fn` أن تقبل أي وسائط (argument) وأن تُرجع أي قيمة.

#### القيمة المُرجعة {/*returns*/}

تُرجع `cache` نسخة من `fn` يُعمل لها cache ولها توقيع النوع (type) نفسه. ولا تستدعي `fn` أثناء ذلك.

عند استدعاء `cachedFn` بوسائط (argument) معينة، تتحقق أولًا من وجود نتيجة محفوظة في الـ cache. فإذا وُجدت، تُرجعها. وإن لم توجد، تستدعي `fn` بالوسائط، وتخزّن النتيجة في الـ cache، ثم تُرجعها. والحالة الوحيدة التي تُستدعى فيها `fn` هي عند حدوث cache miss.

<Note>

تُعرف عملية تحسين الأداء بعمل cache للقيم المُرجعة اعتمادًا على المدخلات باسم [_memoization_](https://en.wikipedia.org/wiki/Memoization). ونسمّي الدالة (function) المُرجعة من `cache` دالة memoized.

</Note>

#### محاذير {/*caveats*/}

- سيُبطل React الـ cache لجميع الدوال (function) التي عُمل لها memoize مع كل طلب (request) إلى الخادم (server).
- كل استدعاء لـ `cache` ينشئ دالة جديدة. وهذا يعني أن استدعاء `cache` بالدالة نفسها عدة مرات سيُرجع دوالًا مختلفة عُمل لها memoize ولا تتشارك الـ cache نفسه.
- ستعمل `cachedFn` cache للأخطاء أيضًا. فإذا رمت `fn` خطأً مع وسائط (argument) معينة، فسيُعمل له cache، ويُرمى الخطأ نفسه من جديد عند استدعاء `cachedFn` بالوسائط ذاتها.
- `cache` مخصصة للاستخدام في [الـ Server Components](/reference/rsc/server-components) فقط.

---

## الاستخدام {/*usage*/}

### عمل cache لعملية حسابية مكلفة {/*cache-expensive-computation*/}

استخدم `cache` لتجنب تكرار العمل.

```js [[1, 7, "getUserMetrics(user)"],[2, 13, "getUserMetrics(user)"]]
import {cache} from 'react';
import calculateUserMetrics from 'lib/user';

const getUserMetrics = cache(calculateUserMetrics);

function Profile({user}) {
  const metrics = getUserMetrics(user);
  // ...
}

function TeamReport({users}) {
  for (let user in users) {
    const metrics = getUserMetrics(user);
    // ...
  }
  // ...
}
```

إذا عُرض الكائن `user` نفسه في كل من `Profile` و`TeamReport`، فيمكن لكلا الـ components تقاسم العمل واستدعاء `calculateUserMetrics` مرة واحدة فقط لذلك `user`.

افترض أن React يعمل render لـ `Profile` أولًا. سيستدعي <CodeStep step={1}>`getUserMetrics`</CodeStep> ويتحقق من وجود نتيجة محفوظة في الـ cache. وبما أنها المرة الأولى التي تُستدعى فيها `getUserMetrics` مع ذلك `user`، فسيحدث cache miss. عندها ستستدعي `getUserMetrics` الدالة `calculateUserMetrics` بذلك `user` وتكتب النتيجة في الـ cache.

وعندما يعرض `TeamReport` قائمة `users` ويصل إلى الكائن `user` نفسه، سيستدعي <CodeStep step={2}>`getUserMetrics`</CodeStep> ويقرأ النتيجة من الـ cache.

إذا كان بالإمكان إلغاء `calculateUserMetrics` بتمرير [`AbortSignal`](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)، فيمكنك استخدام [`cacheSignal()`](/reference/react/cacheSignal) لإلغاء العملية الحسابية المكلفة إذا انتهى React من عمل render. وقد تتولى `calculateUserMetrics` معالجة الإلغاء داخليًا باستخدام `cacheSignal` مباشرةً.

<Pitfall>

##### استدعاء دوال مختلفة عُمل لها memoize يعني القراءة من caches مختلفة. {/*pitfall-different-memoized-functions*/}

للوصول إلى الـ cache نفسه، يجب أن تستدعي الـ components الدالة (function) نفسها التي عُمل لها memoize.

```js [[1, 7, "getWeekReport"], [1, 7, "cache(calculateWeekReport)"], [1, 8, "getWeekReport"]]
// Temperature.js
import {cache} from 'react';
import {calculateWeekReport} from './report';

export function Temperature({cityData}) {
  // 🚩 Wrong: Calling `cache` in component creates new `getWeekReport` for each render
  const getWeekReport = cache(calculateWeekReport);
  const report = getWeekReport(cityData);
  // ...
}
```

```js [[2, 6, "getWeekReport"], [2, 6, "cache(calculateWeekReport)"], [2, 9, "getWeekReport"]]
// Precipitation.js
import {cache} from 'react';
import {calculateWeekReport} from './report';

// 🚩 Wrong: `getWeekReport` is only accessible for `Precipitation` component.
const getWeekReport = cache(calculateWeekReport);

export function Precipitation({cityData}) {
  const report = getWeekReport(cityData);
  // ...
}
```

في المثال أعلاه، يستدعي كل من <CodeStep step={2}>`Precipitation`</CodeStep> و<CodeStep step={1}>`Temperature`</CodeStep> الدالة `cache` لإنشاء دالة جديدة عُمل لها memoize، ولها بحثها الخاص في الـ cache. وإذا عمل React render لكلا الـ components لـ `cityData` نفسها، فستكرر العمل عند استدعاء `calculateWeekReport`.

إضافة إلى ذلك، ينشئ `Temperature` <CodeStep step={1}>دالة جديدة عُمل لها memoize</CodeStep> في كل مرة يعمل فيها React render للـ component، مما لا يسمح بأي تشارك للـ cache.

ولزيادة الـ cache hits وتقليل العمل، يجب أن تستدعي كلا الـ components الدالة نفسها التي عُمل لها memoize للوصول إلى الـ cache نفسه. لذا عرّف الدالة التي عُمل لها memoize في module مخصص يمكن [استيراده (`import`)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) في الـ components المختلفة.

```js [[3, 5, "export default cache(calculateWeekReport)"]]
// getWeekReport.js
import {cache} from 'react';
import {calculateWeekReport} from './report';

export default cache(calculateWeekReport);
```

```js [[3, 2, "getWeekReport", 0], [3, 5, "getWeekReport"]]
// Temperature.js
import getWeekReport from './getWeekReport';

export default function Temperature({cityData}) {
	const report = getWeekReport(cityData);
  // ...
}
```

```js [[3, 2, "getWeekReport", 0], [3, 5, "getWeekReport"]]
// Precipitation.js
import getWeekReport from './getWeekReport';

export default function Precipitation({cityData}) {
  const report = getWeekReport(cityData);
  // ...
}
```
هنا تستدعي كلا الـ components <CodeStep step={3}>الدالة نفسها التي عُمل لها memoize</CodeStep> والمُصدَّرة من `./getWeekReport.js` للقراءة من الـ cache نفسه والكتابة إليه.
</Pitfall>

### مشاركة لقطة من البيانات {/*take-and-share-snapshot-of-data*/}

لمشاركة لقطة (snapshot) من البيانات بين الـ components، استدعِ `cache` مع دالة (function) تجلب البيانات مثل `fetch`. فعندما تجري عدة components عملية جلب البيانات نفسها، يُرسل طلب (request) واحد فقط، ويُعمل cache للبيانات المُرجعة، ثم تُشارك بين الـ components. وتشير جميع الـ components إلى اللقطة نفسها من البيانات طوال الـ server rendering.

```js [[1, 4, "city"], [1, 5, "fetchTemperature(city)"], [2, 4, "getTemperature"], [2, 9, "getTemperature"], [1, 9, "city"], [2, 14, "getTemperature"], [1, 14, "city"]]
import {cache} from 'react';
import {fetchTemperature} from './api.js';

const getTemperature = cache(async (city) => {
	return await fetchTemperature(city);
});

async function AnimatedWeatherCard({city}) {
	const temperature = await getTemperature(city);
	// ...
}

async function MinimalWeatherCard({city}) {
	const temperature = await getTemperature(city);
	// ...
}
```

إذا عُمل render لكل من `AnimatedWeatherCard` و`MinimalWeatherCard` لـ <CodeStep step={1}>city</CodeStep> نفسها، فسيستلمان اللقطة نفسها من البيانات من <CodeStep step={2}>الدالة التي عُمل لها memoize</CodeStep>.

أما إذا مرّر `AnimatedWeatherCard` و`MinimalWeatherCard` وسيطين (argument) مختلفين لـ <CodeStep step={1}>city</CodeStep> إلى <CodeStep step={2}>`getTemperature`</CodeStep>، فستُستدعى `fetchTemperature` مرتين، وسيستلم كل موضع استدعاء بيانات مختلفة.

وتعمل <CodeStep step={1}>city</CodeStep> بمثابة مفتاح (key) للـ cache.

<Note>

<CodeStep step={3}>الـ render غير المتزامن (asynchronous)</CodeStep> مدعوم في الـ Server Components فقط.

```js [[3, 1, "async"], [3, 2, "await"]]
async function AnimatedWeatherCard({city}) {
	const temperature = await getTemperature(city);
	// ...
}
```

لعمل render للـ components التي تستخدم بيانات غير متزامنة في الـ Client Components، راجع [توثيق `use()`](/reference/react/use).

</Note>

### التحميل المسبق للبيانات {/*preload-data*/}

بعمل cache لعملية جلب بيانات طويلة، يمكنك بدء العمل غير المتزامن (asynchronous) قبل عمل render للـ component.

```jsx [[2, 6, "await getUser(id)"], [1, 17, "getUser(id)"]]
const getUser = cache(async (id) => {
  return await db.user.query(id);
});

async function Profile({id}) {
  const user = await getUser(id);
  return (
    <section>
      <img src={user.profilePic} />
      <h2>{user.name}</h2>
    </section>
  );
}

function Page({id}) {
  // ✅ Good: start fetching the user data
  getUser(id);
  // ... some computational work
  return (
    <>
      <Profile id={id} />
    </>
  );
}
```

عند عمل render لـ `Page`، يستدعي الـ component <CodeStep step={1}>`getUser`</CodeStep> لكن لاحظ أنه لا يستخدم البيانات المُرجعة. يبدأ هذا الاستدعاء المبكر لـ <CodeStep step={1}>`getUser`</CodeStep> استعلام قاعدة البيانات غير المتزامن الذي يجري بينما ينشغل `Page` بعمليات حسابية أخرى وبعمل render للـ children.

وعند عمل render لـ `Profile` نستدعي <CodeStep step={2}>`getUser`</CodeStep> مرة أخرى. فإذا كان الاستدعاء الأول لـ <CodeStep step={1}>`getUser`</CodeStep> قد عاد وعمل cache لبيانات المستخدم، فعندما <CodeStep step={2}>يطلب `Profile` هذه البيانات وينتظرها</CodeStep> يمكنه ببساطة القراءة من الـ cache دون استدعاء إجراء بعيد (remote procedure call) آخر. وإذا لم يكتمل <CodeStep step={1}>طلب (request) البيانات الأول</CodeStep> بعد، فإن التحميل المسبق للبيانات بهذا النمط يقلل التأخير في جلبها.

<DeepDive>

#### عمل cache للعمل غير المتزامن {/*caching-asynchronous-work*/}

عند تنفيذ [دالة (function) غير متزامنة (asynchronous)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)، ستحصل على [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) لذلك العمل. ويحمل الـ promise حالة (state) العمل (_معلّق_، _منجز_، _فاشل_) ونتيجته المستقرة في النهاية.

في هذا المثال، تُرجع الدالة غير المتزامنة <CodeStep step={1}>`fetchData`</CodeStep> promise ينتظر `fetch`.

```js [[1, 1, "fetchData()"], [2, 8, "getData()"], [3, 10, "getData()"]]
async function fetchData() {
  return await fetch(`https://...`);
}

const getData = cache(fetchData);

async function MyComponent() {
  getData();
  // ... some computational work
  await getData();
  // ...
}
```

عند استدعاء <CodeStep step={2}>`getData`</CodeStep> أول مرة، يُعمل cache للـ promise المُرجع من <CodeStep step={1}>`fetchData`</CodeStep>. وستُرجع عمليات البحث اللاحقة الـ promise نفسه.

لاحظ أن أول استدعاء لـ <CodeStep step={2}>`getData`</CodeStep> لا يستخدم `await` بينما <CodeStep step={3}>الاستدعاء الثاني</CodeStep> يستخدمه. [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) عامل في JavaScript ينتظر النتيجة المستقرة للـ promise ويُرجعها. ولا يفعل أول استدعاء لـ <CodeStep step={2}>`getData`</CodeStep> سوى بدء `fetch` لعمل cache للـ promise كي يبحث عنه استدعاء <CodeStep step={3}>`getData`</CodeStep> الثاني.

فإذا كان الـ promise ما زال _معلّقًا_ عند <CodeStep step={3}>الاستدعاء الثاني</CodeStep>، فسيتوقف `await` مؤقتًا بانتظار النتيجة. والتحسين هنا أنه أثناء انتظار `fetch` يستطيع React مواصلة العمل الحسابي، مما يقلل زمن الانتظار في <CodeStep step={3}>الاستدعاء الثاني</CodeStep>.

وإذا كان الـ promise قد استقر بالفعل، سواء على خطأ أو على النتيجة _المنجزة_، فسيُرجع `await` تلك القيمة فورًا. وفي الحالتين هناك فائدة في الأداء.
</DeepDive>

<Pitfall>

##### استدعاء دالة عُمل لها memoize خارج الـ component لن يستخدم الـ cache. {/*pitfall-memoized-call-outside-component*/}

```jsx [[1, 3, "getUser"]]
import {cache} from 'react';

const getUser = cache(async (userId) => {
  return await db.user.query(userId);
});

// 🚩 Wrong: Calling memoized function outside of component will not memoize.
getUser('demo-id');

async function DemoProfile() {
  // ✅ Good: `getUser` will memoize.
  const user = await getUser('demo-id');
  return <Profile user={user} />;
}
```

لا يوفر React الوصول إلى الـ cache للدالة (function) التي عُمل لها memoize إلا داخل الـ component. وعند استدعاء <CodeStep step={1}>`getUser`</CodeStep> خارج الـ component، ستُنفَّذ الدالة مع ذلك، لكنها لن تقرأ من الـ cache ولن تحدّثه.

والسبب أن الوصول إلى الـ cache يتم عبر [context](/learn/passing-data-deeply-with-context) لا يمكن الوصول إليه إلا من داخل component.

</Pitfall>

<DeepDive>

#### متى أستخدم `cache` أو [`memo`](/reference/react/memo) أو [`useMemo`](/reference/react/useMemo)؟ {/*cache-memo-usememo*/}

تقدم جميع الـ APIs المذكورة memoization، لكن الفرق في ما يُراد عمل memoize له، ومن يستطيع الوصول إلى الـ cache، ومتى يُبطَل الـ cache الخاص بكل منها.

#### `useMemo` {/*deep-dive-use-memo*/}

بوجه عام، ينبغي استخدام [`useMemo`](/reference/react/useMemo) لعمل cache لعملية حسابية مكلفة في الـ Client Component عبر عمليات الـ render. مثلًا لعمل memoize لنتيجة تحويل بيانات داخل component.

```jsx {expectedErrors: {'react-compiler': [4]}} {4}
'use client';

function WeatherReport({record}) {
  const avgTemp = useMemo(() => calculateAvg(record), record);
  // ...
}

function App() {
  const record = getRecord();
  return (
    <>
      <WeatherReport record={record} />
      <WeatherReport record={record} />
    </>
  );
}
```
في هذا المثال يعرض `App` اثنين من الـ components `WeatherReport` بالسجل نفسه. ورغم أن كلا الـ components تؤدي العمل نفسه، فإنها لا تستطيع تقاسمه. فالـ cache الخاص بـ `useMemo` محلي للـ component فقط.

لكن `useMemo` يضمن أنه إذا حدث re-render لـ `App` ولم يتغير الكائن `record`، فستتخطى كل نسخة من الـ component العمل وتستخدم القيمة التي عُمل لها memoize لـ `avgTemp`. ولا يعمل `useMemo` cache سوى لآخر حساب لـ `avgTemp` مع الـ dependencies المعطاة.

#### `cache` {/*deep-dive-cache*/}

بوجه عام، ينبغي استخدام `cache` في الـ Server Components لعمل memoize للعمل الذي يمكن تقاسمه بين الـ components.

```js [[1, 12, "<WeatherReport city={city} />"], [3, 13, "<WeatherReport city={city} />"], [2, 1, "cache(fetchReport)"]]
const cachedFetchReport = cache(fetchReport);

function WeatherReport({city}) {
  const report = cachedFetchReport(city);
  // ...
}

function App() {
  const city = "Los Angeles";
  return (
    <>
      <WeatherReport city={city} />
      <WeatherReport city={city} />
    </>
  );
}
```
بإعادة كتابة المثال السابق باستخدام `cache`، ستتمكن <CodeStep step={3}>النسخة الثانية من `WeatherReport`</CodeStep> من تخطي العمل المكرر والقراءة من الـ cache نفسه الذي يقرأ منه <CodeStep step={1}>`WeatherReport` الأول</CodeStep>. وثمة فرق آخر عن المثال السابق، وهو أن `cache` موصى بها أيضًا من أجل <CodeStep step={2}>عمل memoize لعمليات جلب البيانات</CodeStep>، بخلاف `useMemo` الذي ينبغي استخدامه للعمليات الحسابية فقط.

في الوقت الحالي، ينبغي استخدام `cache` في الـ Server Components فقط، وسيُبطَل الـ cache بين طلبات (request) الخادم (server).

#### `memo` {/*deep-dive-memo*/}

استخدم [`memo`](reference/react/memo) لمنع حدوث re-render للـ component إذا لم تتغير الـ props الخاصة به.

```js
'use client';

function WeatherReport({record}) {
  const avgTemp = calculateAvg(record);
  // ...
}

const MemoWeatherReport = memo(WeatherReport);

function App() {
  const record = getRecord();
  return (
    <>
      <MemoWeatherReport record={record} />
      <MemoWeatherReport record={record} />
    </>
  );
}
```

في هذا المثال سيستدعي كلا الـ components `MemoWeatherReport` الدالة `calculateAvg` عند الـ render الأول. لكن إذا حدث re-render لـ `App` دون تغيير في `record`، فلن تتغير أي من الـ props ولن يحدث re-render لـ `MemoWeatherReport`.

بالمقارنة مع `useMemo`، يعمل `memo` memoize لنتيجة الـ render الخاص بالـ component اعتمادًا على الـ props، لا على عمليات حسابية محددة. وكما في `useMemo`، لا يحتفظ الـ memoized component في الـ cache إلا بآخر render بآخر قيم للـ props. وبمجرد تغير الـ props يُبطَل الـ cache ويحدث re-render للـ component.

</DeepDive>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### دالتي memoized ما زالت تعمل رغم أنني استدعيتها بالوسائط نفسها {/*memoized-function-still-runs*/}

راجع المآزق المذكورة سابقًا
* [استدعاء دوال مختلفة عُمل لها memoize يعني القراءة من caches مختلفة.](#pitfall-different-memoized-functions)
* [استدعاء دالة عُمل لها memoize خارج الـ component لن يستخدم الـ cache.](#pitfall-memoized-call-outside-component)

إذا لم ينطبق أي مما سبق، فقد تكون المشكلة في الطريقة التي يتحقق بها React من وجود شيء في الـ cache.

إذا كانت وسائطك (argument) ليست [قيمًا أولية (primitives)](https://developer.mozilla.org/en-US/docs/Glossary/Primitive) (مثل الكائنات (object) والدوال (function) والمصفوفات (array))، فتأكد من أنك تمرر مرجع الكائن نفسه.

عند استدعاء دالة memoized، يبحث React في وسائط الإدخال ليرى هل عُمل cache للنتيجة بالفعل. ويستخدم React المساواة السطحية (shallow equality) للوسائط ليحدد وجود cache hit.

```js
import {cache} from 'react';

const calculateNorm = cache((vector) => {
  // ...
});

function MapMarker(props) {
  // 🚩 Wrong: props is an object that changes every render.
  const length = calculateNorm(props);
  // ...
}

function App() {
  return (
    <>
      <MapMarker x={10} y={10} z={10} />
      <MapMarker x={10} y={10} z={10} />
    </>
  );
}
```

في هذه الحالة يبدو أن اثنين من الـ components `MapMarker` يؤديان العمل نفسه ويستدعيان `calculateNorm` بالقيمة نفسها `{x: 10, y: 10, z:10}`. ورغم أن الكائنين يحتويان على القيم نفسها، فإنهما ليسا مرجع الكائن نفسه، إذ ينشئ كل component كائن `props` الخاص به.

سيستدعي React الدالة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) على المدخلات للتحقق من وجود cache hit.

```js {3,9}
import {cache} from 'react';

const calculateNorm = cache((x, y, z) => {
  // ...
});

function MapMarker(props) {
  // ✅ Good: Pass primitives to memoized function
  const length = calculateNorm(props.x, props.y, props.z);
  // ...
}

function App() {
  return (
    <>
      <MapMarker x={10} y={10} z={10} />
      <MapMarker x={10} y={10} z={10} />
    </>
  );
}
```

إحدى طرق معالجة ذلك أن تمرر أبعاد المتجه إلى `calculateNorm`. وهذا يعمل لأن الأبعاد نفسها قيم أولية.

وثمة حل آخر وهو تمرير كائن المتجه نفسه كـ prop إلى الـ component. وسنحتاج إلى تمرير الكائن نفسه إلى نسختي الـ component.

```js {3,9,14}
import {cache} from 'react';

const calculateNorm = cache((vector) => {
  // ...
});

function MapMarker(props) {
  // ✅ Good: Pass the same `vector` object
  const length = calculateNorm(props.vector);
  // ...
}

function App() {
  const vector = [10, 10, 10];
  return (
    <>
      <MapMarker vector={vector} />
      <MapMarker vector={vector} />
    </>
  );
}
```
