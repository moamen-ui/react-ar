---
title: renderToString
---

<Pitfall>

لا تدعم `renderToString` البثّ ولا انتظار البيانات. [اطّلع على البدائل.](#alternatives)

</Pitfall>

<Intro>

تصيّر `renderToString` شجرة React إلى سلسلة HTML نصية.

```js
const html = renderToString(reactNode, options?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `renderToString(reactNode, options?)` {/*rendertostring*/}

على الخادم، استدعِ `renderToString` لتصيير تطبيقك إلى HTML.

```js
import { renderToString } from 'react-dom/server';

const html = renderToString(<App />);
```

وعلى العميل، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML الذي أنشأه الخادم تفاعليًا.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة React تريد تصييرها إلى HTML. مثل عقدة JSX كـ `<App />`.

* **اختياري** `options`: كائن لإعدادات التصيير على الخادم.
  * **اختياري** `identifierPrefix`: بادئة نصية يستخدمها React للمعرّفات التي تنشئها [`useId`.](/reference/react/useId) مفيدة لتجنب التعارضات عند استخدام عدة جذور في الصفحة نفسها. يجب أن تكون البادئة نفسها التي تمرّرها إلى [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot#parameters)

#### القيمة المُرجعة {/*returns*/}

سلسلة HTML نصية.

#### محاذير {/*caveats*/}

* دعم `renderToString` لـ Suspense محدود. إذا علّق مكوّن تصييره (suspend)، ترسل `renderToString` المحتوى البديل (fallback) الخاص به فورًا على هيئة HTML.

* تعمل `renderToString` في المتصفح، لكن استخدامها في شيفرة العميل [غير مُوصى به.](#removing-rendertostring-from-the-client-code)

---

## الاستخدام {/*usage*/}

### تصيير شجرة React إلى سلسلة HTML نصية {/*rendering-a-react-tree-as-html-to-a-string*/}

استدعِ `renderToString` لتصيير تطبيقك إلى سلسلة HTML نصية يمكنك إرسالها مع استجابة الخادم:

```js {5-6}
import { renderToString } from 'react-dom/server';

// The route handler syntax depends on your backend framework
app.use('/', (request, response) => {
  const html = renderToString(<App />);
  response.send(html);
});
```

سينتج عن هذا مخرجات HTML الأولية غير التفاعلية لمكوّنات React لديك. وعلى العميل، ستحتاج إلى استدعاء [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لـ*ترطيب* (hydrate) HTML الذي أنشأه الخادم وجعله تفاعليًا.


<Pitfall>

لا تدعم `renderToString` البثّ ولا انتظار البيانات. [اطّلع على البدائل.](#alternatives)

</Pitfall>

---

## البدائل {/*alternatives*/}

### الانتقال من `renderToString` إلى التصيير بالبثّ على الخادم {/*migrating-from-rendertostring-to-a-streaming-method-on-the-server*/}

تُرجع `renderToString` سلسلة نصية فورًا، ولذلك لا تدعم بثّ المحتوى أثناء تحميله.

نوصي عند الإمكان باستخدام هذه البدائل كاملة الميزات:

* إذا كنت تستخدم Node.js، فاستخدم [`renderToPipeableStream`.](/reference/react-dom/server/renderToPipeableStream)
* إذا كنت تستخدم Deno أو بيئة تشغيل حديثة على الحافة (edge) تدعم [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)، فاستخدم [`renderToReadableStream`.](/reference/react-dom/server/renderToReadableStream)

يمكنك مواصلة استخدام `renderToString` إذا كانت بيئة الخادم لديك لا تدعم التدفقات (streams).

---

### الانتقال من `renderToString` إلى التصيير المسبق الساكن على الخادم {/*migrating-from-rendertostring-to-a-static-prerender-on-the-server*/}

تُرجع `renderToString` سلسلة نصية فورًا، ولذلك لا تدعم انتظار تحميل البيانات عند إنشاء HTML ساكن.

نوصي باستخدام هذه البدائل كاملة الميزات:

* إذا كنت تستخدم Node.js، فاستخدم [`prerenderToNodeStream`.](/reference/react-dom/static/prerenderToNodeStream)
* إذا كنت تستخدم Deno أو بيئة تشغيل حديثة على الحافة (edge) تدعم [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)، فاستخدم [`prerender`.](/reference/react-dom/static/prerender)

يمكنك مواصلة استخدام `renderToString` إذا كانت بيئة إنشاء المواقع الساكنة لديك لا تدعم التدفقات (streams).

---

### إزالة `renderToString` من شيفرة العميل {/*removing-rendertostring-from-the-client-code*/}

أحيانًا تُستخدم `renderToString` على العميل لتحويل مكوّن ما إلى HTML.

```js {1-2}
// 🚩 Unnecessary: using renderToString on the client
import { renderToString } from 'react-dom/server';

const html = renderToString(<MyIcon />);
console.log(html); // For example, "<svg>...</svg>"
```

استيراد `react-dom/server` **على العميل** يزيد حجم الحزمة (bundle) دون داعٍ، ويجب تجنبه. إذا احتجت إلى تصيير مكوّن إلى HTML في المتصفح، فاستخدم [`createRoot`](/reference/react-dom/client/createRoot) واقرأ HTML من DOM:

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

استدعاء [`flushSync`](/reference/react-dom/flushSync) ضروري كي يُحدَّث DOM قبل قراءة الخاصية [`innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML).

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### عندما يعلّق مكوّن تصييره، يحتوي HTML دائمًا على المحتوى البديل {/*when-a-component-suspends-the-html-always-contains-a-fallback*/}

لا تدعم `renderToString` ميزة Suspense دعمًا كاملًا.

إذا علّق مكوّن ما تصييره (مثلًا لأنه معرَّف باستخدام [`lazy`](/reference/react/lazy) أو لأنه يجلب بيانات)، فلن تنتظر `renderToString` حتى يجهز محتواه. بدلًا من ذلك، ستجد أقرب حدّ [`<Suspense>`](/reference/react/Suspense) فوقه وتصيّر الخاصية `fallback` الخاصة به في HTML. ولن يظهر المحتوى حتى تُحمَّل شيفرة العميل.

لحل ذلك، استخدم أحد [حلول البثّ الموصى بها.](#alternatives) ففي التصيير على الخادم، يمكنها بثّ المحتوى على دفعات فور جاهزيته على الخادم، فيرى المستخدم الصفحة وهي تمتلئ تدريجيًا قبل تحميل شيفرة العميل. وفي إنشاء المواقع الساكنة، يمكنها انتظار جاهزية كل المحتوى قبل إنشاء HTML الساكن.
