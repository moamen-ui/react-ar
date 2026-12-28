---
title: renderToStaticMarkup
---

<Intro>

يصيّر `renderToStaticMarkup` شجرة React غير تفاعلية إلى سلسلة HTML نصية.

```js
const html = renderToStaticMarkup(reactNode, options?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `renderToStaticMarkup(reactNode, options?)` {/*rendertostaticmarkup*/}

على الخادم، استدعِ `renderToStaticMarkup` لتصيير تطبيقك إلى HTML.

```js
import { renderToStaticMarkup } from 'react-dom/server';

const html = renderToStaticMarkup(<Page />);
```

وسيُنتج HTML غير تفاعلي لمكوّنات React الخاصة بك.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة React تريد تصييرها إلى HTML. على سبيل المثال، عقدة JSX مثل `<Page />`.
* `options` **اختياري**: كائن لإعدادات التصيير على الخادم.
  * `identifierPrefix` **اختياري**: بادئة نصية يستخدمها React للمعرّفات التي يولّدها [`useId`.](/reference/react/useId) مفيدة لتجنّب التعارض عند استخدام عدة جذور في الصفحة نفسها.

#### القيمة المُرجعة {/*returns*/}

سلسلة HTML نصية.

#### محاذير {/*caveats*/}

* ناتج `renderToStaticMarkup` لا يمكن ترطيبه (hydrate).

* دعم `renderToStaticMarkup` لـ Suspense محدود. إذا عُلّق مكوّن (suspend)، يرسل `renderToStaticMarkup` المحتوى البديل (fallback) الخاص به فورًا على شكل HTML.

* يعمل `renderToStaticMarkup` في المتصفح، لكن لا يُنصح باستخدامه في شيفرة العميل. إذا احتجت إلى تصيير مكوّن إلى HTML في المتصفح، [فاحصل على HTML بتصييره داخل عقدة DOM.](/reference/react-dom/server/renderToString#removing-rendertostring-from-the-client-code)

---

## الاستخدام {/*usage*/}

### تصيير شجرة React غير تفاعلية كـ HTML إلى سلسلة نصية {/*rendering-a-non-interactive-react-tree-as-html-to-a-string*/}

استدعِ `renderToStaticMarkup` لتصيير تطبيقك إلى سلسلة HTML نصية يمكنك إرسالها مع استجابة الخادم:

```js {5-6}
import { renderToStaticMarkup } from 'react-dom/server';

// The route handler syntax depends on your backend framework
app.use('/', (request, response) => {
  const html = renderToStaticMarkup(<Page />);
  response.send(html);
});
```

سيُنتج هذا HTML الأولي غير التفاعلي لمكوّنات React الخاصة بك.

<Pitfall>

تصيّر هذه الدالة **HTML غير تفاعلي لا يمكن ترطيبه.** هذا مفيد إذا أردت استخدام React كمولّد بسيط للصفحات الثابتة، أو إذا كنت تصيّر محتوى ثابتًا بالكامل مثل رسائل البريد الإلكتروني.

ينبغي للتطبيقات التفاعلية استخدام [`renderToString`](/reference/react-dom/server/renderToString) على الخادم و[`hydrateRoot`](/reference/react-dom/client/hydrateRoot) على العميل.

</Pitfall>
