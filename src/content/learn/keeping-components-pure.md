---
title: الحفاظ على نقاء الـ components
---

<Intro>

بعض دوال (function) JavaScript *نقية (pure).* والدوال النقية (pure function) تجري حسابًا فقط ولا شيء أكثر. إذا التزمت بكتابة الـ components كدوال نقية فقط، يمكنك تجنب فئة كاملة من الأخطاء المحيّرة والسلوك غير المتوقع مع نمو قاعدة شيفرتك. لكن للحصول على هذه الفوائد، هناك بعض القواعد التي يجب عليك اتباعها.

</Intro>

<YouWillLearn>

* ما هو النقاء (purity) وكيف يساعدك على تجنب الأخطاء
* كيفية الحفاظ على نقاء الـ components بإبقاء التغييرات خارج مرحلة الـ render
* كيفية استخدام الـ Strict Mode للعثور على الأخطاء في الـ components

</YouWillLearn>

## النقاء: الـ components كمعادلات {/*purity-components-as-formulas*/}

في علوم الحاسوب (وخاصةً في عالم البرمجة الوظيفية)، [الدالة النقية](https://wikipedia.org/wiki/Pure_function) (pure function) هي دالة لها الخصائص التالية:

* **تهتم بشأنها فقط.** لا تغيّر أي كائنات (object) أو متغيرات (variable) كانت موجودة قبل استدعائها.
* **المدخلات نفسها، المخرجات نفسها.** عند تلقّي المدخلات نفسها، ينبغي أن تُرجع الدالة النقية النتيجة نفسها دائمًا.

ربما تعرف بالفعل مثالًا على الدوال النقية: المعادلات في الرياضيات.

انظر إلى هذه المعادلة الرياضية: <Math><MathI>y</MathI> = 2<MathI>x</MathI></Math>.

إذا كان <Math><MathI>x</MathI> = 2</Math> فإن <Math><MathI>y</MathI> = 4</Math>. دائمًا.

إذا كان <Math><MathI>x</MathI> = 3</Math> فإن <Math><MathI>y</MathI> = 6</Math>. دائمًا.

إذا كان <Math><MathI>x</MathI> = 3</Math>، فلن يكون <MathI>y</MathI> أحيانًا <Math>9</Math> أو <Math>–1</Math> أو <Math>2.5</Math> بحسب الوقت من اليوم أو حالة سوق الأسهم.

إذا كان <Math><MathI>y</MathI> = 2<MathI>x</MathI></Math> و<Math><MathI>x</MathI> = 3</Math>، فسيكون <MathI>y</MathI> _دائمًا_ <Math>6</Math>.

لو حوّلنا هذا إلى دالة JavaScript، فستبدو هكذا:

```js
function double(number) {
  return 2 * number;
}
```

في المثال أعلاه، `double` **دالة نقية.** إذا مررت إليها `3`، فستُرجع `6`. دائمًا.

صُمّم React حول هذا المفهوم. **يفترض React أن كل component تكتبه دالة نقية.** وهذا يعني أن الـ components التي تكتبها في React يجب أن تُرجع دائمًا شيفرة JSX نفسها عند تلقّي المدخلات نفسها:

<Sandpack>

```js src/App.js
function Recipe({ drinkers }) {
  return (
    <ol>
      <li>Boil {drinkers} cups of water.</li>
      <li>Add {drinkers} spoons of tea and {0.5 * drinkers} spoons of spice.</li>
      <li>Add {0.5 * drinkers} cups of milk to boil and sugar to taste.</li>
    </ol>
  );
}

export default function App() {
  return (
    <section>
      <h1>Spiced Chai Recipe</h1>
      <h2>For two</h2>
      <Recipe drinkers={2} />
      <h2>For a gathering</h2>
      <Recipe drinkers={4} />
    </section>
  );
}
```

</Sandpack>

عندما تمرر `drinkers={2}` إلى `Recipe`، سيُرجع JSX يحتوي على `2 cups of water`. دائمًا.

وإذا مررت `drinkers={4}`، فسيُرجع JSX يحتوي على `4 cups of water`. دائمًا.

تمامًا مثل معادلة رياضية.

يمكنك أن تفكر في الـ components كأنها وصفات طعام: إذا اتبعتها ولم تُدخل عناصر جديدة أثناء الطهي، فستحصل على الطبق نفسه في كل مرة. وذلك "الطبق" هو JSX الذي يقدمه الـ component إلى React [لعمل render.](/learn/render-and-commit)

<Illustration src="/images/docs/illustrations/i_puritea-recipe.png" alt="وصفة شاي لعدد x من الأشخاص: خذ x كوبًا من الماء، وأضف x ملعقة من الشاي و0.5x ملعقة من التوابل و0.5x كوبًا من الحليب" />

## الـ side effects: عواقب (غير) مقصودة {/*side-effects-unintended-consequences*/}

يجب أن تكون عملية الـ render في React نقية (pure) دائمًا. ينبغي للـ components أن *تُرجع* JSX الخاص بها فقط، وألا *تغيّر* أي كائنات (object) أو متغيرات (variable) كانت موجودة قبل الـ render، لأن ذلك يجعلها غير نقية (impure)!

إليك component يخالف هذه القاعدة:

<Sandpack>

```js {expectedErrors: {'react-compiler': [5]}}
let guest = 0;

function Cup() {
  // Bad: changing a preexisting variable!
  guest = guest + 1;
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup />
      <Cup />
      <Cup />
    </>
  );
}
```

</Sandpack>

يقرأ هذا الـ component المتغير `guest` المصرَّح عنه خارجه ويكتب فيه. وهذا يعني أن **استدعاء هذا الـ component عدة مرات سينتج JSX مختلفًا!** والأكثر من ذلك أنه إذا قرأت components _أخرى_ المتغير `guest`، فستنتج هي أيضًا JSX مختلفًا بحسب وقت عمل render لها! وهذا سلوك لا يمكن توقعه.

بالعودة إلى معادلتنا <Math><MathI>y</MathI> = 2<MathI>x</MathI></Math>، فحتى إذا كان <Math><MathI>x</MathI> = 2</Math>، لم يعد بإمكاننا الوثوق بأن <Math><MathI>y</MathI> = 4</Math>. قد تفشل اختباراتنا، ويحتار مستخدمونا، وتسقط الطائرات من السماء. يمكنك أن ترى كيف يؤدي هذا إلى أخطاء مربكة!

يمكنك إصلاح هذا الـ component [بتمرير `guest` كـ prop بدلًا من ذلك](/learn/passing-props-to-a-component):

<Sandpack>

```js
function Cup({ guest }) {
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup guest={1} />
      <Cup guest={2} />
      <Cup guest={3} />
    </>
  );
}
```

</Sandpack>

أصبح الـ component الآن نقيًا، لأن JSX الذي يُرجعه يعتمد فقط على الـ prop `guest`.

عمومًا، لا ينبغي أن تتوقع عمل render للـ components بأي ترتيب معين. لا يهم إن استدعيت <Math><MathI>y</MathI> = 2<MathI>x</MathI></Math> قبل <Math><MathI>y</MathI> = 5<MathI>x</MathI></Math> أو بعدها: فكل معادلة ستُحل بمعزل عن الأخرى. وبالطريقة نفسها، ينبغي لكل component أن "يفكر لنفسه" فقط، وألا يحاول التنسيق مع الـ components الأخرى أو الاعتماد عليها أثناء الـ render. الـ render يشبه امتحانًا مدرسيًا: ينبغي لكل component أن يحسب JSX بنفسه!

<DeepDive>

#### اكتشاف الحسابات غير النقية باستخدام الـ Strict Mode {/*detecting-impure-calculations-with-strict-mode*/}

قد لا تكون استخدمتها كلها بعد، لكن في React ثلاثة أنواع من المدخلات يمكنك قراءتها أثناء الـ render: [الـ props](/learn/passing-props-to-a-component)، و[الحالة (state)](/learn/state-a-components-memory)، و[الـ context.](/learn/passing-data-deeply-with-context) ينبغي أن تعامل هذه المدخلات دائمًا على أنها للقراءة فقط.

عندما تريد *تغيير* شيء ما استجابةً لمدخلات المستخدم، ينبغي أن [تضبط الحالة](/learn/state-a-components-memory) بدلًا من الكتابة في متغير (variable). ولا ينبغي أبدًا أن تغيّر متغيرات أو كائنات (object) موجودة مسبقًا أثناء عمل render للـ component.

يوفّر React الـ Strict Mode، وفيه يستدعي دالة (function) كل component مرتين أثناء التطوير. **باستدعاء دوال الـ components مرتين، يساعد الـ Strict Mode على العثور على الـ components التي تخالف هذه القواعد.**

لاحظ كيف عرض المثال الأصلي "Guest #2" و"Guest #4" و"Guest #6" بدلًا من "Guest #1" و"Guest #2" و"Guest #3". كانت الدالة الأصلية غير نقية (impure)، لذا أفسدها استدعاؤها مرتين. أما النسخة النقية (pure) المصحَّحة فتعمل حتى لو استُدعيت الدالة مرتين في كل مرة. **الدوال النقية (pure function) تحسب فقط، لذا لن يغيّر استدعاؤها مرتين أي شيء**، تمامًا كما أن استدعاء `double(2)` مرتين لا يغيّر ما يُرجَع، وحل <Math><MathI>y</MathI> = 2<MathI>x</MathI></Math> مرتين لا يغيّر قيمة <MathI>y</MathI>. المدخلات نفسها، المخرجات نفسها. دائمًا.

لا تأثير للـ Strict Mode في بيئة الإنتاج، لذا لن يبطئ التطبيق لدى مستخدميك. لتفعيل الـ Strict Mode، يمكنك تغليف الـ root component بـ `<React.StrictMode>`. وبعض أطر العمل (framework) تفعل ذلك افتراضيًا.

</DeepDive>

### تعديل القيمة نفسها محليًا: السر الصغير للـ component {/*local-mutation-your-components-little-secret*/}

في المثال أعلاه، كانت المشكلة أن الـ component غيّر متغيرًا (variable) *موجودًا مسبقًا* أثناء الـ render. ويسمى هذا غالبًا **"تعديل القيمة نفسها" (mutation)** ليبدو الأمر مخيفًا أكثر قليلًا. الدوال النقية (pure function) لا تعدّل القيمة نفسها للمتغيرات الواقعة خارج نطاق (scope) الدالة ولا للكائنات (object) التي أُنشئت قبل الاستدعاء، لأن ذلك يجعلها غير نقية (impure)!

لكن **لا بأس إطلاقًا بتغيير المتغيرات والكائنات التي أنشأتها *للتو* أثناء الـ render.** في هذا المثال، تنشئ مصفوفة (array) `[]`، وتسندها إلى المتغير `cups`، ثم تضيف إليها اثني عشر كوبًا باستخدام `push`:

<Sandpack>

```js
function Cup({ guest }) {
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaGathering() {
  const cups = [];
  for (let i = 1; i <= 12; i++) {
    cups.push(<Cup key={i} guest={i} />);
  }
  return cups;
}
```

</Sandpack>

لو أُنشئ المتغير `cups` أو المصفوفة `[]` خارج الدالة `TeaGathering`، لكانت هذه مشكلة كبيرة! إذ ستغيّر كائنًا *موجودًا مسبقًا* بإضافة عناصر إلى تلك المصفوفة.

لكن لا بأس بذلك هنا لأنك أنشأتهما *أثناء الـ render نفسه*، داخل `TeaGathering`. ولن تعرف أي شيفرة خارج `TeaGathering` أبدًا أن هذا حدث. يسمى هذا **"تعديل القيمة نفسها محليًا"**، وهو أشبه بالسر الصغير للـ component.

## أين _يمكنك_ التسبب في الـ side effects {/*where-you-_can_-cause-side-effects*/}

مع أن البرمجة الوظيفية تعتمد كثيرًا على النقاء (purity)، ففي وقت ما، وفي مكان ما، لا بد أن يتغير _شيء ما_. وهذا هو الهدف من البرمجة أصلًا! تسمى هذه التغييرات، مثل تحديث الشاشة وبدء رسم متحرك وتغيير البيانات، **الـ side effects.** إنها أشياء تحدث _"على الهامش"_، وليس أثناء الـ render.

في React، **تنتمي الـ side effects عادةً إلى داخل [معالجات الأحداث (event handler).](/learn/responding-to-events)** معالجات الأحداث هي دوال (function) ينفّذها React عندما تجري فعلًا ما، مثل النقر على زر. ومع أن معالجات الأحداث معرّفة *داخل* الـ component، فإنها لا تُنفَّذ *أثناء* الـ render! **لذا لا يلزم أن تكون معالجات الأحداث نقية (pure).**

إذا استنفدت كل الخيارات الأخرى ولم تجد معالج الحدث المناسب للـ side effect، فلا يزال بإمكانك ربطه بـ JSX الذي تُرجعه باستدعاء [`useEffect`](/reference/react/useEffect) في الـ component. يخبر هذا React أن ينفّذه لاحقًا، بعد الـ render، عندما يكون مسموحًا بالـ side effects. **لكن ينبغي أن يكون هذا النهج ملاذك الأخير.**

حاول، متى أمكن، أن تعبّر عن منطقك بالـ render وحده. ستندهش من مدى ما يمكن أن يوصلك إليه ذلك!

<DeepDive>

#### لماذا يهتم React بالنقاء؟ {/*why-does-react-care-about-purity*/}

تتطلب كتابة الدوال النقية بعض التعوّد والانضباط. لكنها تتيح أيضًا فرصًا رائعة:

* يمكن أن تعمل الـ components في بيئة مختلفة، مثل الخادم (server)! وبما أنها تُرجع النتيجة نفسها للمدخلات نفسها، يمكن لـ component واحد أن يخدم طلبات (request) مستخدمين كثيرين.
* يمكنك تحسين الأداء [بتخطي عمل render](/reference/react/memo) للـ components التي لم تتغير مدخلاتها. وهذا آمن لأن الدوال النقية تُرجع دائمًا النتائج نفسها، لذا يمكن حفظها بأمان في الـ cache.
* إذا تغيّرت بعض البيانات في منتصف عمل render لشجرة (tree) عميقة من الـ components، يمكن لـ React أن يعيد بدء الـ render دون إضاعة الوقت في إكمال الـ render القديم. فالنقاء يجعل إيقاف الحساب آمنًا في أي وقت.

تستفيد كل ميزة جديدة نبنيها في React من النقاء. من جلب البيانات إلى الرسوم المتحركة إلى الأداء، يطلق الحفاظ على نقاء الـ components قوة نموذج React.

</DeepDive>

<Recap>

* يجب أن يكون الـ component نقيًا (pure)، أي:
  * **يهتم بشأنه فقط.** لا ينبغي أن يغيّر أي كائنات (object) أو متغيرات (variable) كانت موجودة قبل الـ render.
  * **المدخلات نفسها، المخرجات نفسها.** عند تلقّي المدخلات نفسها، ينبغي أن يُرجع الـ component دائمًا شيفرة JSX نفسها.
* يمكن أن يحدث الـ render في أي وقت، لذا لا ينبغي أن تعتمد الـ components على ترتيب الـ render بين بعضها بعضًا.
* لا ينبغي أن تعدّل القيمة نفسها (mutate) لأي من المدخلات التي تستخدمها الـ components في الـ render. ويشمل ذلك الـ props والحالة (state) والـ context. لتحديث الشاشة، ["اضبط" الحالة](/learn/state-a-components-memory) بدلًا من تعديل القيمة نفسها للكائنات الموجودة مسبقًا.
* احرص على التعبير عن منطق الـ component في JSX الذي تُرجعه. وعندما تحتاج إلى "تغيير الأشياء"، فستفعل ذلك عادةً في معالج حدث (event handler). وكملاذ أخير، يمكنك استخدام `useEffect`.
* تتطلب كتابة الدوال النقية بعض الممارسة، لكنها تطلق قوة نموذج React.

</Recap>



<Challenges>

#### أصلح ساعة معطلة {/*fix-a-broken-clock*/}

يحاول هذا الـ component ضبط صنف (class) CSS للعنصر `<h1>` على `"night"` في الفترة من منتصف الليل حتى السادسة صباحًا، وعلى `"day"` في كل الأوقات الأخرى. لكنه لا يعمل. هل يمكنك إصلاح هذا الـ component؟

يمكنك التحقق من نجاح حلك بتغيير المنطقة الزمنية للحاسوب مؤقتًا. عندما يكون الوقت الحالي بين منتصف الليل والسادسة صباحًا، ينبغي أن تكون ألوان الساعة معكوسة!

<Hint>

الـ render *حساب*، ولا ينبغي أن يحاول "فعل" أشياء. هل يمكنك التعبير عن الفكرة نفسها بطريقة مختلفة؟

</Hint>

<Sandpack>

```js src/Clock.js active
export default function Clock({ time }) {
  const hours = time.getHours();
  if (hours >= 0 && hours <= 6) {
    document.getElementById('time').className = 'night';
  } else {
    document.getElementById('time').className = 'day';
  }
  return (
    <h1 id="time">
      {time.toLocaleTimeString()}
    </h1>
  );
}
```

```js src/App.js hidden
import { useState, useEffect } from 'react';
import Clock from './Clock.js';

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function App() {
  const time = useTime();
  return (
    <Clock time={time} />
  );
}
```

```css
body > * {
  width: 100%;
  height: 100%;
}
.day {
  background: #fff;
  color: #222;
}
.night {
  background: #222;
  color: #fff;
}
```

</Sandpack>

<Solution>

يمكنك إصلاح هذا الـ component بحساب `className` وتضمينه في ناتج الـ render:

<Sandpack>

```js src/Clock.js active
export default function Clock({ time }) {
  const hours = time.getHours();
  let className;
  if (hours >= 0 && hours <= 6) {
    className = 'night';
  } else {
    className = 'day';
  }
  return (
    <h1 className={className}>
      {time.toLocaleTimeString()}
    </h1>
  );
}
```

```js src/App.js hidden
import { useState, useEffect } from 'react';
import Clock from './Clock.js';

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function App() {
  const time = useTime();
  return (
    <Clock time={time} />
  );
}
```

```css
body > * {
  width: 100%;
  height: 100%;
}
.day {
  background: #fff;
  color: #222;
}
.night {
  background: #222;
  color: #fff;
}
```

</Sandpack>

في هذا المثال، لم يكن الـ side effect (تعديل الـ DOM) ضروريًا على الإطلاق. كنت تحتاج فقط إلى إرجاع JSX.

</Solution>

#### أصلح ملفًا شخصيًا معطلًا {/*fix-a-broken-profile*/}

يُعرض اثنان من الـ components `Profile` جنبًا إلى جنب ببيانات مختلفة. اضغط "Collapse" في الملف الشخصي الأول، ثم اضغط "Expand". ستلاحظ أن كلا الملفين الشخصيين يعرضان الآن الشخص نفسه. هذا خطأ.

اعثر على سبب الخطأ وأصلحه.

<Hint>

الشيفرة التي بها الخطأ موجودة في `Profile.js`. تأكد من قراءتها كلها من البداية إلى النهاية!

</Hint>

<Sandpack>

```js {expectedErrors: {'react-compiler': [7]}} src/Profile.js
import Panel from './Panel.js';
import { getImageUrl } from './utils.js';

let currentPerson;

export default function Profile({ person }) {
  currentPerson = person;
  return (
    <Panel>
      <Header />
      <Avatar />
    </Panel>
  )
}

function Header() {
  return <h1>{currentPerson.name}</h1>;
}

function Avatar() {
  return (
    <img
      className="avatar"
      src={getImageUrl(currentPerson)}
      alt={currentPerson.name}
      width={50}
      height={50}
    />
  );
}
```

```js src/Panel.js hidden
import { useState } from 'react';

export default function Panel({ children }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="panel">
      <button onClick={() => setOpen(!open)}>
        {open ? 'Collapse' : 'Expand'}
      </button>
      {open && children}
    </section>
  );
}
```

```js src/App.js
import Profile from './Profile.js';

export default function App() {
  return (
    <>
      <Profile person={{
        imageId: 'lrWQx8l',
        name: 'Subrahmanyan Chandrasekhar',
      }} />
      <Profile person={{
        imageId: 'MK3eW3A',
        name: 'Creola Katherine Johnson',
      }} />
    </>
  )
}
```

```js src/utils.js hidden
export function getImageUrl(person, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 5px; border-radius: 50%; }
.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
  width: 200px;
}
h1 { margin: 5px; font-size: 18px; }
```

</Sandpack>

<Solution>

المشكلة أن الـ component `Profile` يكتب في متغير (variable) موجود مسبقًا اسمه `currentPerson`، وتقرأ منه الـ components `Header` و`Avatar`. وهذا يجعل *الثلاثة جميعًا* غير نقية (impure) ويصعب توقع سلوكها.

لإصلاح الخطأ، أزل المتغير `currentPerson`. وبدلًا من ذلك، مرر كل المعلومات من `Profile` إلى `Header` و`Avatar` عبر الـ props. ستحتاج إلى إضافة الـ prop `person` إلى كلا الـ components وتمريره إلى الأسفل حتى النهاية.

<Sandpack>

```js src/Profile.js active
import Panel from './Panel.js';
import { getImageUrl } from './utils.js';

export default function Profile({ person }) {
  return (
    <Panel>
      <Header person={person} />
      <Avatar person={person} />
    </Panel>
  )
}

function Header({ person }) {
  return <h1>{person.name}</h1>;
}

function Avatar({ person }) {
  return (
    <img
      className="avatar"
      src={getImageUrl(person)}
      alt={person.name}
      width={50}
      height={50}
    />
  );
}
```

```js src/Panel.js hidden
import { useState } from 'react';

export default function Panel({ children }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="panel">
      <button onClick={() => setOpen(!open)}>
        {open ? 'Collapse' : 'Expand'}
      </button>
      {open && children}
    </section>
  );
}
```

```js src/App.js
import Profile from './Profile.js';

export default function App() {
  return (
    <>
      <Profile person={{
        imageId: 'lrWQx8l',
        name: 'Subrahmanyan Chandrasekhar',
      }} />
      <Profile person={{
        imageId: 'MK3eW3A',
        name: 'Creola Katherine Johnson',
      }} />
    </>
  );
}
```

```js src/utils.js hidden
export function getImageUrl(person, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 5px; border-radius: 50%; }
.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
  width: 200px;
}
h1 { margin: 5px; font-size: 18px; }
```

</Sandpack>

تذكّر أن React لا يضمن تنفيذ دوال (function) الـ components بأي ترتيب معين، لذا لا يمكنك التواصل بينها بضبط متغيرات. يجب أن يحدث كل التواصل عبر الـ props.

</Solution>

#### أصلح شريط قصص معطلًا {/*fix-a-broken-story-tray*/}

يطلب منك الرئيس التنفيذي لشركتك إضافة "قصص" إلى تطبيق الساعة الخاص بك على الإنترنت، ولا يمكنك أن ترفض. كتبت component `StoryTray` يقبل قائمة `stories`، يليها عنصر نائب "Create Story".

نفّذت العنصر النائب "Create Story" بإضافة قصة وهمية أخرى إلى نهاية المصفوفة (array) `stories` التي تتلقاها كـ prop. لكن لسبب ما، يظهر "Create Story" أكثر من مرة. أصلح المشكلة.

<Sandpack>

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  stories.push({
    id: 'create',
    label: 'Create Story'
  });

  return (
    <ul>
      {stories.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```js {expectedErrors: {'react-compiler': [16]}} src/App.js hidden
import { useState, useEffect } from 'react';
import StoryTray from './StoryTray.js';

const initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  const [stories, setStories] = useState([...initialStories])
  const time = useTime();

  // HACK: Prevent the memory from growing forever while you read docs.
  // We're breaking our own rules here.
  if (stories.length > 100) {
    stories.length = 100;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <h2>It is {time.toLocaleTimeString()} now.</h2>
      <StoryTray stories={stories} />
    </div>
  );
}

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  margin-bottom: 20px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

</Sandpack>

<Solution>

لاحظ أنه كلما تحدّثت الساعة، يُضاف "Create Story" *مرتين*. وهذا تلميح إلى أن لدينا تعديلًا للقيمة نفسها (mutation) أثناء الـ render، فالـ Strict Mode يستدعي الـ components مرتين ليجعل هذه المشكلات أكثر وضوحًا.

الدالة `StoryTray` ليست نقية (pure). فباستدعاء `push` على المصفوفة `stories` التي تلقتها (وهي prop!)، تعدّل القيمة نفسها لكائن (object) أُنشئ *قبل* أن يبدأ عمل render لـ `StoryTray`. وهذا يجعلها مليئة بالأخطاء ويصعب جدًا توقع سلوكها.

أبسط إصلاح هو ألا تمس المصفوفة إطلاقًا، وأن تعرض "Create Story" على حدة:

<Sandpack>

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  return (
    <ul>
      {stories.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
      <li>Create Story</li>
    </ul>
  );
}
```

```js {expectedErrors: {'react-compiler': [16]}} src/App.js hidden
import { useState, useEffect } from 'react';
import StoryTray from './StoryTray.js';

const initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  const [stories, setStories] = useState([...initialStories])
  const time = useTime();

  // HACK: Prevent the memory from growing forever while you read docs.
  // We're breaking our own rules here.
  if (stories.length > 100) {
    stories.length = 100;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <h2>It is {time.toLocaleTimeString()} now.</h2>
      <StoryTray stories={stories} />
    </div>
  );
}

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  margin-bottom: 20px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

</Sandpack>

وبدلًا من ذلك، يمكنك إنشاء مصفوفة _جديدة_ (بنسخ المصفوفة الموجودة) قبل أن تضيف إليها عنصرًا:

<Sandpack>

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  // Copy the array!
  const storiesToDisplay = stories.slice();

  // Does not affect the original array:
  storiesToDisplay.push({
    id: 'create',
    label: 'Create Story'
  });

  return (
    <ul>
      {storiesToDisplay.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```js {expectedErrors: {'react-compiler': [16]}} src/App.js hidden
import { useState, useEffect } from 'react';
import StoryTray from './StoryTray.js';

const initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  const [stories, setStories] = useState([...initialStories])
  const time = useTime();

  // HACK: Prevent the memory from growing forever while you read docs.
  // We're breaking our own rules here.
  if (stories.length > 100) {
    stories.length = 100;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <h2>It is {time.toLocaleTimeString()} now.</h2>
      <StoryTray stories={stories} />
    </div>
  );
}

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  margin-bottom: 20px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

</Sandpack>

يُبقي هذا تعديل القيمة نفسها محليًا ودالة (function) الـ render نقية. لكن لا يزال عليك أن تكون حذرًا: فمثلًا، إذا حاولت تغيير أي من عناصر المصفوفة الموجودة، فسيكون عليك نسخ تلك العناصر أيضًا.

من المفيد أن تتذكر أي عمليات المصفوفات تعدّل القيمة نفسها لها وأيها لا تفعل. على سبيل المثال، تعدّل `push` و`pop` و`reverse` و`sort` القيمة نفسها للمصفوفة الأصلية، بينما تنشئ `slice` و`filter` و`map` مصفوفة جديدة.

</Solution>

</Challenges>
