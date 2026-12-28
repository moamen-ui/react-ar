---
style: "<style>"
---

<Intro>

يتيح لك [المكوّن المدمج في المتصفح `<style>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/style) إضافة أوراق أنماط CSS مضمّنة إلى مستندك.

```js
<style>{` p { color: red; } `}</style>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<style>` {/*style*/}

لإضافة أنماط مضمّنة إلى مستندك، صيّر [المكوّن المدمج في المتصفح `<style>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/style). يمكنك تصيير `<style>` من أي مكوّن، وسيضع React عنصر DOM المقابل له في رأس المستند (head) [في حالات معينة](#special-rendering-behavior)، ويزيل تكرار الأنماط المتطابقة.

```js
<style>{` p { color: red; } `}</style>
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الخصائص {/*props*/}

يدعم `<style>` جميع [خصائص العناصر الشائعة (props).](/reference/react-dom/components/common#common-props)

* `children`: سلسلة نصية، وهي مطلوبة. محتوى ورقة الأنماط.
* `precedence`: سلسلة نصية. تخبر React أين يرتّب عقدة DOM الخاصة بـ `<style>` بالنسبة إلى العقد الأخرى في `<head>` المستند، وهذا يحدد أي ورقة أنماط يمكنها تجاوز الأخرى. سيستنتج React أن قيم precedence التي يكتشفها أولًا "أدنى"، وأن القيم التي يكتشفها لاحقًا "أعلى". تعمل أنظمة أنماط كثيرة جيدًا بقيمة precedence واحدة لأن قواعد الأنماط ذرّية. تُجمَع أوراق الأنماط التي لها قيمة precedence نفسها معًا، سواء كانت وسوم `<link>` أو وسوم `<style>` مضمّنة أو حُمّلت باستخدام الدوال [`preinit`](/reference/react-dom/preinit).
* `href`: سلسلة نصية. تتيح لـ React [إزالة تكرار الأنماط](#special-rendering-behavior) التي لها `href` نفسه.
* `media`: سلسلة نصية. تقيّد ورقة الأنماط بـ[استعلام وسائط (media query)](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries) معيّن.
* `nonce`: سلسلة نصية. قيمة [nonce تشفيرية للسماح بالمورد](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/nonce) عند استخدام سياسة أمان محتوى (Content Security Policy) صارمة.
* `title`: سلسلة نصية. تحدد اسم [ورقة أنماط بديلة](https://developer.mozilla.org/en-US/docs/Web/CSS/Alternative_style_sheets).

الخصائص **غير الموصى** باستخدامها مع React:

* `blocking`: سلسلة نصية. إذا ضُبطت على `"render"`، فإنها تأمر المتصفح بعدم تصيير الصفحة حتى تُحمَّل ورقة الأنماط. يوفر React تحكمًا أدق باستخدام Suspense.

#### سلوك التصيير الخاص {/*special-rendering-behavior*/}

يمكن لـ React نقل مكوّنات `<style>` إلى `<head>` المستند، وإزالة تكرار أوراق الأنماط المتطابقة، و[تعليق التصيير (suspend)](/reference/react/Suspense) أثناء تحميل ورقة الأنماط.

لتفعيل هذا السلوك، وفّر الخاصيتين `href` و`precedence`. سيزيل React تكرار الأنماط إذا كان لها `href` نفسه. وتخبر الخاصية `precedence` React أين يرتّب عقدة DOM الخاصة بـ `<style>` بالنسبة إلى العقد الأخرى في `<head>` المستند، وهذا يحدد أي ورقة أنماط يمكنها تجاوز الأخرى.

لهذه المعاملة الخاصة ثلاثة محاذير:

* سيتجاهل React أي تغييرات في الخصائص بعد تصيير النمط. (سيُصدر React تحذيرًا أثناء التطوير إذا حدث ذلك.)
* سيحذف React جميع الخصائص الزائدة عند استخدام الخاصية `precedence` (عدا `href` و`precedence`).
* قد يُبقي React النمط في DOM حتى بعد إزالة (unmount) المكوّن الذي صيّره.

---

## الاستخدام {/*usage*/}

### تصيير ورقة أنماط CSS مضمّنة {/*rendering-an-inline-css-stylesheet*/}

إذا كان مكوّن يعتمد على أنماط CSS معينة ليُعرض بشكل صحيح، فيمكنك تصيير ورقة أنماط مضمّنة داخل المكوّن.

يجب أن تحدد الخاصية `href` ورقة الأنماط بشكل فريد، لأن React سيزيل تكرار أوراق الأنماط التي لها `href` نفسه.
وإذا وفّرت الخاصية `precedence`، فسيعيد React ترتيب أوراق الأنماط المضمّنة بحسب ترتيب ظهور هذه القيم في شجرة المكوّنات.

لا تُفعّل أوراق الأنماط المضمّنة حدود Suspense أثناء تحميلها،
حتى لو حمّلت موارد غير متزامنة مثل الخطوط أو الصور.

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
