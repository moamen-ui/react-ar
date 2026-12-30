---
title: preloadModule
---

<Note>

كثيرًا ما تتولى [أطر العمل (framework) المبنية على React](/learn/creating-a-react-app) تحميل الموارد نيابةً عنك، لذا قد لا تحتاج إلى استدعاء هذا الـ API بنفسك. راجع توثيق إطار العمل الذي تستخدمه للتفاصيل.

</Note>

<Intro>

تتيح لك `preloadModule` جلب ESM module مسبقًا إذا كنت تتوقع استخدامه.

```js
preloadModule("https://example.com/module.js", {as: "script"});
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `preloadModule(href, options)` {/*preloadmodule*/}

لعمل preload لـ ESM module، استدعِ الدالة `preloadModule` من `react-dom`.

```js
import { preloadModule } from 'react-dom';

function AppRoot() {
  preloadModule("https://example.com/module.js", {as: "script"});
  // ...
}

```

[شاهد المزيد من الأمثلة أدناه.](#usage)

تزوّد الدالة `preloadModule` المتصفح بتلميح بأن عليه بدء تنزيل الـ module المعطى، مما قد يوفر الوقت.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية (string). عنوان URL للـ module الذي تريد تنزيله.
* `options`: كائن (object). يحتوي على الخصائص (property) التالية:
  *  `as`: سلسلة نصية مطلوبة. يجب أن تكون `'script'`.
  *  `crossOrigin`: سلسلة نصية. [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المراد استخدامها. قيمها الممكنة هي `anonymous` و`use-credentials`.
  *  `integrity`: سلسلة نصية. تجزئة تشفيرية للـ module، لـ[التحقق من أصالته](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity).
  *  `nonce`: سلسلة نصية. قيمة تشفيرية [nonce للسماح بالـ module](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى (Content Security Policy) صارمة.
  *  `fetchPriority`: سلسلة نصية. تقترح [أولوية نسبية](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/fetchpriority) لجلب المورد؛ وقيمها الممكنة هي `auto` (الافتراضي) و`high` و`low`.


#### القيمة المُرجعة {/*returns*/}

لا تُرجع `preloadModule` أي شيء.

#### محاذير {/*caveats*/}

* لاستدعاء `preloadModule` عدة مرات بقيمة `href` نفسها أثر استدعائها مرة واحدة.
* في المتصفح، يمكنك استدعاء `preloadModule` في أي موضع: أثناء عمل render للـ component، أو في Effect، أو في معالج حدث (event handler)، وهكذا.
* في الـ server rendering أو عند عمل render للـ Server Components، لا يكون لـ `preloadModule` أثر إلا إذا استدعيتها أثناء عمل render للـ component أو في سياق غير متزامن (asynchronous) ناشئ عن عمل render للـ component. وتُتجاهل أي استدعاءات أخرى.

---

## الاستخدام {/*usage*/}

### عمل preload أثناء الـ render {/*preloading-when-rendering*/}

استدعِ `preloadModule` أثناء عمل render للـ component إذا كنت تعلم أن الـ component أو أبناءه (child) سيستخدمون module معينًا.

```js
import { preloadModule } from 'react-dom';

function AppRoot() {
  preloadModule("https://example.com/module.js", {as: "script"});
  return ...;
}
```

إذا أردت أن يبدأ المتصفح تنفيذ الـ module فورًا (بدلًا من تنزيله فقط)، فاستخدم [`preinitModule`](/reference/react-dom/preinitModule) بدلًا من ذلك. وإذا أردت تحميل سكربت ليس ESM module، فاستخدم [`preload`](/reference/react-dom/preload).

### عمل preload في معالج حدث {/*preloading-in-an-event-handler*/}

استدعِ `preloadModule` في معالج حدث (event handler) قبل الانتقال إلى صفحة أو حالة (state) ستحتاج إلى الـ module. بهذا تبدأ العملية أبكر مما لو استدعيتها أثناء عمل render للصفحة أو الحالة الجديدة.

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
