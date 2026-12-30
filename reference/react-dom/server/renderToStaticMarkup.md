---
title: renderToStaticMarkup
---

<Intro>

يعمل `renderToStaticMarkup` render لشجرة (tree) React غير تفاعلية إلى سلسلة HTML نصية.

```js
const html = renderToStaticMarkup(reactNode, options?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `renderToStaticMarkup(reactNode, options?)` {/*rendertostaticmarkup*/}

على الخادم (server)، استدعِ `renderToStaticMarkup` لعمل render لتطبيقك إلى HTML.

```js
import { renderToStaticMarkup } from 'react-dom/server';

const html = renderToStaticMarkup(<Page />);
```

وسيُنتج HTML غير تفاعلي للـ components.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة (node) React تريد عمل render لها إلى HTML. على سبيل المثال، عقدة JSX مثل `<Page />`.
* `options` **اختياري**: كائن (object) لإعدادات الـ render على الخادم (server).
  * `identifierPrefix` **اختياري**: بادئة نصية يستخدمها React للمعرّفات التي يولّدها [`useId`.](/reference/react/useId) مفيدة لتجنّب التعارض عند استخدام عدة roots في الصفحة نفسها.

#### القيمة المُرجعة {/*returns*/}

سلسلة HTML نصية.

#### محاذير {/*caveats*/}

* لا يمكن عمل hydrate لناتج `renderToStaticMarkup`.

* دعم `renderToStaticMarkup` لـ Suspense محدود. إذا عمل الـ component suspend، يرسل `renderToStaticMarkup` الـ fallback الخاص به فورًا على شكل HTML.

* يعمل `renderToStaticMarkup` في المتصفح، لكن لا يُنصح باستخدامه في شيفرة العميل (client). إذا احتجت إلى عمل render لـ component إلى HTML في المتصفح، [فاحصل على HTML بعمل render له داخل عقدة DOM (DOM node).](/reference/react-dom/server/renderToString#removing-rendertostring-from-the-client-code)

---

## الاستخدام {/*usage*/}

### عمل render لشجرة React غير تفاعلية كـ HTML إلى سلسلة نصية {/*rendering-a-non-interactive-react-tree-as-html-to-a-string*/}

استدعِ `renderToStaticMarkup` لعمل render لتطبيقك إلى سلسلة HTML نصية يمكنك إرسالها مع استجابة (response) الخادم (server):

```js {5-6}
import { renderToStaticMarkup } from 'react-dom/server';

// The route handler syntax depends on your backend framework
app.use('/', (request, response) => {
  const html = renderToStaticMarkup(<Page />);
  response.send(html);
});
```

سيُنتج هذا HTML الأولي غير التفاعلي للـ components.

<Pitfall>

تعمل هذه الدالة (method) render لـ **HTML غير تفاعلي لا يمكن عمل hydrate له.** هذا مفيد إذا أردت استخدام React كمولّد بسيط للصفحات الثابتة، أو إذا كنت تعمل render لمحتوى ثابت بالكامل مثل رسائل البريد الإلكتروني.

ينبغي للتطبيقات التفاعلية استخدام [`renderToString`](/reference/react-dom/server/renderToString) على الخادم و[`hydrateRoot`](/reference/react-dom/client/hydrateRoot) على العميل (client).

</Pitfall>
