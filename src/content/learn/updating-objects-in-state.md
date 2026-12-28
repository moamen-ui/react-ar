---
title: تحديث الكائنات في الحالة
---

<Intro>

يمكن للحالة (state) أن تحمل أي نوع من قيم JavaScript، بما في ذلك الكائنات. لكن يجب ألا تغيّر الكائنات المخزَّنة في حالة React مباشرةً. بدلًا من ذلك، عندما تريد تحديث كائن، عليك إنشاء كائن جديد (أو عمل نسخة من كائن موجود)، ثم ضبط الحالة لتستخدم تلك النسخة.

</Intro>

<YouWillLearn>

- كيف تحدّث كائنًا في حالة React بشكل صحيح
- كيف تحدّث كائنًا متداخلًا دون تعديله مباشرةً
- ما معنى عدم القابلية للتغيير (immutability)، وكيف تتجنب كسرها
- كيف تجعل نسخ الكائنات أقل تكرارًا باستخدام Immer

</YouWillLearn>

## ما هو التعديل المباشر (mutation)؟ {/*whats-a-mutation*/}

يمكنك تخزين أي نوع من قيم JavaScript في الحالة.

```js
const [x, setX] = useState(0);
```

حتى الآن كنت تعمل مع الأرقام والسلاسل النصية والقيم المنطقية. هذه الأنواع من قيم JavaScript "غير قابلة للتغيير" (immutable)، أي أنها لا يمكن تغييرها أو أنها "للقراءة فقط". يمكنك تشغيل إعادة تصيير لـ _استبدال_ قيمة:

```js
setX(5);
```

تغيّرت الحالة `x` من `0` إلى `5`، لكن _الرقم `0` نفسه_ لم يتغير. لا يمكن إجراء أي تغييرات على القيم الأولية المدمجة في JavaScript مثل الأرقام والسلاسل النصية والقيم المنطقية.

لننظر الآن إلى كائن في الحالة:

```js
const [position, setPosition] = useState({ x: 0, y: 0 });
```

من الناحية التقنية، يمكن تغيير محتويات _الكائن نفسه_. **يسمى هذا تعديلًا مباشرًا (mutation):**

```js
position.x = 5;
```

لكن، رغم أن الكائنات في حالة React قابلة للتعديل تقنيًا، يجب أن تتعامل معها **كما لو** كانت غير قابلة للتغيير، مثل الأرقام والقيم المنطقية والسلاسل النصية. وبدلًا من تعديلها مباشرةً، استبدلها دائمًا.

## تعامل مع الحالة على أنها للقراءة فقط {/*treat-state-as-read-only*/}

بعبارة أخرى، يجب أن **تتعامل مع أي كائن JavaScript تضعه في الحالة على أنه للقراءة فقط.**

يحتفظ هذا المثال بكائن في الحالة لتمثيل موضع المؤشر الحالي. يُفترض أن تتحرك النقطة الحمراء عندما تلمس منطقة المعاينة أو تحرّك المؤشر فوقها. لكن النقطة تبقى في موضعها الأولي:

<Sandpack>

```js {expectedErrors: {'react-compiler': [11]}}
import { useState } from 'react';

export default function MovingDot() {
  const [position, setPosition] = useState({
    x: 0,
    y: 0
  });
  return (
    <div
      onPointerMove={e => {
        position.x = e.clientX;
        position.y = e.clientY;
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
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }
```

</Sandpack>

تكمن المشكلة في هذا الجزء من الشيفرة.

```js
onPointerMove={e => {
  position.x = e.clientX;
  position.y = e.clientY;
}}
```

تعدّل هذه الشيفرة الكائن المُسنَد إلى `position` من [التصيير السابق.](/learn/state-as-a-snapshot#rendering-takes-a-snapshot-in-time) لكن دون استخدام دالة ضبط الحالة، لا يعرف React أن هذا الكائن تغيّر، فلا يفعل شيئًا استجابةً لذلك. الأمر أشبه بمحاولة تغيير الطلب بعد أن أكلت الوجبة بالفعل. قد ينجح تعديل الحالة مباشرةً في بعض الحالات، لكننا لا ننصح به. يجب أن تتعامل مع قيمة الحالة التي تصل إليها أثناء التصيير على أنها للقراءة فقط.

ولكي [تُشغّل إعادة تصيير](/learn/state-as-a-snapshot#setting-state-triggers-renders) فعليًا في هذه الحالة، **أنشئ كائنًا *جديدًا* ومرّره إلى دالة ضبط الحالة:**

```js
onPointerMove={e => {
  setPosition({
    x: e.clientX,
    y: e.clientY
  });
}}
```

باستخدام `setPosition`، أنت تقول لـ React:

* استبدل `position` بهذا الكائن الجديد
* وصيّر هذا المكوّن مرة أخرى

لاحظ كيف تتبع النقطة الحمراء الآن مؤشرك عندما تلمس منطقة المعاينة أو تمرّر المؤشر فوقها:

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
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }
```

</Sandpack>

<DeepDive>

#### التعديل المحلي لا بأس به {/*local-mutation-is-fine*/}

شيفرة كهذه تمثل مشكلة لأنها تعدّل كائنًا *موجودًا* في الحالة:

```js
position.x = e.clientX;
position.y = e.clientY;
```

أما شيفرة كهذه فهي **سليمة تمامًا** لأنك تعدّل كائنًا جديدًا *أنشأته للتو*:

```js
const nextPosition = {};
nextPosition.x = e.clientX;
nextPosition.y = e.clientY;
setPosition(nextPosition);
```

في الواقع، هي مكافئة تمامًا لكتابة هذا:

```js
setPosition({
  x: e.clientX,
  y: e.clientY
});
```

لا يكون التعديل المباشر مشكلة إلا عندما تغيّر كائنات *موجودة* بالفعل في الحالة. أما تعديل كائن أنشأته للتو فلا بأس به لأن *لا شيفرة أخرى تشير إليه بعد.* فتغييره لن يؤثر عن طريق الخطأ في شيء يعتمد عليه. يسمى هذا "التعديل المحلي" (local mutation). يمكنك حتى إجراء التعديل المحلي [أثناء التصيير.](/learn/keeping-components-pure#local-mutation-your-components-little-secret) إنه مريح جدًا ولا بأس به إطلاقًا!

</DeepDive>

## نسخ الكائنات باستخدام صياغة الانتشار (spread) {/*copying-objects-with-the-spread-syntax*/}

في المثال السابق، يُنشأ الكائن `position` دائمًا من جديد انطلاقًا من موضع المؤشر الحالي. لكنك في كثير من الأحيان ستحتاج إلى تضمين بيانات *موجودة* ضمن الكائن الجديد الذي تنشئه. على سبيل المثال، قد ترغب في تحديث حقل *واحد فقط* في نموذج، مع الإبقاء على القيم السابقة لجميع الحقول الأخرى.

لا تعمل حقول الإدخال هذه لأن معالجات `onChange` تعدّل الحالة مباشرةً:

<Sandpack>

```js {expectedErrors: {'react-compiler': [11, 15, 19]}}
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com'
  });

  function handleFirstNameChange(e) {
    person.firstName = e.target.value;
  }

  function handleLastNameChange(e) {
    person.lastName = e.target.value;
  }

  function handleEmailChange(e) {
    person.email = e.target.value;
  }

  return (
    <>
      <label>
        First name:
        <input
          value={person.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={person.lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <label>
        Email:
        <input
          value={person.email}
          onChange={handleEmailChange}
        />
      </label>
      <p>
        {person.firstName}{' '}
        {person.lastName}{' '}
        ({person.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

على سبيل المثال، يعدّل هذا السطر الحالة من تصيير سابق:

```js
person.firstName = e.target.value;
```

الطريقة الموثوقة للحصول على السلوك الذي تريده هي إنشاء كائن جديد وتمريره إلى `setPerson`. لكنك هنا تريد أيضًا أن **تنسخ البيانات الموجودة إليه** لأن حقلًا واحدًا فقط هو الذي تغيّر:

```js
setPerson({
  firstName: e.target.value, // New first name from the input
  lastName: person.lastName,
  email: person.email
});
```

يمكنك استخدام صياغة [انتشار الكائن](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax#spread_in_object_literals) `...` حتى لا تضطر إلى نسخ كل خاصية على حدة.

```js
setPerson({
  ...person, // Copy the old fields
  firstName: e.target.value // But override this one
});
```

الآن يعمل النموذج!

لاحظ أنك لم تعلن عن متغير حالة منفصل لكل حقل إدخال. في النماذج الكبيرة، يكون تجميع كل البيانات في كائن واحد مريحًا جدًا، بشرط أن تحدّثه بالطريقة الصحيحة!

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com'
  });

  function handleFirstNameChange(e) {
    setPerson({
      ...person,
      firstName: e.target.value
    });
  }

  function handleLastNameChange(e) {
    setPerson({
      ...person,
      lastName: e.target.value
    });
  }

  function handleEmailChange(e) {
    setPerson({
      ...person,
      email: e.target.value
    });
  }

  return (
    <>
      <label>
        First name:
        <input
          value={person.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={person.lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <label>
        Email:
        <input
          value={person.email}
          onChange={handleEmailChange}
        />
      </label>
      <p>
        {person.firstName}{' '}
        {person.lastName}{' '}
        ({person.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

لاحظ أن صياغة الانتشار `...` "سطحية" (shallow)، فهي تنسخ مستوى واحدًا فقط في العمق. هذا يجعلها سريعة، لكنه يعني أيضًا أنك إذا أردت تحديث خاصية متداخلة، فسيتعين عليك استخدامها أكثر من مرة.

<DeepDive>

#### استخدام معالج حدث واحد لعدة حقول {/*using-a-single-event-handler-for-multiple-fields*/}

يمكنك أيضًا استخدام القوسين `[` و`]` داخل تعريف الكائن لتحديد خاصية باسم ديناميكي. إليك المثال نفسه، ولكن بمعالج حدث واحد بدلًا من ثلاثة معالجات مختلفة:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com'
  });

  function handleChange(e) {
    setPerson({
      ...person,
      [e.target.name]: e.target.value
    });
  }

  return (
    <>
      <label>
        First name:
        <input
          name="firstName"
          value={person.firstName}
          onChange={handleChange}
        />
      </label>
      <label>
        Last name:
        <input
          name="lastName"
          value={person.lastName}
          onChange={handleChange}
        />
      </label>
      <label>
        Email:
        <input
          name="email"
          value={person.email}
          onChange={handleChange}
        />
      </label>
      <p>
        {person.firstName}{' '}
        {person.lastName}{' '}
        ({person.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

هنا، يشير `e.target.name` إلى الخاصية `name` المعطاة لعنصر DOM من النوع `<input>`.

</DeepDive>

## تحديث كائن متداخل {/*updating-a-nested-object*/}

لننظر إلى بنية كائن متداخل كهذه:

```js
const [person, setPerson] = useState({
  name: 'Niki de Saint Phalle',
  artwork: {
    title: 'Blue Nana',
    city: 'Hamburg',
    image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
  }
});
```

إذا أردت تحديث `person.artwork.city`، فمن الواضح كيف تفعل ذلك بالتعديل المباشر:

```js
person.artwork.city = 'New Delhi';
```

لكن في React، تتعامل مع الحالة على أنها غير قابلة للتغيير! ولتغيير `city`، عليك أولًا إنتاج كائن `artwork` الجديد (مملوءًا مسبقًا ببيانات الكائن السابق)، ثم إنتاج كائن `person` الجديد الذي يشير إلى `artwork` الجديد:

```js
const nextArtwork = { ...person.artwork, city: 'New Delhi' };
const nextPerson = { ...person, artwork: nextArtwork };
setPerson(nextPerson);
```

أو، مكتوبةً على شكل استدعاء دالة واحد:

```js
setPerson({
  ...person, // Copy other fields
  artwork: { // but replace the artwork
    ...person.artwork, // with the same one
    city: 'New Delhi' // but in New Delhi!
  }
});
```

تصبح الشيفرة مطوّلة قليلًا، لكنها تعمل جيدًا في حالات كثيرة:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    name: 'Niki de Saint Phalle',
    artwork: {
      title: 'Blue Nana',
      city: 'Hamburg',
      image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
    }
  });

  function handleNameChange(e) {
    setPerson({
      ...person,
      name: e.target.value
    });
  }

  function handleTitleChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        title: e.target.value
      }
    });
  }

  function handleCityChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        city: e.target.value
      }
    });
  }

  function handleImageChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        image: e.target.value
      }
    });
  }

  return (
    <>
      <label>
        Name:
        <input
          value={person.name}
          onChange={handleNameChange}
        />
      </label>
      <label>
        Title:
        <input
          value={person.artwork.title}
          onChange={handleTitleChange}
        />
      </label>
      <label>
        City:
        <input
          value={person.artwork.city}
          onChange={handleCityChange}
        />
      </label>
      <label>
        Image:
        <input
          value={person.artwork.image}
          onChange={handleImageChange}
        />
      </label>
      <p>
        <i>{person.artwork.title}</i>
        {' by '}
        {person.name}
        <br />
        (located in {person.artwork.city})
      </p>
      <img
        src={person.artwork.image}
        alt={person.artwork.title}
      />
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
img { width: 200px; height: 200px; }
```

</Sandpack>

<DeepDive>

#### الكائنات ليست متداخلة فعلًا {/*objects-are-not-really-nested*/}

يبدو كائن كهذا "متداخلًا" في الشيفرة:

```js
let obj = {
  name: 'Niki de Saint Phalle',
  artwork: {
    title: 'Blue Nana',
    city: 'Hamburg',
    image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
  }
};
```

لكن "التداخل" طريقة غير دقيقة للتفكير في سلوك الكائنات. فعند تنفيذ الشيفرة، لا يوجد شيء اسمه كائن "متداخل". أنت في الحقيقة تنظر إلى كائنين مختلفين:

```js
let obj1 = {
  title: 'Blue Nana',
  city: 'Hamburg',
  image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
};

let obj2 = {
  name: 'Niki de Saint Phalle',
  artwork: obj1
};
```

الكائن `obj1` ليس "داخل" `obj2`. فمثلًا، يمكن للكائن `obj3` أن "يشير" إلى `obj1` أيضًا:

```js
let obj1 = {
  title: 'Blue Nana',
  city: 'Hamburg',
  image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
};

let obj2 = {
  name: 'Niki de Saint Phalle',
  artwork: obj1
};

let obj3 = {
  name: 'Copycat',
  artwork: obj1
};
```

لو عدّلت `obj3.artwork.city` مباشرةً، فسيؤثر ذلك في `obj2.artwork.city` وفي `obj1.city` معًا. والسبب أن `obj3.artwork` و`obj2.artwork` و`obj1` هي الكائن نفسه. يصعب ملاحظة ذلك عندما تفكر في الكائنات على أنها "متداخلة". والصحيح أنها كائنات منفصلة "يشير" بعضها إلى بعض عبر الخصائص.

</DeepDive>

### اكتب منطق تحديث موجزًا باستخدام Immer {/*write-concise-update-logic-with-immer*/}

إذا كانت حالتك متداخلة بعمق، فقد تفكر في [تسطيحها.](/learn/choosing-the-state-structure#avoid-deeply-nested-state) لكن إن لم ترغب في تغيير بنية حالتك، فقد تفضّل اختصارًا بدل الانتشار المتداخل. [Immer](https://github.com/immerjs/use-immer) مكتبة شائعة تتيح لك الكتابة بالصياغة المريحة التي تعدّل مباشرةً، وتتولى هي إنتاج النسخ نيابةً عنك. مع Immer، تبدو الشيفرة التي تكتبها كأنك "تخالف القواعد" وتعدّل كائنًا مباشرةً:

```js
updatePerson(draft => {
  draft.artwork.city = 'Lagos';
});
```

لكن بخلاف التعديل المباشر العادي، فهو لا يستبدل الحالة السابقة!

<DeepDive>

#### كيف يعمل Immer؟ {/*how-does-immer-work*/}

الكائن `draft` الذي يوفره Immer نوع خاص من الكائنات يسمى [Proxy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)، و"يسجّل" ما تفعله به. ولهذا يمكنك تعديله بحرية قدر ما تشاء! وفي الخلفية، يحدد Immer أي أجزاء من `draft` تغيّرت، وينتج كائنًا جديدًا كليًا يتضمن تعديلاتك.

</DeepDive>

لتجربة Immer:

1. شغّل `npm install use-immer` لإضافة Immer تبعيةً في مشروعك
2. ثم استبدل `import { useState } from 'react'` بـ `import { useImmer } from 'use-immer'`

إليك المثال أعلاه بعد تحويله لاستخدام Immer:

<Sandpack>

```js
import { useImmer } from 'use-immer';

export default function Form() {
  const [person, updatePerson] = useImmer({
    name: 'Niki de Saint Phalle',
    artwork: {
      title: 'Blue Nana',
      city: 'Hamburg',
      image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
    }
  });

  function handleNameChange(e) {
    updatePerson(draft => {
      draft.name = e.target.value;
    });
  }

  function handleTitleChange(e) {
    updatePerson(draft => {
      draft.artwork.title = e.target.value;
    });
  }

  function handleCityChange(e) {
    updatePerson(draft => {
      draft.artwork.city = e.target.value;
    });
  }

  function handleImageChange(e) {
    updatePerson(draft => {
      draft.artwork.image = e.target.value;
    });
  }

  return (
    <>
      <label>
        Name:
        <input
          value={person.name}
          onChange={handleNameChange}
        />
      </label>
      <label>
        Title:
        <input
          value={person.artwork.title}
          onChange={handleTitleChange}
        />
      </label>
      <label>
        City:
        <input
          value={person.artwork.city}
          onChange={handleCityChange}
        />
      </label>
      <label>
        Image:
        <input
          value={person.artwork.image}
          onChange={handleImageChange}
        />
      </label>
      <p>
        <i>{person.artwork.title}</i>
        {' by '}
        {person.name}
        <br />
        (located in {person.artwork.city})
      </p>
      <img
        src={person.artwork.image}
        alt={person.artwork.title}
      />
    </>
  );
}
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

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
img { width: 200px; height: 200px; }
```

</Sandpack>

لاحظ كم أصبحت معالجات الأحداث أكثر إيجازًا. يمكنك المزج بين `useState` و`useImmer` في مكوّن واحد كما تشاء. Immer طريقة رائعة للحفاظ على إيجاز معالجات التحديث، خاصةً إذا كانت حالتك متداخلة، وكان نسخ الكائنات يؤدي إلى شيفرة متكررة.

<DeepDive>

#### لماذا لا يُنصح بتعديل الحالة مباشرةً في React؟ {/*why-is-mutating-state-not-recommended-in-react*/}

هناك عدة أسباب:

* **تصحيح الأخطاء:** إذا استخدمت `console.log` ولم تعدّل الحالة مباشرةً، فلن تُمحى سجلاتك السابقة بفعل تغييرات الحالة الأحدث. وبذلك ترى بوضوح كيف تغيّرت الحالة بين عمليات التصيير.
* **التحسينات:** تعتمد [استراتيجيات التحسين](/reference/react/memo) الشائعة في React على تخطي العمل إذا كانت الخصائص أو الحالة السابقة مطابقة للتالية. وإذا لم تعدّل الحالة مباشرةً أبدًا، فإن التحقق من وجود أي تغييرات يكون سريعًا جدًا. فإذا كان `prevObj === obj`، فيمكنك التأكد من أن شيئًا لم يتغير بداخله.
* **الميزات الجديدة:** تعتمد ميزات React الجديدة التي نبنيها على أن الحالة [تُعامل كلقطة.](/learn/state-as-a-snapshot) وإذا كنت تعدّل النسخ السابقة من الحالة مباشرةً، فقد يمنعك ذلك من استخدام الميزات الجديدة.
* **تغيّر المتطلبات:** بعض ميزات التطبيقات، مثل التراجع/الإعادة (Undo/Redo)، أو عرض سجل التغييرات، أو السماح للمستخدم بإعادة النموذج إلى قيم سابقة، يسهل تنفيذها عندما لا يُعدَّل شيء مباشرةً. والسبب أنه يمكنك الاحتفاظ بنسخ سابقة من الحالة في الذاكرة، وإعادة استخدامها عند الحاجة. وإذا بدأت بنهج التعديل المباشر، فقد تصعب إضافة ميزات كهذه لاحقًا.
* **تنفيذ أبسط:** لأن React لا يعتمد على التعديل المباشر، فلا يحتاج إلى فعل أي شيء خاص بكائناتك. فلا يحتاج إلى اعتراض خصائصها، ولا إلى تغليفها دائمًا في Proxy، ولا إلى عمل آخر عند التهيئة كما تفعل كثير من الحلول "التفاعلية" (reactive). وهذا أيضًا هو سبب سماح React لك بوضع أي كائن في الحالة، مهما كان كبيرًا، دون مشكلات إضافية في الأداء أو في صحة السلوك.

عمليًا، يمكنك غالبًا "النجاة" بتعديل الحالة مباشرةً في React، لكننا ننصحك بشدة بألا تفعل ذلك، حتى تتمكن من استخدام ميزات React الجديدة المطوّرة مع أخذ هذا النهج في الحسبان. سيشكرك من يساهمون في المشروع لاحقًا، وربما تشكر أنت نفسك أيضًا!

</DeepDive>

<Recap>

* تعامل مع كل الحالة في React على أنها غير قابلة للتغيير.
* عندما تخزّن كائنات في الحالة، فإن تعديلها مباشرةً لن يشغّل عمليات التصيير، وسيغيّر الحالة في "لقطات" التصيير السابقة.
* بدلًا من تعديل كائن مباشرةً، أنشئ نسخة *جديدة* منه، وشغّل إعادة التصيير بضبط الحالة عليها.
* يمكنك استخدام صياغة انتشار الكائن `{...obj, something: 'newValue'}` لإنشاء نسخ من الكائنات.
* صياغة الانتشار سطحية: فهي تنسخ مستوى واحدًا فقط في العمق.
* لتحديث كائن متداخل، عليك إنشاء نسخ على امتداد المسار كله من المكان الذي تحدّثه صعودًا.
* لتقليل شيفرة النسخ المتكررة، استخدم Immer.

</Recap>



<Challenges>

#### أصلح تحديثات الحالة الخاطئة {/*fix-incorrect-state-updates*/}

يحتوي هذا النموذج على بضعة أخطاء. انقر عدة مرات على الزر الذي يزيد النتيجة. لاحظ أنها لا تزيد. ثم عدّل الاسم الأول، ولاحظ أن النتيجة "لحقت" فجأةً بتغييراتك. وأخيرًا، عدّل اسم العائلة، ولاحظ أن النتيجة اختفت تمامًا.

مهمتك إصلاح كل هذه الأخطاء. وأثناء إصلاحها، اشرح سبب حدوث كل منها.

<Sandpack>

```js {expectedErrors: {'react-compiler': [11]}}
import { useState } from 'react';

export default function Scoreboard() {
  const [player, setPlayer] = useState({
    firstName: 'Ranjani',
    lastName: 'Shettar',
    score: 10,
  });

  function handlePlusClick() {
    player.score++;
  }

  function handleFirstNameChange(e) {
    setPlayer({
      ...player,
      firstName: e.target.value,
    });
  }

  function handleLastNameChange(e) {
    setPlayer({
      lastName: e.target.value
    });
  }

  return (
    <>
      <label>
        Score: <b>{player.score}</b>
        {' '}
        <button onClick={handlePlusClick}>
          +1
        </button>
      </label>
      <label>
        First name:
        <input
          value={player.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={player.lastName}
          onChange={handleLastNameChange}
        />
      </label>
    </>
  );
}
```

```css
label { display: block; margin-bottom: 10px; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

<Solution>

إليك نسخة أُصلح فيها الخطآن:

<Sandpack>

```js
import { useState } from 'react';

export default function Scoreboard() {
  const [player, setPlayer] = useState({
    firstName: 'Ranjani',
    lastName: 'Shettar',
    score: 10,
  });

  function handlePlusClick() {
    setPlayer({
      ...player,
      score: player.score + 1,
    });
  }

  function handleFirstNameChange(e) {
    setPlayer({
      ...player,
      firstName: e.target.value,
    });
  }

  function handleLastNameChange(e) {
    setPlayer({
      ...player,
      lastName: e.target.value
    });
  }

  return (
    <>
      <label>
        Score: <b>{player.score}</b>
        {' '}
        <button onClick={handlePlusClick}>
          +1
        </button>
      </label>
      <label>
        First name:
        <input
          value={player.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={player.lastName}
          onChange={handleLastNameChange}
        />
      </label>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

كانت المشكلة في `handlePlusClick` أنها عدّلت الكائن `player` مباشرةً. ونتيجة لذلك لم يعرف React أن هناك سببًا لإعادة التصيير، فلم يحدّث النتيجة على الشاشة. ولهذا السبب، عندما عدّلت الاسم الأول، تحدّثت الحالة وأدى ذلك إلى إعادة تصيير حدّثت النتيجة _أيضًا_ على الشاشة.

وكانت المشكلة في `handleLastNameChange` أنها لم تنسخ حقول `...player` الموجودة إلى الكائن الجديد. ولهذا السبب ضاعت النتيجة بعد أن عدّلت اسم العائلة.

</Solution>

#### اعثر على التعديل المباشر وأصلحه {/*find-and-fix-the-mutation*/}

هناك صندوق قابل للسحب فوق خلفية ثابتة. يمكنك تغيير لون الصندوق باستخدام حقل الاختيار.

لكن هناك خطأ. إذا حرّكت الصندوق أولًا، ثم غيّرت لونه، فإن الخلفية (التي لا يُفترض أن تتحرك!) ستقفز إلى موضع الصندوق. لكن ينبغي ألا يحدث هذا: فالخاصية `position` الخاصة بـ `Background` مضبوطة على `initialPosition`، وهي `{ x: 0, y: 0 }`. فلماذا تتحرك الخلفية بعد تغيير اللون؟

اعثر على الخطأ وأصلحه.

<Hint>

إذا تغيّر شيء بشكل غير متوقع، فهناك تعديل مباشر. اعثر على التعديل المباشر في `App.js` وأصلحه.

</Hint>

<Sandpack>

```js {expectedErrors: {'react-compiler': [17]}} src/App.js
import { useState } from 'react';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, setShape] = useState({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    shape.position.x += dx;
    shape.position.y += dy;
  }

  function handleColorChange(e) {
    setShape({
      ...shape,
      color: e.target.value
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
```

</Sandpack>

<Solution>

كانت المشكلة في التعديل المباشر داخل `handleMove`. فقد عدّل `shape.position`، لكنه الكائن نفسه الذي يشير إليه `initialPosition`. ولهذا يتحرك الشكل والخلفية معًا. (وبما أنه تعديل مباشر، فإن التغيير لا ينعكس على الشاشة حتى يشغّل تحديث غير مرتبط، وهو تغيير اللون، إعادة تصيير.)

الإصلاح هو إزالة التعديل المباشر من `handleMove`، واستخدام صياغة الانتشار لنسخ الشكل. لاحظ أن `+=` تعديل مباشر، لذا عليك إعادة كتابتها باستخدام عملية `+` العادية.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, setShape] = useState({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    setShape({
      ...shape,
      position: {
        x: shape.position.x + dx,
        y: shape.position.y + dy,
      }
    });
  }

  function handleColorChange(e) {
    setShape({
      ...shape,
      color: e.target.value
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
```

</Sandpack>

</Solution>

#### حدّث كائنًا باستخدام Immer {/*update-an-object-with-immer*/}

هذا هو المثال نفسه من التحدي السابق، وفيه الخطأ ذاته. هذه المرة، أصلح التعديل المباشر باستخدام Immer. تسهيلًا عليك، استُورد `useImmer` بالفعل، فعليك فقط تغيير متغير الحالة `shape` ليستخدمه.

<Sandpack>

```js {expectedErrors: {'react-compiler': [18]}} src/App.js
import { useState } from 'react';
import { useImmer } from 'use-immer';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, setShape] = useState({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    shape.position.x += dx;
    shape.position.y += dy;
  }

  function handleColorChange(e) {
    setShape({
      ...shape,
      color: e.target.value
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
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

<Solution>

هذا هو الحل بعد إعادة كتابته باستخدام Immer. لاحظ كيف كُتبت معالجات الأحداث بأسلوب التعديل المباشر، ومع ذلك لا يحدث الخطأ. والسبب أن Immer، في الخلفية، لا يعدّل الكائنات الموجودة مباشرةً أبدًا.

<Sandpack>

```js src/App.js
import { useImmer } from 'use-immer';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, updateShape] = useImmer({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    updateShape(draft => {
      draft.position.x += dx;
      draft.position.y += dy;
    });
  }

  function handleColorChange(e) {
    updateShape(draft => {
      draft.color = e.target.value;
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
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

</Solution>

</Challenges>
