---
meta: "<meta>"
---

<Intro>

يتيح لك [مكوّن `<meta>` المدمج في المتصفح](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta) إضافة بيانات وصفية إلى المستند.

```js
<meta name="keywords" content="React, JavaScript, semantic markup, html" />
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<meta>` {/*meta*/}

لإضافة بيانات وصفية إلى المستند، صيّر [مكوّن `<meta>` المدمج في المتصفح](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta). يمكنك تصيير `<meta>` من أي مكوّن (component)، وسيضع React دائمًا عنصر DOM المقابل له داخل رأس المستند (head).

```js
<meta name="keywords" content="React, JavaScript, semantic markup, html" />
```

[اطّلع على المزيد من الأمثلة أدناه.](#usage)

#### الخصائص {/*props*/}

يدعم `<meta>` جميع [الخصائص (props) الشائعة للعناصر.](/reference/react-dom/components/common#common-props)

يجب أن يحتوي على خاصية *واحدة فقط* من الخصائص التالية: `name` أو `httpEquiv` أو `charset` أو `itemProp`. يؤدي المكوّن `<meta>` وظيفة مختلفة بحسب الخاصية المحددة منها.

* `name`: نص. يحدد [نوع البيانات الوصفية](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name) التي ستُرفق بالمستند.
* `charset`: نص. يحدد مجموعة المحارف التي يستخدمها المستند. القيمة الوحيدة الصالحة هي `"utf-8"`.
* `httpEquiv`: نص. يحدد توجيهًا لمعالجة المستند.
* `itemProp`: نص. يحدد بيانات وصفية عن عنصر معيّن داخل المستند بدلًا من المستند كله.
* `content`: نص. يحدد البيانات الوصفية التي ستُرفق عند استخدامه مع الخاصية `name` أو `itemProp`، أو سلوك التوجيه عند استخدامه مع الخاصية `httpEquiv`.

#### سلوك التصيير الخاص {/*special-rendering-behavior*/}

سيضع React دائمًا عنصر DOM المقابل للمكوّن `<meta>` داخل `<head>` الخاص بالمستند، بغض النظر عن موضع تصييره في شجرة React. الرأس `<head>` هو المكان الصالح الوحيد لوجود `<meta>` في DOM، لكن من المريح أن يتمكن المكوّن الذي يمثل صفحة معيّنة من تصيير مكوّنات `<meta>` بنفسه، وهذا يحافظ أيضًا على قابلية تركيب المكوّنات.

هناك استثناء واحد: إذا كانت للمكوّن `<meta>` خاصية [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop)، فلا يوجد سلوك خاص، لأنه في هذه الحالة لا يمثل بيانات وصفية عن المستند، بل عن جزء محدد من الصفحة.

---

## الاستخدام {/*usage*/}

### إضافة بيانات وصفية إلى المستند {/*annotating-the-document-with-metadata*/}

يمكنك إضافة بيانات وصفية إلى المستند مثل الكلمات المفتاحية أو ملخص أو اسم المؤلف. سيضع React هذه البيانات الوصفية داخل `<head>` الخاص بالمستند بغض النظر عن موضع تصييرها في شجرة React.

```html
<meta name="author" content="John Smith" />
<meta name="keywords" content="React, JavaScript, semantic markup, html" />
<meta name="description" content="API reference for the <meta> component in React DOM" />
```

يمكنك تصيير المكوّن `<meta>` من أي مكوّن. سيضع React عقدة `<meta>` في DOM داخل `<head>` الخاص بالمستند.

<SandpackWithHTMLOutput>

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function SiteMapPage() {
  return (
    <ShowRenderedHTML>
      <meta name="keywords" content="React" />
      <meta name="description" content="A site map for the React website" />
      <h1>Site Map</h1>
      <p>...</p>
    </ShowRenderedHTML>
  );
}
```

</SandpackWithHTMLOutput>

### إضافة بيانات وصفية إلى عناصر محددة داخل المستند {/*annotating-specific-items-within-the-document-with-metadata*/}

يمكنك استخدام المكوّن `<meta>` مع الخاصية `itemProp` لإضافة بيانات وصفية إلى عناصر محددة داخل المستند. في هذه الحالة، *لن* يضع React هذه الإضافات داخل `<head>` الخاص بالمستند، بل سيضعها كما يضع أي مكوّن React آخر.

```js
<section itemScope>
  <h3>Annotating specific items</h3>
  <meta itemProp="description" content="API reference for using <meta> with itemProp" />
  <p>...</p>
</section>
```
