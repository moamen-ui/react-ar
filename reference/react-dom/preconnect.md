---
title: preconnect
---

<Intro>

تتيح لك `preconnect` الاتصال مسبقًا بخادم تتوقع تحميل موارد منه.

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

تعطي الدالة `preconnect` المتصفح تلميحًا بأن عليه فتح اتصال بالخادم المحدد. إذا اختار المتصفح ذلك، فقد يسرّع هذا تحميل الموارد من ذلك الخادم.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية. عنوان URL للخادم الذي تريد الاتصال به.


#### القيمة المُرجعة {/*returns*/}

لا تُرجع `preconnect` شيئًا.

#### محاذير {/*caveats*/}

* استدعاء `preconnect` عدة مرات مع الخادم نفسه له التأثير نفسه كاستدعاء واحد.
* في المتصفح، يمكنك استدعاء `preconnect` في أي حالة: أثناء تصيير مكوّن، أو داخل تأثير (Effect)، أو داخل معالج حدث، وهكذا.
* عند التصيير على الخادم أو عند تصيير مكوّنات الخادم، لا يكون لـ `preconnect` أي تأثير إلا إذا استدعيتها أثناء تصيير مكوّن أو في سياق غير متزامن ناشئ عن تصيير مكوّن. أما أي استدعاءات أخرى فستُتجاهل.
* إذا كنت تعرف الموارد المحددة التي ستحتاجها، فيمكنك استدعاء [دوال أخرى](/reference/react-dom/#resource-preloading-apis) تبدأ تحميل الموارد فورًا.
* لا فائدة من الاتصال المسبق بالخادم نفسه الذي تُستضاف عليه صفحة الويب، لأن الاتصال به يكون قد تم بالفعل وقت إعطاء التلميح.

---

## الاستخدام {/*usage*/}

### الاتصال المسبق أثناء التصيير {/*preconnecting-when-rendering*/}

استدعِ `preconnect` أثناء تصيير مكوّن إذا كنت تعرف أن أبناءه سيحمّلون موارد خارجية من ذلك المضيف.

```js
import { preconnect } from 'react-dom';

function AppRoot() {
  preconnect("https://example.com");
  return ...;
}
```

### الاتصال المسبق في معالج حدث {/*preconnecting-in-an-event-handler*/}

استدعِ `preconnect` في معالج حدث قبل الانتقال إلى صفحة أو حالة ستحتاج إلى موارد خارجية. هذا يبدأ العملية أبكر مما لو استدعيتها أثناء تصيير الصفحة أو الحالة الجديدة.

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
