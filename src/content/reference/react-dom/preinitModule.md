---
title: preinitModule
---

<Note>

غالبًا ما تتولى [أُطر العمل المبنية على React](/learn/creating-a-react-app) تحميل الموارد نيابةً عنك، لذلك قد لا تحتاج إلى استدعاء هذه الواجهة بنفسك. راجع توثيق إطار العمل الذي تستخدمه للتفاصيل.

</Note>

<Intro>

تتيح لك `preinitModule` جلب وحدة ESM وتقييمها مبكرًا.

```js
preinitModule("https://example.com/module.js", {as: "script"});
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `preinitModule(href, options)` {/*preinitmodule*/}

لتهيئة وحدة ESM مسبقًا، استدعِ الدالة `preinitModule` من `react-dom`.

```js
import { preinitModule } from 'react-dom';

function AppRoot() {
  preinitModule("https://example.com/module.js", {as: "script"});
  // ...
}

```

[شاهد المزيد من الأمثلة أدناه.](#usage)

توفّر الدالة `preinitModule` للمتصفح تلميحًا بأن عليه بدء تنزيل الوحدة المحددة وتنفيذها، مما قد يوفّر الوقت. وتُنفَّذ الوحدات التي تستدعي لها `preinit` عند اكتمال تنزيلها.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية. عنوان URL للوحدة التي تريد تنزيلها وتنفيذها.
* `options`: كائن. ويحتوي على الخصائص التالية:
  *  `as`: سلسلة نصية مطلوبة. يجب أن تكون `'script'`.
  *  `crossOrigin`: سلسلة نصية. [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المراد استخدامها. وقيمها الممكنة هي `anonymous` و`use-credentials`.
  *  `integrity`: سلسلة نصية. تجزئة تشفيرية للوحدة، من أجل [التحقق من أصالتها](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity).
  *  `nonce`: سلسلة نصية. [قيمة nonce تشفيرية للسماح بالوحدة](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى (Content Security Policy) صارمة.
  *  `fetchPriority`: سلسلة نصية. تقترح [أولوية نسبية](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/fetchpriority) لجلب المورد؛ وقيمها الممكنة هي `auto` (الافتراضية) و`high` و`low`.

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `preinitModule` شيئًا.

#### محاذير {/*caveats*/}

* استدعاء `preinitModule` عدة مرات بقيمة `href` نفسها له أثر استدعائها مرة واحدة.
* في المتصفح، يمكنك استدعاء `preinitModule` في أي موضع: أثناء تصيير مكوّن، أو داخل تأثير (Effect)، أو داخل معالج حدث، وهكذا.
* في التصيير من جهة الخادم أو عند تصيير مكوّنات الخادم، لا يكون لـ `preinitModule` أثر إلا إذا استدعيتها أثناء تصيير مكوّن أو في سياق غير متزامن ناشئ عن تصيير مكوّن. وتُتجاهل أي استدعاءات أخرى.

---

## الاستخدام {/*usage*/}

### التحميل المسبق أثناء التصيير {/*preloading-when-rendering*/}

استدعِ `preinitModule` أثناء تصيير مكوّن إذا كنت تعلم أنه أو أبناءه سيستخدمون وحدة معينة، ولا مانع لديك من أن تُقيَّم الوحدة فيسري مفعولها فور تنزيلها.

```js
import { preinitModule } from 'react-dom';

function AppRoot() {
  preinitModule("https://example.com/module.js", {as: "script"});
  return ...;
}
```

إذا أردت أن ينزّل المتصفح الوحدة دون تنفيذها فورًا، فاستخدم [`preloadModule`](/reference/react-dom/preloadModule) بدلًا من ذلك. وإذا أردت أن تهيّئ مسبقًا سكربتًا ليس وحدة ESM، فاستخدم [`preinit`](/reference/react-dom/preinit).

### التحميل المسبق في معالج حدث {/*preloading-in-an-event-handler*/}

استدعِ `preinitModule` في معالج حدث قبل الانتقال إلى صفحة أو حالة ستحتاج إلى الوحدة. فهذا يبدأ العملية أبكر مما لو استدعيتها أثناء تصيير الصفحة أو الحالة الجديدة.

```js
import { preinitModule } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preinitModule("https://example.com/module.js", {as: "script"});
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
