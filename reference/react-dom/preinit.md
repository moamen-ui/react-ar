---
title: preinit
---

<Note>

كثيرًا ما تتولى [أطر العمل (framework) المبنية على React](/learn/creating-a-react-app) تحميل الموارد نيابةً عنك، لذلك قد لا تحتاج إلى استدعاء هذا الـ API بنفسك. راجع وثائق إطار العمل الذي تستخدمه لمعرفة التفاصيل.

</Note>

<Intro>

تتيح لك `preinit` جلب ورقة أنماط أو سكربت خارجي وتقييمه مبكرًا.

```js
preinit("https://example.com/script.js", {as: "script"});
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `preinit(href, options)` {/*preinit*/}

لاستخدام `preinit` مع سكربت أو ورقة أنماط، استدعِ الدالة `preinit` من `react-dom`.

```js
import { preinit } from 'react-dom';

function AppRoot() {
  preinit("https://example.com/script.js", {as: "script"});
  // ...
}

```

[شاهد المزيد من الأمثلة أدناه.](#usage)

تعطي الدالة `preinit` المتصفح تلميحًا بأن عليه أن يبدأ تنزيل المورد المحدد وتنفيذه، مما قد يوفّر الوقت. تُنفَّذ السكربتات التي تستدعي `preinit` معها فور اكتمال تنزيلها. أما أوراق الأنماط التي تستدعي `preinit` معها فتُدرج في المستند، فتصبح سارية المفعول على الفور.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية (string). عنوان URL للمورد الذي تريد تنزيله وتنفيذه.
* `options`: كائن (object). يحتوي على الخصائص (property) التالية:
  *  `as`: سلسلة نصية مطلوبة. نوع (type) المورد. قيمها الممكنة هي `script` و`style`.
  * `precedence`: سلسلة نصية. مطلوبة مع أوراق الأنماط. تحدد موضع إدراج ورقة الأنماط بالنسبة إلى غيرها. يمكن لأوراق الأنماط ذات الأسبقية الأعلى أن تتجاوز ذات الأسبقية الأدنى. القيم الممكنة هي `reset` و`low` و`medium` و`high`.
  *  `crossOrigin`: سلسلة نصية. [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المستخدمة. قيمها الممكنة هي `anonymous` و`use-credentials`.
  *  `integrity`: سلسلة نصية. تجزئة تشفيرية للمورد، تُستخدم [للتحقق من أصالته](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity).
  *  `nonce`: سلسلة نصية. [قيمة nonce تشفيرية للسماح بالمورد](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى صارمة.
  *  `fetchPriority`: سلسلة نصية. تقترح أولوية نسبية لجلب المورد. القيم الممكنة هي `auto` (الافتراضية) و`high` و`low`.

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `preinit` شيئًا.

#### محاذير {/*caveats*/}

* استدعاء `preinit` عدة مرات بالقيمة نفسها لـ `href` له أثر استدعائها مرة واحدة نفسه.
* في المتصفح، يمكنك استدعاء `preinit` في أي حالة: أثناء عمل render للـ component، أو في Effect، أو في معالج حدث (event handler)، وهكذا.
* في الـ server rendering أو عند عمل render للـ Server Components، لا يكون لـ `preinit` أثر إلا إذا استدعيتها أثناء عمل render للـ component، أو في سياق غير متزامن (asynchronous) ناشئ من عمل render للـ component. تُتجاهل أي استدعاءات أخرى.

---

## الاستخدام {/*usage*/}

### استدعاء preinit أثناء عمل render {/*preiniting-when-rendering*/}

استدعِ `preinit` أثناء عمل render للـ component إذا كنت تعلم أن الـ component أو أبناءه (child) سيستخدمون موردًا معيّنًا، وكنت موافقًا على أن يُقيَّم المورد فيسري مفعوله فور تنزيله.

<Recipes titleText="أمثلة على preinit">

#### استدعاء preinit لسكربت خارجي {/*preiniting-an-external-script*/}

```js
import { preinit } from 'react-dom';

function AppRoot() {
  preinit("https://example.com/script.js", {as: "script"});
  return ...;
}
```

إذا أردت أن ينزّل المتصفح السكربت دون تنفيذه فورًا، فاستخدم [`preload`](/reference/react-dom/preload) بدلًا من ذلك. وإذا أردت تحميل ESM module، فاستخدم [`preinitModule`](/reference/react-dom/preinitModule).

<Solution />

#### استدعاء preinit لورقة أنماط {/*preiniting-a-stylesheet*/}

```js
import { preinit } from 'react-dom';

function AppRoot() {
  preinit("https://example.com/style.css", {as: "style", precedence: "medium"});
  return ...;
}
```

يتيح لك الخيار `precedence`، وهو مطلوب، التحكم في ترتيب أوراق الأنماط داخل المستند. يمكن لأوراق الأنماط ذات الأسبقية الأعلى أن تتجاوز ذات الأسبقية الأدنى.

إذا أردت تنزيل ورقة الأنماط دون إدراجها في المستند فورًا، فاستخدم [`preload`](/reference/react-dom/preload) بدلًا من ذلك.

<Solution />

</Recipes>

### استدعاء preinit في معالج حدث {/*preiniting-in-an-event-handler*/}

استدعِ `preinit` في معالج حدث (event handler) قبل الانتقال إلى صفحة أو حالة (state) ستحتاج إلى موارد خارجية. يبدأ هذا العملية أبكر مما لو استدعيتها أثناء عمل render للصفحة أو الحالة الجديدة.

```js
import { preinit } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preinit("https://example.com/wizardStyles.css", {as: "style"});
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
