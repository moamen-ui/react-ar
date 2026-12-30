---
title: عرض القوائم
---

<Intro>

ستحتاج غالبًا إلى عرض عدة components متشابهة من مجموعة بيانات. يمكنك استخدام [دوال المصفوفات (array) في JavaScript](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array#) للتعامل مع مصفوفة من البيانات. في هذه الصفحة، ستستخدم [`filter()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) و[`map()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/map) مع React لتصفية مصفوفة بياناتك وتحويلها إلى مصفوفة من الـ components.

</Intro>

<YouWillLearn>

* كيفية عرض الـ components من مصفوفة باستخدام `map()` في JavaScript
* كيفية عرض components محددة فقط باستخدام `filter()` في JavaScript
* متى تستخدم مفاتيح (key) React ولماذا

</YouWillLearn>

## عرض البيانات من المصفوفات {/*rendering-data-from-arrays*/}

لنفترض أن لديك قائمة من المحتوى.

```js
<ul>
  <li>Creola Katherine Johnson: mathematician</li>
  <li>Mario José Molina-Pasquel Henríquez: chemist</li>
  <li>Mohammad Abdus Salam: physicist</li>
  <li>Percy Lavon Julian: chemist</li>
  <li>Subrahmanyan Chandrasekhar: astrophysicist</li>
</ul>
```

الاختلاف الوحيد بين عناصر القائمة هذه هو محتواها، أي بياناتها. ستحتاج غالبًا عند بناء الواجهات إلى عرض عدة نسخ من الـ component نفسه ببيانات مختلفة: من قوائم التعليقات إلى معارض صور الملفات الشخصية. في هذه الحالات، يمكنك تخزين تلك البيانات في كائنات (object) ومصفوفات (array) JavaScript، واستخدام دوال مثل [`map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map) و[`filter()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) لعرض قوائم من الـ components منها.

إليك مثالًا قصيرًا على توليد قائمة عناصر من مصفوفة:

1. **انقل** البيانات إلى مصفوفة:

```js
const people = [
  'Creola Katherine Johnson: mathematician',
  'Mario José Molina-Pasquel Henríquez: chemist',
  'Mohammad Abdus Salam: physicist',
  'Percy Lavon Julian: chemist',
  'Subrahmanyan Chandrasekhar: astrophysicist'
];
```

2. **حوّل** عناصر `people` باستخدام `map` إلى مصفوفة جديدة من عقد (node) JSX، هي `listItems`:

```js
const listItems = people.map(person => <li>{person}</li>);
```

3. **أرجِع** `listItems` من الـ component داخل `<ul>`:

```js
return <ul>{listItems}</ul>;
```

إليك النتيجة:

<Sandpack>

```js
const people = [
  'Creola Katherine Johnson: mathematician',
  'Mario José Molina-Pasquel Henríquez: chemist',
  'Mohammad Abdus Salam: physicist',
  'Percy Lavon Julian: chemist',
  'Subrahmanyan Chandrasekhar: astrophysicist'
];

export default function List() {
  const listItems = people.map(person =>
    <li>{person}</li>
  );
  return <ul>{listItems}</ul>;
}
```

```css
li { margin-bottom: 10px; }
```

</Sandpack>

لاحظ أن الـ sandbox أعلاه يعرض خطأً في وحدة التحكم (console):

<ConsoleBlock level="error">

Warning: Each child in a list should have a unique "key" prop.

</ConsoleBlock>

ستتعلم كيفية إصلاح هذا الخطأ لاحقًا في هذه الصفحة. وقبل أن نصل إلى ذلك، لنُضِف بعض التنظيم إلى بياناتك.

## تصفية مصفوفات العناصر {/*filtering-arrays-of-items*/}

يمكن تنظيم هذه البيانات أكثر.

```js
const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
}];
```

لنفترض أنك تريد طريقة لعرض الأشخاص الذين مهنتهم `'chemist'` فقط. يمكنك استخدام دالة (function) JavaScript المسماة `filter()` لإرجاع هؤلاء الأشخاص فقط. تأخذ هذه الدالة مصفوفة (array) من العناصر، وتمررها عبر "اختبار" (دالة تُرجع `true` أو `false`)، وتُرجع مصفوفة جديدة تضم العناصر التي اجتازت الاختبار فقط (أي التي أرجعت `true`).

أنت تريد فقط العناصر التي قيمة `profession` فيها هي `'chemist'`. تبدو دالة "الاختبار" لذلك هكذا: `(person) => person.profession === 'chemist'`. إليك كيفية جمع ذلك معًا:

1. **أنشئ** مصفوفة جديدة للكيميائيين فقط، `chemists`، باستدعاء `filter()` على `people` والتصفية بحسب `person.profession === 'chemist'`:

```js
const chemists = people.filter(person =>
  person.profession === 'chemist'
);
```

2. الآن **طبّق `map`** على `chemists`:

```js {1,13}
const listItems = chemists.map(person =>
  <li>
     <img
       src={getImageUrl(person)}
       alt={person.name}
     />
     <p>
       <b>{person.name}:</b>
       {' ' + person.profession + ' '}
       known for {person.accomplishment}
     </p>
  </li>
);
```

3. وأخيرًا، **أرجِع** `listItems` من الـ component:

```js
return <ul>{listItems}</ul>;
```

<Sandpack>

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

export default function List() {
  const chemists = people.filter(person =>
    person.profession === 'chemist'
  );
  const listItems = chemists.map(person =>
    <li>
      <img
        src={getImageUrl(person)}
        alt={person.name}
      />
      <p>
        <b>{person.name}:</b>
        {' ' + person.profession + ' '}
        known for {person.accomplishment}
      </p>
    </li>
  );
  return <ul>{listItems}</ul>;
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

</Sandpack>

<Pitfall>

تُرجع الدوال السهمية ضمنيًا التعبير الذي يلي `=>` مباشرةً، لذا لم تحتج إلى عبارة `return`:

```js
const listItems = chemists.map(person =>
  <li>...</li> // Implicit return!
);
```

لكن **يجب أن تكتب `return` صراحةً إذا جاء بعد `=>` قوس معقوف `{`!**

```js
const listItems = chemists.map(person => { // Curly brace
  return <li>...</li>;
});
```

يقال عن الدوال السهمية التي تحتوي على `=> {` إن لها ["جسمًا كتليًا (block body)".](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions#function_body) وهي تتيح لك كتابة أكثر من سطر واحد من الشيفرة، لكن *عليك* كتابة عبارة `return` بنفسك. وإذا نسيتها، فلن يُرجَع أي شيء!

</Pitfall>

## الحفاظ على ترتيب عناصر القائمة باستخدام `key` {/*keeping-list-items-in-order-with-key*/}

لاحظ أن جميع الـ sandboxes أعلاه تعرض خطأً في وحدة التحكم (console):

<ConsoleBlock level="error">

Warning: Each child in a list should have a unique "key" prop.

</ConsoleBlock>

تحتاج إلى إعطاء كل عنصر في المصفوفة (array) مفتاحًا `key`، وهو سلسلة نصية (string) أو رقم يميّزه تمييزًا فريدًا عن بقية العناصر في تلك المصفوفة:

```js
<li key={person.id}>...</li>
```

<Note>

عناصر (element) JSX الموجودة مباشرةً داخل استدعاء `map()` تحتاج دائمًا إلى مفاتيح (key)!

</Note>

تخبر المفاتيح React بعنصر المصفوفة الذي يقابله كل component، ليتمكن من مطابقتها لاحقًا. ويصبح هذا مهمًا إذا كان من الممكن أن تنتقل عناصر مصفوفتك (بسبب الفرز مثلًا) أو تُدرج أو تُحذف. يساعد المفتاح `key` المختار جيدًا React على استنتاج ما حدث بالضبط، وإجراء التحديثات الصحيحة على شجرة (tree) DOM.

بدلًا من توليد المفاتيح لحظيًا، ينبغي أن تضمّنها في بياناتك:

<Sandpack>

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

export default function List() {
  const listItems = people.map(person =>
    <li key={person.id}>
      <img
        src={getImageUrl(person)}
        alt={person.name}
      />
      <p>
        <b>{person.name}</b>
          {' ' + person.profession + ' '}
          known for {person.accomplishment}
      </p>
    </li>
  );
  return <ul>{listItems}</ul>;
}
```

```js src/data.js active
export const people = [{
  id: 0, // Used in JSX as a key
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1, // Used in JSX as a key
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2, // Used in JSX as a key
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3, // Used in JSX as a key
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4, // Used in JSX as a key
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

</Sandpack>

<DeepDive>

#### عرض عدة عقد DOM لكل عنصر في القائمة {/*displaying-several-dom-nodes-for-each-list-item*/}

ماذا تفعل عندما يحتاج كل عنصر إلى عرض عدة عقد DOM (DOM node) لا عقدة واحدة؟

لا تتيح لك صياغة (syntax) [Fragment القصيرة `<>...</>`](/reference/react/Fragment) تمرير مفتاح (key)، لذا عليك إما أن تجمع العقد في `<div>` واحد، أو أن تستخدم [صياغة `<Fragment>` الأكثر صراحة](/reference/react/Fragment#rendering-a-list-of-fragments) والأطول قليلًا:

```js
import { Fragment } from 'react';

// ...

const listItems = people.map(person =>
  <Fragment key={person.id}>
    <h1>{person.name}</h1>
    <p>{person.bio}</p>
  </Fragment>
);
```

تختفي عناصر Fragment من الـ DOM، لذا سينتج عن هذا قائمة مسطحة من `<h1>` و`<p>` و`<h1>` و`<p>` وهكذا.

</DeepDive>

### من أين تحصل على `key` {/*where-to-get-your-key*/}

توفر مصادر البيانات المختلفة مصادر مختلفة للمفاتيح (key):

* **بيانات من قاعدة بيانات:** إذا كانت بياناتك تأتي من قاعدة بيانات، فيمكنك استخدام مفاتيح قاعدة البيانات أو معرّفاتها (IDs)، وهي فريدة بطبيعتها.
* **بيانات مولَّدة محليًا:** إذا كانت بياناتك تُولَّد وتُحفظ محليًا (مثل الملاحظات في تطبيق لتدوين الملاحظات)، فاستخدم عدّادًا متزايدًا، أو [`crypto.randomUUID()`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID)، أو package مثل [`uuid`](https://www.npmjs.com/package/uuid) عند إنشاء العناصر.

### قواعد المفاتيح {/*rules-of-keys*/}

* **يجب أن تكون المفاتيح (key) فريدة بين الأشقاء (sibling).** لكن لا بأس باستخدام المفاتيح نفسها لعقد (node) JSX في مصفوفات (array) _مختلفة_.
* **يجب ألا تتغير المفاتيح،** وإلا فقدت الغرض منها! لا تولّدها أثناء الـ render.

### لماذا يحتاج React إلى المفاتيح؟ {/*why-does-react-need-keys*/}

تخيّل أن الملفات على سطح مكتبك ليس لها أسماء، وأنك تشير إليها بترتيبها بدلًا من ذلك: الملف الأول، والملف الثاني، وهكذا. قد تعتاد ذلك، لكن بمجرد أن تحذف ملفًا سيصبح الأمر مربكًا. سيصبح الملف الثاني هو الأول، والملف الثالث هو الثاني، وهكذا.

تؤدي أسماء الملفات في المجلد ومفاتيح (key) JSX في المصفوفة (array) غرضًا متشابهًا. فهي تتيح لنا تمييز العنصر عن أشقائه تمييزًا فريدًا. ويقدّم المفتاح المختار جيدًا معلومات أكثر من مجرد الموضع داخل المصفوفة. وحتى إذا تغيّر _الموضع_ بسبب إعادة الترتيب، فإن `key` يتيح لـ React التعرّف على العنصر طوال مدة وجوده.

<Pitfall>

قد يغريك استخدام فهرس العنصر في المصفوفة مفتاحًا له. وهذا في الواقع ما سيستخدمه React إذا لم تحدد `key` على الإطلاق. لكن الترتيب الذي تعرض به العناصر سيتغير بمرور الوقت إذا أُدرج عنصر أو حُذف، أو إذا أُعيد ترتيب المصفوفة. وكثيرًا ما يؤدي استخدام الفهرس مفتاحًا إلى أخطاء خفية ومربكة.

وبالمثل، لا تولّد المفاتيح لحظيًا، مثلًا باستخدام `key={Math.random()}`. سيجعل هذا المفاتيح لا تتطابق أبدًا بين الـ renders، فيُعاد إنشاء جميع الـ components والـ DOM في كل مرة. وهذا ليس بطيئًا فحسب، بل سيُفقدك أيضًا أي مدخلات كتبها المستخدم داخل عناصر القائمة. استخدم بدلًا من ذلك معرّفًا ثابتًا مبنيًا على البيانات.

لاحظ أن الـ components لن تتلقى `key` كـ prop. فلا يستخدمه إلا React نفسه كتلميح. وإذا احتاج الـ component إلى معرّف، فعليك تمريره كـ prop منفصل: `<Profile key={id} userId={id} />`.

</Pitfall>

<Recap>

تعلمت في هذه الصفحة:

* كيفية نقل البيانات من الـ components إلى هياكل بيانات مثل المصفوفات والكائنات (object).
* كيفية توليد مجموعات من الـ components المتشابهة باستخدام `map()` في JavaScript.
* كيفية إنشاء مصفوفات من العناصر المصفّاة باستخدام `filter()` في JavaScript.
* لماذا وكيف تضبط `key` على كل component في مجموعة ليتمكن React من تتبّع كل منها حتى إذا تغيّر موضعه أو بياناته.

</Recap>



<Challenges>

#### قسّم قائمة إلى قائمتين {/*splitting-a-list-in-two*/}

يعرض هذا المثال قائمة بجميع الأشخاص.

غيّره ليعرض قائمتين منفصلتين إحداهما بعد الأخرى: **Chemists** (الكيميائيون) و**Everyone Else** (الآخرون). وكما سبق، يمكنك تحديد ما إذا كان الشخص كيميائيًا بالتحقق من `person.profession === 'chemist'`.

<Sandpack>

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

export default function List() {
  const listItems = people.map(person =>
    <li key={person.id}>
      <img
        src={getImageUrl(person)}
        alt={person.name}
      />
      <p>
        <b>{person.name}:</b>
        {' ' + person.profession + ' '}
        known for {person.accomplishment}
      </p>
    </li>
  );
  return (
    <article>
      <h1>Scientists</h1>
      <ul>{listItems}</ul>
    </article>
  );
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

</Sandpack>

<Solution>

يمكنك استخدام `filter()` مرتين لإنشاء مصفوفتين (array) منفصلتين، ثم تطبيق `map` على كل منهما:

<Sandpack>

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

export default function List() {
  const chemists = people.filter(person =>
    person.profession === 'chemist'
  );
  const everyoneElse = people.filter(person =>
    person.profession !== 'chemist'
  );
  return (
    <article>
      <h1>Scientists</h1>
      <h2>Chemists</h2>
      <ul>
        {chemists.map(person =>
          <li key={person.id}>
            <img
              src={getImageUrl(person)}
              alt={person.name}
            />
            <p>
              <b>{person.name}:</b>
              {' ' + person.profession + ' '}
              known for {person.accomplishment}
            </p>
          </li>
        )}
      </ul>
      <h2>Everyone Else</h2>
      <ul>
        {everyoneElse.map(person =>
          <li key={person.id}>
            <img
              src={getImageUrl(person)}
              alt={person.name}
            />
            <p>
              <b>{person.name}:</b>
              {' ' + person.profession + ' '}
              known for {person.accomplishment}
            </p>
          </li>
        )}
      </ul>
    </article>
  );
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

</Sandpack>

في هذا الحل، وُضعت استدعاءات `map` مضمّنة (inline) مباشرةً داخل عنصري (element) `<ul>` الأبوين (parent)، لكن يمكنك تعريف متغيرات (variable) لها إذا وجدت ذلك أسهل قراءة.

لا يزال هناك بعض التكرار بين القائمتين الناتجتين عن الـ render. يمكنك المضي أبعد من ذلك واستخراج الأجزاء المتكررة إلى component `<ListSection>`:

<Sandpack>

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

function ListSection({ title, people }) {
  return (
    <>
      <h2>{title}</h2>
      <ul>
        {people.map(person =>
          <li key={person.id}>
            <img
              src={getImageUrl(person)}
              alt={person.name}
            />
            <p>
              <b>{person.name}:</b>
              {' ' + person.profession + ' '}
              known for {person.accomplishment}
            </p>
          </li>
        )}
      </ul>
    </>
  );
}

export default function List() {
  const chemists = people.filter(person =>
    person.profession === 'chemist'
  );
  const everyoneElse = people.filter(person =>
    person.profession !== 'chemist'
  );
  return (
    <article>
      <h1>Scientists</h1>
      <ListSection
        title="Chemists"
        people={chemists}
      />
      <ListSection
        title="Everyone Else"
        people={everyoneElse}
      />
    </article>
  );
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

</Sandpack>

قد يلاحظ القارئ شديد الانتباه أننا مع استدعاءي `filter` نتحقق من مهنة كل شخص مرتين. التحقق من خاصية (property) سريع جدًا، لذا لا بأس بذلك في هذا المثال. لكن لو كان منطقك أكثر تكلفة، لأمكنك استبدال استدعاءات `filter` بحلقة تبني المصفوفتين يدويًا وتتحقق من كل شخص مرة واحدة.

في الواقع، إذا كانت `people` لا تتغير أبدًا، فيمكنك نقل هذه الشيفرة خارج الـ component. فكل ما يهم من منظور React هو أن تعطيه مصفوفة من عقد (node) JSX في النهاية. ولا يهمه كيف تنتج تلك المصفوفة:

<Sandpack>

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

let chemists = [];
let everyoneElse = [];
people.forEach(person => {
  if (person.profession === 'chemist') {
    chemists.push(person);
  } else {
    everyoneElse.push(person);
  }
});

function ListSection({ title, people }) {
  return (
    <>
      <h2>{title}</h2>
      <ul>
        {people.map(person =>
          <li key={person.id}>
            <img
              src={getImageUrl(person)}
              alt={person.name}
            />
            <p>
              <b>{person.name}:</b>
              {' ' + person.profession + ' '}
              known for {person.accomplishment}
            </p>
          </li>
        )}
      </ul>
    </>
  );
}

export default function List() {
  return (
    <article>
      <h1>Scientists</h1>
      <ListSection
        title="Chemists"
        people={chemists}
      />
      <ListSection
        title="Everyone Else"
        people={everyoneElse}
      />
    </article>
  );
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
```

</Sandpack>

</Solution>

#### قوائم متداخلة في component واحد {/*nested-lists-in-one-component*/}

أنشئ قائمة وصفات من هذه المصفوفة (array)! لكل وصفة في المصفوفة، اعرض اسمها في `<h2>` واسرد موادها الغذائية في `<ul>`.

<Hint>

سيتطلب هذا تداخل استدعاءين مختلفين لـ `map`.

</Hint>

<Sandpack>

```js src/App.js
import { recipes } from './data.js';

export default function RecipeList() {
  return (
    <div>
      <h1>Recipes</h1>
    </div>
  );
}
```

```js src/data.js
export const recipes = [{
  id: 'greek-salad',
  name: 'Greek Salad',
  ingredients: ['tomatoes', 'cucumber', 'onion', 'olives', 'feta']
}, {
  id: 'hawaiian-pizza',
  name: 'Hawaiian Pizza',
  ingredients: ['pizza crust', 'pizza sauce', 'mozzarella', 'ham', 'pineapple']
}, {
  id: 'hummus',
  name: 'Hummus',
  ingredients: ['chickpeas', 'olive oil', 'garlic cloves', 'lemon', 'tahini']
}];
```

</Sandpack>

<Solution>

إليك إحدى الطرق الممكنة لذلك:

<Sandpack>

```js src/App.js
import { recipes } from './data.js';

export default function RecipeList() {
  return (
    <div>
      <h1>Recipes</h1>
      {recipes.map(recipe =>
        <div key={recipe.id}>
          <h2>{recipe.name}</h2>
          <ul>
            {recipe.ingredients.map(ingredient =>
              <li key={ingredient}>
                {ingredient}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
```

```js src/data.js
export const recipes = [{
  id: 'greek-salad',
  name: 'Greek Salad',
  ingredients: ['tomatoes', 'cucumber', 'onion', 'olives', 'feta']
}, {
  id: 'hawaiian-pizza',
  name: 'Hawaiian Pizza',
  ingredients: ['pizza crust', 'pizza sauce', 'mozzarella', 'ham', 'pineapple']
}, {
  id: 'hummus',
  name: 'Hummus',
  ingredients: ['chickpeas', 'olive oil', 'garlic cloves', 'lemon', 'tahini']
}];
```

</Sandpack>

يحتوي كل عنصر من `recipes` على حقل `id` بالفعل، لذا تستخدمه الحلقة الخارجية قيمةً لـ `key`. ولا يوجد معرّف يمكنك استخدامه عند المرور على المواد الغذائية. لكن من المعقول افتراض أن المادة الغذائية نفسها لن يُذكر مرتين في الوصفة نفسها، لذا يمكن أن يؤدي اسمه دور `key`. أو يمكنك بدلًا من ذلك تغيير بنية البيانات لإضافة معرّفات، أو استخدام الفهرس بوصفه `key` (مع التنبّه إلى أنه لا يمكنك عندها إعادة ترتيب المواد الغذائية بأمان).

</Solution>

#### استخرج component لعنصر القائمة {/*extracting-a-list-item-component*/}

يحتوي الـ component `RecipeList` هذا على استدعاءين متداخلين (nested) لـ `map`. لتبسيطه، استخرج منه component `Recipe` يقبل الـ props `id` و`name` و`ingredients`. أين تضع `key` الخارجي ولماذا؟

<Sandpack>

```js src/App.js
import { recipes } from './data.js';

export default function RecipeList() {
  return (
    <div>
      <h1>Recipes</h1>
      {recipes.map(recipe =>
        <div key={recipe.id}>
          <h2>{recipe.name}</h2>
          <ul>
            {recipe.ingredients.map(ingredient =>
              <li key={ingredient}>
                {ingredient}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
```

```js src/data.js
export const recipes = [{
  id: 'greek-salad',
  name: 'Greek Salad',
  ingredients: ['tomatoes', 'cucumber', 'onion', 'olives', 'feta']
}, {
  id: 'hawaiian-pizza',
  name: 'Hawaiian Pizza',
  ingredients: ['pizza crust', 'pizza sauce', 'mozzarella', 'ham', 'pineapple']
}, {
  id: 'hummus',
  name: 'Hummus',
  ingredients: ['chickpeas', 'olive oil', 'garlic cloves', 'lemon', 'tahini']
}];
```

</Sandpack>

<Solution>

يمكنك نسخ JSX من `map` الخارجي ولصقه في component `Recipe` جديد وإرجاع ذلك الـ JSX. ثم يمكنك تغيير `recipe.name` إلى `name`، و`recipe.id` إلى `id`، وهكذا، وتمريرها كـ props إلى `Recipe`:

<Sandpack>

```js
import { recipes } from './data.js';

function Recipe({ id, name, ingredients }) {
  return (
    <div>
      <h2>{name}</h2>
      <ul>
        {ingredients.map(ingredient =>
          <li key={ingredient}>
            {ingredient}
          </li>
        )}
      </ul>
    </div>
  );
}

export default function RecipeList() {
  return (
    <div>
      <h1>Recipes</h1>
      {recipes.map(recipe =>
        <Recipe {...recipe} key={recipe.id} />
      )}
    </div>
  );
}
```

```js src/data.js
export const recipes = [{
  id: 'greek-salad',
  name: 'Greek Salad',
  ingredients: ['tomatoes', 'cucumber', 'onion', 'olives', 'feta']
}, {
  id: 'hawaiian-pizza',
  name: 'Hawaiian Pizza',
  ingredients: ['pizza crust', 'pizza sauce', 'mozzarella', 'ham', 'pineapple']
}, {
  id: 'hummus',
  name: 'Hummus',
  ingredients: ['chickpeas', 'olive oil', 'garlic cloves', 'lemon', 'tahini']
}];
```

</Sandpack>

هنا، `<Recipe {...recipe} key={recipe.id} />` صياغة (syntax) مختصرة تعني "مرّر جميع خصائص (property) الكائن `recipe` كـ props إلى الـ component `Recipe`". ويمكنك أيضًا كتابة كل prop صراحةً: `<Recipe id={recipe.id} name={recipe.name} ingredients={recipe.ingredients} key={recipe.id} />`.

**لاحظ أن `key` محدَّد على `<Recipe>` نفسه لا على `<div>` الجذر الذي يُرجعه `Recipe`.** والسبب أن هذا المفتاح `key` مطلوب مباشرةً في سياق المصفوفة (array) المحيطة. كانت لديك سابقًا مصفوفة من عناصر (element) `<div>`، فاحتاج كل منها إلى `key`، أما الآن فلديك مصفوفة من عناصر `<Recipe>`. بعبارة أخرى، عندما تستخرج component، لا تنسَ ترك `key` خارج JSX الذي تنسخه وتلصقه.

</Solution>

#### قائمة بفاصل {/*list-with-a-separator*/}

يعرض هذا المثال قصيدة هايكو شهيرة لتاتشيبانا هوكوشي، وكل سطر منها داخل وسم `<p>`. مهمتك هي إدراج فاصل `<hr />` بين كل فقرتين. ينبغي أن تبدو البنية الناتجة هكذا:

```js
<article>
  <p>I write, erase, rewrite</p>
  <hr />
  <p>Erase again, and then</p>
  <hr />
  <p>A poppy blooms.</p>
</article>
```

لا تحتوي قصيدة الهايكو إلا على ثلاثة أسطر، لكن ينبغي أن يعمل حلك مع أي عدد من الأسطر. لاحظ أن عناصر (element) `<hr />` تظهر *بين* عناصر `<p>` فقط، لا في البداية ولا في النهاية!

<Sandpack>

```js
const poem = {
  lines: [
    'I write, erase, rewrite',
    'Erase again, and then',
    'A poppy blooms.'
  ]
};

export default function Poem() {
  return (
    <article>
      {poem.lines.map((line, index) =>
        <p key={index}>
          {line}
        </p>
      )}
    </article>
  );
}
```

```css
body {
  text-align: center;
}
p {
  font-family: Georgia, serif;
  font-size: 20px;
  font-style: italic;
}
hr {
  margin: 0 120px 0 120px;
  border: 1px dashed #45c3d8;
}
```

</Sandpack>

هذه حالة نادرة يُقبل فيها استخدام الفهرس مفتاحًا (key)، لأن أسطر القصيدة لن يُعاد ترتيبها أبدًا.

<Hint>

ستحتاج إما إلى تحويل `map` إلى حلقة يدوية، أو إلى استخدام Fragment.

</Hint>

<Solution>

يمكنك كتابة حلقة يدوية تُدرج `<hr />` و`<p>...</p>` في مصفوفة (array) الناتج تباعًا:

<Sandpack>

```js
const poem = {
  lines: [
    'I write, erase, rewrite',
    'Erase again, and then',
    'A poppy blooms.'
  ]
};

export default function Poem() {
  let output = [];

  // Fill the output array
  poem.lines.forEach((line, i) => {
    output.push(
      <hr key={i + '-separator'} />
    );
    output.push(
      <p key={i + '-text'}>
        {line}
      </p>
    );
  });
  // Remove the first <hr />
  output.shift();

  return (
    <article>
      {output}
    </article>
  );
}
```

```css
body {
  text-align: center;
}
p {
  font-family: Georgia, serif;
  font-size: 20px;
  font-style: italic;
}
hr {
  margin: 0 120px 0 120px;
  border: 1px dashed #45c3d8;
}
```

</Sandpack>

لم يعد استخدام فهرس السطر الأصلي بوصفه `key` صالحًا، لأن كل فاصل وفقرة أصبحا الآن في المصفوفة نفسها. لكن يمكنك إعطاء كل منهما مفتاحًا مميزًا باستخدام لاحقة، مثل `key={i + '-text'}`.

أو يمكنك بدلًا من ذلك عرض مجموعة من عناصر Fragment تحتوي على `<hr />` و`<p>...</p>`. لكن الصياغة (syntax) المختصرة `<>...</>` لا تدعم تمرير المفاتيح، لذا سيكون عليك كتابة `<Fragment>` صراحةً:

<Sandpack>

```js
import { Fragment } from 'react';

const poem = {
  lines: [
    'I write, erase, rewrite',
    'Erase again, and then',
    'A poppy blooms.'
  ]
};

export default function Poem() {
  return (
    <article>
      {poem.lines.map((line, i) =>
        <Fragment key={i}>
          {i > 0 && <hr />}
          <p>{line}</p>
        </Fragment>
      )}
    </article>
  );
}
```

```css
body {
  text-align: center;
}
p {
  font-family: Georgia, serif;
  font-size: 20px;
  font-style: italic;
}
hr {
  margin: 0 120px 0 120px;
  border: 1px dashed #45c3d8;
}
```

</Sandpack>

تذكّر أن عناصر Fragment (التي تُكتب غالبًا `<> </>`) تتيح لك تجميع عقد (node) JSX دون إضافة عناصر `<div>` زائدة!

</Solution>

</Challenges>
