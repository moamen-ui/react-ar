---
title: preconnect
---

<Intro>

تتيح لك `preconnect` الاتصال مسبقًا بخادم (server) تتوقع تحميل موارد منه.

```js
preconnect("https://example.com");
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `preconnect(href)` {/*preconnect*/}

للاتصال المسبق بمضيف، استدعِ الدالة `preconnect` من `react-dom`.

```js
import { preconnect } from 'react-dom';

function AppRoot() {
  preconnect("https://example.com");
  // ...
}

```

[شاهد المزيد من الأمثلة أدناه.](#usage)

تعطي الدالة `preconnect` المتصفح تلميحًا بأن عليه فتح اتصال بالخادم (server) المحدد. إذا اختار المتصفح ذلك، فقد يسرّع هذا تحميل الموارد من ذلك الخادم.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية (string). عنوان URL للخادم (server) الذي تريد الاتصال به.


#### القيمة المُرجعة {/*returns*/}

لا تُرجع `preconnect` شيئًا.

#### محاذير {/*caveats*/}

* استدعاء `preconnect` عدة مرات مع الخادم (server) نفسه له التأثير نفسه كاستدعاء واحد.
* في المتصفح، يمكنك استدعاء `preconnect` في أي حالة: أثناء عمل render للـ component، أو داخل Effect، أو داخل معالج حدث (event handler)، وهكذا.
* عند الـ server rendering أو عند عمل render للـ Server Components، لا يكون لـ `preconnect` أي تأثير إلا إذا استدعيتها أثناء عمل render للـ component أو في سياق غير متزامن (asynchronous) ناشئ عن عمل render للـ component. أما أي استدعاءات أخرى فستُتجاهل.
* إذا كنت تعرف الموارد المحددة التي ستحتاجها، فيمكنك استدعاء [دوال (function) أخرى](/reference/react-dom/#resource-preloading-apis) تبدأ تحميل الموارد فورًا.
* لا فائدة من الاتصال المسبق بالخادم نفسه الذي تُستضاف عليه صفحة الويب، لأن الاتصال به يكون قد تم بالفعل وقت إعطاء التلميح.

---

## الاستخدام {/*usage*/}

### الاتصال المسبق أثناء عمل render {/*preconnecting-when-rendering*/}

استدعِ `preconnect` أثناء عمل render للـ component إذا كنت تعرف أن الـ children الخاصة به ستحمّل موارد خارجية من ذلك المضيف.

```js
import { preconnect } from 'react-dom';

function AppRoot() {
  preconnect("https://example.com");
  return ...;
}
```

### الاتصال المسبق في معالج حدث {/*preconnecting-in-an-event-handler*/}

استدعِ `preconnect` في معالج حدث (event handler) قبل الانتقال إلى صفحة أو حالة (state) ستحتاج إلى موارد خارجية. هذا يبدأ العملية أبكر مما لو استدعيتها أثناء عمل render للصفحة أو الحالة الجديدة.

```js
import { preconnect } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preconnect('http://example.com');
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
