---
script: "<script>"
---

<Intro>

يتيح لك [الـ component المدمج في المتصفح `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script) إضافة سكربت إلى مستندك.

```js
<script> alert("hi!") </script>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<script>` {/*script*/}

لإضافة سكربتات مضمّنة (inline) أو خارجية إلى مستندك، اعرض [الـ component المدمج في المتصفح `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script). يمكنك عرض `<script>` من أي component، وسيضع React عنصر (element) DOM المقابل في رأس المستند (head) [في حالات معينة](#special-rendering-behavior) ويزيل تكرار السكربتات المتطابقة.

```js
<script> alert("hi!") </script>
<script src="script.js" />
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<script>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

يجب أن يحتوي على الـ prop `children` *أو* الـ prop `src`.

* `children`: سلسلة نصية (string). الشيفرة المصدرية للسكربت المضمّن (inline).
* `src`: سلسلة نصية. عنوان URL للسكربت الخارجي.

الـ props الأخرى المدعومة:

* `async`: قيمة منطقية (boolean). تتيح للمتصفح تأجيل تنفيذ السكربت حتى تنتهي معالجة بقية المستند، وهذا هو السلوك المفضل للأداء.
*  `crossOrigin`: سلسلة نصية. [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المستخدمة. قيمها الممكنة `anonymous` و`use-credentials`.
* `fetchPriority`: سلسلة نصية. تتيح للمتصفح ترتيب أولوية السكربتات عند جلب عدة سكربتات في الوقت نفسه. يمكن أن تكون `"high"` أو `"low"` أو `"auto"` (الافتراضي).
* `integrity`: سلسلة نصية. تجزئة تشفيرية للسكربت، لـ[التحقق من أصالته](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity).
* `noModule`: قيمة منطقية. تعطّل السكربت في المتصفحات التي تدعم الـ ES modules، مما يتيح سكربتًا بديلًا للمتصفحات التي لا تدعمها.
* `nonce`: سلسلة نصية. قيمة [nonce تشفيرية للسماح بالمورد](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى صارمة.
* `referrerPolicy`: سلسلة نصية. تحدد [سياسة المُحيل](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#referrerpolicy) لجلب السكربت وأي modules يستوردها.
* `type`: سلسلة نصية. تحدد هل السكربت [سكربت كلاسيكي أم ES module أم خريطة استيراد](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type).

الـ props التي تعطّل [المعاملة الخاصة للسكربتات](#special-rendering-behavior) في React:

* `onError`: دالة (function). تُستدعى عند فشل تحميل السكربت.
* `onLoad`: دالة. تُستدعى عند انتهاء تحميل السكربت.

الـ props **غير الموصى** باستخدامها مع React:

* `blocking`: سلسلة نصية. إذا ضُبطت على `"render"`، فإنها تأمر المتصفح بعدم عرض الصفحة حتى يُحمَّل السكربت. يوفر React تحكمًا أدق باستخدام Suspense.
* `defer`: سلسلة نصية. تمنع المتصفح من تنفيذ السكربت حتى ينتهي تحميل المستند. غير متوافقة مع الـ streaming للـ components التي تخضع لـ server rendering. استخدم الـ prop `async` بدلًا منها.

#### سلوك الـ render الخاص {/*special-rendering-behavior*/}

يمكن لـ React نقل الـ components `<script>` إلى `<head>` الخاص بالمستند وإزالة تكرار السكربتات المتطابقة.

لتفعيل هذا السلوك، مرّر الـ props `src` و`async={true}`. سيزيل React تكرار السكربتات التي لها `src` نفسه. يجب أن يكون الـ prop `async` بقيمة true حتى يمكن نقل السكربتات بأمان.

تأتي هذه المعاملة الخاصة مع محذورين:

* سيتجاهل React أي تغييرات في الـ props بعد عمل render للسكربت. (سيُصدر React تحذيرًا أثناء التطوير إذا حدث ذلك.)
* قد يترك React السكربت في الـ DOM حتى بعد عمل unmount للـ component الذي عرضه. (ليس لذلك أي أثر، لأن السكربتات تُنفَّذ مرة واحدة فقط عند إدراجها في الـ DOM.)

---

## الاستخدام {/*usage*/}

### عرض سكربت خارجي {/*rendering-an-external-script*/}

إذا كان الـ component يعتمد على سكربتات معينة ليُعرض بشكل صحيح، فيمكنك عرض `<script>` داخل الـ component.
لكن قد يعمل React commit للـ component قبل أن ينتهي تحميل السكربت.
يمكنك البدء بالاعتماد على محتوى السكربت بعد إطلاق الحدث `load`، مثلًا باستخدام الـ prop `onLoad`.

سيزيل React تكرار السكربتات التي لها `src` نفسه، فيُدرج واحدًا منها فقط في الـ DOM حتى لو عرضته عدة components.

<SandpackWithHTMLOutput>

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

function Map({lat, long}) {
  return (
    <>
      <script async src="map-api.js" onLoad={() => console.log('script loaded')} />
      <div id="map" data-lat={lat} data-long={long} />
    </>
  );
}

export default function Page() {
  return (
    <ShowRenderedHTML>
      <Map />
    </ShowRenderedHTML>
  );
}
```

</SandpackWithHTMLOutput>

<Note>
عندما تريد استخدام سكربت، قد يكون من المفيد استدعاء الدالة (function) [preinit](/reference/react-dom/preinit). قد يتيح هذا الاستدعاء للمتصفح البدء في جلب السكربت أبكر مما لو عرضت الـ component `<script>` فقط، مثلًا بإرسال [استجابة (response) HTTP Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103).

إذا احتجت إلى ضبط `referrerPolicy`، فتجاوز `preinit` لذلك السكربت. فقد يبدأ استدعاء `preinit` سابق لعنوان URL نفسه جلب السكربت دون السياسة المضبوطة على `<script>`.
</Note>

### عرض سكربت مضمّن {/*rendering-an-inline-script*/}

لتضمين سكربت مباشرةً، اعرض الـ component `<script>` مع الشيفرة المصدرية للسكربت كـ children. لا تُزال تكرارات السكربتات المضمّنة (inline) ولا تُنقل إلى `<head>` الخاص بالمستند.

<SandpackWithHTMLOutput>

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

function Tracking() {
  return (
    <script>
      ga('send', 'pageview');
    </script>
  );
}

export default function Page() {
  return (
    <ShowRenderedHTML>
      <h1>My Website</h1>
      <Tracking />
      <p>Welcome</p>
    </ShowRenderedHTML>
  );
}
```

</SandpackWithHTMLOutput>
