---
title: preload
---

<Note>

غالبًا ما تتولى [أُطر العمل المبنية على React](/learn/creating-a-react-app) تحميل الموارد نيابةً عنك، لذا قد لا تحتاج إلى استدعاء هذه الواجهة بنفسك. راجع توثيق إطار العمل الذي تستخدمه لمعرفة التفاصيل.

</Note>

<Intro>

تتيح لك `preload` جلب مورد تتوقع استخدامه جلبًا استباقيًا، مثل ورقة أنماط أو خط أو سكربت خارجي.

```js
preload("https://example.com/font.woff2", {as: "font"});
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `preload(href, options)` {/*preload*/}

لتحميل مورد مسبقًا، استدعِ الدالة `preload` من `react-dom`.

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/font.woff2", {as: "font"});
  // ...
}

```

[شاهد المزيد من الأمثلة أدناه.](#usage)

تزوّد الدالة `preload` المتصفح بتلميح يفيد بأن عليه بدء تنزيل المورد المحدد، مما قد يوفّر الوقت.

#### المعاملات {/*parameters*/}

* `href`: سلسلة نصية. عنوان URL للمورد الذي تريد تنزيله.
* `options`: كائن. يحتوي على الخصائص التالية:
  *  `as`: سلسلة نصية مطلوبة. نوع المورد. [قيمها الممكنة](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link#as) هي `audio` و`document` و`embed` و`fetch` و`font` و`image` و`object` و`script` و`style` و`track` و`video` و`worker`.
  *  `crossOrigin`: سلسلة نصية. [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المستخدمة. قيمها الممكنة هي `anonymous` و`use-credentials`. وهي مطلوبة عندما تكون `as` مضبوطة على `"fetch"`.
  *  `referrerPolicy`: سلسلة نصية. [ترويسة Referrer](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link#referrerpolicy) التي تُرسل عند الجلب. قيمها الممكنة هي `no-referrer-when-downgrade` (الافتراضية) و`no-referrer` و`origin` و`origin-when-cross-origin` و`unsafe-url`.
  *  `integrity`: سلسلة نصية. تجزئة تشفيرية للمورد، وذلك [للتحقق من أصالته](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity).
  *  `type`: سلسلة نصية. نوع MIME للمورد.
  *  `nonce`: سلسلة نصية. [قيمة nonce تشفيرية للسماح بالمورد](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى (Content Security Policy) صارمة.
  *  `fetchPriority`: سلسلة نصية. تقترح أولوية نسبية لجلب المورد. القيم الممكنة هي `auto` (الافتراضية) و`high` و`low`.
  *  `imageSrcSet`: سلسلة نصية. تُستخدم فقط مع `as: "image"`. تحدد [مجموعة مصادر الصورة](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images).
  *  `imageSizes`: سلسلة نصية. تُستخدم فقط مع `as: "image"`. تحدد [أحجام الصورة](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images).

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `preload` شيئًا.

#### محاذير {/*caveats*/}

* للاستدعاءات المتكافئة المتعددة للدالة `preload` الأثر نفسه الذي لاستدعاء واحد. وتُعدّ استدعاءات `preload` متكافئة وفق القواعد التالية:
  * يكون الاستدعاءان متكافئين إذا كان لهما `href` نفسه، باستثناء ما يلي:
  * إذا كانت `as` مضبوطة على `image`، فيكون الاستدعاءان متكافئين إذا كانت لهما قيم `href` و`imageSrcSet` و`imageSizes` نفسها.
* في المتصفح، يمكنك استدعاء `preload` في أي موضع: أثناء تصيير (render) مكوّن، أو في تأثير (Effect)، أو في معالج حدث، وهكذا.
* في التصيير على الخادم أو عند تصيير مكوّنات الخادم (Server Components)، لا يكون لـ `preload` أثر إلا إذا استدعيتها أثناء تصيير مكوّن أو في سياق غير متزامن ناشئ عن تصيير مكوّن. أما أي استدعاءات أخرى فتُتجاهل.

---

## الاستخدام {/*usage*/}

### التحميل المسبق أثناء التصيير {/*preloading-when-rendering*/}

استدعِ `preload` أثناء تصيير مكوّن إذا كنت تعلم أنه أو أبناءه سيستخدمون موردًا معينًا.

<Recipes titleText="أمثلة على التحميل المسبق">

#### التحميل المسبق لسكربت خارجي {/*preloading-an-external-script*/}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/script.js", {as: "script"});
  return ...;
}
```

إذا أردت أن يبدأ المتصفح تنفيذ السكربت فورًا (وليس تنزيله فقط)، فاستخدم [`preinit`](/reference/react-dom/preinit) بدلًا من ذلك. وإذا أردت تحميل وحدة ESM، فاستخدم [`preloadModule`](/reference/react-dom/preloadModule).

<Solution />

#### التحميل المسبق لورقة أنماط {/*preloading-a-stylesheet*/}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/style.css", {as: "style"});
  return ...;
}
```

إذا أردت إدراج ورقة الأنماط في المستند فورًا (أي أن المتصفح سيبدأ تحليلها فورًا بدلًا من تنزيلها فقط)، فاستخدم [`preinit`](/reference/react-dom/preinit) بدلًا من ذلك.

<Solution />

#### التحميل المسبق لخط {/*preloading-a-font*/}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/style.css", {as: "style"});
  preload("https://example.com/font.woff2", {as: "font"});
  return ...;
}
```

إذا حمّلت ورقة أنماط مسبقًا، فمن الحكمة أن تحمّل مسبقًا أيضًا أي خطوط تشير إليها. بهذه الطريقة يستطيع المتصفح بدء تنزيل الخط قبل أن ينتهي من تنزيل ورقة الأنماط وتحليلها.

<Solution />

#### التحميل المسبق لصورة {/*preloading-an-image*/}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("/banner.png", {
    as: "image",
    imageSrcSet: "/banner512.png 512w, /banner1024.png 1024w",
    imageSizes: "(max-width: 512px) 512px, 1024px",
  });
  return ...;
}
```

عند التحميل المسبق لصورة، يساعد الخياران `imageSrcSet` و`imageSizes` المتصفح على [جلب الصورة بالحجم المناسب لحجم الشاشة](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images).

<Solution />

</Recipes>

### التحميل المسبق في معالج حدث {/*preloading-in-an-event-handler*/}

استدعِ `preload` في معالج حدث قبل الانتقال إلى صفحة أو حالة (state) ستلزم فيها موارد خارجية. يؤدي ذلك إلى بدء العملية في وقت أبكر مما لو استدعيتها أثناء تصيير الصفحة أو الحالة الجديدة.

```js
import { preload } from 'react-dom';

function CallToAction() {
  const onClick = () => {
    preload("https://example.com/wizardStyles.css", {as: "style"});
    startWizard();
  }
  return (
    <button onClick={onClick}>Start Wizard</button>
  );
}
```
