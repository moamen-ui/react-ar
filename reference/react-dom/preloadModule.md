---
title: preloadModule
---

<Note>

كثيرًا ما تتولى [أطر العمل المبنية على React](/learn/creating-a-react-app) تحميل الموارد نيابةً عنك، لذا قد لا تحتاج إلى استدعاء هذه الواجهة بنفسك. راجع توثيق إطار العمل الذي تستخدمه للتفاصيل.

</Note>

<Intro>

تتيح لك `preloadModule` جلب وحدة ESM مسبقًا إذا كنت تتوقع استخدامها.

```js
preloadModule("https://example.com/module.js", {as: "script"});
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `preloadModule(href, options)` {/*preloadmodule*/}

لتحميل وحدة ESM مسبقًا، استدعِ الدالة `preloadModule` من `react-dom`.

```js
import { preloadModule } from 'react-dom';

function AppRoot() {
  preloadModule("https://example.com/module.js", {as: "script"});
  // ...
}

```

[شاهد المزيد من الأمثلة أدناه.](#usage)

تزوّد الدالة `preloadModule` المتصفح بتلميح بأن عليه بدء تنزيل الوحدة المعطاة، مما قد يوفر الوقت.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية. عنوان URL للوحدة التي تريد تنزيلها.
* `options`: كائن. يحتوي على الخصائص التالية:
  *  `as`: سلسلة نصية مطلوبة. يجب أن تكون `'script'`.
  *  `crossOrigin`: سلسلة نصية. [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المراد استخدامها. قيمها الممكنة هي `anonymous` و`use-credentials`.
  *  `integrity`: سلسلة نصية. تجزئة تشفيرية للوحدة، لـ[التحقق من أصالتها](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity).
  *  `nonce`: سلسلة نصية. قيمة تشفيرية [nonce للسماح بالوحدة](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى (Content Security Policy) صارمة.
  *  `fetchPriority`: سلسلة نصية. تقترح [أولوية نسبية](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/fetchpriority) لجلب المورد؛ وقيمها الممكنة هي `auto` (الافتراضي) و`high` و`low`.


#### القيمة المُرجعة {/*returns*/}

لا تُرجع `preloadModule` أي شيء.

#### محاذير {/*caveats*/}

* لاستدعاء `preloadModule` عدة مرات بقيمة `href` نفسها أثر استدعائها مرة واحدة.
* في المتصفح، يمكنك استدعاء `preloadModule` في أي موضع: أثناء تصيير مكوّن، أو في تأثير (Effect)، أو في معالج حدث، وهكذا.
* في التصيير على الخادم أو عند تصيير مكوّنات الخادم، لا يكون لـ `preloadModule` أثر إلا إذا استدعيتها أثناء تصيير مكوّن أو في سياق غير متزامن ناشئ عن تصيير مكوّن. وتُتجاهل أي استدعاءات أخرى.

---

## الاستخدام {/*usage*/}

### التحميل المسبق أثناء التصيير {/*preloading-when-rendering*/}

استدعِ `preloadModule` أثناء تصيير مكوّن إذا كنت تعلم أنه أو أبناءه سيستخدمون وحدة معينة.

```js
import { preloadModule } from 'react-dom';

function AppRoot() {
  preloadModule("https://example.com/module.js", {as: "script"});
  return ...;
}
```

إذا أردت أن يبدأ المتصفح تنفيذ الوحدة فورًا (بدلًا من تنزيلها فقط)، فاستخدم [`preinitModule`](/reference/react-dom/preinitModule) بدلًا من ذلك. وإذا أردت تحميل سكربت ليس وحدة ESM، فاستخدم [`preload`](/reference/react-dom/preload).

### التحميل المسبق في معالج حدث {/*preloading-in-an-event-handler*/}

استدعِ `preloadModule` في معالج حدث قبل الانتقال إلى صفحة أو حالة ستحتاج إلى الوحدة. بهذا تبدأ العملية أبكر مما لو استدعيتها أثناء تصيير الصفحة أو الحالة الجديدة.

```js
import { preloadModule } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preloadModule("https://example.com/module.js", {as: "script"});
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
