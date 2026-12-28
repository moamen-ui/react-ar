---
link: "<link>"
---

<Intro>

يتيح لك [المكوّن المدمج في المتصفح `<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) استخدام موارد خارجية مثل أوراق الأنماط (stylesheets)، أو إضافة بيانات وصفية عن الروابط إلى المستند.

```js
<link rel="icon" href="favicon.ico" />
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<link>` {/*link*/}

لربط موارد خارجية مثل أوراق الأنماط والخطوط والأيقونات، أو لإضافة بيانات وصفية عن الروابط إلى المستند، صيِّر [المكوّن المدمج في المتصفح `<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link). يمكنك تصيير `<link>` من أي مكوّن، وسيضع React عنصر DOM المقابل [في معظم الحالات](#special-rendering-behavior) داخل رأس المستند (head).

```js
<link rel="icon" href="favicon.ico" />
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الخصائص {/*props*/}

يدعم `<link>` جميع [خصائص العناصر الشائعة.](/reference/react-dom/components/common#common-props)

* `rel`: سلسلة نصية، مطلوبة. تحدد [العلاقة بالمورد](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel). يتعامل React مع [الروابط ذات `rel="stylesheet"` بشكل مختلف](#special-rendering-behavior) عن بقية الروابط.

تنطبق هذه الخصائص عندما يكون `rel="stylesheet"`:

* `precedence`: سلسلة نصية. تخبر React أين يرتّب عقدة DOM الخاصة بـ`<link>` بالنسبة إلى غيرها في `<head>` المستند، وهو ما يحدد أي ورقة أنماط يمكنها تجاوز الأخرى. سيستنتج React أن قيم الأسبقية التي يكتشفها أولًا «أدنى»، وأن القيم التي يكتشفها لاحقًا «أعلى». تعمل أنظمة أنماط كثيرة جيدًا بقيمة أسبقية واحدة لأن قواعد الأنماط فيها ذرّية. وتُجمَّع أوراق الأنماط ذات الأسبقية نفسها معًا، سواء كانت وسوم `<link>` أو وسوم `<style>` مضمّنة أو محمّلة بالدوال [`preinit`](/reference/react-dom/preinit).
* `media`: سلسلة نصية. تقصر ورقة الأنماط على [استعلام وسائط (media query)](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries) معيّن.
* `title`: سلسلة نصية. تحدد اسم [ورقة أنماط بديلة](https://developer.mozilla.org/en-US/docs/Web/CSS/Alternative_style_sheets).

تنطبق هذه الخصائص عندما يكون `rel="stylesheet"` لكنها تعطّل [المعاملة الخاصة لأوراق الأنماط](#special-rendering-behavior) في React:

* `disabled`: قيمة منطقية. تعطّل ورقة الأنماط.
* `onError`: دالة. تُستدعى عند فشل تحميل ورقة الأنماط.
* `onLoad`: دالة. تُستدعى عند اكتمال تحميل ورقة الأنماط.

تنطبق هذه الخصائص عندما يكون `rel="preload"` أو `rel="modulepreload"`:

* `as`: سلسلة نصية. نوع المورد. قيمها الممكنة هي `audio` و`document` و`embed` و`fetch` و`font` و`image` و`object` و`script` و`style` و`track` و`video` و`worker`.
* `imageSrcSet`: سلسلة نصية. تنطبق فقط عندما يكون `as="image"`. تحدد [مجموعة مصادر الصورة](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images).
* `imageSizes`: سلسلة نصية. تنطبق فقط عندما يكون `as="image"`. تحدد [أحجام الصورة](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images).

تنطبق هذه الخصائص عندما يكون `rel="icon"` أو `rel="apple-touch-icon"`:

* `sizes`: سلسلة نصية. [أحجام الأيقونة](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images).

تنطبق هذه الخصائص في جميع الحالات:

* `href`: سلسلة نصية. عنوان URL للمورد المرتبط.
*  `crossOrigin`: سلسلة نصية. [سياسة CORS](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin) المستخدمة. قيمها الممكنة هي `anonymous` و`use-credentials`. وهي مطلوبة عندما تكون قيمة `as` هي `"fetch"`.
*  `referrerPolicy`: سلسلة نصية. [ترويسة Referrer](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link#referrerpolicy) التي تُرسل عند الجلب. قيمها الممكنة هي `no-referrer-when-downgrade` (الافتراضية) و`no-referrer` و`origin` و`origin-when-cross-origin` و`unsafe-url`.
* `fetchPriority`: سلسلة نصية. تقترح أولوية نسبية لجلب المورد. القيم الممكنة هي `auto` (الافتراضية) و`high` و`low`.
* `hrefLang`: سلسلة نصية. لغة المورد المرتبط.
* `integrity`: سلسلة نصية. تجزئة تشفيرية (cryptographic hash) للمورد، من أجل [التحقق من أصالته](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity).
* `type`: سلسلة نصية. نوع MIME للمورد المرتبط.

الخصائص التي **لا يُنصح** باستخدامها مع React:

* `blocking`: سلسلة نصية. إذا ضُبطت على `"render"`، فإنها تأمر المتصفح بألا يصيّر الصفحة حتى تُحمَّل ورقة الأنماط. يوفر React تحكمًا أدق باستخدام Suspense.

#### سلوك التصيير الخاص {/*special-rendering-behavior*/}

سيضع React دائمًا عنصر DOM المقابل للمكوّن `<link>` داخل `<head>` المستند، بغض النظر عن موضع تصييره في شجرة React. إن `<head>` هو المكان الوحيد الصالح لوجود `<link>` في DOM، ومع ذلك فمن المريح، ويحافظ على قابلية التركيب، أن يتمكن المكوّن الذي يمثل صفحة معيّنة من تصيير مكوّنات `<link>` بنفسه.

هناك بعض الاستثناءات:

* إذا كانت لـ`<link>` الخاصية `rel="stylesheet"`، فيجب أن تكون له أيضًا الخاصية `precedence` للحصول على هذا السلوك الخاص. والسبب أن ترتيب أوراق الأنماط في المستند مهم، فيحتاج React إلى معرفة كيفية ترتيب هذه الورقة بالنسبة إلى غيرها، وهو ما تحدده بالخاصية `precedence`. وإذا حُذفت `precedence` فلا يوجد سلوك خاص.
* إذا كانت لـ`<link>` الخاصية [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop)، فلا يوجد سلوك خاص، لأنه في هذه الحالة لا ينطبق على المستند بل يمثل بيانات وصفية عن جزء معيّن من الصفحة.
* إذا كانت لـ`<link>` الخاصية `onLoad` أو `onError`، لأنك في هذه الحالة تدير تحميل المورد المرتبط يدويًا داخل مكوّن React.

#### السلوك الخاص لأوراق الأنماط {/*special-behavior-for-stylesheets*/}

إضافةً إلى ذلك، إذا كان `<link>` يشير إلى ورقة أنماط (أي أن خصائصه تتضمن `rel="stylesheet"`)، فإن React يعامله معاملة خاصة بالطرق التالية:

* المكوّن الذي يصيّر `<link>` [سيُعلَّق (suspend)](/reference/react/Suspense) أثناء تحميل ورقة الأنماط.
* إذا صيّرت عدة مكوّنات روابط إلى ورقة الأنماط نفسها، فسيزيل React التكرار ويضع رابطًا واحدًا فقط في DOM. ويُعدّ الرابطان متطابقين إذا كانت لهما الخاصية `href` نفسها.

هناك استثناءان لهذا السلوك الخاص:

* إذا لم تكن للرابط الخاصية `precedence`، فلا يوجد سلوك خاص، لأن ترتيب أوراق الأنماط في المستند مهم، فيحتاج React إلى معرفة كيفية ترتيب هذه الورقة بالنسبة إلى غيرها، وهو ما تحدده بالخاصية `precedence`.
* إذا مرّرت أيًّا من الخصائص `onLoad` أو `onError` أو `disabled`، فلا يوجد سلوك خاص، لأن هذه الخصائص تدل على أنك تدير تحميل ورقة الأنماط يدويًا داخل مكوّنك.

تأتي هذه المعاملة الخاصة مع محذورين:

* سيتجاهل React التغييرات في الخصائص بعد تصيير الرابط. (سيُصدر React تحذيرًا في وضع التطوير إذا حدث ذلك.)
* قد يترك React الرابط في DOM حتى بعد إزالة (unmount) المكوّن الذي صيّره.

---

## الاستخدام {/*usage*/}

### الربط بالموارد ذات الصلة {/*linking-to-related-resources*/}

يمكنك إضافة روابط إلى المستند تشير إلى موارد ذات صلة مثل أيقونة، أو عنوان URL قانوني (canonical)، أو pingback. سيضع React هذه البيانات الوصفية داخل `<head>` المستند بغض النظر عن موضع تصييرها في شجرة React.

<SandpackWithHTMLOutput>

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function BlogPage() {
  return (
    <ShowRenderedHTML>
      <link rel="icon" href="favicon.ico" />
      <link rel="pingback" href="http://www.example.com/xmlrpc.php" />
      <h1>My Blog</h1>
      <p>...</p>
    </ShowRenderedHTML>
  );
}
```

</SandpackWithHTMLOutput>

### الربط بورقة أنماط {/*linking-to-a-stylesheet*/}

إذا كان مكوّن يعتمد على ورقة أنماط معيّنة ليُعرض بشكل صحيح، فيمكنك تصيير رابط إلى تلك الورقة داخل المكوّن. و[سيُعلَّق](/reference/react/Suspense) مكوّنك أثناء تحميل ورقة الأنماط. يجب أن تمرّر الخاصية `precedence`، التي تخبر React أين يضع هذه الورقة بالنسبة إلى غيرها، فالأوراق ذات الأسبقية الأعلى يمكنها تجاوز الأوراق ذات الأسبقية الأدنى.

<Note>
عندما تريد استخدام ورقة أنماط، قد يكون من المفيد استدعاء الدالة [preinit](/reference/react-dom/preinit). فقد يتيح استدعاؤها للمتصفح بدء جلب ورقة الأنماط في وقت أبكر مما لو صيّرت المكوّن `<link>` فقط، مثلًا بإرسال [استجابة HTTP Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103).
</Note>

<SandpackWithHTMLOutput>

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function SiteMapPage() {
  return (
    <ShowRenderedHTML>
      <link rel="stylesheet" href="sitemap.css" precedence="medium" />
      <p>...</p>
    </ShowRenderedHTML>
  );
}
```

</SandpackWithHTMLOutput>

### التحكم في أسبقية أوراق الأنماط {/*controlling-stylesheet-precedence*/}

يمكن أن تتعارض أوراق الأنماط فيما بينها، وعندها يعتمد المتصفح الورقة التي تأتي لاحقًا في المستند. يتيح لك React التحكم في ترتيب أوراق الأنماط بالخاصية `precedence`. في هذا المثال، تصيّر ثلاثة مكوّنات أوراق أنماط، وتُجمَّع الأوراق ذات الأسبقية نفسها معًا في `<head>`.

<SandpackWithHTMLOutput>

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function HomePage() {
  return (
    <ShowRenderedHTML>
      <FirstComponent />
      <SecondComponent />
      <ThirdComponent/>
      ...
    </ShowRenderedHTML>
  );
}

function FirstComponent() {
  return <link rel="stylesheet" href="first.css" precedence="first" />;
}

function SecondComponent() {
  return <link rel="stylesheet" href="second.css" precedence="second" />;
}

function ThirdComponent() {
  return <link rel="stylesheet" href="third.css" precedence="first" />;
}

```

</SandpackWithHTMLOutput>

لاحظ أن قيم `precedence` نفسها اعتباطية، وتسميتها متروكة لك. سيستنتج React أن قيم الأسبقية التي يكتشفها أولًا «أدنى»، وأن القيم التي يكتشفها لاحقًا «أعلى».

### تصيير أوراق الأنماط دون تكرار {/*deduplicated-stylesheet-rendering*/}

إذا صيّرت ورقة الأنماط نفسها من عدة مكوّنات، فسيضع React رابطًا `<link>` واحدًا فقط في رأس المستند.

<SandpackWithHTMLOutput>

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function HomePage() {
  return (
    <ShowRenderedHTML>
      <Component />
      <Component />
      ...
    </ShowRenderedHTML>
  );
}

function Component() {
  return <link rel="stylesheet" href="styles.css" precedence="medium" />;
}
```

</SandpackWithHTMLOutput>

### إضافة روابط إلى عناصر محددة داخل المستند {/*annotating-specific-items-within-the-document-with-links*/}

يمكنك استخدام المكوّن `<link>` مع الخاصية `itemProp` لإضافة روابط إلى موارد ذات صلة على عناصر محددة داخل المستند. في هذه الحالة، *لن* يضع React هذه الإضافات داخل `<head>` المستند، بل سيضعها كما يضع أي مكوّن React آخر.

```js
<section itemScope>
  <h3>Annotating specific items</h3>
  <link itemProp="author" href="http://example.com/" />
  <p>...</p>
</section>
```
