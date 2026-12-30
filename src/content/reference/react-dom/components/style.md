---
style: "<style>"
---

<Intro>

يتيح لك [الـ component المدمج في المتصفح `<style>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/style) إضافة أوراق أنماط CSS مضمّنة (inline) إلى مستندك.

```js
<style>{` p { color: red; } `}</style>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<style>` {/*style*/}

لإضافة أنماط مضمّنة (inline) إلى مستندك، اعرض [الـ component المدمج في المتصفح `<style>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/style). يمكنك عرض `<style>` من أي component، وسيضع React عنصر (element) DOM المقابل له في رأس المستند (head) [في حالات معينة](#special-rendering-behavior)، ويزيل تكرار الأنماط المتطابقة.

```js
<style>{` p { color: red; } `}</style>
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<style>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

* `children`: سلسلة نصية (string)، وهي مطلوبة. محتوى ورقة الأنماط.
* `precedence`: سلسلة نصية. تخبر React أين ترتّب عقدة DOM (DOM node) الخاصة بـ `<style>` بالنسبة إلى العقد الأخرى في `<head>` المستند، وهذا يحدد أي ورقة أنماط يمكنها تجاوز الأخرى. سيستنتج React أن قيم precedence التي يكتشفها أولًا "أدنى"، وأن القيم التي يكتشفها لاحقًا "أعلى". تعمل أنظمة أنماط كثيرة جيدًا بقيمة precedence واحدة لأن قواعد الأنماط ذرّية. تُجمَع أوراق الأنماط التي لها قيمة precedence نفسها معًا، سواء كانت وسوم `<link>` أو وسوم `<style>` مضمّنة أو حُمّلت باستخدام الدوال (function) [`preinit`](/reference/react-dom/preinit).
* `href`: سلسلة نصية. تتيح لـ React [إزالة تكرار الأنماط](#special-rendering-behavior) التي لها `href` نفسه.
* `media`: سلسلة نصية. تقيّد ورقة الأنماط بـ[استعلام وسائط (media query)](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries) معيّن.
* `nonce`: سلسلة نصية. قيمة [nonce تشفيرية للسماح بالمورد](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى (Content Security Policy) صارمة.
* `title`: سلسلة نصية. تحدد اسم [ورقة أنماط بديلة](https://developer.mozilla.org/en-US/docs/Web/CSS/Alternative_style_sheets).

الـ props **غير الموصى** باستخدامها مع React:

* `blocking`: سلسلة نصية. إذا ضُبطت على `"render"`، فإنها تأمر المتصفح بعدم عرض الصفحة حتى تُحمَّل ورقة الأنماط. يوفر React تحكمًا أدق باستخدام Suspense.

#### سلوك الـ render الخاص {/*special-rendering-behavior*/}

يمكن لـ React نقل الـ components `<style>` إلى `<head>` المستند، وإزالة تكرار أوراق الأنماط المتطابقة، و[عمل suspend](/reference/react/Suspense) أثناء تحميل ورقة الأنماط.

لتفعيل هذا السلوك، وفّر الـ props `href` و`precedence`. سيزيل React تكرار الأنماط إذا كان لها `href` نفسه. ويخبر الـ prop `precedence` React أين يرتّب عقدة DOM (DOM node) الخاصة بـ `<style>` بالنسبة إلى العقد الأخرى في `<head>` المستند، وهذا يحدد أي ورقة أنماط يمكنها تجاوز الأخرى.

لهذه المعاملة الخاصة ثلاثة محاذير:

* سيتجاهل React أي تغييرات في الـ props بعد عمل render للنمط. (سيُصدر React تحذيرًا أثناء التطوير إذا حدث ذلك.)
* سيحذف React جميع الـ props الزائدة عند استخدام الـ prop `precedence` (عدا `href` و`precedence`).
* قد يُبقي React النمط في الـ DOM حتى بعد عمل unmount للـ component الذي عرضه.

---

## الاستخدام {/*usage*/}

### عرض ورقة أنماط CSS مضمّنة {/*rendering-an-inline-css-stylesheet*/}

إذا كان الـ component يعتمد على أنماط CSS معينة ليُعرض بشكل صحيح، فيمكنك عرض ورقة أنماط مضمّنة (inline) داخل الـ component.

يجب أن يحدد الـ prop `href` ورقة الأنماط بشكل فريد، لأن React سيزيل تكرار أوراق الأنماط التي لها `href` نفسه.
وإذا وفّرت الـ prop `precedence`، فسيعيد React ترتيب أوراق الأنماط المضمّنة بحسب ترتيب ظهور هذه القيم في شجرة (tree) الـ components.

لا تُفعّل أوراق الأنماط المضمّنة حدود Suspense (Suspense boundary) أثناء تحميلها،
حتى لو حمّلت موارد غير متزامنة (asynchronous) مثل الخطوط أو الصور.

<SandpackWithHTMLOutput>

```js src/App.js active
import ShowRenderedHTML from './ShowRenderedHTML.js';
import { useId } from 'react';

function PieChart({data, colors}) {
  const id = useId();
  const stylesheet = colors.map((color, index) =>
    `#${id} .color-${index}: \{ color: "${color}"; \}`
  ).join();
  return (
    <>
      <style href={"PieChart-" + JSON.stringify(colors)} precedence="medium">
        {stylesheet}
      </style>
      <svg id={id}>
        …
      </svg>
    </>
  );
}

export default function App() {
  return (
    <ShowRenderedHTML>
      <PieChart data="..." colors={['red', 'green', 'blue']} />
    </ShowRenderedHTML>
  );
}
```

</SandpackWithHTMLOutput>
