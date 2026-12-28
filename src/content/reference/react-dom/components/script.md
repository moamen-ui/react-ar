---
script: "<script>"
---

<Intro>

يتيح لك [مكوّن المتصفح المدمج `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script) إضافة سكربت إلى مستندك.

```js
<script> alert("hi!") </script>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<script>` {/*script*/}

لإضافة سكربتات مضمّنة أو خارجية إلى مستندك، صيّر [مكوّن المتصفح المدمج `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script). يمكنك تصيير `<script>` من أي مكوّن، وسيضع React عنصر DOM المقابل في رأس المستند (head) [في حالات معينة](#special-rendering-behavior) ويزيل تكرار السكربتات المتطابقة.

```js
<script> alert("hi!") </script>
<script src="script.js" />
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الخصائص {/*props*/}

يدعم `<script>` جميع [خصائص العناصر الشائعة (props).](/reference/react-dom/components/common#common-props)

يجب أن تكون له الخاصية `children` *أو* الخاصية `src`.

* `children`: سلسلة نصية. الشيفرة المصدرية للسكربت المضمّن.
* `src`: سلسلة نصية. عنوان URL للسكربت الخارجي.

الخصائص الأخرى المدعومة:

* `async`: قيمة منطقية. تتيح للمتصفح تأجيل تنفيذ السكربت حتى تنتهي معالجة بقية المستند، وهذا هو السلوك المفضل للأداء.
*  `crossOrigin`: سلسلة نصية. [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المستخدمة. قيمها الممكنة `anonymous` و`use-credentials`.
* `fetchPriority`: سلسلة نصية. تتيح للمتصفح ترتيب أولوية السكربتات عند جلب عدة سكربتات في الوقت نفسه. يمكن أن تكون `"high"` أو `"low"` أو `"auto"` (الافتراضي).
* `integrity`: سلسلة نصية. تجزئة تشفيرية للسكربت، لـ[التحقق من أصالته](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity).
* `noModule`: قيمة منطقية. تعطّل السكربت في المتصفحات التي تدعم وحدات ES، مما يتيح سكربتًا بديلًا للمتصفحات التي لا تدعمها.
* `nonce`: سلسلة نصية. قيمة [nonce تشفيرية للسماح بالمورد](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى صارمة.
* `referrerPolicy`: سلسلة نصية. تحدد [سياسة المُحيل](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#referrerpolicy) لجلب السكربت وأي وحدات يستوردها.
* `type`: سلسلة نصية. تحدد هل السكربت [سكربت كلاسيكي أم وحدة ES أم خريطة استيراد](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type).

الخصائص التي تعطّل [المعاملة الخاصة للسكربتات](#special-rendering-behavior) في React:

* `onError`: دالة. تُستدعى عند فشل تحميل السكربت.
* `onLoad`: دالة. تُستدعى عند انتهاء تحميل السكربت.

الخصائص **غير الموصى** باستخدامها مع React:

* `blocking`: سلسلة نصية. إذا ضُبطت على `"render"`، فإنها تأمر المتصفح بعدم تصيير الصفحة حتى يُحمَّل السكربت. يوفر React تحكمًا أدق باستخدام Suspense.
* `defer`: سلسلة نصية. تمنع المتصفح من تنفيذ السكربت حتى ينتهي تحميل المستند. غير متوافقة مع بثّ المكوّنات المصيَّرة على الخادم. استخدم الخاصية `async` بدلًا منها.

#### سلوك التصيير الخاص {/*special-rendering-behavior*/}

يمكن لـ React نقل مكوّنات `<script>` إلى `<head>` الخاص بالمستند وإزالة تكرار السكربتات المتطابقة.

لتفعيل هذا السلوك، مرّر الخاصيتين `src` و`async={true}`. سيزيل React تكرار السكربتات التي لها `src` نفسه. يجب أن تكون الخاصية `async` بقيمة true حتى يمكن نقل السكربتات بأمان.

تأتي هذه المعاملة الخاصة مع محذورين:

* سيتجاهل React أي تغييرات في الخصائص بعد تصيير السكربت. (سيُصدر React تحذيرًا أثناء التطوير إذا حدث ذلك.)
* قد يترك React السكربت في DOM حتى بعد إزالة (unmount) المكوّن الذي صيّره. (ليس لذلك أي أثر، لأن السكربتات تُنفَّذ مرة واحدة فقط عند إدراجها في DOM.)

---

## الاستخدام {/*usage*/}

### تصيير سكربت خارجي {/*rendering-an-external-script*/}

إذا كان مكوّن يعتمد على سكربتات معينة ليُعرض بشكل صحيح، فيمكنك تصيير `<script>` داخل المكوّن.
لكن قد يتم الالتزام (commit) بالمكوّن قبل أن ينتهي تحميل السكربت.
يمكنك البدء بالاعتماد على محتوى السكربت بعد إطلاق الحدث `load`، مثلًا باستخدام الخاصية `onLoad`.

سيزيل React تكرار السكربتات التي لها `src` نفسه، فيُدرج واحدًا منها فقط في DOM حتى لو صيّرته عدة مكوّنات.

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
عندما تريد استخدام سكربت، قد يكون من المفيد استدعاء الدالة [preinit](/reference/react-dom/preinit). قد يتيح هذا الاستدعاء للمتصفح البدء في جلب السكربت أبكر مما لو صيّرت مكوّن `<script>` فقط، مثلًا بإرسال [استجابة HTTP Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103).

إذا احتجت إلى ضبط `referrerPolicy`، فتجاوز `preinit` لذلك السكربت. فقد يبدأ استدعاء `preinit` سابق لعنوان URL نفسه جلب السكربت دون السياسة المضبوطة على `<script>`.
</Note>

### تصيير سكربت مضمّن {/*rendering-an-inline-script*/}

لتضمين سكربت مباشرةً، صيّر المكوّن `<script>` مع الشيفرة المصدرية للسكربت كـ children. لا تُزال تكرارات السكربتات المضمّنة ولا تُنقل إلى `<head>` الخاص بالمستند.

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
