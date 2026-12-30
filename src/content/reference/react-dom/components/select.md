---
title: "<select>"
---

<Intro>

يتيح لك [الـ component المدمج في المتصفح `<select>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select) عرض مربع اختيار يحتوي على خيارات.

```js
<select>
  <option value="someOption">Some option</option>
  <option value="otherOption">Other option</option>
</select>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<select>` {/*select*/}

لعرض مربع اختيار، اعرض الـ component المدمج في المتصفح [`<select>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select).

```js
<select>
  <option value="someOption">Some option</option>
  <option value="otherOption">Other option</option>
</select>
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<select>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

يمكنك [جعل مربع الاختيار متحكَّمًا به (controlled)](#controlling-a-select-box-with-a-state-variable) بتمرير الـ prop `value`:

* `value`: سلسلة نصية (string)، أو مصفوفة (array) من السلاسل النصية عند استخدام [`multiple={true}`](#enabling-multiple-selection). تتحكم في الخيار المحدد. يجب أن تطابق كل سلسلة نصية قيمة `value` لأحد عناصر `<option>` المتداخلة (nested) داخل `<select>`.

عند تمرير `value` يجب أن تمرر أيضًا معالج `onChange` يحدّث القيمة الممررة.

إذا كان `<select>` غير متحكَّم به (uncontrolled)، فيمكنك تمرير الـ prop `defaultValue` بدلًا من ذلك:

* `defaultValue`: سلسلة نصية، أو مصفوفة من السلاسل النصية عند استخدام [`multiple={true}`](#enabling-multiple-selection). تحدد [الخيار المحدد مبدئيًا.](#providing-an-initially-selected-option)

الـ props التالية الخاصة بـ `<select>` تنطبق على مربعات الاختيار المتحكَّم بها وغير المتحكَّم بها على حد سواء:

* [`autoComplete`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#autocomplete): سلسلة نصية. تحدد أحد [سلوكيات الإكمال التلقائي](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete#values) الممكنة.
* [`autoFocus`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#autofocus): قيمة منطقية (boolean). إذا كانت `true`، فسينقل React التركيز إلى العنصر عند الـ mount.
* `children`: يقبل `<select>` الـ components [`<option>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option) و[`<optgroup>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/optgroup) و[`<datalist>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/datalist) كـ children. ويمكنك أيضًا تمرير الـ components الخاصة بك ما دامت تعرض في النهاية أحد الـ components المسموح بها. وإذا مررت الـ components الخاصة بك التي تعرض وسوم `<option>` في النهاية، فيجب أن يكون لكل `<option>` تعرضه `value`.
* [`disabled`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#disabled): قيمة منطقية. إذا كانت `true`، فلن يكون مربع الاختيار تفاعليًا وسيظهر باهتًا.
* [`form`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#form): سلسلة نصية. تحدد `id` النموذج `<form>` الذي ينتمي إليه مربع الاختيار. وإذا حُذفت، فهو أقرب نموذج أب (parent).
* [`multiple`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#multiple): قيمة منطقية. إذا كانت `true`، فيسمح المتصفح بـ[الاختيار المتعدد.](#enabling-multiple-selection)
* [`name`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#name): سلسلة نصية. تحدد اسم مربع الاختيار هذا الذي [يُرسل مع النموذج.](#reading-the-select-box-value-when-submitting-a-form)
* `onChange`: دالة (function) [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). مطلوبة لـ[مربعات الاختيار المتحكَّم بها.](#controlling-a-select-box-with-a-state-variable) تُستدعى فورًا عندما يختار المستخدم خيارًا مختلفًا. وتتصرف مثل [حدث `input` (event)](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event) في المتصفح.
* `onChangeCapture`: نسخة من `onChange` تُستدعى في [مرحلة الالتقاط (capture phase).](/learn/responding-to-events#capture-phase-events)
* [`onInput`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event): دالة [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). تُستدعى فورًا عندما يغيّر المستخدم القيمة. ولأسباب تاريخية، من المعتاد في React استخدام `onChange` بدلًا منها، وهي تعمل بطريقة مشابهة.
* `onInputCapture`: نسخة من `onInput` تُستدعى في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onInvalid`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/invalid_event): دالة [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). تُستدعى إذا فشل حقل إدخال في التحقق عند إرسال النموذج. وعلى عكس الحدث المدمج `invalid`، فإن الحدث `onInvalid` في React ينتشر صعودًا (bubbles).
* `onInvalidCapture`: نسخة من `onInvalid` تُستدعى في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`required`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#required): قيمة منطقية. إذا كانت `true`، فيجب تقديم قيمة حتى يُرسل النموذج.
* [`size`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#size): رقم. يحدد العدد المفضّل للعناصر المرئية مبدئيًا في مربعات الاختيار ذات `multiple={true}`.

#### محاذير {/*caveats*/}

- على عكس HTML، لا يُدعم تمرير السمة (attribute) `selected` إلى `<option>`. بدلًا من ذلك، استخدم [`<select defaultValue>`](#providing-an-initially-selected-option) لمربعات الاختيار غير المتحكَّم بها و[`<select value>`](#controlling-a-select-box-with-a-state-variable) لمربعات الاختيار المتحكَّم بها.
- إذا استلم مربع الاختيار الـ prop `value`، فسوف [يُعامَل على أنه متحكَّم به.](#controlling-a-select-box-with-a-state-variable)
- لا يمكن أن يكون مربع الاختيار متحكَّمًا به وغير متحكَّم به في الوقت نفسه.
- لا يمكن لمربع الاختيار أن ينتقل بين كونه متحكَّمًا به وغير متحكَّم به طوال عمره.
- يحتاج كل مربع اختيار متحكَّم به إلى معالج حدث `onChange` يحدّث بشكل متزامن (synchronous) القيمة التي يعتمد عليها.

---

## الاستخدام {/*usage*/}

### عرض مربع اختيار مع خيارات {/*displaying-a-select-box-with-options*/}

اعرض `<select>` وبداخله قائمة من الـ components `<option>` لإظهار مربع اختيار. أعطِ كل `<option>` قيمة `value` تمثل البيانات التي ستُرسل مع النموذج.

<Sandpack>

```js
export default function FruitPicker() {
  return (
    <label>
      Pick a fruit:
      <select name="selectedFruit">
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
        <option value="orange">Orange</option>
      </select>
    </label>
  );
}
```

```css
select { margin: 5px; }
```

</Sandpack>

---

### توفير تسمية لمربع الاختيار {/*providing-a-label-for-a-select-box*/}

عادةً ستضع كل `<select>` داخل وسم [`<label>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label). هذا يخبر المتصفح أن هذه التسمية مرتبطة بمربع الاختيار ذاك. وعندما ينقر المستخدم على التسمية، سينقل المتصفح التركيز تلقائيًا إلى مربع الاختيار. وهذا ضروري أيضًا لإمكانية الوصول: إذ سيقرأ قارئ الشاشة نص التسمية عندما ينتقل التركيز إلى مربع الاختيار.

إذا لم تستطع تضمين `<select>` داخل `<label>`، فاربط بينهما بتمرير المعرّف نفسه إلى `<select id>` و[`<label htmlFor>`.](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLabelElement/htmlFor) ولتجنّب التعارض بين عدة نسخ من الـ component نفسه، ولّد هذا المعرّف باستخدام [`useId`.](/reference/react/useId)

<Sandpack>

```js
import { useId } from 'react';

export default function Form() {
  const vegetableSelectId = useId();
  return (
    <>
      <label>
        Pick a fruit:
        <select name="selectedFruit">
          <option value="apple">Apple</option>
          <option value="banana">Banana</option>
          <option value="orange">Orange</option>
        </select>
      </label>
      <hr />
      <label htmlFor={vegetableSelectId}>
        Pick a vegetable:
      </label>
      <select id={vegetableSelectId} name="selectedVegetable">
        <option value="cucumber">Cucumber</option>
        <option value="corn">Corn</option>
        <option value="tomato">Tomato</option>
      </select>
    </>
  );
}
```

```css
select { margin: 5px; }
```

</Sandpack>


---

### توفير خيار محدد مبدئيًا {/*providing-an-initially-selected-option*/}

افتراضيًا، سيحدد المتصفح أول `<option>` في القائمة. لتحديد خيار مختلف افتراضيًا، مرر `value` الخاصة بذلك `<option>` بوصفها `defaultValue` إلى العنصر `<select>`.

<Sandpack>

```js
export default function FruitPicker() {
  return (
    <label>
      Pick a fruit:
      <select name="selectedFruit" defaultValue="orange">
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
        <option value="orange">Orange</option>
      </select>
    </label>
  );
}
```

```css
select { margin: 5px; }
```

</Sandpack>

<Pitfall>

على عكس HTML، لا يُدعم تمرير السمة (attribute) `selected` إلى عنصر `<option>` بعينه.

</Pitfall>

---

### تمكين الاختيار المتعدد {/*enabling-multiple-selection*/}

مرر `multiple={true}` إلى `<select>` ليتمكن المستخدم من تحديد عدة خيارات. في هذه الحالة، إذا حددت أيضًا `defaultValue` لاختيار الخيارات المحددة مبدئيًا، فيجب أن تكون مصفوفة (array).

<Sandpack>

```js
export default function FruitPicker() {
  return (
    <label>
      Pick some fruits:
      <select
        name="selectedFruit"
        defaultValue={['orange', 'banana']}
        multiple={true}
      >
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
        <option value="orange">Orange</option>
      </select>
    </label>
  );
}
```

```css
select { display: block; margin-top: 10px; width: 200px; }
```

</Sandpack>

---

### قراءة قيمة مربع الاختيار عند إرسال نموذج {/*reading-the-select-box-value-when-submitting-a-form*/}

أضف [`<form>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form) حول مربع الاختيار، وبداخله [`<button type="submit">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button). سيستدعي ذلك معالج الحدث `<form onSubmit>`. افتراضيًا، سيرسل المتصفح بيانات النموذج إلى عنوان URL الحالي ويعيد تحميل الصفحة. يمكنك تغيير هذا السلوك باستدعاء `e.preventDefault()`. اقرأ بيانات النموذج باستخدام [`new FormData(e.target)`](https://developer.mozilla.org/en-US/docs/Web/API/FormData).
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
    // You can generate a URL out of it, as the browser does by default:
    console.log(new URLSearchParams(formData).toString());
    // You can work with it as a plain object.
    const formJson = Object.fromEntries(formData.entries());
    console.log(formJson); // (!) This doesn't include multiple select values
    // Or you can get an array of name-value pairs.
    console.log([...formData.entries()]);
  }

  return (
    <form method="post" onSubmit={handleSubmit}>
      <label>
        Pick your favorite fruit:
        <select name="selectedFruit" defaultValue="orange">
          <option value="apple">Apple</option>
          <option value="banana">Banana</option>
          <option value="orange">Orange</option>
        </select>
      </label>
      <label>
        Pick all your favorite vegetables:
        <select
          name="selectedVegetables"
          multiple={true}
          defaultValue={['corn', 'tomato']}
        >
          <option value="cucumber">Cucumber</option>
          <option value="corn">Corn</option>
          <option value="tomato">Tomato</option>
        </select>
      </label>
      <hr />
      <button type="reset">Reset</button>
      <button type="submit">Submit</button>
    </form>
  );
}
```

```css
label, select { display: block; }
label { margin-bottom: 20px; }
```

</Sandpack>

<Note>

أعطِ `<select>` اسمًا `name`، مثل `<select name="selectedFruit" />`. سيُستخدم الاسم `name` الذي حددته مفتاحًا في بيانات النموذج، مثل `{ selectedFruit: "orange" }`.

إذا استخدمت `<select multiple={true}>`، فإن [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) التي ستقرؤها من النموذج ستتضمن كل قيمة محددة كزوج اسم وقيمة منفصل. تمعّن في سجلات وحدة التحكم (console) في المثال أعلاه.

</Note>

<Pitfall>

افتراضيًا، *أي* `<button>` داخل `<form>` سيرسله. وقد يكون هذا مفاجئًا! إذا كان لديك component مخصص باسم `Button`، ففكّر في أن يُرجع [`<button type="button">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/button) بدلًا من `<button>`. ثم، للتوضيح، استخدم `<button type="submit">` للأزرار التي *يُفترض* أن ترسل النموذج.

</Pitfall>

---

### التحكم في مربع الاختيار بمتغير حالة {/*controlling-a-select-box-with-a-state-variable*/}

مربع الاختيار مثل `<select />` *غير متحكَّم به (uncontrolled).* وحتى لو [مررت قيمة محددة مبدئيًا](#providing-an-initially-selected-option) مثل `<select defaultValue="orange" />`، فإن JSX لديك يحدد القيمة المبدئية فقط، لا القيمة الحالية.

**لعرض مربع اختيار _متحكَّم به_ (controlled)، مرر إليه الـ prop `value`.** سيجبر React مربع الاختيار على أن تكون له دائمًا القيمة `value` التي مررتها. وعادةً ستتحكم في مربع الاختيار بالتصريح عن [متغير حالة (state variable):](/reference/react/useState)

```js {2,6,7}
function FruitPicker() {
  const [selectedFruit, setSelectedFruit] = useState('orange'); // Declare a state variable...
  // ...
  return (
    <select
      value={selectedFruit} // ...force the select's value to match the state variable...
      onChange={e => setSelectedFruit(e.target.value)} // ... and update the state variable on any change!
    >
      <option value="apple">Apple</option>
      <option value="banana">Banana</option>
      <option value="orange">Orange</option>
    </select>
  );
}
```

هذا مفيد إذا أردت عمل re-render لجزء من واجهة المستخدم استجابةً لكل اختيار.

<Sandpack>

```js
import { useState } from 'react';

export default function FruitPicker() {
  const [selectedFruit, setSelectedFruit] = useState('orange');
  const [selectedVegs, setSelectedVegs] = useState(['corn', 'tomato']);
  return (
    <>
      <label>
        Pick a fruit:
        <select
          value={selectedFruit}
          onChange={e => setSelectedFruit(e.target.value)}
        >
          <option value="apple">Apple</option>
          <option value="banana">Banana</option>
          <option value="orange">Orange</option>
        </select>
      </label>
      <hr />
      <label>
        Pick all your favorite vegetables:
        <select
          multiple={true}
          value={selectedVegs}
          onChange={e => {
            const options = [...e.target.selectedOptions];
            const values = options.map(option => option.value);
            setSelectedVegs(values);
          }}
        >
          <option value="cucumber">Cucumber</option>
          <option value="corn">Corn</option>
          <option value="tomato">Tomato</option>
        </select>
      </label>
      <hr />
      <p>Your favorite fruit: {selectedFruit}</p>
      <p>Your favorite vegetables: {selectedVegs.join(', ')}</p>
    </>
  );
}
```

```css
select { margin-bottom: 10px; display: block; }
```

</Sandpack>

<Pitfall>

**إذا مررت `value` بدون `onChange`، فسيستحيل تحديد أي خيار.** عندما تتحكم في مربع اختيار بتمرير `value` إليه، فأنت *تجبره* على أن تكون له دائمًا القيمة التي مررتها. لذا إذا مررت متغير حالة بوصفه `value` ونسيت تحديث متغير الحالة هذا بشكل متزامن (synchronous) داخل معالج الحدث `onChange`، فسيعيد React مربع الاختيار بعد كل ضغطة مفتاح إلى `value` التي حددتها.

على عكس HTML، لا يُدعم تمرير السمة (attribute) `selected` إلى عنصر `<option>` بعينه.

</Pitfall>
