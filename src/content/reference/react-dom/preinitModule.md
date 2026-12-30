---
title: preinitModule
---

<Note>

غالبًا ما تتولى [أُطر العمل (framework) المبنية على React](/learn/creating-a-react-app) تحميل الموارد نيابةً عنك، لذلك قد لا تحتاج إلى استدعاء هذا الـ API بنفسك. راجع توثيق إطار العمل الذي تستخدمه للتفاصيل.

</Note>

<Intro>

تتيح لك `preinitModule` جلب ESM module وتقييمه مبكرًا.

```js
preinitModule("https://example.com/module.js", {as: "script"});
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `preinitModule(href, options)` {/*preinitmodule*/}

لتهيئة ESM module مسبقًا، استدعِ الدالة `preinitModule` من `react-dom`.

```js
import { preinitModule } from 'react-dom';

function AppRoot() {
  preinitModule("https://example.com/module.js", {as: "script"});
  // ...
}

```

[شاهد المزيد من الأمثلة أدناه.](#usage)

توفّر الدالة `preinitModule` للمتصفح تلميحًا بأن عليه بدء تنزيل الـ module المحدد وتنفيذه، مما قد يوفّر الوقت. وتُنفَّذ الـ modules التي تستدعي لها `preinit` عند اكتمال تنزيلها.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية (string). عنوان URL للـ module الذي تريد تنزيله وتنفيذه.
* `options`: كائن (object). ويحتوي على الخصائص (property) التالية:
  *  `as`: سلسلة نصية مطلوبة. يجب أن تكون `'script'`.
  *  `crossOrigin`: سلسلة نصية. [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المراد استخدامها. وقيمها الممكنة هي `anonymous` و`use-credentials`.
  *  `integrity`: سلسلة نصية. تجزئة تشفيرية للـ module، من أجل [التحقق من أصالته](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity).
  *  `nonce`: سلسلة نصية. [قيمة nonce تشفيرية للسماح بالـ module](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى (Content Security Policy) صارمة.
  *  `fetchPriority`: سلسلة نصية. تقترح [أولوية نسبية](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/fetchpriority) لجلب المورد؛ وقيمها الممكنة هي `auto` (الافتراضية) و`high` و`low`.

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `preinitModule` شيئًا.

#### محاذير {/*caveats*/}

* استدعاء `preinitModule` عدة مرات بقيمة `href` نفسها له أثر استدعائها مرة واحدة.
* في المتصفح، يمكنك استدعاء `preinitModule` في أي موضع: أثناء عمل render للـ component، أو داخل Effect، أو داخل معالج حدث (event handler)، وهكذا.
* في الـ server rendering أو عند عمل render للـ Server Components، لا يكون لـ `preinitModule` أثر إلا إذا استدعيتها أثناء عمل render للـ component أو في سياق غير متزامن (asynchronous) ناشئ عن عمل render للـ component. وتُتجاهل أي استدعاءات أخرى.

---

## الاستخدام {/*usage*/}

### التحميل المسبق أثناء الـ render {/*preloading-when-rendering*/}

استدعِ `preinitModule` أثناء عمل render للـ component إذا كنت تعلم أن الـ component أو أبناءه (child) سيستخدمون module معينًا، ولا مانع لديك من أن يُقيَّم الـ module فيسري مفعوله فور تنزيله.

```js
import { preinitModule } from 'react-dom';

function AppRoot() {
  preinitModule("https://example.com/module.js", {as: "script"});
  return ...;
}
```

إذا أردت أن ينزّل المتصفح الـ module دون تنفيذه فورًا، فاستخدم [`preloadModule`](/reference/react-dom/preloadModule) بدلًا من ذلك. وإذا أردت أن تهيّئ مسبقًا سكربتًا ليس ESM module، فاستخدم [`preinit`](/reference/react-dom/preinit).

### التحميل المسبق في معالج حدث {/*preloading-in-an-event-handler*/}

استدعِ `preinitModule` في معالج حدث (event handler) قبل الانتقال إلى صفحة أو حالة (state) ستحتاج إلى الـ module. فهذا يبدأ العملية أبكر مما لو استدعيتها أثناء عمل render للصفحة أو الحالة الجديدة.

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
