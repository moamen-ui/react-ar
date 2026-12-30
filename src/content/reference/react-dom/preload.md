---
title: preload
---

<Note>

غالبًا ما تتولى [أُطر العمل (framework) المبنية على React](/learn/creating-a-react-app) تحميل الموارد نيابةً عنك، لذا قد لا تحتاج إلى استدعاء هذا الـ API بنفسك. راجع توثيق إطار العمل الذي تستخدمه لمعرفة التفاصيل.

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

لعمل preload لمورد، استدعِ الدالة `preload` من `react-dom`.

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

* `href`: سلسلة نصية (string). عنوان URL للمورد الذي تريد تنزيله.
* `options`: كائن (object). يحتوي على الخصائص (property) التالية:
  *  `as`: سلسلة نصية مطلوبة. نوع (type) المورد. [قيمها الممكنة](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link#as) هي `audio` و`document` و`embed` و`fetch` و`font` و`image` و`object` و`script` و`style` و`track` و`video` و`worker`.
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
* في المتصفح، يمكنك استدعاء `preload` في أي موضع: أثناء عمل render للـ component، أو في Effect، أو في معالج حدث (event handler)، وهكذا.
* في الـ server rendering أو عند عمل render للـ Server Components، لا يكون لـ `preload` أثر إلا إذا استدعيتها أثناء عمل render للـ component أو في سياق غير متزامن (asynchronous) ناشئ عن عمل render للـ component. أما أي استدعاءات أخرى فتُتجاهل.

---

## الاستخدام {/*usage*/}

### عمل preload أثناء الـ render {/*preloading-when-rendering*/}

استدعِ `preload` أثناء عمل render للـ component إذا كنت تعلم أن الـ component أو أبناءه (child) سيستخدمون موردًا معينًا.

<Recipes titleText="أمثلة على عمل preload">

#### عمل preload لسكربت خارجي {/*preloading-an-external-script*/}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/script.js", {as: "script"});
  return ...;
}
```

إذا أردت أن يبدأ المتصفح تنفيذ السكربت فورًا (وليس تنزيله فقط)، فاستخدم [`preinit`](/reference/react-dom/preinit) بدلًا من ذلك. وإذا أردت تحميل ESM module، فاستخدم [`preloadModule`](/reference/react-dom/preloadModule).

<Solution />

#### عمل preload لورقة أنماط {/*preloading-a-stylesheet*/}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/style.css", {as: "style"});
  return ...;
}
```

إذا أردت إدراج ورقة الأنماط في المستند فورًا (أي أن المتصفح سيبدأ تحليلها فورًا بدلًا من تنزيلها فقط)، فاستخدم [`preinit`](/reference/react-dom/preinit) بدلًا من ذلك.

<Solution />

#### عمل preload لخط {/*preloading-a-font*/}

```js
import { preload } from 'react-dom';

function AppRoot() {
  preload("https://example.com/style.css", {as: "style"});
  preload("https://example.com/font.woff2", {as: "font"});
  return ...;
}
```

إذا عملت preload لورقة أنماط، فمن الحكمة أن تعمل preload أيضًا لأي خطوط تشير إليها. بهذه الطريقة يستطيع المتصفح بدء تنزيل الخط قبل أن ينتهي من تنزيل ورقة الأنماط وتحليلها.

<Solution />

#### عمل preload لصورة {/*preloading-an-image*/}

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

عند عمل preload لصورة، يساعد الخياران `imageSrcSet` و`imageSizes` المتصفح على [جلب الصورة بالحجم المناسب لحجم الشاشة](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images).

<Solution />

</Recipes>

### عمل preload في معالج حدث {/*preloading-in-an-event-handler*/}

استدعِ `preload` في معالج حدث (event handler) قبل الانتقال إلى صفحة أو حالة (state) ستلزم فيها موارد خارجية. يؤدي ذلك إلى بدء العملية في وقت أبكر مما لو استدعيتها أثناء عمل render للصفحة أو الحالة الجديدة.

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
