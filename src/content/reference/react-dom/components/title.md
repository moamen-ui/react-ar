---
title: "<title>"
---

<Intro>

يتيح لك [مكوّن المتصفح المدمج `<title>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title) تحديد عنوان المستند.

```js
<title>My Blog</title>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<title>` {/*title*/}

لتحديد عنوان المستند، صيّر [مكوّن المتصفح المدمج `<title>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title). يمكنك تصيير `<title>` من أي مكوّن، وسيضع React دائمًا عنصر DOM المقابل في رأس المستند (head).

```js
<title>My Blog</title>
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الخصائص {/*props*/}

يدعم `<title>` جميع [خصائص العناصر الشائعة.](/reference/react-dom/components/common#common-props)

* `children`: يقبل `<title>` نصًا فقط ابنًا له. سيصبح هذا النص عنوان المستند. يمكنك أيضًا تمرير مكوّناتك الخاصة ما دامت تصيّر نصًا فقط.

#### سلوك التصيير الخاص {/*special-rendering-behavior*/}

سيضع React دائمًا عنصر DOM المقابل للمكوّن `<title>` داخل `<head>` الخاص بالمستند، بغض النظر عن موضع تصييره في شجرة React. إن `<head>` هو المكان الوحيد الصالح لوجود `<title>` في DOM، لكن من المريح، ويحافظ على قابلية التركيب، أن يتمكن المكوّن الذي يمثل صفحة معينة من تصيير `<title>` الخاص به بنفسه.

هناك استثناءان لذلك:
* إذا كان `<title>` داخل مكوّن `<svg>`، فلا يوجد سلوك خاص، لأنه في هذا السياق لا يمثل عنوان المستند بل [تعليقًا توضيحيًا لإمكانية الوصول خاصًا بهذا الرسم SVG](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/title).
* إذا كان لـ `<title>` الخاصية [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop)، فلا يوجد سلوك خاص، لأنه في هذه الحالة لا يمثل عنوان المستند بل بيانات وصفية عن جزء محدد من الصفحة.

<Pitfall>

صيّر `<title>` واحدًا فقط في الوقت نفسه. إذا صيّر أكثر من مكوّن وسم `<title>` معًا، فسيضع React جميع هذه العناوين في رأس المستند. وعندها يكون سلوك المتصفحات ومحركات البحث غير محدد.

</Pitfall>

---

## الاستخدام {/*usage*/}

### تعيين عنوان المستند {/*set-the-document-title*/}

صيّر المكوّن `<title>` من أي مكوّن بحيث يكون النص هو ابنه. سيضع React عقدة DOM من نوع `<title>` في `<head>` الخاص بالمستند.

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

يجب أن يكون ابن المكوّن `<title>` سلسلة نصية واحدة. (أو رقمًا واحدًا أو كائنًا واحدًا له دالة `toString`.) قد لا يكون هذا واضحًا، لكن استخدام الأقواس المعقوفة في JSX هكذا:

```js
<title>Results page {pageNumber}</title> // 🔴 Problem: This is not a single string
```

... يجعل المكوّن `<title>` يستلم في الواقع مصفوفة من عنصرين كأبناء (السلسلة النصية `"Results page"` وقيمة `pageNumber`). وسيؤدي ذلك إلى خطأ. بدلًا من ذلك، استخدم الاستيفاء النصي (string interpolation) لتمرير سلسلة نصية واحدة إلى `<title>`:

```js
<title>{`Results page ${pageNumber}`}</title>
```
