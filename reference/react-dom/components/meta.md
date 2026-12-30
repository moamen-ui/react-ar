---
meta: "<meta>"
---

<Intro>

يتيح لك [الـ component `<meta>` المدمج في المتصفح](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta) إضافة metadata إلى المستند.

```js
<meta name="keywords" content="React, JavaScript, semantic markup, html" />
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<meta>` {/*meta*/}

لإضافة metadata إلى المستند، اعمل render للـ [component `<meta>` المدمج في المتصفح](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta). يمكنك عمل render لـ `<meta>` من أي component، وسيضع React دائمًا عنصر DOM (element) المقابل له داخل رأس المستند (head).

```js
<meta name="keywords" content="React, JavaScript, semantic markup, html" />
```

[اطّلع على المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<meta>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

يجب أن يحتوي على prop *واحد فقط* من الـ props التالية: `name` أو `httpEquiv` أو `charset` أو `itemProp`. يؤدي الـ component `<meta>` وظيفة مختلفة بحسب الـ prop المحدد منها.

* `name`: سلسلة نصية (string). يحدد [نوع الـ metadata](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name) الذي سيُرفق بالمستند.
* `charset`: سلسلة نصية. يحدد مجموعة المحارف التي يستخدمها المستند. القيمة الوحيدة الصالحة هي `"utf-8"`.
* `httpEquiv`: سلسلة نصية. يحدد directive لمعالجة المستند.
* `itemProp`: سلسلة نصية. يحدد metadata عن عنصر معيّن داخل المستند بدلًا من المستند كله.
* `content`: سلسلة نصية. يحدد الـ metadata الذي سيُرفق عند استخدامه مع الـ props `name` أو `itemProp`، أو سلوك الـ directive عند استخدامه مع الـ prop `httpEquiv`.

#### سلوك الـ render الخاص {/*special-rendering-behavior*/}

سيضع React دائمًا عنصر DOM (element) المقابل للـ component `<meta>` داخل `<head>` الخاص بالمستند، بغض النظر عن مكان عمل الـ render له في شجرة React (tree). الرأس `<head>` هو المكان الصالح الوحيد لوجود `<meta>` في الـ DOM، لكن من المريح أن يتمكن الـ component الذي يمثل صفحة معيّنة من عمل render للـ components `<meta>` بنفسه، وهذا يحافظ أيضًا على قابلية تركيب الـ components.

هناك استثناء واحد: إذا كان لـ `<meta>` prop [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop)، فلا يوجد سلوك خاص، لأنه في هذه الحالة لا يمثل metadata عن المستند، بل عن جزء محدد من الصفحة.

---

## الاستخدام {/*usage*/}

### إضافة metadata إلى المستند {/*annotating-the-document-with-metadata*/}

يمكنك إضافة metadata إلى المستند مثل الكلمات المفتاحية أو ملخص أو اسم المؤلف. سيضع React هذا الـ metadata داخل `<head>` الخاص بالمستند بغض النظر عن مكان عمل الـ render له في شجرة React (tree).

```html
<meta name="author" content="John Smith" />
<meta name="keywords" content="React, JavaScript, semantic markup, html" />
<meta name="description" content="API reference for the <meta> component in React DOM" />
```

يمكنك عمل render للـ component `<meta>` من أي component. سيضع React عقدة (node) `<meta>` في الـ DOM داخل `<head>` الخاص بالمستند.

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

### إضافة metadata إلى عناصر محددة داخل المستند {/*annotating-specific-items-within-the-document-with-metadata*/}

يمكنك استخدام الـ component `<meta>` مع الـ prop `itemProp` لإضافة metadata إلى عناصر محددة داخل المستند. في هذه الحالة، *لن* يضع React هذه الإضافات داخل `<head>` الخاص بالمستند، بل سيضعها كما يضع أي component React آخر.

```js
<section itemScope>
  <h3>Annotating specific items</h3>
  <meta itemProp="description" content="API reference for using <meta> with itemProp" />
  <p>...</p>
</section>
```
