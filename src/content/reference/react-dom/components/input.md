---
title: "<input>"
---

<Intro>

يتيح لك [الـ component `<input>` المدمج في المتصفح](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input) عرض أنواع مختلفة من حقول إدخال النماذج.

```js
<input />
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<input>` {/*input*/}

لعرض حقل إدخال، اعمل render للـ component [المدمج في المتصفح `<input>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input).

```js
<input name="myInput" />
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<input>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

- [`formAction`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formaction): سلسلة نصية (string) أو دالة (function). تتجاوز `<form action>` الأب (parent) في الحالتين `type="submit"` و`type="image"`. عندما يُمرَّر عنوان URL إلى `action` يتصرف النموذج كنموذج HTML عادي. وعندما تُمرَّر دالة إلى `formAction` تتولى الدالة معالجة إرسال النموذج. راجع [`<form action>`](/reference/react-dom/components/form#props).

يمكنك [جعل حقل الإدخال متحكَّمًا به (controlled)](#controlling-an-input-with-a-state-variable) بتمرير أحد هذه الـ props:

* [`checked`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement#checked): قيمة منطقية (boolean). في مربع الاختيار أو زر الراديو، تتحكم في ما إذا كان محددًا.
* [`value`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement#value): سلسلة نصية. في حقل النص، تتحكم في نصه. (وفي زر الراديو، تحدد بيانات النموذج الخاصة به.)

عندما تمرر أيًّا منهما، يجب أن تمرر أيضًا معالج `onChange` يحدّث القيمة الممررة.

الـ props التالية الخاصة بـ `<input>` ذات صلة بحقول الإدخال غير المتحكَّم بها (uncontrolled) فقط:

* [`defaultChecked`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement#defaultChecked): قيمة منطقية. تحدد [القيمة الأولية](#providing-an-initial-value-for-an-input) لحقول `type="checkbox"` و`type="radio"`.
* [`defaultValue`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement#defaultValue): سلسلة نصية. تحدد [القيمة الأولية](#providing-an-initial-value-for-an-input) لحقل النص.

الـ props التالية الخاصة بـ `<input>` ذات صلة بحقول الإدخال المتحكَّم بها وغير المتحكَّم بها معًا:

* [`accept`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#accept): سلسلة نصية. تحدد أنواع الملفات المقبولة في حقل `type="file"`.
* [`alt`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#alt): سلسلة نصية. تحدد النص البديل للصورة في حقل `type="image"`.
* [`capture`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#capture): سلسلة نصية. تحدد الوسائط (الميكروفون أو الفيديو أو الكاميرا) التي يلتقطها حقل `type="file"`.
* [`autoComplete`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#autocomplete): سلسلة نصية. تحدد أحد [سلوكيات الإكمال التلقائي](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete#values) الممكنة.
* [`autoFocus`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#autofocus): قيمة منطقية. إذا كانت `true`، فسينقل React التركيز إلى العنصر عند الـ mount.
* [`dirname`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#dirname): سلسلة نصية. تحدد اسم حقل النموذج الخاص باتجاه كتابة العنصر.
* [`disabled`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#disabled): قيمة منطقية. إذا كانت `true`، فلن يكون حقل الإدخال تفاعليًا وسيظهر باهتًا.
* `children`: لا يقبل `<input>` الـ children.
* [`form`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#form): سلسلة نصية. تحدد `id` الخاص بالـ `<form>` الذي ينتمي إليه حقل الإدخال هذا. وإذا حُذفت، فهو أقرب نموذج أب.
* [`formAction`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formaction): سلسلة نصية. تتجاوز `<form action>` الأب في الحالتين `type="submit"` و`type="image"`.
* [`formEnctype`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formenctype): سلسلة نصية. تتجاوز `<form enctype>` الأب في الحالتين `type="submit"` و`type="image"`.
* [`formMethod`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formmethod): سلسلة نصية. تتجاوز `<form method>` الأب في الحالتين `type="submit"` و`type="image"`.
* [`formNoValidate`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formnovalidate): سلسلة نصية. تتجاوز `<form noValidate>` الأب في الحالتين `type="submit"` و`type="image"`.
* [`formTarget`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#formtarget): سلسلة نصية. تتجاوز `<form target>` الأب في الحالتين `type="submit"` و`type="image"`.
* [`height`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#height): سلسلة نصية. تحدد ارتفاع الصورة في `type="image"`.
* [`list`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#list): سلسلة نصية. تحدد `id` الخاص بـ `<datalist>` الذي يحتوي على خيارات الإكمال التلقائي.
* [`max`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#max): رقم. يحدد القيمة العظمى لحقول الإدخال الرقمية وحقول التاريخ والوقت.
* [`maxLength`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#maxlength): رقم. يحدد أقصى طول لحقول النص وغيرها من الحقول.
* [`min`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#min): رقم. يحدد القيمة الصغرى لحقول الإدخال الرقمية وحقول التاريخ والوقت.
* [`minLength`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#minlength): رقم. يحدد أدنى طول لحقول النص وغيرها من الحقول.
* [`multiple`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#multiple): قيمة منطقية. تحدد ما إذا كانت القيم المتعددة مسموحًا بها في `<type="file"` و`type="email"`.
* [`name`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#name): سلسلة نصية. تحدد اسم حقل الإدخال هذا الذي [يُرسَل مع النموذج.](#reading-the-input-values-when-submitting-a-form)
* `onChange`: دالة [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). مطلوبة لـ[حقول الإدخال المتحكَّم بها.](#controlling-an-input-with-a-state-variable) تُطلق فور أن يغيّر المستخدم قيمة الحقل (فمثلًا تُطلق مع كل ضغطة مفتاح). تتصرف مثل [حدث `input` (event)](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event) في المتصفح.
* `onChangeCapture`: نسخة من `onChange` تُطلق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onInput`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event): دالة [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). تُطلق فور أن يغيّر المستخدم القيمة. ولأسباب تاريخية، من المعتاد في React استخدام `onChange` بدلًا منها، وهي تعمل بشكل مشابه.
* `onInputCapture`: نسخة من `onInput` تُطلق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onInvalid`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/invalid_event): دالة [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). تُطلق إذا فشل حقل الإدخال في التحقق عند إرسال النموذج. وعلى عكس الحدث المدمج `invalid`، يتصاعد الحدث `onInvalid` في React.
* `onInvalidCapture`: نسخة من `onInvalid` تُطلق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onSelect`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/select_event): دالة [معالج حدث `Event`](/reference/react-dom/components/common#event-handler). تُطلق بعد أن يتغير التحديد داخل `<input>`. ويوسّع React الحدث `onSelect` ليُطلق أيضًا عند التحديد الفارغ وعند التعديلات (التي قد تؤثر في التحديد).
* `onSelectCapture`: نسخة من `onSelect` تُطلق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`pattern`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#pattern): سلسلة نصية. تحدد النمط الذي يجب أن تطابقه `value`.
* [`placeholder`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#placeholder): سلسلة نصية. تُعرض بلون باهت عندما تكون قيمة الحقل فارغة.
* [`readOnly`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#readonly): قيمة منطقية. إذا كانت `true`، فلا يستطيع المستخدم تعديل الحقل.
* [`required`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#required): قيمة منطقية. إذا كانت `true`، فيجب تقديم قيمة حتى يُرسَل النموذج.
* [`size`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#size): رقم. يشبه ضبط العرض، لكن الوحدة تعتمد على عنصر التحكم.
* [`src`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#src): سلسلة نصية. تحدد مصدر الصورة في حقل `type="image"`.
* [`step`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#step): رقم موجب أو السلسلة `'any'`. تحدد المسافة بين القيم الصالحة.
* [`type`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#type): سلسلة نصية. أحد [أنواع (type) حقول الإدخال.](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#input_types)
* [`width`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#width):  سلسلة نصية. تحدد عرض الصورة في حقل `type="image"`.

#### محاذير {/*caveats*/}

- تحتاج مربعات الاختيار إلى `checked` (أو `defaultChecked`)، وليس `value` (أو `defaultValue`).
- إذا استقبل حقل نص الـ prop `value` كسلسلة نصية (string)، فسيُعامَل [كحقل متحكَّم به (controlled).](#controlling-an-input-with-a-state-variable)
- إذا استقبل مربع اختيار أو زر راديو الـ prop `checked` كقيمة منطقية (boolean)، فسيُعامَل [كحقل متحكَّم به.](#controlling-an-input-with-a-state-variable)
- لا يمكن أن يكون حقل الإدخال متحكَّمًا به وغير متحكَّم به (uncontrolled) في الوقت نفسه.
- لا يمكن لحقل الإدخال أن يتحول بين كونه متحكَّمًا به وغير متحكَّم به طوال عمره.
- يحتاج كل حقل إدخال متحكَّم به إلى معالج حدث `onChange` يحدّث القيمة التي يعتمد عليها بشكل متزامن (synchronous).

---

## الاستخدام {/*usage*/}

### عرض حقول إدخال من أنواع مختلفة {/*displaying-inputs-of-different-types*/}

لعرض حقل إدخال، اعمل render للـ component `<input>`. وسيكون افتراضيًا حقل نص. يمكنك تمرير `type="checkbox"` لمربع اختيار، أو `type="radio"` لزر راديو، [أو أحد أنواع (type) حقول الإدخال الأخرى.](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#input_types)

<Sandpack>

```js
export default function MyForm() {
  return (
    <>
      <label>
        Text input: <input name="myInput" />
      </label>
      <hr />
      <label>
        Checkbox: <input type="checkbox" name="myCheckbox" />
      </label>
      <hr />
      <p>
        Radio buttons:
        <label>
          <input type="radio" name="myRadio" value="option1" />
          Option 1
        </label>
        <label>
          <input type="radio" name="myRadio" value="option2" />
          Option 2
        </label>
        <label>
          <input type="radio" name="myRadio" value="option3" />
          Option 3
        </label>
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin: 5px; }
```

</Sandpack>

---

### إضافة تسمية توضيحية لحقل إدخال {/*providing-a-label-for-an-input*/}

عادةً ستضع كل `<input>` داخل وسم [`<label>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label). وهذا يخبر المتصفح أن هذه التسمية مرتبطة بحقل الإدخال ذاك. وعندما ينقر المستخدم على التسمية، سينقل المتصفح التركيز تلقائيًا إلى حقل الإدخال. وهذا ضروري أيضًا لإمكانية الوصول: فقارئ الشاشة سيعلن نص التسمية عندما ينقل المستخدم التركيز إلى حقل الإدخال المرتبط بها.

إذا لم تستطع تضمين `<input>` داخل `<label>`، فاربط بينهما بتمرير المعرّف نفسه إلى `<input id>` و[`<label htmlFor>`.](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLabelElement/htmlFor) ولتجنب التعارض بين عدة نسخ من component واحد، أنشئ هذا المعرّف باستخدام [`useId`.](/reference/react/useId)

<Sandpack>

```js
import { useId } from 'react';

export default function Form() {
  const ageInputId = useId();
  return (
    <>
      <label>
        Your first name:
        <input name="firstName" />
      </label>
      <hr />
      <label htmlFor={ageInputId}>Your age:</label>
      <input id={ageInputId} name="age" type="number" />
    </>
  );
}
```

```css
input { margin: 5px; }
```

</Sandpack>

---

### تحديد قيمة أولية لحقل إدخال {/*providing-an-initial-value-for-an-input*/}

يمكنك اختياريًا تحديد القيمة الأولية لأي حقل إدخال. مررها كسلسلة نصية (string) في `defaultValue` لحقول النص. أما مربعات الاختيار وأزرار الراديو فينبغي أن تحدد القيمة الأولية بالقيمة المنطقية `defaultChecked` بدلًا من ذلك.

<Sandpack>

```js
export default function MyForm() {
  return (
    <>
      <label>
        Text input: <input name="myInput" defaultValue="Some initial value" />
      </label>
      <hr />
      <label>
        Checkbox: <input type="checkbox" name="myCheckbox" defaultChecked={true} />
      </label>
      <hr />
      <p>
        Radio buttons:
        <label>
          <input type="radio" name="myRadio" value="option1" />
          Option 1
        </label>
        <label>
          <input
            type="radio"
            name="myRadio"
            value="option2"
            defaultChecked={true}
          />
          Option 2
        </label>
        <label>
          <input type="radio" name="myRadio" value="option3" />
          Option 3
        </label>
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin: 5px; }
```

</Sandpack>

---

### قراءة قيم حقول الإدخال عند إرسال نموذج {/*reading-the-input-values-when-submitting-a-form*/}

أضف [`<form>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form) حول حقول الإدخال، وبداخله [`<button type="submit">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button). سيستدعي ذلك معالج الحدث `<form onSubmit>` الخاص بك. افتراضيًا، سيرسل المتصفح بيانات النموذج إلى عنوان URL الحالي ويحدّث الصفحة. يمكنك تجاوز هذا السلوك باستدعاء `e.preventDefault()`. اقرأ بيانات النموذج باستخدام [`new FormData(e.target)`](https://developer.mozilla.org/en-US/docs/Web/API/FormData).
<Sandpack>

```js
export default function MyForm() {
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
        Text input: <input name="myInput" defaultValue="Some initial value" />
      </label>
      <hr />
      <label>
        Checkbox: <input type="checkbox" name="myCheckbox" defaultChecked={true} />
      </label>
      <hr />
      <p>
        Radio buttons:
        <label><input type="radio" name="myRadio" value="option1" /> Option 1</label>
        <label><input type="radio" name="myRadio" value="option2" defaultChecked={true} /> Option 2</label>
        <label><input type="radio" name="myRadio" value="option3" /> Option 3</label>
      </p>
      <hr />
      <button type="reset">Reset form</button>
      <button type="submit">Submit form</button>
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

أعطِ `name` لكل `<input>`، مثل `<input name="firstName" defaultValue="Taylor" />`. سيُستخدم `name` الذي حددته كمفتاح (key) في بيانات النموذج، مثل `{ firstName: "Taylor" }`.

</Note>

<Pitfall>

افتراضيًا، يرسل `<button>` داخل `<form>` دون سمة (attribute) `type` النموذجَ. وقد يكون هذا مفاجئًا! إذا كان لديك React component مخصص باسم `Button`، ففكّر في استخدام [`<button type="button">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button) بدلًا من `<button>` (بدون نوع). ثم، لتكون صريحًا، استخدم `<button type="submit">` للأزرار التي *يُفترض* أن ترسل النموذج.

</Pitfall>

---

### التحكم في حقل إدخال بمتغير حالة {/*controlling-an-input-with-a-state-variable*/}

حقل الإدخال مثل `<input />` *غير متحكَّم به (uncontrolled).* حتى لو [مررت قيمة أولية](#providing-an-initial-value-for-an-input) مثل `<input defaultValue="Initial text" />`، فإن JSX لديك يحدد القيمة الأولية فقط. ولا يتحكم في القيمة التي ينبغي أن تكون للحقل الآن.

**لعرض حقل إدخال _متحكَّم به (controlled)_، مرر إليه الـ prop `value` (أو `checked` لمربعات الاختيار وأزرار الراديو).** سيُجبر React حقل الإدخال على أن تكون له دائمًا القيمة `value` التي مررتها. وعادةً ستفعل ذلك بتعريف [متغير حالة (state variable):](/reference/react/useState)

```js {2,6,7}
function Form() {
  const [firstName, setFirstName] = useState(''); // Declare a state variable...
  // ...
  return (
    <input
      value={firstName} // ...force the input's value to match the state variable...
      onChange={e => setFirstName(e.target.value)} // ... and update the state variable on any edits!
    />
  );
}
```

يكون حقل الإدخال المتحكَّم به منطقيًا إذا كنت تحتاج إلى الحالة على أي حال، مثلًا لعمل re-render لواجهتك مع كل تعديل:

```js {2,9}
function Form() {
  const [firstName, setFirstName] = useState('');
  return (
    <>
      <label>
        First name:
        <input value={firstName} onChange={e => setFirstName(e.target.value)} />
      </label>
      {firstName !== '' && <p>Your name is {firstName}.</p>}
      ...
```

وهو مفيد أيضًا إذا أردت تقديم عدة طرق لتعديل حالة الحقل (مثل النقر على زر):

```js {3-4,10-11,14}
function Form() {
  // ...
  const [age, setAge] = useState('');
  const ageAsNumber = Number(age);
  return (
    <>
      <label>
        Age:
        <input
          value={age}
          onChange={e => setAge(e.target.value)}
          type="number"
        />
        <button onClick={() => setAge(ageAsNumber + 10)}>
          Add 10 years
        </button>
```

ينبغي ألا تكون القيمة `value` التي تمررها إلى الـ components المتحكَّم بها `undefined` أو `null`. وإذا كنت تحتاج إلى أن تكون القيمة الأولية فارغة (كما في الحقل `firstName` أدناه)، فهيّئ متغير الحالة بسلسلة نصية (string) فارغة (`''`).

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [firstName, setFirstName] = useState('');
  const [age, setAge] = useState('20');
  const ageAsNumber = Number(age);
  return (
    <>
      <label>
        First name:
        <input
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
        />
      </label>
      <label>
        Age:
        <input
          value={age}
          onChange={e => setAge(e.target.value)}
          type="number"
        />
        <button onClick={() => setAge(ageAsNumber + 10)}>
          Add 10 years
        </button>
      </label>
      {firstName !== '' &&
        <p>Your name is {firstName}.</p>
      }
      {ageAsNumber > 0 &&
        <p>Your age is {ageAsNumber}.</p>
      }
    </>
  );
}
```

```css
label { display: block; }
input { margin: 5px; }
p { font-weight: bold; }
```

</Sandpack>

<Pitfall>

**إذا مررت `value` دون `onChange`، فستستحيل الكتابة في حقل الإدخال.** عندما تتحكم في حقل إدخال بتمرير `value` إليه، فإنك *تجبره* على أن تكون له دائمًا القيمة التي مررتها. لذا إذا مررت متغير حالة كقيمة `value` لكنك نسيت تحديث متغير الحالة هذا بشكل متزامن (synchronous) أثناء معالج الحدث `onChange`، فسيعيد React حقل الإدخال بعد كل ضغطة مفتاح إلى القيمة `value` التي حددتها.

</Pitfall>

---

### تحسين الـ re-render مع كل ضغطة مفتاح {/*optimizing-re-rendering-on-every-keystroke*/}

عندما تستخدم حقل إدخال متحكَّمًا به (controlled)، فإنك تضبط الحالة (state) مع كل ضغطة مفتاح. وإذا كان الـ component الذي يحتوي على حالتك يعمل re-render لشجرة (tree) كبيرة، فقد يصبح ذلك بطيئًا. هناك عدة طرق لتحسين أداء الـ re-render.

فمثلًا، افترض أنك تبدأ بنموذج يعمل re-render لمحتوى الصفحة كله مع كل ضغطة مفتاح:

```js {5-8}
function App() {
  const [firstName, setFirstName] = useState('');
  return (
    <>
      <form>
        <input value={firstName} onChange={e => setFirstName(e.target.value)} />
      </form>
      <PageContent />
    </>
  );
}
```

وبما أن `<PageContent />` لا يعتمد على حالة حقل الإدخال، فيمكنك نقل حالة الحقل إلى component خاص به:

```js {4,10-17}
function App() {
  return (
    <>
      <SignupForm />
      <PageContent />
    </>
  );
}

function SignupForm() {
  const [firstName, setFirstName] = useState('');
  return (
    <form>
      <input value={firstName} onChange={e => setFirstName(e.target.value)} />
    </form>
  );
}
```

يحسّن هذا الأداء بشكل كبير، لأن `SignupForm` وحده هو الذي يعمل re-render الآن مع كل ضغطة مفتاح.

وإذا لم يكن هناك سبيل لتجنب الـ re-render (مثلًا إذا كان `PageContent` يعتمد على قيمة حقل البحث)، فإن [`useDeferredValue`](/reference/react/useDeferredValue#deferring-re-rendering-for-a-part-of-the-ui) يتيح لك إبقاء حقل الإدخال المتحكَّم به سريع الاستجابة حتى أثناء re-render كبير.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### حقل النص لا يتغير عندما أكتب فيه {/*my-text-input-doesnt-update-when-i-type-into-it*/}

إذا عرضت حقل إدخال مع `value` دون `onChange`، فسترى خطأً في وحدة التحكم (console):

```js
// 🔴 Bug: controlled text input with no onChange handler
<input value={something} />
```

<ConsoleBlock level="error">

You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultValue`. Otherwise, set either `onChange` or `readOnly`.

</ConsoleBlock>

كما تقترح رسالة الخطأ، إذا كنت تريد فقط [تحديد القيمة *الأولية،*](#providing-an-initial-value-for-an-input) فمرر `defaultValue` بدلًا من ذلك:

```js
// ✅ Good: uncontrolled input with an initial value
<input defaultValue={something} />
```

وإذا أردت [التحكم في حقل الإدخال هذا بمتغير حالة (state variable)،](#controlling-an-input-with-a-state-variable) فحدد معالج `onChange`:

```js
// ✅ Good: controlled input with onChange
<input value={something} onChange={e => setSomething(e.target.value)} />
```

وإذا كانت القيمة للقراءة فقط عن قصد، فأضف الـ prop `readOnly` لإخفاء الخطأ:

```js
// ✅ Good: readonly controlled input without on change
<input value={something} readOnly={true} />
```

---

### مربع الاختيار لا يتغير عندما أنقر عليه {/*my-checkbox-doesnt-update-when-i-click-on-it*/}

إذا عرضت مربع اختيار مع `checked` دون `onChange`، فسترى خطأً في وحدة التحكم (console):

```js
// 🔴 Bug: controlled checkbox with no onChange handler
<input type="checkbox" checked={something} />
```

<ConsoleBlock level="error">

You provided a `checked` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultChecked`. Otherwise, set either `onChange` or `readOnly`.

</ConsoleBlock>

كما تقترح رسالة الخطأ، إذا كنت تريد فقط [تحديد القيمة *الأولية،*](#providing-an-initial-value-for-an-input) فمرر `defaultChecked` بدلًا من ذلك:

```js
// ✅ Good: uncontrolled checkbox with an initial value
<input type="checkbox" defaultChecked={something} />
```

وإذا أردت [التحكم في مربع الاختيار هذا بمتغير حالة (state variable)،](#controlling-an-input-with-a-state-variable) فحدد معالج `onChange`:

```js
// ✅ Good: controlled checkbox with onChange
<input type="checkbox" checked={something} onChange={e => setSomething(e.target.checked)} />
```

<Pitfall>

تحتاج إلى قراءة `e.target.checked` بدلًا من `e.target.value` في مربعات الاختيار.

</Pitfall>

وإذا كان مربع الاختيار للقراءة فقط عن قصد، فأضف الـ prop `readOnly` لإخفاء الخطأ:

```js
// ✅ Good: readonly controlled input without on change
<input type="checkbox" checked={something} readOnly={true} />
```

---

### مؤشر الكتابة في حقل الإدخال يقفز إلى البداية مع كل ضغطة مفتاح {/*my-input-caret-jumps-to-the-beginning-on-every-keystroke*/}

إذا كنت [تتحكم في حقل إدخال،](#controlling-an-input-with-a-state-variable) فيجب أن تحدّث متغير حالته (state variable) إلى قيمة الحقل القادمة من الـ DOM أثناء `onChange`.

ولا يمكنك تحديثه إلى شيء غير `e.target.value` (أو `e.target.checked` في مربعات الاختيار):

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

إذا لم يحل ذلك المشكلة، فمن الممكن أن يُزال حقل الإدخال من الـ DOM ويُضاف من جديد مع كل ضغطة مفتاح. يمكن أن يحدث هذا إذا كنت [تعيد ضبط الحالة](/learn/preserving-and-resetting-state) عن غير قصد مع كل re-render، مثلًا إذا كان حقل الإدخال أو أحد آبائه (parent) يستقبل دائمًا سمة (attribute) `key` مختلفة، أو إذا كنت تضمّن تعريفات دوال (function) الـ components داخل بعضها (وهذا غير مدعوم ويجعل الـ component «الداخلي» يُعد دائمًا شجرة (tree) مختلفة).

---

### تظهر لي رسالة الخطأ: "A component is changing an uncontrolled input to be controlled" {/*im-getting-an-error-a-component-is-changing-an-uncontrolled-input-to-be-controlled*/}


إذا مررت `value` إلى الـ component، فيجب أن تبقى سلسلة نصية (string) طوال عمره.

لا يمكنك تمرير `value={undefined}` أولًا ثم تمرير `value="some string"` لاحقًا، لأن React لن يعرف هل تريد أن يكون الـ component غير متحكَّم به (uncontrolled) أم متحكَّمًا به (controlled). ينبغي أن يستقبل الـ component المتحكَّم به دائمًا `value` كسلسلة نصية، وليس `null` أو `undefined`.

إذا كانت `value` قادمة من API أو من متغير حالة (state variable)، فقد تُهيَّأ إلى `null` أو `undefined`. في هذه الحالة، إما أن تضبطها في البداية على سلسلة نصية فارغة (`''`)، أو أن تمرر `value={someValue ?? ''}` لتضمن أن `value` سلسلة نصية.

وبالمثل، إذا مررت `checked` إلى مربع اختيار، فتأكد من أنها دائمًا قيمة منطقية (boolean).