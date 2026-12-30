---
title: "<textarea>"
---

<Intro>

يتيح لك [الـ component المدمج في المتصفح `<textarea>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea) عرض حقل إدخال نصي متعدد الأسطر.

```js
<textarea />
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<textarea>` {/*textarea*/}

لعرض منطقة نصية (text area)، اعرض [الـ component المدمج في المتصفح `<textarea>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea).

```js
<textarea name="postContent" />
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<textarea>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

يمكنك [جعل المنطقة النصية متحكَّمًا بها (controlled)](#controlling-a-text-area-with-a-state-variable) بتمرير الـ prop `value`:

* `value`: سلسلة نصية (string). تتحكم في النص داخل المنطقة النصية.

عند تمرير `value`، يجب أن تمرر أيضًا معالج `onChange` يحدّث القيمة الممررة.

إذا كان `<textarea>` غير متحكَّم به (uncontrolled)، فيمكنك تمرير الـ prop `defaultValue` بدلًا من ذلك:

* `defaultValue`: سلسلة نصية. تحدد [القيمة الأولية](#providing-an-initial-value-for-a-text-area) للمنطقة النصية.

الـ props التالية الخاصة بـ `<textarea>` تخص المناطق النصية المتحكَّم بها وغير المتحكَّم بها على حد سواء:

* [`autoComplete`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#autocomplete): إما `'on'` أو `'off'`. يحدد سلوك الإكمال التلقائي.
* [`autoFocus`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#autofocus): قيمة منطقية (boolean). إذا كانت `true`، فسينقل React التركيز إلى العنصر عند الـ mount.
* `children`: لا يقبل `<textarea>` أي children. لتحديد القيمة الأولية، استخدم `defaultValue`.
* [`cols`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#cols): رقم. يحدد العرض الافتراضي بوحدة متوسط عرض الحرف. القيمة الافتراضية `20`.
* [`disabled`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#disabled): قيمة منطقية. إذا كانت `true`، فلن يكون الحقل تفاعليًا وسيظهر باهتًا.
* [`form`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#form): سلسلة نصية. تحدد `id` الخاص بالنموذج `<form>` الذي ينتمي إليه هذا الحقل. وإذا لم تُحدَّد، فهو أقرب نموذج أب (parent).
* [`maxLength`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#maxlength): رقم. يحدد الحد الأقصى لطول النص.
* [`minLength`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#minlength): رقم. يحدد الحد الأدنى لطول النص.
* [`name`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#name): سلسلة نصية. تحدد اسم هذا الحقل الذي [يُرسل مع النموذج.](#reading-the-textarea-value-when-submitting-a-form)
* `onChange`: دالة (function) [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). مطلوبة لـ[المناطق النصية المتحكَّم بها.](#controlling-a-text-area-with-a-state-variable) تُستدعى فورًا عندما يغيّر المستخدم قيمة الحقل (فهي تُستدعى مثلًا مع كل ضغطة مفتاح). تتصرف مثل [حدث `input` (event)](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event) في المتصفح.
* `onChangeCapture`: نسخة من `onChange` تُستدعى في [مرحلة الالتقاط (capture).](/learn/responding-to-events#capture-phase-events)
* [`onInput`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event): دالة [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). تُستدعى فورًا عندما يغيّر المستخدم القيمة. ولأسباب تاريخية، فإن المعتاد في React هو استخدام `onChange` بدلًا منها، وهي تعمل بطريقة مشابهة.
* `onInputCapture`: نسخة من `onInput` تُستدعى في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onInvalid`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/invalid_event): دالة [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). تُستدعى إذا فشل حقل في التحقق من الصحة عند إرسال النموذج. وعلى عكس الحدث المدمج `invalid`، يتصاعد (bubbles) حدث `onInvalid` في React.
* `onInvalidCapture`: نسخة من `onInvalid` تُستدعى في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onSelect`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLTextAreaElement/select_event): دالة [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). تُستدعى بعد تغيّر التحديد داخل `<textarea>`. ويوسّع React الحدث `onSelect` ليُستدعى أيضًا عند التحديد الفارغ وعند التعديلات (التي قد تؤثر في التحديد).
* `onSelectCapture`: نسخة من `onSelect` تُستدعى في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`placeholder`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#placeholder): سلسلة نصية. تُعرض بلون باهت عندما تكون قيمة المنطقة النصية فارغة.
* [`readOnly`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#readonly): قيمة منطقية. إذا كانت `true`، فلا يمكن للمستخدم تحرير المنطقة النصية.
* [`required`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#required): قيمة منطقية. إذا كانت `true`، فيجب تقديم قيمة حتى يُرسل النموذج.
* [`rows`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#rows): رقم. يحدد الارتفاع الافتراضي بوحدة متوسط ارتفاع الحرف. القيمة الافتراضية `2`.
* [`wrap`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#wrap): إما `'hard'` أو `'soft'` أو `'off'`. يحدد كيفية التفاف النص عند إرسال النموذج.

#### محاذير {/*caveats*/}

- تمرير الـ children مثل `<textarea>something</textarea>` غير مسموح. [استخدم `defaultValue` للمحتوى الأولي.](#providing-an-initial-value-for-a-text-area)
- إذا تلقت المنطقة النصية الـ prop `value` على هيئة سلسلة نصية (string)، فستُعامل على أنها [متحكَّم بها (controlled).](#controlling-a-text-area-with-a-state-variable)
- لا يمكن أن تكون المنطقة النصية متحكَّمًا بها وغير متحكَّم بها (uncontrolled) في الوقت نفسه.
- لا يمكن للمنطقة النصية التبديل بين كونها متحكَّمًا بها وكونها غير متحكَّم بها طوال عمرها.
- تحتاج كل منطقة نصية متحكَّم بها إلى معالج حدث `onChange` يحدّث بشكل متزامن (synchronous) القيمة التي تستند إليها.

---

## الاستخدام {/*usage*/}

### عرض منطقة نصية {/*displaying-a-text-area*/}

اعرض `<textarea>` لإظهار منطقة نصية. يمكنك تحديد حجمها الافتراضي بالسمتين (attribute) [`rows`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#rows) و[`cols`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea#cols)، لكن المستخدم سيتمكن افتراضيًا من تغيير حجمها. ولتعطيل تغيير الحجم، يمكنك تحديد `resize: none` في CSS.

<Sandpack>

```js
export default function NewPost() {
  return (
    <label>
      Write your post:
      <textarea name="postContent" rows={4} cols={40} />
    </label>
  );
}
```

```css
input { margin-left: 5px; }
textarea { margin-top: 10px; }
label { margin: 10px; }
label, textarea { display: block; }
```

</Sandpack>

---

### توفير تسمية لمنطقة نصية {/*providing-a-label-for-a-text-area*/}

عادةً ستضع كل `<textarea>` داخل وسم [`<label>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label). وهذا يخبر المتصفح بأن هذه التسمية مرتبطة بتلك المنطقة النصية. وعندما ينقر المستخدم على التسمية، سينقل المتصفح التركيز إلى المنطقة النصية. وهذا ضروري أيضًا لإمكانية الوصول (accessibility): إذ سيعلن قارئ الشاشة نص التسمية عندما ينتقل المستخدم بالتركيز إلى المنطقة النصية.

إذا لم تستطع تضمين `<textarea>` داخل `<label>`، فاربط بينهما بتمرير المعرّف نفسه إلى `<textarea id>` و[`<label htmlFor>`.](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLabelElement/htmlFor) ولتجنب التعارض بين نسخ الـ component الواحد، أنشئ هذا المعرّف باستخدام [`useId`.](/reference/react/useId)

<Sandpack>

```js
import { useId } from 'react';

export default function Form() {
  const postTextAreaId = useId();
  return (
    <>
      <label htmlFor={postTextAreaId}>
        Write your post:
      </label>
      <textarea
        id={postTextAreaId}
        name="postContent"
        rows={4}
        cols={40}
      />
    </>
  );
}
```

```css
input { margin: 5px; }
```

</Sandpack>

---

### توفير قيمة أولية لمنطقة نصية {/*providing-an-initial-value-for-a-text-area*/}

يمكنك اختياريًا تحديد القيمة الأولية للمنطقة النصية. مرّرها سلسلة نصية (string) في `defaultValue`.

<Sandpack>

```js
export default function EditPost() {
  return (
    <label>
      Edit your post:
      <textarea
        name="postContent"
        defaultValue="I really enjoyed biking yesterday!"
        rows={4}
        cols={40}
      />
    </label>
  );
}
```

```css
input { margin-left: 5px; }
textarea { margin-top: 10px; }
label { margin: 10px; }
label, textarea { display: block; }
```

</Sandpack>

<Pitfall>

على عكس HTML، فإن تمرير نص أولي مثل `<textarea>Some content</textarea>` غير مدعوم.

</Pitfall>

---

### قراءة قيمة المنطقة النصية عند إرسال نموذج {/*reading-the-text-area-value-when-submitting-a-form*/}

أضف [`<form>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form) حول المنطقة النصية، وبداخله [`<button type="submit">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button). سيستدعي ذلك معالج الحدث `<form onSubmit>` لديك. افتراضيًا، سيرسل المتصفح بيانات النموذج إلى عنوان URL الحالي ويحدّث الصفحة. ويمكنك تجاوز هذا السلوك باستدعاء `e.preventDefault()`. اقرأ بيانات النموذج باستخدام [`new FormData(e.target)`](https://developer.mozilla.org/en-US/docs/Web/API/FormData).
<Sandpack>

```js
export default function EditPost() {
  function handleSubmit(e) {
    // Prevent the browser from reloading the page
    e.preventDefault();

    // Read the form data
    const form = e.target;
    const formData = new FormData(form);

    // You can pass formData as a fetch body directly:
    fetch('/some-api', { method: form.method, body: formData });

    // Or you can work with it as a plain object:
    const formJson = Object.fromEntries(formData.entries());
    console.log(formJson);
  }

  return (
    <form method="post" onSubmit={handleSubmit}>
      <label>
        Post title: <input name="postTitle" defaultValue="Biking" />
      </label>
      <label>
        Edit your post:
        <textarea
          name="postContent"
          defaultValue="I really enjoyed biking yesterday!"
          rows={4}
          cols={40}
        />
      </label>
      <hr />
      <button type="reset">Reset edits</button>
      <button type="submit">Save post</button>
    </form>
  );
}
```

```css
label { display: block; }
input { margin: 5px; }
```

</Sandpack>

<Note>

أعطِ `<textarea>` اسمًا عبر `name`، مثل `<textarea name="postContent" />`. سيُستخدم الاسم `name` الذي حددته مفتاحًا (key) في بيانات النموذج، مثل `{ postContent: "Your post" }`.

</Note>

<Pitfall>

افتراضيًا، سيرسل *أي* `<button>` داخل `<form>` النموذجَ. وقد يكون هذا مفاجئًا! إذا كان لديك component خاص بك باسم `Button`، ففكّر في إرجاع [`<button type="button">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/button) بدلًا من `<button>`. ثم، للتوضيح، استخدم `<button type="submit">` للأزرار التي *يُفترض* بها إرسال النموذج.

</Pitfall>

---

### التحكم في منطقة نصية بمتغير حالة {/*controlling-a-text-area-with-a-state-variable*/}

المنطقة النصية مثل `<textarea />` هي *غير متحكَّم بها (uncontrolled).* حتى لو [مررت قيمة أولية](#providing-an-initial-value-for-a-text-area) مثل `<textarea defaultValue="Initial text" />`، فإن JSX لديك يحدد القيمة الأولية فقط، لا القيمة الحالية.

**لعرض منطقة نصية _متحكَّم بها_ (controlled)، مرّر إليها الـ prop `value`.** سيُجبر React المنطقة النصية على أن تحمل دائمًا القيمة `value` التي مررتها. وعادةً ستتحكم في منطقة نصية بالتصريح عن [متغير حالة (state variable):](/reference/react/useState)

```js {2,6,7}
function NewPost() {
  const [postContent, setPostContent] = useState(''); // Declare a state variable...
  // ...
  return (
    <textarea
      value={postContent} // ...force the input's value to match the state variable...
      onChange={e => setPostContent(e.target.value)} // ... and update the state variable on any edits!
    />
  );
}
```

هذا مفيد إذا أردت عمل re-render لجزء من واجهة المستخدم استجابةً لكل ضغطة مفتاح.

<Sandpack>

```js
import { useState } from 'react';
import MarkdownPreview from './MarkdownPreview.js';

export default function MarkdownEditor() {
  const [postContent, setPostContent] = useState('_Hello,_ **Markdown**!');
  return (
    <>
      <label>
        Enter some markdown:
        <textarea
          value={postContent}
          onChange={e => setPostContent(e.target.value)}
        />
      </label>
      <hr />
      <MarkdownPreview markdown={postContent} />
    </>
  );
}
```

```js src/MarkdownPreview.js
import { Remarkable } from 'remarkable';

const md = new Remarkable();

export default function MarkdownPreview({ markdown }) {
  const renderedHTML = md.render(markdown);
  return <div dangerouslySetInnerHTML={{__html: renderedHTML}} />;
}
```

```json package.json
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "remarkable": "2.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
textarea { display: block; margin-top: 5px; margin-bottom: 10px; }
```

</Sandpack>

<Pitfall>

**إذا مررت `value` دون `onChange`، فستستحيل الكتابة في المنطقة النصية.** عندما تتحكم في منطقة نصية بتمرير `value` إليها، فإنك *تُجبرها* على أن تحمل دائمًا القيمة التي مررتها. لذا إذا مررت متغير حالة بصفته `value` ونسيت تحديث متغير الحالة هذا بشكل متزامن (synchronous) داخل معالج الحدث `onChange`، فسيعيد React المنطقة النصية بعد كل ضغطة مفتاح إلى `value` التي حددتها.

</Pitfall>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### منطقتي النصية لا تتحدث عندما أكتب فيها {/*my-text-area-doesnt-update-when-i-type-into-it*/}

إذا عرضت منطقة نصية مع `value` دون `onChange`، فسترى خطأً في وحدة التحكم (console):

```js
// 🔴 Bug: controlled text area with no onChange handler
<textarea value={something} />
```

<ConsoleBlock level="error">

You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultValue`. Otherwise, set either `onChange` or `readOnly`.

</ConsoleBlock>

كما تقترح رسالة الخطأ، إذا أردت فقط [تحديد القيمة *الأولية*،](#providing-an-initial-value-for-a-text-area) فمرّر `defaultValue` بدلًا من ذلك:

```js
// ✅ Good: uncontrolled text area with an initial value
<textarea defaultValue={something} />
```

وإذا أردت [التحكم في هذه المنطقة النصية بمتغير حالة (state variable)،](#controlling-a-text-area-with-a-state-variable) فحدد معالج `onChange`:

```js
// ✅ Good: controlled text area with onChange
<textarea value={something} onChange={e => setSomething(e.target.value)} />
```

وإذا كانت القيمة للقراءة فقط عن قصد، فأضف الـ prop `readOnly` لإخفاء الخطأ:

```js
// ✅ Good: readonly controlled text area without on change
<textarea value={something} readOnly={true} />
```

---

### مؤشر الكتابة في منطقتي النصية يقفز إلى البداية مع كل ضغطة مفتاح {/*my-text-area-caret-jumps-to-the-beginning-on-every-keystroke*/}

إذا كنت [تتحكم في منطقة نصية،](#controlling-a-text-area-with-a-state-variable) فيجب أن تحدّث متغير الحالة (state variable) الخاص بها إلى قيمة المنطقة النصية القادمة من الـ DOM أثناء `onChange`.

ولا يمكنك تحديثه إلى شيء آخر غير `e.target.value`:

```js
function handleChange(e) {
  // 🔴 Bug: updating an input to something other than e.target.value
  setFirstName(e.target.value.toUpperCase());
}
```

كما لا يمكنك تحديثه بشكل غير متزامن (asynchronous):

```js
function handleChange(e) {
  // 🔴 Bug: updating an input asynchronously
  setTimeout(() => {
    setFirstName(e.target.value);
  }, 100);
}
```

ولإصلاح شيفرتك، حدّثه بشكل متزامن (synchronous) إلى `e.target.value`:

```js
function handleChange(e) {
  // ✅ Updating a controlled input to e.target.value synchronously
  setFirstName(e.target.value);
}
```

إذا لم يحل هذا المشكلة، فمن الممكن أن تُزال المنطقة النصية من الـ DOM وتُضاف إليه من جديد مع كل ضغطة مفتاح. وقد يحدث ذلك إذا كنت [تعيد ضبط الحالة](/learn/preserving-and-resetting-state) عن غير قصد مع كل re-render. فعلى سبيل المثال، قد يحدث ذلك إذا كانت المنطقة النصية أو أحد آبائها (parent) يتلقى دائمًا سمة (attribute) `key` مختلفة، أو إذا كنت تعرّف الـ components متداخلةً (nested)، وهذا غير مسموح في React ويتسبب في عمل remount للـ component «الداخلي» مع كل render.

---

### تظهر لي رسالة الخطأ: "A component is changing an uncontrolled input to be controlled" {/*im-getting-an-error-a-component-is-changing-an-uncontrolled-input-to-be-controlled*/}


إذا زوّدت الـ component بـ `value`، فيجب أن تبقى سلسلة نصية (string) طوال عمره.

لا يمكنك تمرير `value={undefined}` أولًا ثم تمرير `value="some string"` لاحقًا، لأن React لن يعرف هل تريد أن يكون الـ component غير متحكَّم به (uncontrolled) أم متحكَّمًا به (controlled). يجب أن يتلقى الـ component المتحكَّم به دائمًا `value` سلسلة نصية، لا `null` ولا `undefined`.

إذا كانت `value` قادمة من الـ API أو من متغير حالة (state variable)، فقد تُهيَّأ إلى `null` أو `undefined`. في هذه الحالة، إما اضبطها مبدئيًا على سلسلة نصية فارغة (`''`)، أو مرّر `value={someValue ?? ''}` لضمان أن تكون `value` سلسلة نصية.
