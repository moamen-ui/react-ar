---
title: prefetchDNS
---

<Intro>

تتيح لك `prefetchDNS` البحث مبكرًا عن عنوان IP لخادم (server) تتوقع أن تحمّل منه موارد.

```js
prefetchDNS("https://example.com");
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `prefetchDNS(href)` {/*prefetchdns*/}

للبحث عن مضيف (host)، استدعِ الدالة `prefetchDNS` من `react-dom`.

```js
import { prefetchDNS } from 'react-dom';

function AppRoot() {
  prefetchDNS("https://example.com");
  // ...
}

```

[اطلع على المزيد من الأمثلة أدناه.](#usage)

تزوّد الدالة prefetchDNS المتصفح بتلميح يدعوه إلى البحث عن عنوان IP لخادم (server) معيّن. وإذا اختار المتصفح تنفيذ ذلك، فقد يسرّع هذا تحميل الموارد من ذلك الخادم.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية (string). عنوان URL للخادم (server) الذي تريد الاتصال به.

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `prefetchDNS` شيئًا.

#### محاذير {/*caveats*/}

* استدعاء `prefetchDNS` عدة مرات للخادم (server) نفسه له الأثر نفسه كاستدعائها مرة واحدة.
* في المتصفح، يمكنك استدعاء `prefetchDNS` في أي موضع: أثناء عمل render للـ component، أو داخل Effect، أو داخل معالج حدث (event handler)، وهكذا.
* في الـ server rendering أو عند عمل render للـ Server Components، لا يكون لـ `prefetchDNS` أثر إلا إذا استدعيتها أثناء عمل render للـ component أو في سياق غير متزامن (asynchronous) ناشئ عن عمل render للـ component. وتُتجاهل أي استدعاءات أخرى.
* إذا كنت تعرف الموارد المحددة التي ستحتاج إليها، فيمكنك استدعاء [دوال (function) أخرى](/reference/react-dom/#resource-preloading-apis) تبدأ تحميل الموارد فورًا.
* لا فائدة من عمل prefetch للخادم الذي تُستضاف عليه صفحة الويب نفسها، لأن البحث عنه يكون قد تمّ أصلًا حين يُعطى التلميح.
* مقارنةً بـ [`preconnect`](/reference/react-dom/preconnect)، قد تكون `prefetchDNS` أفضل إذا كنت تتصل تخمينيًا بعدد كبير من النطاقات، إذ قد تفوق كلفة الاتصالات المسبقة فائدتها حينئذٍ.

---

## الاستخدام {/*usage*/}

### عمل prefetch لـ DNS أثناء عمل render {/*prefetching-dns-when-rendering*/}

استدعِ `prefetchDNS` أثناء عمل render للـ component إذا كنت تعرف أن الـ children الخاصة به ستحمّل موارد خارجية من ذلك المضيف.

```js
import { prefetchDNS } from 'react-dom';

function AppRoot() {
  prefetchDNS("https://example.com");
  return ...;
}
```

### عمل prefetch لـ DNS داخل معالج حدث {/*prefetching-dns-in-an-event-handler*/}

استدعِ `prefetchDNS` داخل معالج حدث (event handler) قبل الانتقال إلى صفحة أو حالة (state) ستحتاج إلى موارد خارجية. فبذلك تبدأ العملية في وقت أبكر مما لو استدعيتها أثناء عمل render للصفحة أو الحالة الجديدة.

```js
import { prefetchDNS } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    prefetchDNS('http://example.com');
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
