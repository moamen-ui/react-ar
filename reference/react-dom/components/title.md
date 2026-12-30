---
title: "<title>"
---

<Intro>

يتيح لك [الـ component المدمج في المتصفح `<title>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title) تحديد عنوان المستند.

```js
<title>My Blog</title>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<title>` {/*title*/}

لتحديد عنوان المستند، اعمل render للـ [component المدمج في المتصفح `<title>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title). يمكنك عمل render لـ `<title>` من أي component، وسيضع React دائمًا عنصر DOM (DOM element) المقابل في رأس المستند (head).

```js
<title>My Blog</title>
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<title>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

* `children`: يقبل `<title>` نصًا فقط ابنًا (child) له. سيصبح هذا النص عنوان المستند. يمكنك أيضًا تمرير الـ components الخاصة بك ما دامت تعرض نصًا فقط.

#### سلوك الـ render الخاص {/*special-rendering-behavior*/}

سيضع React دائمًا عنصر DOM (DOM element) المقابل للـ component `<title>` داخل `<head>` الخاص بالمستند، بغض النظر عن مكان عمل render له في شجرة (tree) React. إن `<head>` هو المكان الوحيد الصالح لوجود `<title>` في الـ DOM، لكن من المريح، ويحافظ على قابلية التركيب، أن يتمكن الـ component الذي يمثل صفحة معينة من عمل render لـ `<title>` الخاص به بنفسه.

هناك استثناءان لذلك:
* إذا كان `<title>` داخل component `<svg>`، فلا يوجد سلوك خاص، لأنه في هذا السياق لا يمثل عنوان المستند بل [تعليقًا توضيحيًا لإمكانية الوصول خاصًا بهذا الرسم SVG](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/title).
* إذا كان لـ `<title>` الـ prop [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop)، فلا يوجد سلوك خاص، لأنه في هذه الحالة لا يمثل عنوان المستند بل metadata عن جزء محدد من الصفحة.

<Pitfall>

اعمل render لـ `<title>` واحد فقط في الوقت نفسه. إذا عمل أكثر من component render لوسم `<title>` معًا، فسيضع React جميع هذه العناوين في رأس المستند. وعندها يكون سلوك المتصفحات ومحركات البحث غير محدد.

</Pitfall>

---

## الاستخدام {/*usage*/}

### تعيين عنوان المستند {/*set-the-document-title*/}

اعمل render للـ component `<title>` من أي component بحيث يكون النص هو الـ children الخاصة به. سيضع React عقدة DOM (DOM node) من نوع `<title>` في `<head>` الخاص بالمستند.

<SandpackWithHTMLOutput>

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';

export default function ContactUsPage() {
  return (
    <ShowRenderedHTML>
      <title>My Site: Contact Us</title>
      <h1>Contact Us</h1>
      <p>Email us at support@example.com</p>
    </ShowRenderedHTML>
  );
}
```

</SandpackWithHTMLOutput>

### استخدام المتغيرات في العنوان {/*use-variables-in-the-title*/}

يجب أن تكون الـ children الخاصة بالـ component `<title>` سلسلة نصية (string) واحدة، أو رقمًا واحدًا أو كائنًا (object) واحدًا له دالة `toString`. قد لا يكون هذا واضحًا، لكن استخدام الأقواس المعقوفة في JSX هكذا:

```js
<title>Results page {pageNumber}</title> // 🔴 Problem: This is not a single string
```

... يجعل الـ component `<title>` يستلم في الواقع مصفوفة (array) من عنصرين (element) كـ children له (السلسلة النصية `"Results page"` وقيمة `pageNumber`). وسيؤدي ذلك إلى خطأ. بدلًا من ذلك، استخدم الاستيفاء النصي (string interpolation) لتمرير سلسلة نصية واحدة إلى `<title>`:

```js
<title>{`Results page ${pageNumber}`}</title>
```
