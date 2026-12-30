---
title: الاستجابة للمدخلات باستخدام الحالة
---

<Intro>

يوفر React طريقة تصريحية (declarative) للتعامل مع واجهة المستخدم. فبدلًا من تعديل أجزاء منفردة من واجهة المستخدم مباشرةً، تصف الحالات (state) المختلفة التي يمكن أن يكون فيها الـ component، وتنتقل بينها استجابةً لمدخلات المستخدم. وهذا مشابه لطريقة تفكير المصممين في واجهة المستخدم.

</Intro>

<YouWillLearn>

* كيف تختلف البرمجة التصريحية لواجهة المستخدم عن البرمجة الأمرية (imperative) لها
* كيفية حصر الحالات المرئية المختلفة التي يمكن أن يكون فيها الـ component
* كيفية إطلاق التغييرات بين الحالات المرئية المختلفة من الشيفرة

</YouWillLearn>

## مقارنة واجهة المستخدم التصريحية بالأمرية {/*how-declarative-ui-compares-to-imperative*/}

عندما تصمم تفاعلات واجهة المستخدم، فغالبًا ما تفكر في كيفية *تغيّر* واجهة المستخدم استجابةً لإجراءات المستخدم. فكّر في نموذج يتيح للمستخدم إرسال إجابة:

* عندما تكتب شيئًا في النموذج، **يُفعَّل** الزر "Submit".
* عندما تضغط على "Submit"، **يُعطَّل** كل من النموذج والزر، و**يظهر** مؤشر التحميل.
* إذا نجح طلب الشبكة (request)، **يختفي** النموذج، و**تظهر** رسالة "Thank you".
* إذا فشل طلب الشبكة، **تظهر** رسالة خطأ، و**يُفعَّل** النموذج مرة أخرى.

في **البرمجة الأمرية** (imperative)، يتوافق ما سبق مباشرةً مع طريقة تنفيذك للتفاعل. عليك كتابة التعليمات الدقيقة لتعديل واجهة المستخدم بناءً على ما حدث للتو. إليك طريقة أخرى للتفكير في الأمر: تخيّل أنك تركب بجانب شخص في سيارة وتخبره عند كل منعطف إلى أين يتجه.

<Illustration src="/images/docs/illustrations/i_imperative-ui-programming.png"  alt="في سيارة يقودها شخص يبدو عليه القلق ويمثّل JavaScript، يأمر راكب السائقَ بتنفيذ سلسلة من التوجيهات المعقدة منعطفًا تلو الآخر." />

هو لا يعرف إلى أين تريد أن تذهب، بل يتبع أوامرك فقط. (وإذا أعطيته اتجاهات خاطئة، فسينتهي بك المطاف في المكان الخطأ!) تُسمّى هذه البرمجة *أمرية* لأن عليك أن "تأمر" كل عنصر (element)، من مؤشر التحميل إلى الزر، مخبرًا الحاسوب *كيف* يحدّث واجهة المستخدم.

في هذا المثال على البرمجة الأمرية لواجهة المستخدم، بُني النموذج *بدون* React. وهو يستخدم الـ[DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model) المتصفح فقط:

<Sandpack>

```js src/index.js active
async function handleFormSubmit(e) {
  e.preventDefault();
  disable(textarea);
  disable(button);
  show(loadingMessage);
  hide(errorMessage);
  try {
    await submitForm(textarea.value);
    show(successMessage);
    hide(form);
  } catch (err) {
    show(errorMessage);
    errorMessage.textContent = err.message;
  } finally {
    hide(loadingMessage);
    enable(textarea);
    enable(button);
  }
}

function handleTextareaChange() {
  if (textarea.value.length === 0) {
    disable(button);
  } else {
    enable(button);
  }
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

function enable(el) {
  el.disabled = false;
}

function disable(el) {
  el.disabled = true;
}

function submitForm(answer) {
  // Pretend it's hitting the network.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (answer.toLowerCase() === 'istanbul') {
        resolve();
      } else {
        reject(new Error('Good guess but a wrong answer. Try again!'));
      }
    }, 1500);
  });
}

let form = document.getElementById('form');
let textarea = document.getElementById('textarea');
let button = document.getElementById('button');
let loadingMessage = document.getElementById('loading');
let errorMessage = document.getElementById('error');
let successMessage = document.getElementById('success');
form.onsubmit = handleFormSubmit;
textarea.oninput = handleTextareaChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <h2>City quiz</h2>
  <p>
    What city is located on two continents?
  </p>
  <textarea id="textarea"></textarea>
  <br />
  <button id="button" disabled>Submit</button>
  <p id="loading" style="display: none">Loading...</p>
  <p id="error" style="display: none; color: red;"></p>
</form>
<h1 id="success" style="display: none">That's right!</h1>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
</style>
```

</Sandpack>

يعمل التعديل الأمري لواجهة المستخدم بشكل جيد بما يكفي في الأمثلة المعزولة، لكن إدارته تزداد صعوبة بشكل هائل في الأنظمة الأكثر تعقيدًا. تخيّل تحديث صفحة مليئة بنماذج مختلفة مثل هذا النموذج. ستتطلب إضافة عنصر جديد أو تفاعل جديد إلى واجهة المستخدم فحص كل الشيفرة الموجودة بعناية للتأكد من أنك لم تُدخل خطأً برمجيًا (على سبيل المثال، نسيان إظهار شيء ما أو إخفائه).

بُني React لحل هذه المشكلة.

في React، لا تعدّل واجهة المستخدم مباشرةً، أي أنك لا تفعّل الـ components أو تعطّلها أو تظهرها أو تخفيها مباشرةً. بدلًا من ذلك، **تصرّح بما تريد عرضه،** ويتولى React معرفة كيفية تحديث واجهة المستخدم. فكّر في ركوب سيارة أجرة وإخبار السائق إلى أين تريد أن تذهب بدلًا من إخباره أين ينعطف بالضبط. مهمة السائق أن يوصلك إلى هناك، وقد يعرف طرقًا مختصرة لم تخطر ببالك!

<Illustration src="/images/docs/illustrations/i_declarative-ui-programming.png" alt="في سيارة يقودها React، يطلب راكب نقله إلى مكان محدد على الخريطة. ويتولى React معرفة كيفية القيام بذلك." />

## التفكير في واجهة المستخدم تصريحيًا {/*thinking-about-ui-declaratively*/}

رأيت أعلاه كيفية تنفيذ نموذج بشكل أمري (imperative). ولفهم طريقة التفكير في React بشكل أفضل، ستعيد أدناه تنفيذ واجهة المستخدم هذه في React خطوة بخطوة:

1. **عيّن** الحالات (state) المرئية المختلفة للـ component
2. **حدّد** ما يطلق تغييرات الحالة تلك
3. **مثّل** الحالة في الذاكرة باستخدام `useState`
4. **احذف** أي متغيرات حالة (state variable) غير أساسية
5. **اربط** معالجات الأحداث (event handler) لضبط الحالة

### الخطوة 1: عيّن الحالات المرئية المختلفة للـ component {/*step-1-identify-your-components-different-visual-states*/}

في علوم الحاسوب، قد تسمع عن ["آلة الحالة" (state machine)](https://en.wikipedia.org/wiki/Finite-state_machine) التي تكون في إحدى "حالات" (states) متعددة. وإذا كنت تعمل مع مصمم، فربما رأيت نماذج تصميمية (mockups) لـ"حالات مرئية" مختلفة. يقف React عند نقطة التقاء التصميم وعلوم الحاسوب، لذا فإن كلتا الفكرتين مصدر إلهام له.

أولًا، عليك أن تتصور جميع "الحالات" المختلفة لواجهة المستخدم التي قد يراها المستخدم:

* **فارغ**: يحتوي النموذج على زر "Submit" معطّل.
* **كتابة**: يحتوي النموذج على زر "Submit" مفعّل.
* **إرسال**: النموذج معطّل بالكامل. ويُعرض مؤشر التحميل.
* **نجاح**: تُعرض رسالة "Thank you" بدلًا من النموذج.
* **خطأ**: مثل حالة الكتابة، ولكن مع رسالة خطأ إضافية.

وكما يفعل المصمم، سترغب في عمل "mock up" أو إنشاء "mocks" للحالات المختلفة قبل إضافة المنطق. على سبيل المثال، إليك mock للجزء المرئي فقط من النموذج، وهو متحكَّم به (controlled). يتحكم في هذا الـ mock الـ prop المسمى `status` وقيمته الافتراضية `'empty'`:

<Sandpack>

```js
export default function Form({
  status = 'empty'
}) {
  if (status === 'success') {
    return <h1>That's right!</h1>
  }
  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form>
        <textarea />
        <br />
        <button>
          Submit
        </button>
      </form>
    </>
  )
}
```

</Sandpack>

يمكنك تسمية هذا الـ prop بأي اسم تريده، فالتسمية ليست مهمة. جرّب تغيير `status = 'empty'` إلى `status = 'success'` لترى رسالة النجاح تظهر. تتيح لك الـ mocks تطوير واجهة المستخدم بسرعة قبل ربط أي منطق. إليك نموذجًا أوليًا أكثر تفصيلًا للـ component نفسه، لا يزال "متحكَّمًا به" بواسطة الـ prop `status`:

<Sandpack>

```js
export default function Form({
  // Try 'submitting', 'error', 'success':
  status = 'empty'
}) {
  if (status === 'success') {
    return <h1>That's right!</h1>
  }
  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form>
        <textarea disabled={
          status === 'submitting'
        } />
        <br />
        <button disabled={
          status === 'empty' ||
          status === 'submitting'
        }>
          Submit
        </button>
        {status === 'error' &&
          <p className="Error">
            Good guess but a wrong answer. Try again!
          </p>
        }
      </form>
      </>
  );
}
```

```css
.Error { color: red; }
```

</Sandpack>

<DeepDive>

#### عرض العديد من الحالات المرئية دفعة واحدة {/*displaying-many-visual-states-at-once*/}

إذا كان للـ component الكثير من الحالات (state) المرئية، فقد يكون من المناسب عرضها جميعًا في صفحة واحدة:

<Sandpack>

```js src/App.js active
import Form from './Form.js';

let statuses = [
  'empty',
  'typing',
  'submitting',
  'success',
  'error',
];

export default function App() {
  return (
    <>
      {statuses.map(status => (
        <section key={status}>
          <h4>Form ({status}):</h4>
          <Form status={status} />
        </section>
      ))}
    </>
  );
}
```

```js src/Form.js
export default function Form({ status }) {
  if (status === 'success') {
    return <h1>That's right!</h1>
  }
  return (
    <form>
      <textarea disabled={
        status === 'submitting'
      } />
      <br />
      <button disabled={
        status === 'empty' ||
        status === 'submitting'
      }>
        Submit
      </button>
      {status === 'error' &&
        <p className="Error">
          Good guess but a wrong answer. Try again!
        </p>
      }
    </form>
  );
}
```

```css
section { border-bottom: 1px solid #aaa; padding: 20px; }
h4 { color: #222; }
body { margin: 0; }
.Error { color: red; }
```

</Sandpack>

غالبًا ما تُسمّى مثل هذه الصفحات "أدلة أنماط حية" (living styleguides) أو "storybooks".

</DeepDive>

### الخطوة 2: حدّد ما يطلق تغييرات الحالة تلك {/*step-2-determine-what-triggers-those-state-changes*/}

يمكنك إطلاق تحديثات الحالة (state) استجابةً لنوعين من المدخلات:

* **مدخلات الإنسان،** مثل النقر على زر، أو الكتابة في حقل، أو الانتقال إلى رابط.
* **مدخلات الحاسوب،** مثل وصول استجابة من الشبكة، أو انتهاء مهلة زمنية، أو تحميل صورة.

<IllustrationBlock>
  <Illustration caption="مدخلات الإنسان" alt="إصبع." src="/images/docs/illustrations/i_inputs1.png" />
  <Illustration caption="مدخلات الحاسوب" alt="آحاد وأصفار." src="/images/docs/illustrations/i_inputs2.png" />
</IllustrationBlock>

في كلتا الحالتين، **يجب عليك ضبط [متغيرات الحالة (state variable)](/learn/state-a-components-memory#anatomy-of-usestate) لتحديث واجهة المستخدم.** في النموذج الذي تطوّره، ستحتاج إلى تغيير الحالة استجابةً لعدة مدخلات مختلفة:

* **تغيير حقل النص** (إنسان) ينبغي أن ينقله من حالة *فارغ* إلى حالة *كتابة* أو العكس، بحسب ما إذا كان مربع النص فارغًا أم لا.
* **النقر على زر Submit** (إنسان) ينبغي أن ينقله إلى حالة *إرسال*.
* **استجابة الشبكة الناجحة** (حاسوب) ينبغي أن تنقله إلى حالة *نجاح*.
* **استجابة الشبكة الفاشلة** (حاسوب) ينبغي أن تنقله إلى حالة *خطأ* مع رسالة الخطأ المناسبة.

<Note>

لاحظ أن مدخلات الإنسان تتطلب غالبًا [معالجات الأحداث (event handler)](/learn/responding-to-events)!

</Note>

للمساعدة على تصور هذا التدفق، جرّب رسم كل حالة على ورقة كدائرة تحمل اسمها، وكل تغيير بين حالتين كسهم. يمكنك رسم العديد من التدفقات بهذه الطريقة واكتشاف الأخطاء البرمجية قبل التنفيذ بوقت طويل.

<DiagramGroup>

<Diagram name="responding_to_input_flow" height={350} width={688} alt="مخطط انسيابي يتحرك من اليسار إلى اليمين وفيه 5 عقد (node). العقدة الأولى المسماة 'empty' لها حافة واحدة باسم 'start typing' تتصل بعقدة باسم 'typing'. ولهذه العقدة حافة واحدة باسم 'press submit' تتصل بعقدة باسم 'submitting' لها حافتان. الحافة اليسرى باسم 'network error' وتتصل بعقدة باسم 'error'. والحافة اليمنى باسم 'network success' وتتصل بعقدة باسم 'success'.">

حالات النموذج

</Diagram>

</DiagramGroup>

### الخطوة 3: مثّل الحالة في الذاكرة باستخدام `useState` {/*step-3-represent-the-state-in-memory-with-usestate*/}

بعد ذلك، ستحتاج إلى تمثيل الحالات (state) المرئية للـ component في الذاكرة باستخدام [`useState`.](/reference/react/useState) البساطة هي المفتاح: كل جزء من الحالة هو "قطعة متحركة"، و**أنت تريد أقل عدد ممكن من "القطع المتحركة".** فزيادة التعقيد تؤدي إلى المزيد من الأخطاء البرمجية!

ابدأ بالحالة التي *لا بدّ* من وجودها. على سبيل المثال، ستحتاج إلى تخزين `answer` لحقل الإدخال، و`error` (إن وُجد) لتخزين آخر خطأ:

```js
const [answer, setAnswer] = useState('');
const [error, setError] = useState(null);
```

ثم ستحتاج إلى متغير حالة (state variable) يمثّل الحالة المرئية التي تريد عرضها. وعادةً ما توجد أكثر من طريقة لتمثيل ذلك في الذاكرة، لذا ستحتاج إلى التجربة.

إذا صعب عليك التوصل إلى أفضل طريقة على الفور، فابدأ بإضافة ما يكفي من الحالة لتكون متأكدًا *تمامًا* من تغطية جميع الحالات المرئية الممكنة:

```js
const [isEmpty, setIsEmpty] = useState(true);
const [isTyping, setIsTyping] = useState(false);
const [isSubmitting, setIsSubmitting] = useState(false);
const [isSuccess, setIsSuccess] = useState(false);
const [isError, setIsError] = useState(false);
```

لن تكون فكرتك الأولى هي الأفضل على الأرجح، ولا بأس بذلك، فإعادة هيكلة الحالة جزء من العملية!

### الخطوة 4: احذف أي متغيرات حالة غير أساسية {/*step-4-remove-any-non-essential-state-variables*/}

عليك تجنب التكرار في محتوى الحالة (state) بحيث لا تتتبع إلا ما هو أساسي. قضاء القليل من الوقت في إعادة هيكلة بنية الحالة سيجعل الـ components أسهل فهمًا، ويقلل التكرار، ويجنّبك المعاني غير المقصودة. هدفك هو **منع الأوضاع التي لا تمثّل فيها الحالة الموجودة في الذاكرة أي واجهة مستخدم صالحة تريد أن يراها المستخدم.** (على سبيل المثال، لا تريد أبدًا عرض رسالة خطأ وتعطيل حقل الإدخال في الوقت نفسه، وإلا فلن يتمكن المستخدم من تصحيح الخطأ!)

إليك بعض الأسئلة التي يمكنك طرحها حول متغيرات الحالة (state variable) لديك:

* **هل تسبب هذه الحالة تناقضًا؟** على سبيل المثال، لا يمكن أن تكون قيمتا `isTyping` و`isSubmitting` معًا `true`. يعني التناقض عادةً أن الحالة ليست مقيدة بما يكفي. هناك أربع تركيبات ممكنة لقيمتين منطقيتين (boolean)، لكن ثلاثًا منها فقط تقابل حالات صالحة. لإزالة الحالة "المستحيلة"، يمكنك دمجهما في `status` يجب أن تكون قيمته واحدة من ثلاث: `'typing'` أو `'submitting'` أو `'success'`.
* **هل المعلومات نفسها متاحة بالفعل في متغير حالة آخر؟** تناقض آخر: لا يمكن أن تكون قيمتا `isEmpty` و`isTyping` معًا `true` في الوقت نفسه. وبجعلهما متغيري حالة منفصلين، تخاطر بفقدان تزامنهما والتسبب في أخطاء برمجية. لحسن الحظ، يمكنك حذف `isEmpty` والتحقق من `answer.length === 0` بدلًا منه.
* **هل يمكنك الحصول على المعلومات نفسها من عكس متغير حالة آخر؟** لا حاجة إلى `isError` لأنه يمكنك التحقق من `error !== null` بدلًا منه.

بعد هذا التنظيف، يتبقى لديك 3 متغيرات حالة *أساسية* (بعد أن كانت 7!):

```js
const [answer, setAnswer] = useState('');
const [error, setError] = useState(null);
const [status, setStatus] = useState('typing'); // 'typing', 'submitting', or 'success'
```

تعرف أنها أساسية لأنك لا تستطيع حذف أي منها دون الإخلال بالوظيفة.

<DeepDive>

#### إزالة الحالات "المستحيلة" باستخدام الـ reducer {/*eliminating-impossible-states-with-a-reducer*/}

تمثّل هذه المتغيرات الثلاثة حالة (state) هذا النموذج تمثيلًا جيدًا بما يكفي. لكن لا تزال هناك بعض الحالات الوسيطة التي ليست منطقية تمامًا. على سبيل المثال، لا معنى لأن تكون قيمة `error` غير null عندما تكون قيمة `status` هي `'success'`. لتمثيل الحالة بدقة أكبر، يمكنك [استخراجها إلى reducer.](/learn/extracting-state-logic-into-a-reducer) تتيح لك الـ reducers توحيد عدة متغيرات حالة (state variable) في كائن (object) واحد وتجميع كل المنطق المرتبط بها!

</DeepDive>

### الخطوة 5: اربط معالجات الأحداث لضبط الحالة {/*step-5-connect-the-event-handlers-to-set-state*/}

أخيرًا، أنشئ معالجات الأحداث (event handler) التي تحدّث الحالة (state). أدناه النموذج النهائي، مع ربط جميع معالجات الأحداث:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('typing');

  if (status === 'success') {
    return <h1>That's right!</h1>
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('submitting');
    try {
      await submitForm(answer);
      setStatus('success');
    } catch (err) {
      setStatus('typing');
      setError(err);
    }
  }

  function handleTextareaChange(e) {
    setAnswer(e.target.value);
  }

  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form onSubmit={handleSubmit}>
        <textarea
          value={answer}
          onChange={handleTextareaChange}
          disabled={status === 'submitting'}
        />
        <br />
        <button disabled={
          answer.length === 0 ||
          status === 'submitting'
        }>
          Submit
        </button>
        {error !== null &&
          <p className="Error">
            {error.message}
          </p>
        }
      </form>
    </>
  );
}

function submitForm(answer) {
  // Pretend it's hitting the network.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      let shouldError = answer.toLowerCase() !== 'lima'
      if (shouldError) {
        reject(new Error('Good guess but a wrong answer. Try again!'));
      } else {
        resolve();
      }
    }, 1500);
  });
}
```

```css
.Error { color: red; }
```

</Sandpack>

على الرغم من أن هذه الشيفرة أطول من المثال الأمري الأصلي، فإنها أقل هشاشة بكثير. يتيح لك التعبير عن جميع التفاعلات كتغييرات في الحالة إضافة حالات مرئية جديدة لاحقًا دون الإخلال بالحالات الموجودة. كما يتيح لك تغيير ما ينبغي عرضه في كل حالة دون تغيير منطق التفاعل نفسه.

<Recap>

* البرمجة التصريحية تعني وصف واجهة المستخدم لكل حالة مرئية بدلًا من الإدارة التفصيلية لواجهة المستخدم (الأمرية).
* عند تطوير الـ component:
  1. عيّن جميع حالاته المرئية.
  2. حدّد ما يطلق تغييرات الحالة من الإنسان والحاسوب.
  3. مثّل الحالة باستخدام `useState`.
  4. احذف الحالة غير الأساسية لتجنب الأخطاء البرمجية والتناقضات.
  5. اربط معالجات الأحداث لضبط الحالة.

</Recap>



<Challenges>

#### أضف صنف CSS واحذفه {/*add-and-remove-a-css-class*/}

اجعل النقر على الصورة *يحذف* صنف (class) CSS المسمى `background--active` من عنصر `<div>` الخارجي، و*يضيف* الصنف `picture--active` إلى `<img>`. وينبغي أن يعيد النقر على الخلفية مرة أخرى أصناف CSS الأصلية.

من الناحية المرئية، ينبغي أن تتوقع أن النقر على الصورة يزيل الخلفية البنفسجية ويبرز إطار الصورة. أما النقر خارج الصورة فيبرز الخلفية، ويزيل إبراز إطار الصورة.

<Sandpack>

```js
export default function Picture() {
  return (
    <div className="background background--active">
      <img
        className="picture"
        alt="Rainbow houses in Kampung Pelangi, Indonesia"
        src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
      />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }

.background {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eee;
}

.background--active {
  background: #a6b5ff;
}

.picture {
  width: 200px;
  height: 200px;
  border-radius: 10px;
  border: 5px solid transparent;
}

.picture--active {
  border: 5px solid #a6b5ff;
}
```

</Sandpack>

<Solution>

لهذا الـ component حالتان (state) مرئيتان: عندما تكون الصورة نشطة، وعندما تكون غير نشطة:

* عندما تكون الصورة نشطة، تكون أصناف CSS هي `background` و`picture picture--active`.
* عندما تكون الصورة غير نشطة، تكون أصناف CSS هي `background background--active` و`picture`.

يكفي متغير حالة (state variable) منطقي (boolean) واحد لتذكّر ما إذا كانت الصورة نشطة. كانت المهمة الأصلية هي حذف أصناف CSS أو إضافتها. لكن في React عليك أن *تصف* ما تريد رؤيته بدلًا من أن *تعدّل* عناصر (element) واجهة المستخدم. لذا تحتاج إلى حساب صنفي CSS كليهما بناءً على الحالة الحالية. وتحتاج أيضًا إلى [إيقاف الانتشار](/learn/responding-to-events#stopping-propagation) كي لا يُسجَّل النقر على الصورة كنقر على الخلفية.

تحقق من أن هذه النسخة تعمل بالنقر على الصورة ثم خارجها:

<Sandpack>

```js
import { useState } from 'react';

export default function Picture() {
  const [isActive, setIsActive] = useState(false);

  let backgroundClassName = 'background';
  let pictureClassName = 'picture';
  if (isActive) {
    pictureClassName += ' picture--active';
  } else {
    backgroundClassName += ' background--active';
  }

  return (
    <div
      className={backgroundClassName}
      onClick={() => setIsActive(false)}
    >
      <img
        onClick={e => {
          e.stopPropagation();
          setIsActive(true);
        }}
        className={pictureClassName}
        alt="Rainbow houses in Kampung Pelangi, Indonesia"
        src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
      />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }

.background {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eee;
}

.background--active {
  background: #a6b5ff;
}

.picture {
  width: 200px;
  height: 200px;
  border-radius: 10px;
  border: 5px solid transparent;
}

.picture--active {
  border: 5px solid #a6b5ff;
}
```

</Sandpack>

بدلًا من ذلك، يمكنك إرجاع قطعتين منفصلتين من JSX:

<Sandpack>

```js
import { useState } from 'react';

export default function Picture() {
  const [isActive, setIsActive] = useState(false);
  if (isActive) {
    return (
      <div
        className="background"
        onClick={() => setIsActive(false)}
      >
        <img
          className="picture picture--active"
          alt="Rainbow houses in Kampung Pelangi, Indonesia"
          src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
          onClick={e => e.stopPropagation()}
        />
      </div>
    );
  }
  return (
    <div className="background background--active">
      <img
        className="picture"
        alt="Rainbow houses in Kampung Pelangi, Indonesia"
        src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
        onClick={() => setIsActive(true)}
      />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }

.background {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eee;
}

.background--active {
  background: #a6b5ff;
}

.picture {
  width: 200px;
  height: 200px;
  border-radius: 10px;
  border: 5px solid transparent;
}

.picture--active {
  border: 5px solid #a6b5ff;
}
```

</Sandpack>

تذكّر أنه إذا كانت قطعتا JSX المختلفتان تصفان الشجرة (tree) نفسها، فيجب أن يتطابق تداخلهما (أول `<div>` ← أول `<img>`). وإلا فسيؤدي تبديل `isActive` إلى إعادة إنشاء الشجرة بأكملها أدناه و[إعادة ضبط حالتها.](/learn/preserving-and-resetting-state) ولهذا السبب، إذا كانت شجرة JSX متشابهة تُرجَع في كلتا الحالتين، فمن الأفضل كتابتها كقطعة JSX واحدة.

</Solution>

#### محرر الملف الشخصي {/*profile-editor*/}

إليك نموذجًا صغيرًا منفّذًا باستخدام JavaScript والـ DOM فقط. جرّبه لتفهم سلوكه:

<Sandpack>

```js src/index.js active
function handleFormSubmit(e) {
  e.preventDefault();
  if (editButton.textContent === 'Edit Profile') {
    editButton.textContent = 'Save Profile';
    hide(firstNameText);
    hide(lastNameText);
    show(firstNameInput);
    show(lastNameInput);
  } else {
    editButton.textContent = 'Edit Profile';
    hide(firstNameInput);
    hide(lastNameInput);
    show(firstNameText);
    show(lastNameText);
  }
}

function handleFirstNameChange() {
  firstNameText.textContent = firstNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function handleLastNameChange() {
  lastNameText.textContent = lastNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

</Sandpack>

يتنقل هذا النموذج بين وضعين: في وضع التحرير، ترى حقول الإدخال، وفي وضع العرض، ترى النتيجة فقط. يتغير نص الزر بين "Edit" و"Save" بحسب الوضع الذي أنت فيه. وعندما تغيّر حقول الإدخال، تُحدَّث رسالة الترحيب في الأسفل فوريًا.

مهمتك هي إعادة تنفيذه في React في الـ sandbox أدناه. وتسهيلًا عليك، حُوّل الترميز (markup) إلى JSX بالفعل، لكن عليك أن تجعله يُظهر حقول الإدخال ويخفيها كما يفعل الأصل.

تأكد من أنه يحدّث النص الموجود في الأسفل أيضًا!

<Sandpack>

```js
export default function EditProfile() {
  return (
    <form>
      <label>
        First name:{' '}
        <b>Jane</b>
        <input />
      </label>
      <label>
        Last name:{' '}
        <b>Jacobs</b>
        <input />
      </label>
      <button type="submit">
        Edit Profile
      </button>
      <p><i>Hello, Jane Jacobs!</i></p>
    </form>
  );
}
```

```css
label { display: block; margin-bottom: 20px; }
```

</Sandpack>

<Solution>

ستحتاج إلى متغيري حالة (state variable) للاحتفاظ بقيم حقول الإدخال: `firstName` و`lastName`. وستحتاج أيضًا إلى متغير حالة `isEditing` يحدد ما إذا كان ينبغي عرض حقول الإدخال أم لا. _لا_ ينبغي أن تحتاج إلى متغير `fullName` لأنه يمكن دائمًا حساب الاسم الكامل من `firstName` و`lastName`.

أخيرًا، ينبغي أن تستخدم [العرض الشرطي (conditional rendering)](/learn/conditional-rendering) لإظهار حقول الإدخال أو إخفائها بحسب `isEditing`.

<Sandpack>

```js
import { useState } from 'react';

export default function EditProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState('Jane');
  const [lastName, setLastName] = useState('Jacobs');

  return (
    <form onSubmit={e => {
      e.preventDefault();
      setIsEditing(!isEditing);
    }}>
      <label>
        First name:{' '}
        {isEditing ? (
          <input
            value={firstName}
            onChange={e => {
              setFirstName(e.target.value)
            }}
          />
        ) : (
          <b>{firstName}</b>
        )}
      </label>
      <label>
        Last name:{' '}
        {isEditing ? (
          <input
            value={lastName}
            onChange={e => {
              setLastName(e.target.value)
            }}
          />
        ) : (
          <b>{lastName}</b>
        )}
      </label>
      <button type="submit">
        {isEditing ? 'Save' : 'Edit'} Profile
      </button>
      <p><i>Hello, {firstName} {lastName}!</i></p>
    </form>
  );
}
```

```css
label { display: block; margin-bottom: 20px; }
```

</Sandpack>

قارن هذا الحل بالشيفرة الأمرية الأصلية. ما أوجه الاختلاف بينهما؟

</Solution>

#### أعد هيكلة الحل الأمري بدون React {/*refactor-the-imperative-solution-without-react*/}

إليك الـ sandbox الأصلي من التحدي السابق، مكتوب بشكل أمري (imperative) بدون React:

<Sandpack>

```js src/index.js active
function handleFormSubmit(e) {
  e.preventDefault();
  if (editButton.textContent === 'Edit Profile') {
    editButton.textContent = 'Save Profile';
    hide(firstNameText);
    hide(lastNameText);
    show(firstNameInput);
    show(lastNameInput);
  } else {
    editButton.textContent = 'Edit Profile';
    hide(firstNameInput);
    hide(lastNameInput);
    show(firstNameText);
    show(lastNameText);
  }
}

function handleFirstNameChange() {
  firstNameText.textContent = firstNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function handleLastNameChange() {
  lastNameText.textContent = lastNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

</Sandpack>

تخيّل أن React غير موجود. هل يمكنك إعادة هيكلة هذه الشيفرة بطريقة تجعل المنطق أقل هشاشة وأقرب إلى نسخة React؟ كيف ستبدو لو كانت الحالة (state) صريحة، كما في React؟

إذا كنت تواجه صعوبة في معرفة من أين تبدأ، فإن الهيكل الأولي أدناه يحتوي بالفعل على معظم البنية. إذا بدأت من هنا، فأكمل المنطق الناقص في الدالة `updateDOM`. (ارجع إلى الشيفرة الأصلية عند الحاجة.)

<Sandpack>

```js src/index.js active
let firstName = 'Jane';
let lastName = 'Jacobs';
let isEditing = false;

function handleFormSubmit(e) {
  e.preventDefault();
  setIsEditing(!isEditing);
}

function handleFirstNameChange(e) {
  setFirstName(e.target.value);
}

function handleLastNameChange(e) {
  setLastName(e.target.value);
}

function setFirstName(value) {
  firstName = value;
  updateDOM();
}

function setLastName(value) {
  lastName = value;
  updateDOM();
}

function setIsEditing(value) {
  isEditing = value;
  updateDOM();
}

function updateDOM() {
  if (isEditing) {
    editButton.textContent = 'Save Profile';
    // TODO: show inputs, hide content
  } else {
    editButton.textContent = 'Edit Profile';
    // TODO: hide inputs, show content
  }
  // TODO: update text labels
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

</Sandpack>

<Solution>

شمل المنطق الناقص تبديل عرض حقول الإدخال والمحتوى، وتحديث النصوص:

<Sandpack>

```js src/index.js active
let firstName = 'Jane';
let lastName = 'Jacobs';
let isEditing = false;

function handleFormSubmit(e) {
  e.preventDefault();
  setIsEditing(!isEditing);
}

function handleFirstNameChange(e) {
  setFirstName(e.target.value);
}

function handleLastNameChange(e) {
  setLastName(e.target.value);
}

function setFirstName(value) {
  firstName = value;
  updateDOM();
}

function setLastName(value) {
  lastName = value;
  updateDOM();
}

function setIsEditing(value) {
  isEditing = value;
  updateDOM();
}

function updateDOM() {
  if (isEditing) {
    editButton.textContent = 'Save Profile';
    hide(firstNameText);
    hide(lastNameText);
    show(firstNameInput);
    show(lastNameInput);
  } else {
    editButton.textContent = 'Edit Profile';
    hide(firstNameInput);
    hide(lastNameInput);
    show(firstNameText);
    show(lastNameText);
  }
  firstNameText.textContent = firstName;
  lastNameText.textContent = lastName;
  helloText.textContent = (
    'Hello ' +
    firstName + ' ' +
    lastName + '!'
  );
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

</Sandpack>

تُظهر الدالة `updateDOM` التي كتبتها ما يفعله React في الخفاء عندما تضبط الحالة. (لكن React يتجنب أيضًا لمس الـ DOM للخصائص (property) التي لم تتغير منذ آخر مرة ضُبطت فيها.)

</Solution>

</Challenges>
