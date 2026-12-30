---
title: اختيار بنية الحالة
---

<Intro>

قد يصنع حسن تنظيم الحالة (state) الفرق بين component يسهل تعديله وتصحيح أخطائه، وآخر يظل مصدرًا دائمًا للأخطاء. إليك بعض النصائح التي ينبغي أن تراعيها عند بناء الحالة.

</Intro>

<YouWillLearn>

* متى تستخدم متغير حالة (state variable) واحدًا مقابل عدة متغيرات
* ما الذي ينبغي تجنّبه عند تنظيم الحالة
* كيف تعالج المشكلات الشائعة في بنية الحالة

</YouWillLearn>

## مبادئ بناء الحالة {/*principles-for-structuring-state*/}

عندما تكتب component يحتفظ ببعض الحالة (state)، سيكون عليك أن تقرر عدد متغيرات الحالة (state variable) التي ستستخدمها وشكل بياناتها. ورغم أنه من الممكن كتابة برامج صحيحة حتى مع بنية حالة غير مثالية، فهناك بضعة مبادئ يمكن أن ترشدك إلى خيارات أفضل:

1. **جمّع الحالة المترابطة.** إذا كنت تحدّث متغيري حالة أو أكثر دائمًا في الوقت نفسه، ففكّر في دمجها في متغير حالة واحد.
2. **تجنّب التناقضات في الحالة.** عندما تُبنى الحالة بطريقة يمكن أن تتناقض فيها عدة أجزاء منها و«تختلف» فيما بينها، فإنك تترك مجالًا للأخطاء. حاول تجنّب ذلك.
3. **تجنّب الحالة الزائدة عن الحاجة.** إذا كان بإمكانك حساب معلومة ما من الـ props الخاصة بالـ component أو من متغيرات الحالة الموجودة فيه أثناء الـ render، فلا ينبغي أن تضع تلك المعلومة في حالة ذلك الـ component.
4. **تجنّب التكرار في الحالة.** عندما تتكرر البيانات نفسها بين عدة متغيرات حالة، أو داخل كائنات (object) متداخلة (nested)، يصعب إبقاؤها متزامنة. قلّل التكرار قدر الإمكان.
5. **تجنّب الحالة العميقة التداخل.** الحالة الهرمية العميقة ليس تحديثها مريحًا. وحيثما أمكن، فضّل بناء الحالة بشكل مسطّح.

الهدف من هذه المبادئ هو *جعل الحالة سهلة التحديث دون إدخال أخطاء*. فإزالة البيانات الزائدة والمكررة من الحالة تساعد على ضمان بقاء كل أجزائها متزامنة. وهذا يشبه ما قد يرغب فيه مهندس قواعد البيانات من ["تطبيع" بنية قاعدة البيانات](https://docs.microsoft.com/en-us/office/troubleshoot/access/database-normalization-description) لتقليل احتمال الأخطاء. ولنقتبس بتصرف من ألبرت أينشتاين: **«اجعل حالتك بسيطة قدر الإمكان، لكن ليس أبسط من ذلك».**

لنرَ الآن كيف تُطبَّق هذه المبادئ عمليًا.

## جمّع الحالة المترابطة {/*group-related-state*/}

قد تتردد أحيانًا بين استخدام متغير حالة (state variable) واحد أو عدة متغيرات.

هل ينبغي أن تفعل هذا؟

```js
const [x, setX] = useState(0);
const [y, setY] = useState(0);
```

أم هذا؟

```js
const [position, setPosition] = useState({ x: 0, y: 0 });
```

من الناحية التقنية، يمكنك استخدام أي من الأسلوبين. لكن **إذا كان متغيرا حالة يتغيران دائمًا معًا، فقد يكون من الأفضل توحيدهما في متغير حالة واحد.** عندها لن تنسى إبقاءهما متزامنين دائمًا، كما في هذا المثال حيث يحدّث تحريك المؤشر إحداثيّي النقطة الحمراء معًا:

<Sandpack>

```js
import { useState } from 'react';

export default function MovingDot() {
  const [position, setPosition] = useState({
    x: 0,
    y: 0
  });
  return (
    <div
      onPointerMove={e => {
        setPosition({
          x: e.clientX,
          y: e.clientY
        });
      }}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
      }}>
      <div style={{
        position: 'absolute',
        backgroundColor: 'red',
        borderRadius: '50%',
        transform: `translate(${position.x}px, ${position.y}px)`,
        left: -10,
        top: -10,
        width: 20,
        height: 20,
      }} />
    </div>
  )
}
```

```css
body { margin: 0; padding: 0; height: 250px; }
```

</Sandpack>

وهناك حالة أخرى تجمّع فيها البيانات في كائن (object) أو مصفوفة (array)، وهي عندما لا تعرف كم جزءًا من الحالة ستحتاج إليه. فمثلًا، يفيدك ذلك عندما يكون لديك نموذج يمكن للمستخدم أن يضيف إليه حقولًا مخصصة.

<Pitfall>

إذا كان متغير الحالة كائنًا، فتذكّر أنه [لا يمكنك تحديث حقل واحد فقط فيه](/learn/updating-objects-in-state) دون نسخ الحقول الأخرى صراحةً. فمثلًا، لا يمكنك تنفيذ `setPosition({ x: 100 })` في المثال أعلاه لأنه لن يحتوي على الخاصية `y` إطلاقًا! وبدلًا من ذلك، إذا أردت ضبط `x` وحدها، فإما أن تنفّذ `setPosition({ ...position, x: 100 })`، أو تفصلهما إلى متغيري حالة وتنفّذ `setX(100)`.

</Pitfall>

## تجنّب التناقضات في الحالة {/*avoid-contradictions-in-state*/}

إليك نموذج ملاحظات لفندق فيه متغيرا الحالة (state variable) `isSending` و`isSent`:

<Sandpack>

```js
import { useState } from 'react';

export default function FeedbackForm() {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSending(true);
    await sendMessage(text);
    setIsSending(false);
    setIsSent(true);
  }

  if (isSent) {
    return <h1>Thanks for feedback!</h1>
  }

  return (
    <form onSubmit={handleSubmit}>
      <p>How was your stay at The Prancing Pony?</p>
      <textarea
        disabled={isSending}
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <br />
      <button
        disabled={isSending}
        type="submit"
      >
        Send
      </button>
      {isSending && <p>Sending...</p>}
    </form>
  );
}

// Pretend to send a message.
function sendMessage(text) {
  return new Promise(resolve => {
    setTimeout(resolve, 2000);
  });
}
```

</Sandpack>

رغم أن هذه الشيفرة تعمل، فإنها تترك الباب مفتوحًا لحالات (state) «مستحيلة». فمثلًا، إذا نسيت استدعاء `setIsSent` و`setIsSending` معًا، فقد تصل إلى وضع تكون فيه `isSending` و`isSent` كلتاهما `true` في الوقت نفسه. وكلما زاد تعقيد الـ component، صار فهم ما حدث أصعب.

**بما أنه لا ينبغي أن تكون `isSending` و`isSent` كلتاهما `true` في الوقت نفسه، فمن الأفضل استبدالهما بمتغير حالة واحد هو `status`، يمكن أن يأخذ إحدى *ثلاث* حالات صالحة:** `'typing'` (الأولية) و`'sending'` و`'sent'`:

<Sandpack>

```js
import { useState } from 'react';

export default function FeedbackForm() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState('typing');

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('sending');
    await sendMessage(text);
    setStatus('sent');
  }

  const isSending = status === 'sending';
  const isSent = status === 'sent';

  if (isSent) {
    return <h1>Thanks for feedback!</h1>
  }

  return (
    <form onSubmit={handleSubmit}>
      <p>How was your stay at The Prancing Pony?</p>
      <textarea
        disabled={isSending}
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <br />
      <button
        disabled={isSending}
        type="submit"
      >
        Send
      </button>
      {isSending && <p>Sending...</p>}
    </form>
  );
}

// Pretend to send a message.
function sendMessage(text) {
  return new Promise(resolve => {
    setTimeout(resolve, 2000);
  });
}
```

</Sandpack>

ما زال بإمكانك تعريف بعض الثوابت (constant) لتحسين القراءة:

```js
const isSending = status === 'sending';
const isSent = status === 'sent';
```

لكنها ليست متغيرات حالة، فلا داعي للقلق من أن تفقد تزامنها فيما بينها.

## تجنّب الحالة الزائدة عن الحاجة {/*avoid-redundant-state*/}

إذا كان بإمكانك حساب معلومة ما من الـ props الخاصة بالـ component أو من متغيرات الحالة (state variable) الموجودة فيه أثناء الـ render، فإنه **لا ينبغي** أن تضع تلك المعلومة في حالة (state) ذلك الـ component.

فمثلًا، خذ هذا النموذج. إنه يعمل، لكن هل تستطيع العثور على أي حالة زائدة فيه؟

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [fullName, setFullName] = useState('');

  function handleFirstNameChange(e) {
    setFirstName(e.target.value);
    setFullName(e.target.value + ' ' + lastName);
  }

  function handleLastNameChange(e) {
    setLastName(e.target.value);
    setFullName(firstName + ' ' + e.target.value);
  }

  return (
    <>
      <h2>Let’s check you in</h2>
      <label>
        First name:{' '}
        <input
          value={firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:{' '}
        <input
          value={lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <p>
        Your ticket will be issued to: <b>{fullName}</b>
      </p>
    </>
  );
}
```

```css
label { display: block; margin-bottom: 5px; }
```

</Sandpack>

يحتوي هذا النموذج على ثلاثة متغيرات حالة: `firstName` و`lastName` و`fullName`. لكن `fullName` زائدة. **يمكنك دائمًا حساب `fullName` من `firstName` و`lastName` أثناء الـ render، لذا أزلها من الحالة.**

وهذه طريقة تنفيذ ذلك:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const fullName = firstName + ' ' + lastName;

  function handleFirstNameChange(e) {
    setFirstName(e.target.value);
  }

  function handleLastNameChange(e) {
    setLastName(e.target.value);
  }

  return (
    <>
      <h2>Let’s check you in</h2>
      <label>
        First name:{' '}
        <input
          value={firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:{' '}
        <input
          value={lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <p>
        Your ticket will be issued to: <b>{fullName}</b>
      </p>
    </>
  );
}
```

```css
label { display: block; margin-bottom: 5px; }
```

</Sandpack>

هنا، `fullName` *ليست* متغير حالة. بل تُحسب أثناء الـ render:

```js
const fullName = firstName + ' ' + lastName;
```

ونتيجةً لذلك، لا تحتاج معالجات التغيير إلى فعل أي شيء خاص لتحديثها. فعندما تستدعي `setFirstName` أو `setLastName`، فإنك تُطلق re-render، ثم تُحسب `fullName` التالية من البيانات المحدَّثة.

<DeepDive>

#### لا تعكس الـ props في الحالة {/*don-t-mirror-props-in-state*/}

من الأمثلة الشائعة على الحالة (state) الزائدة شيفرة كهذه:

```js
function Message({ messageColor }) {
  const [color, setColor] = useState(messageColor);
```

هنا، يُهيَّأ متغير الحالة (state variable) `color` بقيمة الـ prop `messageColor`. والمشكلة أنه **إذا مرّر الـ component الأب (parent) لاحقًا قيمة مختلفة للـ prop `messageColor` (مثلًا `'red'` بدلًا من `'blue'`)، فلن يتحدّث *متغير الحالة* `color`!** فالحالة لا تُهيَّأ إلا أثناء الـ render الأول.

لهذا يمكن أن يؤدي «عكس» prop ما في متغير حالة إلى الالتباس. وبدلًا من ذلك، استخدم الـ prop `messageColor` مباشرةً في شيفرتك. وإذا أردت أن تعطيه اسمًا أقصر، فاستخدم ثابتًا (constant):

```js
function Message({ messageColor }) {
  const color = messageColor;
```

بهذه الطريقة لن يفقد تزامنه مع الـ prop المُمرَّر من الـ component الأب.

لا يكون «عكس» الـ props في الحالة منطقيًا إلا عندما *تريد* تجاهل كل التحديثات لـ prop معين. وبحسب الاصطلاح، ابدأ اسم الـ prop بـ `initial` أو `default` لتوضّح أن قيمه الجديدة تُتجاهَل:

```js
function Message({ initialColor }) {
  // The `color` state variable holds the *first* value of `initialColor`.
  // Further changes to the `initialColor` prop are ignored.
  const [color, setColor] = useState(initialColor);
```

</DeepDive>

## تجنّب التكرار في الحالة {/*avoid-duplication-in-state*/}

يتيح لك هذا الـ component الخاص بقائمة الطعام اختيار وجبة خفيفة واحدة للسفر من بين عدة وجبات:

<Sandpack>

```js
import { useState } from 'react';

const initialItems = [
  { title: 'pretzels', id: 0 },
  { title: 'crispy seaweed', id: 1 },
  { title: 'granola bar', id: 2 },
];

export default function Menu() {
  const [items, setItems] = useState(initialItems);
  const [selectedItem, setSelectedItem] = useState(
    items[0]
  );

  return (
    <>
      <h2>What's your travel snack?</h2>
      <ul>
        {items.map(item => (
          <li key={item.id}>
            {item.title}
            {' '}
            <button onClick={() => {
              setSelectedItem(item);
            }}>Choose</button>
          </li>
        ))}
      </ul>
      <p>You picked {selectedItem.title}.</p>
    </>
  );
}
```

```css
button { margin-top: 10px; }
```

</Sandpack>

حاليًا، يخزّن العنصر المحدَّد ككائن (object) في متغير الحالة (state variable) `selectedItem`. لكن هذا ليس جيدًا: **محتوى `selectedItem` هو الكائن نفسه الموجود ضمن عناصر القائمة `items`.** وهذا يعني أن معلومات العنصر نفسه مكررة في مكانين.

لماذا يمثل ذلك مشكلة؟ لنجعل كل عنصر قابلًا للتعديل:

<Sandpack>

```js
import { useState } from 'react';

const initialItems = [
  { title: 'pretzels', id: 0 },
  { title: 'crispy seaweed', id: 1 },
  { title: 'granola bar', id: 2 },
];

export default function Menu() {
  const [items, setItems] = useState(initialItems);
  const [selectedItem, setSelectedItem] = useState(
    items[0]
  );

  function handleItemChange(id, e) {
    setItems(items.map(item => {
      if (item.id === id) {
        return {
          ...item,
          title: e.target.value,
        };
      } else {
        return item;
      }
    }));
  }

  return (
    <>
      <h2>What's your travel snack?</h2>
      <ul>
        {items.map((item, index) => (
          <li key={item.id}>
            <input
              value={item.title}
              onChange={e => {
                handleItemChange(item.id, e)
              }}
            />
            {' '}
            <button onClick={() => {
              setSelectedItem(item);
            }}>Choose</button>
          </li>
        ))}
      </ul>
      <p>You picked {selectedItem.title}.</p>
    </>
  );
}
```

```css
button { margin-top: 10px; }
```

</Sandpack>

لاحظ أنك إذا نقرت أولًا على "Choose" عند عنصر ما *ثم* عدّلته، **فإن حقل الإدخال يتحدّث لكن التسمية في الأسفل لا تعكس التعديلات.** وذلك لأن لديك حالة (state) مكررة، ونسيت تحديث `selectedItem`.

ورغم أنك تستطيع تحديث `selectedItem` أيضًا، فالحل الأسهل هو إزالة التكرار. في هذا المثال، بدلًا من الكائن `selectedItem` (الذي يسبّب تكرارًا مع الكائنات داخل `items`)، تحتفظ بـ `selectedId` في الحالة، و*بعد ذلك* تحصل على `selectedItem` بالبحث في المصفوفة `items` عن عنصر له ذلك المعرّف:

<Sandpack>

```js
import { useState } from 'react';

const initialItems = [
  { title: 'pretzels', id: 0 },
  { title: 'crispy seaweed', id: 1 },
  { title: 'granola bar', id: 2 },
];

export default function Menu() {
  const [items, setItems] = useState(initialItems);
  const [selectedId, setSelectedId] = useState(0);

  const selectedItem = items.find(item =>
    item.id === selectedId
  );

  function handleItemChange(id, e) {
    setItems(items.map(item => {
      if (item.id === id) {
        return {
          ...item,
          title: e.target.value,
        };
      } else {
        return item;
      }
    }));
  }

  return (
    <>
      <h2>What's your travel snack?</h2>
      <ul>
        {items.map((item, index) => (
          <li key={item.id}>
            <input
              value={item.title}
              onChange={e => {
                handleItemChange(item.id, e)
              }}
            />
            {' '}
            <button onClick={() => {
              setSelectedId(item.id);
            }}>Choose</button>
          </li>
        ))}
      </ul>
      <p>You picked {selectedItem.title}.</p>
    </>
  );
}
```

```css
button { margin-top: 10px; }
```

</Sandpack>

كانت الحالة مكررة هكذا:

* `items = [{ id: 0, title: 'pretzels'}, ...]`
* `selectedItem = {id: 0, title: 'pretzels'}`

لكنها بعد التغيير صارت هكذا:

* `items = [{ id: 0, title: 'pretzels'}, ...]`
* `selectedId = 0`

زال التكرار، ولم تحتفظ إلا بالحالة الأساسية!

الآن إذا عدّلت العنصر *المحدَّد*، فستتحدث الرسالة في الأسفل فورًا. وذلك لأن `setItems` تُطلق re-render، وستجد `items.find(...)` العنصر ذا العنوان المحدَّث. لم تكن بحاجة إلى الاحتفاظ بـ *العنصر المحدَّد* في الحالة، لأن *معرّف العنصر المحدَّد* وحده هو الأساسي. أما الباقي فيمكن حسابه أثناء الـ render.

## تجنّب الحالة العميقة التداخل {/*avoid-deeply-nested-state*/}

تخيّل خطة سفر تتألف من كواكب وقارات ودول. قد تميل إلى بناء حالتها (state) بكائنات (object) ومصفوفات (array) متداخلة (nested)، كما في هذا المثال:

<Sandpack>

```js
import { useState } from 'react';
import { initialTravelPlan } from './places.js';

function PlaceTree({ place }) {
  const childPlaces = place.childPlaces;
  return (
    <li>
      {place.title}
      {childPlaces.length > 0 && (
        <ol>
          {childPlaces.map(place => (
            <PlaceTree key={place.id} place={place} />
          ))}
        </ol>
      )}
    </li>
  );
}

export default function TravelPlan() {
  const [plan, setPlan] = useState(initialTravelPlan);
  const planets = plan.childPlaces;
  return (
    <>
      <h2>Places to visit</h2>
      <ol>
        {planets.map(place => (
          <PlaceTree key={place.id} place={place} />
        ))}
      </ol>
    </>
  );
}
```

```js src/places.js active
export const initialTravelPlan = {
  id: 0,
  title: '(Root)',
  childPlaces: [{
    id: 1,
    title: 'Earth',
    childPlaces: [{
      id: 2,
      title: 'Africa',
      childPlaces: [{
        id: 3,
        title: 'Botswana',
        childPlaces: []
      }, {
        id: 4,
        title: 'Egypt',
        childPlaces: []
      }, {
        id: 5,
        title: 'Kenya',
        childPlaces: []
      }, {
        id: 6,
        title: 'Madagascar',
        childPlaces: []
      }, {
        id: 7,
        title: 'Morocco',
        childPlaces: []
      }, {
        id: 8,
        title: 'Nigeria',
        childPlaces: []
      }, {
        id: 9,
        title: 'South Africa',
        childPlaces: []
      }]
    }, {
      id: 10,
      title: 'Americas',
      childPlaces: [{
        id: 11,
        title: 'Argentina',
        childPlaces: []
      }, {
        id: 12,
        title: 'Brazil',
        childPlaces: []
      }, {
        id: 13,
        title: 'Barbados',
        childPlaces: []
      }, {
        id: 14,
        title: 'Canada',
        childPlaces: []
      }, {
        id: 15,
        title: 'Jamaica',
        childPlaces: []
      }, {
        id: 16,
        title: 'Mexico',
        childPlaces: []
      }, {
        id: 17,
        title: 'Trinidad and Tobago',
        childPlaces: []
      }, {
        id: 18,
        title: 'Venezuela',
        childPlaces: []
      }]
    }, {
      id: 19,
      title: 'Asia',
      childPlaces: [{
        id: 20,
        title: 'China',
        childPlaces: []
      }, {
        id: 21,
        title: 'India',
        childPlaces: []
      }, {
        id: 22,
        title: 'Singapore',
        childPlaces: []
      }, {
        id: 23,
        title: 'South Korea',
        childPlaces: []
      }, {
        id: 24,
        title: 'Thailand',
        childPlaces: []
      }, {
        id: 25,
        title: 'Vietnam',
        childPlaces: []
      }]
    }, {
      id: 26,
      title: 'Europe',
      childPlaces: [{
        id: 27,
        title: 'Croatia',
        childPlaces: [],
      }, {
        id: 28,
        title: 'France',
        childPlaces: [],
      }, {
        id: 29,
        title: 'Germany',
        childPlaces: [],
      }, {
        id: 30,
        title: 'Italy',
        childPlaces: [],
      }, {
        id: 31,
        title: 'Portugal',
        childPlaces: [],
      }, {
        id: 32,
        title: 'Spain',
        childPlaces: [],
      }, {
        id: 33,
        title: 'Turkey',
        childPlaces: [],
      }]
    }, {
      id: 34,
      title: 'Oceania',
      childPlaces: [{
        id: 35,
        title: 'Australia',
        childPlaces: [],
      }, {
        id: 36,
        title: 'Bora Bora (French Polynesia)',
        childPlaces: [],
      }, {
        id: 37,
        title: 'Easter Island (Chile)',
        childPlaces: [],
      }, {
        id: 38,
        title: 'Fiji',
        childPlaces: [],
      }, {
        id: 39,
        title: 'Hawaii (the USA)',
        childPlaces: [],
      }, {
        id: 40,
        title: 'New Zealand',
        childPlaces: [],
      }, {
        id: 41,
        title: 'Vanuatu',
        childPlaces: [],
      }]
    }]
  }, {
    id: 42,
    title: 'Moon',
    childPlaces: [{
      id: 43,
      title: 'Rheita',
      childPlaces: []
    }, {
      id: 44,
      title: 'Piccolomini',
      childPlaces: []
    }, {
      id: 45,
      title: 'Tycho',
      childPlaces: []
    }]
  }, {
    id: 46,
    title: 'Mars',
    childPlaces: [{
      id: 47,
      title: 'Corn Town',
      childPlaces: []
    }, {
      id: 48,
      title: 'Green Hill',
      childPlaces: []
    }]
  }]
};
```

</Sandpack>

لنفترض الآن أنك تريد إضافة زر لحذف مكان زرته بالفعل. كيف ستتناول ذلك؟ [تحديث الحالة المتداخلة](/learn/updating-objects-in-state#updating-a-nested-object) يتضمن إنشاء نسخ من الكائنات صعودًا من الجزء الذي تغيّر. وسيتضمن حذف مكان عميق التداخل نسخ سلسلة الأماكن الأب (parent) بأكملها. وقد تكون هذه الشيفرة مطوّلة جدًا.

**إذا كانت الحالة شديدة التداخل بحيث يصعب تحديثها، ففكّر في جعلها «مسطّحة».** إليك إحدى طرق إعادة بناء هذه البيانات. فبدلًا من بنية شجرية يملك فيها كل `place` مصفوفة بـ *الأماكن الأبناء (child)*، يمكنك جعل كل مكان يحتفظ بمصفوفة من *معرّفات أماكنه الأبناء*. ثم تخزّن خريطة تربط كل معرّف مكان بالمكان المقابل له.

قد تذكّرك إعادة بناء البيانات هذه بجدول في قاعدة بيانات:

<Sandpack>

```js
import { useState } from 'react';
import { initialTravelPlan } from './places.js';

function PlaceTree({ id, placesById }) {
  const place = placesById[id];
  const childIds = place.childIds;
  return (
    <li>
      {place.title}
      {childIds.length > 0 && (
        <ol>
          {childIds.map(childId => (
            <PlaceTree
              key={childId}
              id={childId}
              placesById={placesById}
            />
          ))}
        </ol>
      )}
    </li>
  );
}

export default function TravelPlan() {
  const [plan, setPlan] = useState(initialTravelPlan);
  const root = plan[0];
  const planetIds = root.childIds;
  return (
    <>
      <h2>Places to visit</h2>
      <ol>
        {planetIds.map(id => (
          <PlaceTree
            key={id}
            id={id}
            placesById={plan}
          />
        ))}
      </ol>
    </>
  );
}
```

```js src/places.js active
export const initialTravelPlan = {
  0: {
    id: 0,
    title: '(Root)',
    childIds: [1, 42, 46],
  },
  1: {
    id: 1,
    title: 'Earth',
    childIds: [2, 10, 19, 26, 34]
  },
  2: {
    id: 2,
    title: 'Africa',
    childIds: [3, 4, 5, 6 , 7, 8, 9]
  },
  3: {
    id: 3,
    title: 'Botswana',
    childIds: []
  },
  4: {
    id: 4,
    title: 'Egypt',
    childIds: []
  },
  5: {
    id: 5,
    title: 'Kenya',
    childIds: []
  },
  6: {
    id: 6,
    title: 'Madagascar',
    childIds: []
  },
  7: {
    id: 7,
    title: 'Morocco',
    childIds: []
  },
  8: {
    id: 8,
    title: 'Nigeria',
    childIds: []
  },
  9: {
    id: 9,
    title: 'South Africa',
    childIds: []
  },
  10: {
    id: 10,
    title: 'Americas',
    childIds: [11, 12, 13, 14, 15, 16, 17, 18],
  },
  11: {
    id: 11,
    title: 'Argentina',
    childIds: []
  },
  12: {
    id: 12,
    title: 'Brazil',
    childIds: []
  },
  13: {
    id: 13,
    title: 'Barbados',
    childIds: []
  },
  14: {
    id: 14,
    title: 'Canada',
    childIds: []
  },
  15: {
    id: 15,
    title: 'Jamaica',
    childIds: []
  },
  16: {
    id: 16,
    title: 'Mexico',
    childIds: []
  },
  17: {
    id: 17,
    title: 'Trinidad and Tobago',
    childIds: []
  },
  18: {
    id: 18,
    title: 'Venezuela',
    childIds: []
  },
  19: {
    id: 19,
    title: 'Asia',
    childIds: [20, 21, 22, 23, 24, 25],
  },
  20: {
    id: 20,
    title: 'China',
    childIds: []
  },
  21: {
    id: 21,
    title: 'India',
    childIds: []
  },
  22: {
    id: 22,
    title: 'Singapore',
    childIds: []
  },
  23: {
    id: 23,
    title: 'South Korea',
    childIds: []
  },
  24: {
    id: 24,
    title: 'Thailand',
    childIds: []
  },
  25: {
    id: 25,
    title: 'Vietnam',
    childIds: []
  },
  26: {
    id: 26,
    title: 'Europe',
    childIds: [27, 28, 29, 30, 31, 32, 33],
  },
  27: {
    id: 27,
    title: 'Croatia',
    childIds: []
  },
  28: {
    id: 28,
    title: 'France',
    childIds: []
  },
  29: {
    id: 29,
    title: 'Germany',
    childIds: []
  },
  30: {
    id: 30,
    title: 'Italy',
    childIds: []
  },
  31: {
    id: 31,
    title: 'Portugal',
    childIds: []
  },
  32: {
    id: 32,
    title: 'Spain',
    childIds: []
  },
  33: {
    id: 33,
    title: 'Turkey',
    childIds: []
  },
  34: {
    id: 34,
    title: 'Oceania',
    childIds: [35, 36, 37, 38, 39, 40, 41],
  },
  35: {
    id: 35,
    title: 'Australia',
    childIds: []
  },
  36: {
    id: 36,
    title: 'Bora Bora (French Polynesia)',
    childIds: []
  },
  37: {
    id: 37,
    title: 'Easter Island (Chile)',
    childIds: []
  },
  38: {
    id: 38,
    title: 'Fiji',
    childIds: []
  },
  39: {
    id: 40,
    title: 'Hawaii (the USA)',
    childIds: []
  },
  40: {
    id: 40,
    title: 'New Zealand',
    childIds: []
  },
  41: {
    id: 41,
    title: 'Vanuatu',
    childIds: []
  },
  42: {
    id: 42,
    title: 'Moon',
    childIds: [43, 44, 45]
  },
  43: {
    id: 43,
    title: 'Rheita',
    childIds: []
  },
  44: {
    id: 44,
    title: 'Piccolomini',
    childIds: []
  },
  45: {
    id: 45,
    title: 'Tycho',
    childIds: []
  },
  46: {
    id: 46,
    title: 'Mars',
    childIds: [47, 48]
  },
  47: {
    id: 47,
    title: 'Corn Town',
    childIds: []
  },
  48: {
    id: 48,
    title: 'Green Hill',
    childIds: []
  }
};
```

</Sandpack>

**الآن وقد صارت الحالة «مسطّحة» (وتُعرف أيضًا بـ«المطبَّعة»)، يصبح تحديث العناصر المتداخلة أسهل.**

لحذف مكان الآن، لا تحتاج إلا إلى تحديث مستويين من الحالة:

- يجب أن تستبعد النسخة المحدَّثة من المكان *الأب* المعرّف المحذوف من مصفوفة `childIds` فيه.
- يجب أن تتضمن النسخة المحدَّثة من كائن «الجدول» الجذري النسخة المحدَّثة من المكان الأب.

وهذا مثال على كيفية تنفيذ ذلك:

<Sandpack>

```js
import { useState } from 'react';
import { initialTravelPlan } from './places.js';

export default function TravelPlan() {
  const [plan, setPlan] = useState(initialTravelPlan);

  function handleComplete(parentId, childId) {
    const parent = plan[parentId];
    // Create a new version of the parent place
    // that doesn't include this child ID.
    const nextParent = {
      ...parent,
      childIds: parent.childIds
        .filter(id => id !== childId)
    };
    // Update the root state object...
    setPlan({
      ...plan,
      // ...so that it has the updated parent.
      [parentId]: nextParent
    });
  }

  const root = plan[0];
  const planetIds = root.childIds;
  return (
    <>
      <h2>Places to visit</h2>
      <ol>
        {planetIds.map(id => (
          <PlaceTree
            key={id}
            id={id}
            parentId={0}
            placesById={plan}
            onComplete={handleComplete}
          />
        ))}
      </ol>
    </>
  );
}

function PlaceTree({ id, parentId, placesById, onComplete }) {
  const place = placesById[id];
  const childIds = place.childIds;
  return (
    <li>
      {place.title}
      <button onClick={() => {
        onComplete(parentId, id);
      }}>
        Complete
      </button>
      {childIds.length > 0 &&
        <ol>
          {childIds.map(childId => (
            <PlaceTree
              key={childId}
              id={childId}
              parentId={id}
              placesById={placesById}
              onComplete={onComplete}
            />
          ))}
        </ol>
      }
    </li>
  );
}
```

```js src/places.js
export const initialTravelPlan = {
  0: {
    id: 0,
    title: '(Root)',
    childIds: [1, 42, 46],
  },
  1: {
    id: 1,
    title: 'Earth',
    childIds: [2, 10, 19, 26, 34]
  },
  2: {
    id: 2,
    title: 'Africa',
    childIds: [3, 4, 5, 6 , 7, 8, 9]
  },
  3: {
    id: 3,
    title: 'Botswana',
    childIds: []
  },
  4: {
    id: 4,
    title: 'Egypt',
    childIds: []
  },
  5: {
    id: 5,
    title: 'Kenya',
    childIds: []
  },
  6: {
    id: 6,
    title: 'Madagascar',
    childIds: []
  },
  7: {
    id: 7,
    title: 'Morocco',
    childIds: []
  },
  8: {
    id: 8,
    title: 'Nigeria',
    childIds: []
  },
  9: {
    id: 9,
    title: 'South Africa',
    childIds: []
  },
  10: {
    id: 10,
    title: 'Americas',
    childIds: [11, 12, 13, 14, 15, 16, 17, 18],
  },
  11: {
    id: 11,
    title: 'Argentina',
    childIds: []
  },
  12: {
    id: 12,
    title: 'Brazil',
    childIds: []
  },
  13: {
    id: 13,
    title: 'Barbados',
    childIds: []
  },
  14: {
    id: 14,
    title: 'Canada',
    childIds: []
  },
  15: {
    id: 15,
    title: 'Jamaica',
    childIds: []
  },
  16: {
    id: 16,
    title: 'Mexico',
    childIds: []
  },
  17: {
    id: 17,
    title: 'Trinidad and Tobago',
    childIds: []
  },
  18: {
    id: 18,
    title: 'Venezuela',
    childIds: []
  },
  19: {
    id: 19,
    title: 'Asia',
    childIds: [20, 21, 22, 23, 24, 25],
  },
  20: {
    id: 20,
    title: 'China',
    childIds: []
  },
  21: {
    id: 21,
    title: 'India',
    childIds: []
  },
  22: {
    id: 22,
    title: 'Singapore',
    childIds: []
  },
  23: {
    id: 23,
    title: 'South Korea',
    childIds: []
  },
  24: {
    id: 24,
    title: 'Thailand',
    childIds: []
  },
  25: {
    id: 25,
    title: 'Vietnam',
    childIds: []
  },
  26: {
    id: 26,
    title: 'Europe',
    childIds: [27, 28, 29, 30, 31, 32, 33],
  },
  27: {
    id: 27,
    title: 'Croatia',
    childIds: []
  },
  28: {
    id: 28,
    title: 'France',
    childIds: []
  },
  29: {
    id: 29,
    title: 'Germany',
    childIds: []
  },
  30: {
    id: 30,
    title: 'Italy',
    childIds: []
  },
  31: {
    id: 31,
    title: 'Portugal',
    childIds: []
  },
  32: {
    id: 32,
    title: 'Spain',
    childIds: []
  },
  33: {
    id: 33,
    title: 'Turkey',
    childIds: []
  },
  34: {
    id: 34,
    title: 'Oceania',
    childIds: [35, 36, 37, 38, 39, 40, 41],
  },
  35: {
    id: 35,
    title: 'Australia',
    childIds: []
  },
  36: {
    id: 36,
    title: 'Bora Bora (French Polynesia)',
    childIds: []
  },
  37: {
    id: 37,
    title: 'Easter Island (Chile)',
    childIds: []
  },
  38: {
    id: 38,
    title: 'Fiji',
    childIds: []
  },
  39: {
    id: 39,
    title: 'Hawaii (the USA)',
    childIds: []
  },
  40: {
    id: 40,
    title: 'New Zealand',
    childIds: []
  },
  41: {
    id: 41,
    title: 'Vanuatu',
    childIds: []
  },
  42: {
    id: 42,
    title: 'Moon',
    childIds: [43, 44, 45]
  },
  43: {
    id: 43,
    title: 'Rheita',
    childIds: []
  },
  44: {
    id: 44,
    title: 'Piccolomini',
    childIds: []
  },
  45: {
    id: 45,
    title: 'Tycho',
    childIds: []
  },
  46: {
    id: 46,
    title: 'Mars',
    childIds: [47, 48]
  },
  47: {
    id: 47,
    title: 'Corn Town',
    childIds: []
  },
  48: {
    id: 48,
    title: 'Green Hill',
    childIds: []
  }
};
```

```css
button { margin: 10px; }
```

</Sandpack>

يمكنك أن تجعل الحالة متداخلة كما تشاء، لكن جعلها «مسطّحة» يحل مشكلات كثيرة. فهو يجعل الحالة أسهل في التحديث، ويساعد على ضمان ألا يكون لديك تكرار في أجزاء مختلفة من كائن متداخل.

<DeepDive>

#### تحسين استخدام الذاكرة {/*improving-memory-usage*/}

من المثالي أن تزيل أيضًا العناصر المحذوفة (وأبناءها!) من كائن (object) «الجدول» لتحسين استخدام الذاكرة. وهذه النسخة تفعل ذلك. كما أنها [تستخدم Immer](/learn/updating-objects-in-state#write-concise-update-logic-with-immer) لجعل منطق التحديث أكثر إيجازًا.

<Sandpack>

```js
import { useImmer } from 'use-immer';
import { initialTravelPlan } from './places.js';

export default function TravelPlan() {
  const [plan, updatePlan] = useImmer(initialTravelPlan);

  function handleComplete(parentId, childId) {
    updatePlan(draft => {
      // Remove from the parent place's child IDs.
      const parent = draft[parentId];
      parent.childIds = parent.childIds
        .filter(id => id !== childId);

      // Forget this place and all its subtree.
      deleteAllChildren(childId);
      function deleteAllChildren(id) {
        const place = draft[id];
        place.childIds.forEach(deleteAllChildren);
        delete draft[id];
      }
    });
  }

  const root = plan[0];
  const planetIds = root.childIds;
  return (
    <>
      <h2>Places to visit</h2>
      <ol>
        {planetIds.map(id => (
          <PlaceTree
            key={id}
            id={id}
            parentId={0}
            placesById={plan}
            onComplete={handleComplete}
          />
        ))}
      </ol>
    </>
  );
}

function PlaceTree({ id, parentId, placesById, onComplete }) {
  const place = placesById[id];
  const childIds = place.childIds;
  return (
    <li>
      {place.title}
      <button onClick={() => {
        onComplete(parentId, id);
      }}>
        Complete
      </button>
      {childIds.length > 0 &&
        <ol>
          {childIds.map(childId => (
            <PlaceTree
              key={childId}
              id={childId}
              parentId={id}
              placesById={placesById}
              onComplete={onComplete}
            />
          ))}
        </ol>
      }
    </li>
  );
}
```

```js src/places.js
export const initialTravelPlan = {
  0: {
    id: 0,
    title: '(Root)',
    childIds: [1, 42, 46],
  },
  1: {
    id: 1,
    title: 'Earth',
    childIds: [2, 10, 19, 26, 34]
  },
  2: {
    id: 2,
    title: 'Africa',
    childIds: [3, 4, 5, 6 , 7, 8, 9]
  },
  3: {
    id: 3,
    title: 'Botswana',
    childIds: []
  },
  4: {
    id: 4,
    title: 'Egypt',
    childIds: []
  },
  5: {
    id: 5,
    title: 'Kenya',
    childIds: []
  },
  6: {
    id: 6,
    title: 'Madagascar',
    childIds: []
  },
  7: {
    id: 7,
    title: 'Morocco',
    childIds: []
  },
  8: {
    id: 8,
    title: 'Nigeria',
    childIds: []
  },
  9: {
    id: 9,
    title: 'South Africa',
    childIds: []
  },
  10: {
    id: 10,
    title: 'Americas',
    childIds: [11, 12, 13, 14, 15, 16, 17, 18],
  },
  11: {
    id: 11,
    title: 'Argentina',
    childIds: []
  },
  12: {
    id: 12,
    title: 'Brazil',
    childIds: []
  },
  13: {
    id: 13,
    title: 'Barbados',
    childIds: []
  },
  14: {
    id: 14,
    title: 'Canada',
    childIds: []
  },
  15: {
    id: 15,
    title: 'Jamaica',
    childIds: []
  },
  16: {
    id: 16,
    title: 'Mexico',
    childIds: []
  },
  17: {
    id: 17,
    title: 'Trinidad and Tobago',
    childIds: []
  },
  18: {
    id: 18,
    title: 'Venezuela',
    childIds: []
  },
  19: {
    id: 19,
    title: 'Asia',
    childIds: [20, 21, 22, 23, 24, 25,],
  },
  20: {
    id: 20,
    title: 'China',
    childIds: []
  },
  21: {
    id: 21,
    title: 'India',
    childIds: []
  },
  22: {
    id: 22,
    title: 'Singapore',
    childIds: []
  },
  23: {
    id: 23,
    title: 'South Korea',
    childIds: []
  },
  24: {
    id: 24,
    title: 'Thailand',
    childIds: []
  },
  25: {
    id: 25,
    title: 'Vietnam',
    childIds: []
  },
  26: {
    id: 26,
    title: 'Europe',
    childIds: [27, 28, 29, 30, 31, 32, 33],
  },
  27: {
    id: 27,
    title: 'Croatia',
    childIds: []
  },
  28: {
    id: 28,
    title: 'France',
    childIds: []
  },
  29: {
    id: 29,
    title: 'Germany',
    childIds: []
  },
  30: {
    id: 30,
    title: 'Italy',
    childIds: []
  },
  31: {
    id: 31,
    title: 'Portugal',
    childIds: []
  },
  32: {
    id: 32,
    title: 'Spain',
    childIds: []
  },
  33: {
    id: 33,
    title: 'Turkey',
    childIds: []
  },
  34: {
    id: 34,
    title: 'Oceania',
    childIds: [35, 36, 37, 38, 39, 40, 41],
  },
  35: {
    id: 35,
    title: 'Australia',
    childIds: []
  },
  36: {
    id: 36,
    title: 'Bora Bora (French Polynesia)',
    childIds: []
  },
  37: {
    id: 37,
    title: 'Easter Island (Chile)',
    childIds: []
  },
  38: {
    id: 38,
    title: 'Fiji',
    childIds: []
  },
  39: {
    id: 39,
    title: 'Hawaii (the USA)',
    childIds: []
  },
  40: {
    id: 40,
    title: 'New Zealand',
    childIds: []
  },
  41: {
    id: 41,
    title: 'Vanuatu',
    childIds: []
  },
  42: {
    id: 42,
    title: 'Moon',
    childIds: [43, 44, 45]
  },
  43: {
    id: 43,
    title: 'Rheita',
    childIds: []
  },
  44: {
    id: 44,
    title: 'Piccolomini',
    childIds: []
  },
  45: {
    id: 45,
    title: 'Tycho',
    childIds: []
  },
  46: {
    id: 46,
    title: 'Mars',
    childIds: [47, 48]
  },
  47: {
    id: 47,
    title: 'Corn Town',
    childIds: []
  },
  48: {
    id: 48,
    title: 'Green Hill',
    childIds: []
  }
};
```

```css
button { margin: 10px; }
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

</Sandpack>

</DeepDive>

أحيانًا يمكنك أيضًا تقليل تداخل الحالة (state) بنقل جزء من الحالة المتداخلة (nested) إلى الـ components الأبناء (child). وينجح هذا جيدًا مع حالة الواجهة المؤقتة التي لا تحتاج إلى تخزين، مثل ما إذا كان المؤشر فوق عنصر ما.

<Recap>

* إذا كان متغيرا حالة (state variable) يتحدثان دائمًا معًا، ففكّر في دمجهما في متغير واحد.
* اختر متغيرات الحالة بعناية لتتجنب إنشاء حالات «مستحيلة».
* ابنِ حالتك بطريقة تقلّل احتمال ارتكاب خطأ عند تحديثها.
* تجنّب الحالة الزائدة والمكررة حتى لا تحتاج إلى إبقائها متزامنة.
* لا تضع الـ props *في* الحالة ما لم تكن تريد تحديدًا منع التحديثات.
* في أنماط الواجهة مثل التحديد، احتفظ بالمعرّف أو الفهرس في الحالة بدلًا من الكائن نفسه.
* إذا كان تحديث الحالة العميقة التداخل معقدًا، فجرّب تسطيحها.

</Recap>

<Challenges>

#### أصلح component لا يتحدّث {/*fix-a-component-thats-not-updating*/}

يستقبل الـ component `Clock` اثنين من الـ props: `color` و`time`. عندما تختار لونًا مختلفًا في قائمة الاختيار، يستقبل الـ component `Clock` الـ prop `color` مختلفًا من الـ component الأب (parent) الخاص به. لكن اللون المعروض لا يتحدّث لسبب ما. لماذا؟ أصلح المشكلة.

<Sandpack>

```js src/Clock.js active
import { useState } from 'react';

export default function Clock(props) {
  const [color, setColor] = useState(props.color);
  return (
    <h1 style={{ color: color }}>
      {props.time}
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
  const [color, setColor] = useState('lightcoral');
  return (
    <div>
      <p>
        Pick a color:{' '}
        <select value={color} onChange={e => setColor(e.target.value)}>
          <option value="lightcoral">lightcoral</option>
          <option value="midnightblue">midnightblue</option>
          <option value="rebeccapurple">rebeccapurple</option>
        </select>
      </p>
      <Clock color={color} time={time.toLocaleTimeString()} />
    </div>
  );
}
```

</Sandpack>

<Solution>

المشكلة أن لهذا الـ component حالة (state) `color` مُهيَّأة بالقيمة الأولية للـ prop `color`. لكن عندما يتغير الـ prop `color`، فإن ذلك لا يؤثر في متغير الحالة (state variable)! فيفقدان تزامنهما. ولإصلاح هذه المشكلة، أزل متغير الحالة تمامًا، واستخدم الـ prop `color` مباشرةً.

<Sandpack>

```js src/Clock.js active
import { useState } from 'react';

export default function Clock(props) {
  return (
    <h1 style={{ color: props.color }}>
      {props.time}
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
  const [color, setColor] = useState('lightcoral');
  return (
    <div>
      <p>
        Pick a color:{' '}
        <select value={color} onChange={e => setColor(e.target.value)}>
          <option value="lightcoral">lightcoral</option>
          <option value="midnightblue">midnightblue</option>
          <option value="rebeccapurple">rebeccapurple</option>
        </select>
      </p>
      <Clock color={color} time={time.toLocaleTimeString()} />
    </div>
  );
}
```

</Sandpack>

أو باستخدام صياغة التفكيك (destructuring):

<Sandpack>

```js src/Clock.js active
import { useState } from 'react';

export default function Clock({ color, time }) {
  return (
    <h1 style={{ color: color }}>
      {time}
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
  const [color, setColor] = useState('lightcoral');
  return (
    <div>
      <p>
        Pick a color:{' '}
        <select value={color} onChange={e => setColor(e.target.value)}>
          <option value="lightcoral">lightcoral</option>
          <option value="midnightblue">midnightblue</option>
          <option value="rebeccapurple">rebeccapurple</option>
        </select>
      </p>
      <Clock color={color} time={time.toLocaleTimeString()} />
    </div>
  );
}
```

</Sandpack>

</Solution>

#### أصلح قائمة تعبئة معطوبة {/*fix-a-broken-packing-list*/}

تحتوي قائمة التعبئة هذه على تذييل يعرض عدد العناصر المعبَّأة وعدد العناصر الإجمالي. يبدو أنها تعمل في البداية، لكن فيها خطأ. فمثلًا، إذا علّمت عنصرًا بأنه معبَّأ ثم حذفته، فلن يتحدّث العدّاد بشكل صحيح. أصلح العدّاد ليكون صحيحًا دائمًا.

<Hint>

هل هناك أي حالة (state) زائدة في هذا المثال؟

</Hint>

<Sandpack>

```js src/App.js
import { useState } from 'react';
import AddItem from './AddItem.js';
import PackingList from './PackingList.js';

let nextId = 3;
const initialItems = [
  { id: 0, title: 'Warm socks', packed: true },
  { id: 1, title: 'Travel journal', packed: false },
  { id: 2, title: 'Watercolors', packed: false },
];

export default function TravelPlan() {
  const [items, setItems] = useState(initialItems);
  const [total, setTotal] = useState(3);
  const [packed, setPacked] = useState(1);

  function handleAddItem(title) {
    setTotal(total + 1);
    setItems([
      ...items,
      {
        id: nextId++,
        title: title,
        packed: false
      }
    ]);
  }

  function handleChangeItem(nextItem) {
    if (nextItem.packed) {
      setPacked(packed + 1);
    } else {
      setPacked(packed - 1);
    }
    setItems(items.map(item => {
      if (item.id === nextItem.id) {
        return nextItem;
      } else {
        return item;
      }
    }));
  }

  function handleDeleteItem(itemId) {
    setTotal(total - 1);
    setItems(
      items.filter(item => item.id !== itemId)
    );
  }

  return (
    <>
      <AddItem
        onAddItem={handleAddItem}
      />
      <PackingList
        items={items}
        onChangeItem={handleChangeItem}
        onDeleteItem={handleDeleteItem}
      />
      <hr />
      <b>{packed} out of {total} packed!</b>
    </>
  );
}
```

```js src/AddItem.js hidden
import { useState } from 'react';

export default function AddItem({ onAddItem }) {
  const [title, setTitle] = useState('');
  return (
    <>
      <input
        placeholder="Add item"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <button onClick={() => {
        setTitle('');
        onAddItem(title);
      }}>Add</button>
    </>
  )
}
```

```js src/PackingList.js hidden
import { useState } from 'react';

export default function PackingList({
  items,
  onChangeItem,
  onDeleteItem
}) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          <label>
            <input
              type="checkbox"
              checked={item.packed}
              onChange={e => {
                onChangeItem({
                  ...item,
                  packed: e.target.checked
                });
              }}
            />
            {' '}
            {item.title}
          </label>
          <button onClick={() => onDeleteItem(item.id)}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
li { list-style-type: none; }
ul, li { margin: 0; padding: 0; }
```

</Sandpack>

<Solution>

رغم أنه يمكنك تعديل كل معالج حدث (event handler) بعناية لتحديث العدّادين `total` و`packed` بشكل صحيح، فإن المشكلة الجذرية هي وجود متغيرات الحالة (state variable) هذه أصلًا. فهي زائدة لأنه يمكنك دائمًا حساب عدد العناصر (المعبَّأة أو الإجمالي) من المصفوفة `items` نفسها. أزل الحالة الزائدة لإصلاح الخطأ:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import AddItem from './AddItem.js';
import PackingList from './PackingList.js';

let nextId = 3;
const initialItems = [
  { id: 0, title: 'Warm socks', packed: true },
  { id: 1, title: 'Travel journal', packed: false },
  { id: 2, title: 'Watercolors', packed: false },
];

export default function TravelPlan() {
  const [items, setItems] = useState(initialItems);

  const total = items.length;
  const packed = items
    .filter(item => item.packed)
    .length;

  function handleAddItem(title) {
    setItems([
      ...items,
      {
        id: nextId++,
        title: title,
        packed: false
      }
    ]);
  }

  function handleChangeItem(nextItem) {
    setItems(items.map(item => {
      if (item.id === nextItem.id) {
        return nextItem;
      } else {
        return item;
      }
    }));
  }

  function handleDeleteItem(itemId) {
    setItems(
      items.filter(item => item.id !== itemId)
    );
  }

  return (
    <>
      <AddItem
        onAddItem={handleAddItem}
      />
      <PackingList
        items={items}
        onChangeItem={handleChangeItem}
        onDeleteItem={handleDeleteItem}
      />
      <hr />
      <b>{packed} out of {total} packed!</b>
    </>
  );
}
```

```js src/AddItem.js hidden
import { useState } from 'react';

export default function AddItem({ onAddItem }) {
  const [title, setTitle] = useState('');
  return (
    <>
      <input
        placeholder="Add item"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <button onClick={() => {
        setTitle('');
        onAddItem(title);
      }}>Add</button>
    </>
  )
}
```

```js src/PackingList.js hidden
import { useState } from 'react';

export default function PackingList({
  items,
  onChangeItem,
  onDeleteItem
}) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          <label>
            <input
              type="checkbox"
              checked={item.packed}
              onChange={e => {
                onChangeItem({
                  ...item,
                  packed: e.target.checked
                });
              }}
            />
            {' '}
            {item.title}
          </label>
          <button onClick={() => onDeleteItem(item.id)}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
li { list-style-type: none; }
ul, li { margin: 0; padding: 0; }
```

</Sandpack>

لاحظ كيف أن معالجات الأحداث بعد هذا التغيير لا تهتم إلا باستدعاء `setItems`. فأعداد العناصر تُحسب الآن أثناء الـ render التالي من `items`، لذا فهي محدَّثة دائمًا.

</Solution>

#### أصلح التحديد الذي يختفي {/*fix-the-disappearing-selection*/}

هناك قائمة `letters` في الحالة (state). عندما تمرّر المؤشر فوق حرف معيّن أو تركّز عليه، يُبرَز. ويُخزَّن الحرف المبرَز حاليًا في متغير الحالة (state variable) `highlightedLetter`. ويمكنك «تمييز» الحروف كل على حدة بنجمة أو إلغاء تمييزها، مما يحدّث المصفوفة `letters` في الحالة.

تعمل هذه الشيفرة، لكن فيها عيبًا بسيطًا في الواجهة. فعندما تضغط "Star" أو "Unstar"، يختفي الإبراز للحظة. غير أنه يعود بمجرد أن تحرّك المؤشر أو تنتقل إلى حرف آخر بلوحة المفاتيح. لماذا يحدث هذا؟ أصلحه بحيث لا يختفي الإبراز بعد النقر على الزر.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { initialLetters } from './data.js';
import Letter from './Letter.js';

export default function MailClient() {
  const [letters, setLetters] = useState(initialLetters);
  const [highlightedLetter, setHighlightedLetter] = useState(null);

  function handleHover(letter) {
    setHighlightedLetter(letter);
  }

  function handleStar(starred) {
    setLetters(letters.map(letter => {
      if (letter.id === starred.id) {
        return {
          ...letter,
          isStarred: !letter.isStarred
        };
      } else {
        return letter;
      }
    }));
  }

  return (
    <>
      <h2>Inbox</h2>
      <ul>
        {letters.map(letter => (
          <Letter
            key={letter.id}
            letter={letter}
            isHighlighted={
              letter === highlightedLetter
            }
            onHover={handleHover}
            onToggleStar={handleStar}
          />
        ))}
      </ul>
    </>
  );
}
```

```js src/Letter.js
export default function Letter({
  letter,
  isHighlighted,
  onHover,
  onToggleStar,
}) {
  return (
    <li
      className={
        isHighlighted ? 'highlighted' : ''
      }
      onFocus={() => {
        onHover(letter);
      }}
      onPointerMove={() => {
        onHover(letter);
      }}
    >
      <button onClick={() => {
        onToggleStar(letter);
      }}>
        {letter.isStarred ? 'Unstar' : 'Star'}
      </button>
      {letter.subject}
    </li>
  )
}
```

```js src/data.js
export const initialLetters = [{
  id: 0,
  subject: 'Ready for adventure?',
  isStarred: true,
}, {
  id: 1,
  subject: 'Time to check in!',
  isStarred: false,
}, {
  id: 2,
  subject: 'Festival Begins in Just SEVEN Days!',
  isStarred: false,
}];
```

```css
button { margin: 5px; }
li { border-radius: 5px; }
.highlighted { background: #d2eaff; }
```

</Sandpack>

<Solution>

المشكلة أنك تحتفظ بكائن (object) الحرف في `highlightedLetter`. لكنك تحتفظ بالمعلومات نفسها أيضًا في المصفوفة `letters`. فحالتك فيها تكرار! وعندما تحدّث المصفوفة `letters` بعد النقر على الزر، فإنك تنشئ كائن حرف جديدًا يختلف عن `highlightedLetter`. ولهذا يصبح الفحص `highlightedLetter === letter` يساوي `false`، ويختفي الإبراز. ثم يعود في المرة التالية التي تستدعي فيها `setHighlightedLetter` عند تحريك المؤشر.

ولإصلاح المشكلة، أزل التكرار من الحالة. فبدلًا من تخزين *الحرف نفسه* في مكانين، خزّن `highlightedId`. عندها يمكنك فحص `isHighlighted` لكل حرف بـ `letter.id === highlightedId`، وسينجح ذلك حتى لو تغيّر الكائن `letter` منذ الـ render السابق.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { initialLetters } from './data.js';
import Letter from './Letter.js';

export default function MailClient() {
  const [letters, setLetters] = useState(initialLetters);
  const [highlightedId, setHighlightedId ] = useState(null);

  function handleHover(letterId) {
    setHighlightedId(letterId);
  }

  function handleStar(starredId) {
    setLetters(letters.map(letter => {
      if (letter.id === starredId) {
        return {
          ...letter,
          isStarred: !letter.isStarred
        };
      } else {
        return letter;
      }
    }));
  }

  return (
    <>
      <h2>Inbox</h2>
      <ul>
        {letters.map(letter => (
          <Letter
            key={letter.id}
            letter={letter}
            isHighlighted={
              letter.id === highlightedId
            }
            onHover={handleHover}
            onToggleStar={handleStar}
          />
        ))}
      </ul>
    </>
  );
}
```

```js src/Letter.js
export default function Letter({
  letter,
  isHighlighted,
  onHover,
  onToggleStar,
}) {
  return (
    <li
      className={
        isHighlighted ? 'highlighted' : ''
      }
      onFocus={() => {
        onHover(letter.id);
      }}
      onPointerMove={() => {
        onHover(letter.id);
      }}
    >
      <button onClick={() => {
        onToggleStar(letter.id);
      }}>
        {letter.isStarred ? 'Unstar' : 'Star'}
      </button>
      {letter.subject}
    </li>
  )
}
```

```js src/data.js
export const initialLetters = [{
  id: 0,
  subject: 'Ready for adventure?',
  isStarred: true,
}, {
  id: 1,
  subject: 'Time to check in!',
  isStarred: false,
}, {
  id: 2,
  subject: 'Festival Begins in Just SEVEN Days!',
  isStarred: false,
}];
```

```css
button { margin: 5px; }
li { border-radius: 5px; }
.highlighted { background: #d2eaff; }
```

</Sandpack>

</Solution>

#### نفّذ التحديد المتعدد {/*implement-multiple-selection*/}

في هذا المثال، لكل `Letter` prop باسم `isSelected` ومعالج `onToggle` يجعله محدَّدًا. يعمل هذا، لكن الحالة (state) مخزَّنة على شكل `selectedId` (إما `null` أو معرّف)، لذا لا يمكن تحديد أكثر من حرف واحد في أي لحظة.

غيّر بنية الحالة لتدعم التحديد المتعدد. (كيف ستبنيها؟ فكّر في ذلك قبل كتابة الشيفرة.) يجب أن يصبح كل مربع اختيار مستقلًا عن غيره. ويجب أن يؤدي النقر على حرف محدَّد إلى إلغاء تحديده. وأخيرًا، يجب أن يعرض التذييل العدد الصحيح للعناصر المحدَّدة.

<Hint>

بدلًا من معرّف محدَّد واحد، قد ترغب في الاحتفاظ بمصفوفة (array) أو [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) من المعرّفات المحدَّدة في الحالة.

</Hint>

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { letters } from './data.js';
import Letter from './Letter.js';

export default function MailClient() {
  const [selectedId, setSelectedId] = useState(null);

  // TODO: allow multiple selection
  const selectedCount = 1;

  function handleToggle(toggledId) {
    // TODO: allow multiple selection
    setSelectedId(toggledId);
  }

  return (
    <>
      <h2>Inbox</h2>
      <ul>
        {letters.map(letter => (
          <Letter
            key={letter.id}
            letter={letter}
            isSelected={
              // TODO: allow multiple selection
              letter.id === selectedId
            }
            onToggle={handleToggle}
          />
        ))}
        <hr />
        <p>
          <b>
            You selected {selectedCount} letters
          </b>
        </p>
      </ul>
    </>
  );
}
```

```js src/Letter.js
export default function Letter({
  letter,
  onToggle,
  isSelected,
}) {
  return (
    <li className={
      isSelected ? 'selected' : ''
    }>
      <label>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => {
            onToggle(letter.id);
          }}
        />
        {letter.subject}
      </label>
    </li>
  )
}
```

```js src/data.js
export const letters = [{
  id: 0,
  subject: 'Ready for adventure?',
  isStarred: true,
}, {
  id: 1,
  subject: 'Time to check in!',
  isStarred: false,
}, {
  id: 2,
  subject: 'Festival Begins in Just SEVEN Days!',
  isStarred: false,
}];
```

```css
input { margin: 5px; }
li { border-radius: 5px; }
label { width: 100%; padding: 5px; display: inline-block; }
.selected { background: #d2eaff; }
```

</Sandpack>

<Solution>

بدلًا من `selectedId` واحد، احتفظ في الحالة بـ *مصفوفة* `selectedIds`. فمثلًا، إذا حدّدت الحرف الأول والأخير، فستحتوي على `[0, 2]`. وعندما لا يكون شيء محدَّدًا، ستكون مصفوفة فارغة `[]`:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { letters } from './data.js';
import Letter from './Letter.js';

export default function MailClient() {
  const [selectedIds, setSelectedIds] = useState([]);

  const selectedCount = selectedIds.length;

  function handleToggle(toggledId) {
    // Was it previously selected?
    if (selectedIds.includes(toggledId)) {
      // Then remove this ID from the array.
      setSelectedIds(selectedIds.filter(id =>
        id !== toggledId
      ));
    } else {
      // Otherwise, add this ID to the array.
      setSelectedIds([
        ...selectedIds,
        toggledId
      ]);
    }
  }

  return (
    <>
      <h2>Inbox</h2>
      <ul>
        {letters.map(letter => (
          <Letter
            key={letter.id}
            letter={letter}
            isSelected={
              selectedIds.includes(letter.id)
            }
            onToggle={handleToggle}
          />
        ))}
        <hr />
        <p>
          <b>
            You selected {selectedCount} letters
          </b>
        </p>
      </ul>
    </>
  );
}
```

```js src/Letter.js
export default function Letter({
  letter,
  onToggle,
  isSelected,
}) {
  return (
    <li className={
      isSelected ? 'selected' : ''
    }>
      <label>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => {
            onToggle(letter.id);
          }}
        />
        {letter.subject}
      </label>
    </li>
  )
}
```

```js src/data.js
export const letters = [{
  id: 0,
  subject: 'Ready for adventure?',
  isStarred: true,
}, {
  id: 1,
  subject: 'Time to check in!',
  isStarred: false,
}, {
  id: 2,
  subject: 'Festival Begins in Just SEVEN Days!',
  isStarred: false,
}];
```

```css
input { margin: 5px; }
li { border-radius: 5px; }
label { width: 100%; padding: 5px; display: inline-block; }
.selected { background: #d2eaff; }
```

</Sandpack>

من العيوب الطفيفة لاستخدام المصفوفة أنك تستدعي `selectedIds.includes(letter.id)` لكل عنصر للتحقق من كونه محدَّدًا. وإذا كانت المصفوفة كبيرة جدًا، فقد يصبح ذلك مشكلة أداء، لأن البحث في المصفوفة بـ [`includes()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes) يستغرق زمنًا خطيًا، وأنت تجري هذا البحث لكل عنصر على حدة.

ولإصلاح ذلك، يمكنك الاحتفاظ بـ [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) في الحالة بدلًا من ذلك، فهي توفر عملية [`has()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/has) السريعة:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { letters } from './data.js';
import Letter from './Letter.js';

export default function MailClient() {
  const [selectedIds, setSelectedIds] = useState(
    new Set()
  );

  const selectedCount = selectedIds.size;

  function handleToggle(toggledId) {
    // Create a copy (to avoid mutation).
    const nextIds = new Set(selectedIds);
    if (nextIds.has(toggledId)) {
      nextIds.delete(toggledId);
    } else {
      nextIds.add(toggledId);
    }
    setSelectedIds(nextIds);
  }

  return (
    <>
      <h2>Inbox</h2>
      <ul>
        {letters.map(letter => (
          <Letter
            key={letter.id}
            letter={letter}
            isSelected={
              selectedIds.has(letter.id)
            }
            onToggle={handleToggle}
          />
        ))}
        <hr />
        <p>
          <b>
            You selected {selectedCount} letters
          </b>
        </p>
      </ul>
    </>
  );
}
```

```js src/Letter.js
export default function Letter({
  letter,
  onToggle,
  isSelected,
}) {
  return (
    <li className={
      isSelected ? 'selected' : ''
    }>
      <label>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => {
            onToggle(letter.id);
          }}
        />
        {letter.subject}
      </label>
    </li>
  )
}
```

```js src/data.js
export const letters = [{
  id: 0,
  subject: 'Ready for adventure?',
  isStarred: true,
}, {
  id: 1,
  subject: 'Time to check in!',
  isStarred: false,
}, {
  id: 2,
  subject: 'Festival Begins in Just SEVEN Days!',
  isStarred: false,
}];
```

```css
input { margin: 5px; }
li { border-radius: 5px; }
label { width: 100%; padding: 5px; display: inline-block; }
.selected { background: #d2eaff; }
```

</Sandpack>

الآن يجري كل عنصر الفحص `selectedIds.has(letter.id)`، وهو سريع جدًا.

ضع في اعتبارك أنه [لا ينبغي أن تعدّل القيمة نفسها (mutate) للكائنات (object) في الحالة](/learn/updating-objects-in-state)، وهذا يشمل الـ Set أيضًا. ولهذا تنشئ الدالة `handleToggle` *نسخة* من الـ Set أولًا، ثم تحدّث تلك النسخة.

</Solution>

</Challenges>
