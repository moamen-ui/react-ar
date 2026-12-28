---
title: prefetchDNS
---

<Intro>

تتيح لك `prefetchDNS` البحث مبكرًا عن عنوان IP لخادم تتوقع أن تحمّل منه موارد.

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

تزوّد الدالة prefetchDNS المتصفح بتلميح يدعوه إلى البحث عن عنوان IP لخادم معيّن. وإذا اختار المتصفح تنفيذ ذلك، فقد يسرّع هذا تحميل الموارد من ذلك الخادم.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية. عنوان URL للخادم الذي تريد الاتصال به.

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `prefetchDNS` شيئًا.

#### محاذير {/*caveats*/}

* استدعاء `prefetchDNS` عدة مرات للخادم نفسه له الأثر نفسه كاستدعائها مرة واحدة.
* في المتصفح، يمكنك استدعاء `prefetchDNS` في أي موضع: أثناء تصيير مكوّن، أو داخل تأثير (Effect)، أو داخل معالج حدث، وهكذا.
* في التصيير على الخادم أو عند تصيير مكوّنات الخادم، لا يكون لـ `prefetchDNS` أثر إلا إذا استدعيتها أثناء تصيير مكوّن أو في سياق غير متزامن ناشئ عن تصيير مكوّن. وتُتجاهل أي استدعاءات أخرى.
* إذا كنت تعرف الموارد المحددة التي ستحتاج إليها، فيمكنك استدعاء [دوال أخرى](/reference/react-dom/#resource-preloading-apis) تبدأ تحميل الموارد فورًا.
* لا فائدة من الجلب المسبق للخادم الذي تُستضاف عليه صفحة الويب نفسها، لأن البحث عنه يكون قد تمّ أصلًا حين يُعطى التلميح.
* مقارنةً بـ [`preconnect`](/reference/react-dom/preconnect)، قد تكون `prefetchDNS` أفضل إذا كنت تتصل تخمينيًا بعدد كبير من النطاقات، إذ قد تفوق كلفة الاتصالات المسبقة فائدتها حينئذٍ.

---

## الاستخدام {/*usage*/}

### الجلب المسبق لـ DNS أثناء التصيير {/*prefetching-dns-when-rendering*/}

استدعِ `prefetchDNS` أثناء تصيير مكوّن إذا كنت تعرف أن أبناءه سيحمّلون موارد خارجية من ذلك المضيف.

```js
import { prefetchDNS } from 'react-dom';

function AppRoot() {
  prefetchDNS("https://example.com");
  return ...;
}
```

### الجلب المسبق لـ DNS داخل معالج حدث {/*prefetching-dns-in-an-event-handler*/}

استدعِ `prefetchDNS` داخل معالج حدث قبل الانتقال إلى صفحة أو حالة ستحتاج إلى موارد خارجية. فبذلك تبدأ العملية في وقت أبكر مما لو استدعيتها أثناء تصيير الصفحة أو الحالة الجديدة.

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
