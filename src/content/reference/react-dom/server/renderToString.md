---
title: renderToString
---

<Pitfall>

لا تدعم `renderToString` الـ streaming ولا انتظار البيانات. [اطّلع على البدائل.](#alternatives)

</Pitfall>

<Intro>

تعمل `renderToString` render لشجرة (tree) React إلى سلسلة HTML نصية.

```js
const html = renderToString(reactNode, options?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `renderToString(reactNode, options?)` {/*rendertostring*/}

على الخادم (server)، استدعِ `renderToString` لعمل render لتطبيقك إلى HTML.

```js
import { renderToString } from 'react-dom/server';

const html = renderToString(<App />);
```

وعلى العميل (client)، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML الذي أنشأه الخادم تفاعليًا.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة (node) React تريد عمل render لها إلى HTML. مثل عقدة JSX كـ `<App />`.

* **اختياري** `options`: كائن (object) لإعدادات الـ render على الخادم (server).
  * **اختياري** `identifierPrefix`: بادئة نصية يستخدمها React للمعرّفات التي تنشئها [`useId`.](/reference/react/useId) مفيدة لتجنب التعارضات عند استخدام عدة roots في الصفحة نفسها. يجب أن تكون البادئة نفسها التي تمرّرها إلى [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot#parameters)

#### القيمة المُرجعة {/*returns*/}

سلسلة HTML نصية.

#### محاذير {/*caveats*/}

* دعم `renderToString` لـ Suspense محدود. إذا عمل الـ component suspend، ترسل `renderToString` الـ fallback الخاص به فورًا على هيئة HTML.

* تعمل `renderToString` في المتصفح، لكن استخدامها في شيفرة العميل (client) [غير مُوصى به.](#removing-rendertostring-from-the-client-code)

---

## الاستخدام {/*usage*/}

### عمل render لشجرة React إلى سلسلة HTML نصية {/*rendering-a-react-tree-as-html-to-a-string*/}

استدعِ `renderToString` لعمل render لتطبيقك إلى سلسلة HTML نصية يمكنك إرسالها مع استجابة (response) الخادم (server):

```js {5-6}
import { renderToString } from 'react-dom/server';

// The route handler syntax depends on your backend framework
app.use('/', (request, response) => {
  const html = renderToString(<App />);
  response.send(html);
});
```

سينتج عن هذا مخرجات HTML الأولية غير التفاعلية للـ components لديك. وعلى العميل (client)، ستحتاج إلى استدعاء [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لعمل *hydrate* لـ HTML الذي أنشأه الخادم وجعله تفاعليًا.


<Pitfall>

لا تدعم `renderToString` الـ streaming ولا انتظار البيانات. [اطّلع على البدائل.](#alternatives)

</Pitfall>

---

## البدائل {/*alternatives*/}

### الانتقال من `renderToString` إلى عمل render بالـ streaming على الخادم {/*migrating-from-rendertostring-to-a-streaming-method-on-the-server*/}

تُرجع `renderToString` سلسلة نصية (string) فورًا، ولذلك لا تدعم الـ streaming للمحتوى أثناء تحميله.

نوصي عند الإمكان باستخدام هذه البدائل كاملة الميزات:

* إذا كنت تستخدم Node.js، فاستخدم [`renderToPipeableStream`.](/reference/react-dom/server/renderToPipeableStream)
* إذا كنت تستخدم Deno أو بيئة تشغيل (runtime) حديثة على الحافة (edge) تدعم [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)، فاستخدم [`renderToReadableStream`.](/reference/react-dom/server/renderToReadableStream)

يمكنك مواصلة استخدام `renderToString` إذا كانت بيئة الخادم (server) لديك لا تدعم الـ streams.

---

### الانتقال من `renderToString` إلى الـ prerender الساكن على الخادم {/*migrating-from-rendertostring-to-a-static-prerender-on-the-server*/}

تُرجع `renderToString` سلسلة نصية (string) فورًا، ولذلك لا تدعم انتظار تحميل البيانات عند إنشاء HTML ساكن.

نوصي باستخدام هذه البدائل كاملة الميزات:

* إذا كنت تستخدم Node.js، فاستخدم [`prerenderToNodeStream`.](/reference/react-dom/static/prerenderToNodeStream)
* إذا كنت تستخدم Deno أو بيئة تشغيل (runtime) حديثة على الحافة (edge) تدعم [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)، فاستخدم [`prerender`.](/reference/react-dom/static/prerender)

يمكنك مواصلة استخدام `renderToString` إذا كانت بيئة توليد المواقع الثابتة (SSG) لديك لا تدعم الـ streams.

---

### إزالة `renderToString` من شيفرة العميل {/*removing-rendertostring-from-the-client-code*/}

أحيانًا تُستخدم `renderToString` على العميل (client) لتحويل component ما إلى HTML.

```js {1-2}
// 🚩 Unnecessary: using renderToString on the client
import { renderToString } from 'react-dom/server';

const html = renderToString(<MyIcon />);
console.log(html); // For example, "<svg>...</svg>"
```

استيراد `react-dom/server` **على العميل** يزيد حجم الـ bundle دون داعٍ، ويجب تجنبه. إذا احتجت إلى عمل render لـ component إلى HTML في المتصفح، فاستخدم [`createRoot`](/reference/react-dom/client/createRoot) واقرأ HTML من الـ DOM:

```js
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

const div = document.createElement('div');
const root = createRoot(div);
flushSync(() => {
  root.render(<MyIcon />);
});
console.log(div.innerHTML); // For example, "<svg>...</svg>"
```

استدعاء [`flushSync`](/reference/react-dom/flushSync) ضروري كي يُحدَّث الـ DOM قبل قراءة الخاصية [`innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML).

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### عندما يعمل الـ component suspend، يحتوي HTML دائمًا على الـ fallback {/*when-a-component-suspends-the-html-always-contains-a-fallback*/}

لا تدعم `renderToString` ميزة Suspense دعمًا كاملًا.

إذا عمل component ما suspend (مثلًا لأنه معرَّف باستخدام [`lazy`](/reference/react/lazy) أو لأنه يجلب بيانات)، فلن تنتظر `renderToString` حتى يجهز محتواه. بدلًا من ذلك، ستجد أقرب حدّ [`<Suspense>`](/reference/react/Suspense) فوقه وتعمل render للـ prop `fallback` الخاص به في HTML. ولن يظهر المحتوى حتى تُحمَّل شيفرة العميل (client).

لحل ذلك، استخدم أحد [حلول الـ streaming الموصى بها.](#alternatives) ففي الـ server rendering، يمكنها عمل stream للمحتوى على دفعات فور جاهزيته على الخادم (server)، فيرى المستخدم الصفحة وهي تمتلئ تدريجيًا قبل تحميل شيفرة العميل. وفي توليد المواقع الثابتة (SSG)، يمكنها انتظار جاهزية كل المحتوى قبل إنشاء HTML الساكن.
