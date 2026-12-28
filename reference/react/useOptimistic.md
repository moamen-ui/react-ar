---
title: useOptimistic
---

<Intro>

`useOptimistic` خطّاف (Hook) في React يتيح لك تحديث واجهة المستخدم تحديثًا تفاؤليًا.

```js
const [optimisticState, setOptimistic] = useOptimistic(value, reducer?);
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useOptimistic(value, reducer?)` {/*useoptimistic*/}

استدعِ `useOptimistic` في المستوى الأعلى من مكوّنك لإنشاء حالة تفاؤلية (optimistic state) لقيمة ما.

```js
import { useOptimistic } from 'react';

function MyComponent({name, todos}) {
  const [optimisticAge, setOptimisticAge] = useOptimistic(28);
  const [optimisticName, setOptimisticName] = useOptimistic(name);
  const [optimisticTodos, setOptimisticTodos] = useOptimistic(todos, todoReducer);
  // ...
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `value`: القيمة التي تُرجَع عندما لا توجد إجراءات (Actions) معلّقة.
* **اختياري** `reducer(currentState, action)`: دالة المخفِّض (reducer) التي تحدد كيف تُحدَّث الحالة التفاؤلية. يجب أن تكون نقيّة، وأن تأخذ الحالة الحالية ووسيط إجراء المخفِّض (reducer action)، وأن تُرجع الحالة التفاؤلية التالية.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useOptimistic` مصفوفة تحتوي على قيمتين بالضبط:

1. `optimisticState`: الحالة التفاؤلية الحالية. وتساوي `value` ما لم يكن هناك إجراء (Action) معلّق، وعندها تساوي الحالة التي أرجعها `reducer` (أو القيمة الممرَّرة إلى دالة الضبط إذا لم يُمرَّر `reducer`).
2. [دالة `set`](#setoptimistic) التي تتيح لك تحديث الحالة التفاؤلية إلى قيمة مختلفة داخل إجراء (Action).

---

### دوال `set`، مثل `setOptimistic(optimisticState)` {/*setoptimistic*/}

تتيح لك دالة `set` التي يُرجعها `useOptimistic` تحديث الحالة طوال مدة [إجراء (Action)](reference/react/useTransition#functions-called-in-starttransition-are-called-actions). ويمكنك تمرير الحالة التالية مباشرةً، أو دالة تحسبها من الحالة السابقة:

```js
const [optimisticLike, setOptimisticLike] = useOptimistic(false);
const [optimisticSubs, setOptimisticSubs] = useOptimistic(subs);

function handleClick() {
  startTransition(async () => {
    setOptimisticLike(true);
    setOptimisticSubs(a => a + 1);
    await saveChanges();
  });
}
```

#### المعاملات {/*setoptimistic-parameters*/}

* `optimisticState`: القيمة التي تريد أن تكون عليها الحالة التفاؤلية خلال [إجراء (Action)](reference/react/useTransition#functions-called-in-starttransition-are-called-actions). وإذا مرّرت `reducer` إلى `useOptimistic`، فستُمرَّر هذه القيمة وسيطًا ثانيًا إلى المخفِّض. ويمكن أن تكون قيمة من أي نوع.
    * إذا مرّرت دالة بوصفها `optimisticState`، فستُعامَل على أنها _دالة تحديث (updater function)_. يجب أن تكون نقيّة، وأن تأخذ الحالة المعلّقة وسيطًا وحيدًا لها، وأن تُرجع الحالة التفاؤلية التالية. سيضع React دالة التحديث في قائمة انتظار ويعيد تصيير مكوّنك. وفي التصيير التالي، سيحسب React الحالة التالية بتطبيق دوال التحديث الموجودة في القائمة على الحالة السابقة، على نحو مشابه لـ[دوال التحديث في `useState`](/reference/react/useState#setstate-parameters).

#### القيمة المُرجعة {/*setoptimistic-returns*/}

دوال `set` لا تُرجع أي قيمة.

#### محاذير {/*setoptimistic-caveats*/}

* يجب استدعاء دالة `set` داخل [إجراء (Action)](reference/react/useTransition#functions-called-in-starttransition-are-called-actions). فإذا استدعيت دالة الضبط خارج الإجراء، [فسيعرض React تحذيرًا](#an-optimistic-state-update-occurred-outside-a-transition-or-action) وستُصيَّر الحالة التفاؤلية لوقت قصير.

<DeepDive>

#### كيف تعمل الحالة التفاؤلية {/*how-optimistic-state-works*/}

يتيح لك `useOptimistic` عرض قيمة مؤقتة أثناء تنفيذ إجراء (Action):

```js
const [value, setValue] = useState('a');
const [optimistic, setOptimistic] = useOptimistic(value);

startTransition(async () => {
  setOptimistic('b');
  const newValue = await saveChanges('b');
  setValue(newValue);
});
```

عندما تُستدعى دالة الضبط داخل إجراء، يطلق `useOptimistic` إعادة تصيير لعرض تلك الحالة أثناء تنفيذ الإجراء. وفيما عدا ذلك، تُرجَع القيمة `value` الممرَّرة إلى `useOptimistic`.

تسمى هذه الحالة "تفاؤلية" لأنها تُستخدم لعرض نتيجة تنفيذ الإجراء للمستخدم فورًا، مع أن الإجراء يستغرق وقتًا فعليًا ليكتمل.

**كيف يجري التحديث**

1. **تحديث فوري**: عند استدعاء `setOptimistic('b')`، يصيّر React فورًا بالقيمة `'b'`.

2. **(اختياري) الانتظار داخل الإجراء**: إذا استخدمت `await` داخل الإجراء، يواصل React عرض `'b'`.

3. **جدولة الانتقال (Transition)**: تجدول `setValue(newValue)` تحديثًا للحالة الحقيقية.

4. **(اختياري) انتظار Suspense**: إذا تعلّقت (suspend) `newValue`، يواصل React عرض `'b'`.

5. **التزام (commit) في تصيير واحد**: أخيرًا، يُجري React الالتزام بالقيمة `newValue` لكلٍّ من `value` والحالة التفاؤلية `optimistic`.

لا يوجد تصيير إضافي "لمسح" الحالة التفاؤلية. فالحالة التفاؤلية والحالة الحقيقية تلتقيان في التصيير نفسه عند اكتمال الانتقال.

<Note>

#### الحالة التفاؤلية مؤقتة {/*optimistic-state-is-temporary*/}

لا تُصيَّر الحالة التفاؤلية إلا أثناء تنفيذ إجراء، وفيما عدا ذلك تُصيَّر `value`.

فإذا أرجعت `saveChanges` القيمة `'c'`، فستكون كل من `value` و`optimistic` مساوية لـ `'c'`، لا `'b'`.

</Note>

**كيف تُحدَّد الحالة النهائية**

الوسيط `value` الممرَّر إلى `useOptimistic` هو ما يحدد ما يُعرض بعد انتهاء الإجراء. وتعتمد آلية ذلك على النمط الذي تستخدمه:

- **القيم المكتوبة مباشرةً في الشيفرة** مثل `useOptimistic(false)`: بعد الإجراء، تظل `state` تساوي `false`، فتعرض الواجهة `false`. وهذا مفيد لحالات الانتظار التي تبدأ فيها دائمًا من `false`.

- **الخصائص أو الحالة الممرَّرة** مثل `useOptimistic(isLiked)`: إذا حدّث المكوّن الأب `isLiked` أثناء الإجراء، تُستخدم القيمة الجديدة بعد اكتمال الإجراء. وبهذه الطريقة تعكس الواجهة نتيجة الإجراء.

- **نمط المخفِّض** مثل `useOptimistic(items, fn)`: إذا تغيّرت `items` أثناء بقاء الإجراء معلّقًا، يعيد React تشغيل `reducer` بقيمة `items` الجديدة لإعادة حساب الحالة. وهذا يُبقي إضافاتك التفاؤلية فوق أحدث البيانات.

**ماذا يحدث عندما يفشل الإجراء**

إذا رمى الإجراء خطأً، ينتهي الانتقال (Transition) رغم ذلك، ويصيّر React بالقيمة الحالية لـ `value`. وبما أن المكوّن الأب لا يحدّث `value` عادةً إلا عند النجاح، فإن الفشل يعني أن `value` لم تتغيّر، فتعرض الواجهة ما كانت تعرضه قبل التحديث التفاؤلي. ويمكنك التقاط الخطأ لعرض رسالة للمستخدم.

</DeepDive>

---

## الاستخدام {/*usage*/}

### إضافة حالة تفاؤلية إلى مكوّن {/*adding-optimistic-state-to-a-component*/}

استدعِ `useOptimistic` في المستوى الأعلى من مكوّنك للتصريح بحالة تفاؤلية واحدة أو أكثر.

```js [[1, 4, "age"], [1, 5, "name"], [1, 6, "todos"], [2, 4, "optimisticAge"], [2, 5, "optimisticName"], [2, 6, "optimisticTodos"], [3, 4, "setOptimisticAge"], [3, 5, "setOptimisticName"], [3, 6, "setOptimisticTodos"], [4, 6, "reducer"]]
import { useOptimistic } from 'react';

function MyComponent({age, name, todos}) {
  const [optimisticAge, setOptimisticAge] = useOptimistic(age);
  const [optimisticName, setOptimisticName] = useOptimistic(name);
  const [optimisticTodos, setOptimisticTodos] = useOptimistic(todos, reducer);
  // ...
```

يُرجع `useOptimistic` مصفوفة تحتوي على عنصرين بالضبط:

1. <CodeStep step={2}>الحالة التفاؤلية</CodeStep>، وتكون في البداية مساوية لـ<CodeStep step={1}>القيمة</CodeStep> المُمرَّرة.
2. <CodeStep step={3}>دالة الضبط</CodeStep> التي تتيح لك تغيير الحالة مؤقتًا أثناء [إجراء (Action)](reference/react/useTransition#functions-called-in-starttransition-are-called-actions).
   * إذا مُرِّر <CodeStep step={4}>مخفِّض (reducer)</CodeStep>، فسيعمل قبل إرجاع الحالة التفاؤلية.

ولاستخدام <CodeStep step={2}>الحالة التفاؤلية</CodeStep>، استدعِ دالة `set` داخل إجراء.

الإجراءات هي دوال تُستدعى داخل `startTransition`:

```js {3}
function onAgeChange(e) {
  startTransition(async () => {
    setOptimisticAge(42);
    const newAge = await postAge(42);
    setAge(newAge);
  });
}
```

سيصيّر React أولًا الحالة التفاؤلية `42` بينما تظل `age` هي العمر الحالي. ينتظر الإجراء طلب POST، ثم يصيّر React القيمة `newAge` لكلٍّ من `age` و`optimisticAge`.

راجع [كيف تعمل الحالة التفاؤلية](#how-optimistic-state-works) لنظرة أعمق.

<Note>

عند استخدام [خصائص الإجراء (Action props)](/reference/react/useTransition#exposing-action-props-from-components)، يمكنك استدعاء دالة الضبط دون `startTransition`:

```js [[3, 2, "setOptimisticName"]]
async function submitAction() {
  setOptimisticName('Taylor');
  await updateName('Taylor');
}
```

ويعمل ذلك لأن خصائص الإجراء تُستدعى أصلًا داخل `startTransition`.

للاطلاع على مثال، راجع: [استخدام الحالة التفاؤلية في خصائص الإجراء](#using-optimistic-state-in-action-props).

</Note>

---

### استخدام الحالة التفاؤلية في خصائص الإجراء {/*using-optimistic-state-in-action-props*/}

داخل [خاصية إجراء (Action prop)](/reference/react/useTransition#exposing-action-props-from-components)، يمكنك استدعاء دالة الضبط التفاؤلية مباشرةً دون `startTransition`.

يضبط هذا المثال الحالة التفاؤلية داخل الخاصية `submitAction` في `<form>`:

<Sandpack>

```js src/App.js
import { useState, startTransition } from 'react';
import EditName from './EditName';

export default function App() {
  const [name, setName] = useState('Alice');

  return <EditName name={name} action={setName} />;
}
```

```js src/EditName.js active
import { useOptimistic, startTransition } from 'react';
import { updateName } from './actions.js';

export default function EditName({ name, action }) {
  const [optimisticName, setOptimisticName] = useOptimistic(name);

  async function submitAction(formData) {
    const newName = formData.get('name');
    setOptimisticName(newName);

    const updatedName = await updateName(newName);
    startTransition(() => {
      action(updatedName);
    })
  }

  return (
    <form action={submitAction}>
      <p>Your name is: {optimisticName}</p>
      <p>
        <label>Change it: </label>
        <input
          type="text"
          name="name"
          disabled={name !== optimisticName}
        />
      </p>
    </form>
  );
}
```

```js src/actions.js hidden
export async function updateName(name) {
  await new Promise((res) => setTimeout(res, 1000));
  return name;
}
```

</Sandpack>

في هذا المثال، عندما يرسل المستخدم النموذج، تُحدَّث `optimisticName` فورًا لتعرض `newName` تفاؤليًا أثناء تنفيذ الطلب إلى الخادم. وعند اكتمال الطلب، تُصيَّر `name` و`optimisticName` بقيمة `updatedName` الفعلية القادمة من الاستجابة.

<DeepDive>

#### لماذا لا يحتاج هذا إلى `startTransition`؟ {/*why-doesnt-this-need-starttransition*/}

جرت العادة أن تُسمّى الخصائص التي تُستدعى داخل `startTransition` بأسماء تحتوي على "Action".

وبما أن `submitAction` اسمها يحتوي على "Action"، فأنت تعلم أنها تُستدعى أصلًا داخل `startTransition`.

راجع [كشف خاصية `action` من المكوّنات](/reference/react/useTransition#exposing-action-props-from-components) لنمط خاصية الإجراء.

</DeepDive>

---

### إضافة حالة تفاؤلية إلى خصائص الإجراء {/*adding-optimistic-state-to-action-props*/}

عند إنشاء [خاصية إجراء (Action prop)](/reference/react/useTransition#exposing-action-props-from-components)، يمكنك إضافة `useOptimistic` لعرض ردّ فعل فوري.

هذا زر يعرض "Submitting..." أثناء بقاء `action` معلّقة:

<Sandpack>

```js src/App.js
import { useState, startTransition } from 'react';
import Button from './Button';
import { submitForm } from './actions.js';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <Button action={async () => {
        await submitForm();
        startTransition(() => {
          setCount(c => c + 1);
        });
      }}>Increment</Button>
      {count > 0 && <p>Submitted {count}!</p>}
    </div>
  );
}
```

```js src/Button.js active
import { useOptimistic, startTransition } from 'react';

export default function Button({ action, children }) {
  const [isPending, setIsPending] = useOptimistic(false);

  return (
    <button
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          setIsPending(true);
          await action();
        });
      }}
    >
      {isPending ? 'Submitting...' : children}
    </button>
  );
}
```

```js src/actions.js hidden
export async function submitForm() {
  await new Promise((res) => setTimeout(res, 1000));
}
```

</Sandpack>

عند النقر على الزر، تستخدم `setIsPending(true)` الحالة التفاؤلية لعرض "Submitting..." فورًا وتعطيل الزر. وعند انتهاء الإجراء، تُصيَّر `isPending` بالقيمة `false` تلقائيًا.

يعرض هذا النمط حالة الانتظار تلقائيًا أيًّا كانت طريقة استخدام الخاصية `action` مع `Button`:

```js
// Show pending state for a state update
<Button action={() => { setState(c => c + 1) }} />

// Show pending state for a navigation
<Button action={() => { navigate('/done') }} />

// Show pending state for a POST
<Button action={async () => { await fetch(/* ... */) }} />

// Show pending state for any combination
<Button action={async () => {
  setState(c => c + 1);
  await fetch(/* ... */);
  navigate('/done');
}} />
```

ستظهر حالة الانتظار حتى ينتهي كل ما في الخاصية `action`.

<Note>

يمكنك أيضًا استخدام [`useTransition`](/reference/react/useTransition) للحصول على حالة الانتظار عبر `isPending`.

الفرق أن `useTransition` يمنحك الدالة `startTransition`، بينما يعمل `useOptimistic` مع أي انتقال (Transition). استخدم ما يناسب احتياج مكوّنك.

</Note>

---

### تحديث الخصائص أو الحالة تفاؤليًا {/*updating-props-or-state-optimistically*/}

يمكنك تغليف الخصائص أو الحالة بـ `useOptimistic` لتحديثها فورًا أثناء تنفيذ إجراء.

في هذا المثال، يستقبل `LikeButton` الخاصية `isLiked` ويقلبها فورًا عند النقر:

<Sandpack>

```js src/App.js
import { useState, useOptimistic, startTransition } from 'react';
import { toggleLike } from './actions.js';

export default function App() {
  const [isLiked, setIsLiked] = useState(false);
  const [optimisticIsLiked, setOptimisticIsLiked] = useOptimistic(isLiked);

  function handleClick() {
    startTransition(async () => {
      const newValue = !optimisticIsLiked
      console.log('⏳ setting optimistic state: ' + newValue);

      setOptimisticIsLiked(newValue);
      const updatedValue = await toggleLike(newValue);

      startTransition(() => {
        console.log('⏳ setting real state: ' + updatedValue );
        setIsLiked(updatedValue);
      });
    });
  }

  if (optimisticIsLiked !== isLiked) {
    console.log('✅ rendering optimistic state: ' + optimisticIsLiked);
  } else {
    console.log('✅ rendering real value: ' + optimisticIsLiked);
  }


  return (
    <button onClick={handleClick}>
      {optimisticIsLiked ? '❤️ Unlike' : '🤍 Like'}
    </button>
  );
}
```

```js src/actions.js hidden
export async function toggleLike(value) {
  return await new Promise((res) => setTimeout(() => res(value), 1000));
  // In a real app, this would update the server
}
```

```js src/index.js hidden
import React from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById('root'));
// Not using StrictMode so double render logs are not shown.
root.render(<App />);
```

</Sandpack>

عند النقر على الزر، تحدّث `setOptimisticIsLiked` الحالة المعروضة فورًا لتُظهر القلب على أنه معجَب به. وفي هذه الأثناء، تعمل `await toggleLike` في الخلفية. وعند اكتمال `await`، تحدّث `setIsLiked` في المكوّن الأب حالة `isLiked` "الحقيقية"، وتُصيَّر الحالة التفاؤلية لتطابق هذه القيمة الجديدة.

<Note>

يقرأ هذا المثال من `optimisticIsLiked` لحساب القيمة التالية. ويصلح هذا عندما لا تتغيّر الحالة الأساسية، لكن إذا كان من الممكن أن تتغيّر الحالة الأساسية أثناء بقاء الإجراء معلّقًا، فقد ترغب في استخدام دالة تحديث للحالة أو المخفِّض.

راجع [تحديث الحالة بناءً على الحالة الحالية](#updating-state-based-on-current-state) للاطلاع على مثال.

</Note>

---

### تحديث عدة قيم معًا {/*updating-multiple-values-together*/}

عندما يؤثر التحديث التفاؤلي في عدة قيم مترابطة، استخدم مخفِّضًا لتحديثها معًا. وهذا يضمن بقاء الواجهة متسقة.

هذا زر متابعة يحدّث حالة المتابعة وعدد المتابعين معًا:

<Sandpack>

```js src/App.js
import { useState, startTransition } from 'react';
import { followUser, unfollowUser } from './actions.js';
import FollowButton from './FollowButton';

export default function App() {
  const [user, setUser] = useState({
    name: 'React',
    isFollowing: false,
    followerCount: 10500
  });

  async function followAction(shouldFollow) {
    if (shouldFollow) {
      await followUser(user.name);
    } else {
      await unfollowUser(user.name);
    }
    startTransition(() => {
      setUser(current => ({
        ...current,
        isFollowing: shouldFollow,
        followerCount: current.followerCount + (shouldFollow ? 1 : -1)
      }));
    });
  }

  return <FollowButton user={user} followAction={followAction} />;
}
```

```js src/FollowButton.js active
import { useOptimistic, startTransition } from 'react';

export default function FollowButton({ user, followAction }) {
  const [optimisticState, updateOptimistic] = useOptimistic(
    { isFollowing: user.isFollowing, followerCount: user.followerCount },
    (current, isFollowing) => ({
      isFollowing,
      followerCount: current.followerCount + (isFollowing ? 1 : -1)
    })
  );

  function handleClick() {
    const newFollowState = !optimisticState.isFollowing;
    startTransition(async () => {
      updateOptimistic(newFollowState);
      await followAction(newFollowState);
    });
  }

  return (
    <div>
      <p><strong>{user.name}</strong></p>
      <p>{optimisticState.followerCount} followers</p>
      <button onClick={handleClick}>
        {optimisticState.isFollowing ? 'Unfollow' : 'Follow'}
      </button>
    </div>
  );
}
```

```js src/actions.js hidden
export async function followUser(name) {
  await new Promise((res) => setTimeout(res, 1000));
}

export async function unfollowUser(name) {
  await new Promise((res) => setTimeout(res, 1000));
}
```

</Sandpack>

يستقبل المخفِّض القيمة الجديدة لـ `isFollowing` ويحسب كلًّا من حالة المتابعة الجديدة وعدد المتابعين المحدَّث في تحديث واحد. وهذا يضمن أن يظل نص الزر والعدد متزامنين دائمًا.


<DeepDive>

#### الاختيار بين دوال التحديث والمخفِّضات {/*choosing-between-updaters-and-reducers*/}

يدعم `useOptimistic` نمطين لحساب الحالة بناءً على الحالة الحالية:

**دوال التحديث (Updater functions)** تعمل مثل [دوال التحديث في useState](/reference/react/useState#updating-state-based-on-the-previous-state). مرّر دالة إلى دالة الضبط:

```js
const [optimistic, setOptimistic] = useOptimistic(value);
setOptimistic(current => !current);
```

**المخفِّضات (Reducers)** تفصل منطق التحديث عن استدعاء دالة الضبط:

```js
const [optimistic, dispatch] = useOptimistic(value, (current, action) => {
  // Calculate next state based on current and action
});
dispatch(action);
```

**استخدم دوال التحديث** في الحسابات التي يصف فيها استدعاء دالة الضبط التحديث بشكل طبيعي. وهذا يشبه استخدام `setState(prev => ...)` مع `useState`.

**استخدم المخفِّضات** عندما تحتاج إلى تمرير بيانات إلى التحديث (مثل أي عنصر ستضيفه)، أو عند التعامل مع عدة أنواع من التحديثات بخطّاف واحد.

**لماذا نستخدم مخفِّضًا؟**

المخفِّضات ضرورية عندما يمكن أن تتغيّر الحالة الأساسية أثناء بقاء الانتقال معلّقًا. فإذا تغيّرت `todos` أثناء بقاء إضافتك معلّقة (مثلًا أضاف مستخدم آخر مهمة)، سيعيد React تشغيل المخفِّض بقيمة `todos` الجديدة لإعادة حساب ما يُعرض. وهذا يضمن إضافة مهمتك الجديدة إلى أحدث قائمة، لا إلى نسخة قديمة.

أما دالة التحديث مثل `setOptimistic(prev => [...prev, newItem])` فلن ترى إلا الحالة وقت بدء الانتقال، فتفوّتها أي تحديثات حدثت أثناء العمل غير المتزامن.

</DeepDive>

---

### الإضافة التفاؤلية إلى قائمة {/*optimistically-adding-to-a-list*/}

عندما تحتاج إلى إضافة عناصر إلى قائمة تفاؤليًا، استخدم `reducer`:

<Sandpack>

```js src/App.js
import { useState, startTransition } from 'react';
import { addTodo } from './actions.js';
import TodoList from './TodoList';

export default function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn React' }
  ]);

  async function addTodoAction(newTodo) {
    const savedTodo = await addTodo(newTodo);
    startTransition(() => {
      setTodos(todos => [...todos, savedTodo]);
    });
  }

  return <TodoList todos={todos} addTodoAction={addTodoAction} />;
}
```

```js src/TodoList.js active
import { useOptimistic, startTransition } from 'react';

export default function TodoList({ todos, addTodoAction }) {
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (currentTodos, newTodo) => [
      ...currentTodos,
      { id: newTodo.id, text: newTodo.text, pending: true }
    ]
  );

  function handleAddTodo(text) {
    const newTodo = { id: crypto.randomUUID(), text: text };
    startTransition(async () => {
      addOptimisticTodo(newTodo);
      await addTodoAction(newTodo);
    });
  }

  return (
    <div>
      <button onClick={() => handleAddTodo('New todo')}>Add Todo</button>
      <ul>
        {optimisticTodos.map(todo => (
          <li key={todo.id}>
            {todo.text} {todo.pending && "(Adding...)"}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```js src/actions.js hidden
export async function addTodo(todo) {
  await new Promise((res) => setTimeout(res, 1000));
  // In a real app, this would save to the server
  return { ...todo, pending: false };
}
```

</Sandpack>

يستقبل `reducer` قائمة المهام الحالية والمهمة الجديدة المراد إضافتها. وهذا مهم لأنه إذا تغيّرت الخاصية `todos` أثناء بقاء إضافتك معلّقة (مثلًا أضاف مستخدم آخر مهمة)، سيحدّث React حالتك التفاؤلية بإعادة تشغيل المخفِّض على القائمة المحدَّثة. وهذا يضمن إضافة مهمتك الجديدة إلى أحدث قائمة، لا إلى نسخة قديمة.

<Note>

يتضمن كل عنصر تفاؤلي العلامة `pending: true` لتتمكن من عرض حالة التحميل لكل عنصر على حدة. وعندما يردّ الخادم ويحدّث المكوّن الأب قائمة `todos` المعتمدة بالعنصر المحفوظ، تُحدَّث الحالة التفاؤلية إلى العنصر المؤكَّد دون علامة الانتظار.

</Note>

---

### التعامل مع عدة أنواع من `action` {/*handling-multiple-action-types*/}

عندما تحتاج إلى التعامل مع عدة أنواع من التحديثات التفاؤلية (مثل إضافة العناصر وإزالتها)، استخدم نمط المخفِّض مع كائنات `action`.

يوضح مثال سلة التسوق هذا كيفية التعامل مع الإضافة والإزالة بمخفِّض واحد:

<Sandpack>

```js src/App.js
import { useState, startTransition } from 'react';
import { addToCart, removeFromCart, updateQuantity } from './actions.js';
import ShoppingCart from './ShoppingCart';

export default function App() {
  const [cart, setCart] = useState([]);

  const cartActions = {
    async add(item) {
      await addToCart(item);
      startTransition(() => {
        setCart(current => {
          const exists = current.find(i => i.id === item.id);
          if (exists) {
            return current.map(i =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            );
          }
          return [...current, { ...item, quantity: 1 }];
        });
      });
    },
    async remove(id) {
      await removeFromCart(id);
      startTransition(() => {
        setCart(current => current.filter(item => item.id !== id));
      });
    },
    async updateQuantity(id, quantity) {
      await updateQuantity(id, quantity);
      startTransition(() => {
        setCart(current =>
          current.map(item =>
            item.id === id ? { ...item, quantity } : item
          )
        );
      });
    }
  };

  return <ShoppingCart cart={cart} cartActions={cartActions} />;
}
```

```js src/ShoppingCart.js active
import { useOptimistic, startTransition } from 'react';

export default function ShoppingCart({ cart, cartActions }) {
  const [optimisticCart, dispatch] = useOptimistic(
    cart,
    (currentCart, action) => {
      switch (action.type) {
        case 'add':
          const exists = currentCart.find(item => item.id === action.item.id);
          if (exists) {
            return currentCart.map(item =>
              item.id === action.item.id
                ? { ...item, quantity: item.quantity + 1, pending: true }
                : item
            );
          }
          return [...currentCart, { ...action.item, quantity: 1, pending: true }];
        case 'remove':
          return currentCart.filter(item => item.id !== action.id);
        case 'update_quantity':
          return currentCart.map(item =>
            item.id === action.id
              ? { ...item, quantity: action.quantity, pending: true }
              : item
          );
        default:
          return currentCart;
      }
    }
  );

  function handleAdd(item) {
    startTransition(async () => {
      dispatch({ type: 'add', item });
      await cartActions.add(item);
    });
  }

  function handleRemove(id) {
    startTransition(async () => {
      dispatch({ type: 'remove', id });
      await cartActions.remove(id);
    });
  }

  function handleUpdateQuantity(id, quantity) {
    startTransition(async () => {
      dispatch({ type: 'update_quantity', id, quantity });
      await cartActions.updateQuantity(id, quantity);
    });
  }

  const total = optimisticCart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div>
      <h2>Shopping Cart</h2>
      <div style={{ marginBottom: 16 }}>
        <button onClick={() => handleAdd({
          id: 1, name: 'T-Shirt', price: 25
        })}>
          Add T-Shirt ($25)
        </button>{' '}
        <button onClick={() => handleAdd({
          id: 2, name: 'Mug', price: 15
        })}>
          Add Mug ($15)
        </button>
      </div>
      {optimisticCart.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <ul>
          {optimisticCart.map(item => (
            <li key={item.id}>
              {item.name} - ${item.price} ×
              {item.quantity}
              {' '}= ${item.price * item.quantity}
              <button
                onClick={() => handleRemove(item.id)}
                style={{ marginLeft: 8 }}
              >
                Remove
              </button>
              {item.pending && ' ...'}
            </li>
          ))}
        </ul>
      )}
      <p><strong>Total: ${total}</strong></p>
    </div>
  );
}
```

```js src/actions.js hidden
export async function addToCart(item) {
  await new Promise((res) => setTimeout(res, 800));
}

export async function removeFromCart(id) {
  await new Promise((res) => setTimeout(res, 800));
}

export async function updateQuantity(id, quantity) {
  await new Promise((res) => setTimeout(res, 800));
}
```

</Sandpack>

يتعامل المخفِّض مع ثلاثة أنواع من `action` (هي `add` و`remove` و`update_quantity`) ويُرجع الحالة التفاؤلية الجديدة لكل منها. ويضبط كل `action` العلامة `pending: true` لتتمكن من عرض ردّ فعل مرئي أثناء تنفيذ [دالة الخادم (Server Function)](/reference/rsc/server-functions).

---

### الحذف التفاؤلي مع التعافي من الأخطاء {/*optimistic-delete-with-error-recovery*/}

عند حذف العناصر تفاؤليًا، ينبغي أن تتعامل مع حالة فشل الإجراء.

يوضح هذا المثال كيفية عرض رسالة خطأ عند فشل الحذف، وكيف تتراجع الواجهة تلقائيًا لتعرض العنصر مرة أخرى.

<Sandpack>

```js src/App.js
import { useState, startTransition } from 'react';
import { deleteItem } from './actions.js';
import ItemList from './ItemList';

export default function App() {
  const [items, setItems] = useState([
    { id: 1, name: 'Learn React' },
    { id: 2, name: 'Build an app' },
    { id: 3, name: 'Deploy to production' },
  ]);

  async function deleteAction(id) {
    await deleteItem(id);
    startTransition(() => {
      setItems(current => current.filter(item => item.id !== id));
    });
  }

  return <ItemList items={items} deleteAction={deleteAction} />;
}
```

```js src/ItemList.js active
import { useState, useOptimistic, startTransition } from 'react';

export default function ItemList({ items, deleteAction }) {
  const [error, setError] = useState(null);
  const [optimisticItems, removeItem] = useOptimistic(
    items,
    (currentItems, idToRemove) =>
      currentItems.map(item =>
        item.id === idToRemove
          ? { ...item, deleting: true }
          : item
      )
  );

  function handleDelete(id) {
    setError(null);
    startTransition(async () => {
      removeItem(id);
      try {
        await deleteAction(id);
      } catch (e) {
        setError(e.message);
      }
    });
  }

  return (
    <div>
      <h2>Your Items</h2>
      <ul>
        {optimisticItems.map(item => (
          <li
            key={item.id}
            style={{
              opacity: item.deleting ? 0.5 : 1,
              textDecoration: item.deleting ? 'line-through' : 'none',
              transition: 'opacity 0.2s'
            }}
          >
            {item.name}
            <button
              onClick={() => handleDelete(item.id)}
              disabled={item.deleting}
              style={{ marginLeft: 8 }}
            >
              {item.deleting ? 'Deleting...' : 'Delete'}
            </button>
          </li>
        ))}
      </ul>
      {error && (
        <p style={{ color: 'red', padding: 8, background: '#fee' }}>
          {error}
        </p>
      )}
    </div>
  );
}
```

```js src/actions.js hidden
export async function deleteItem(id) {
  await new Promise((res) => setTimeout(res, 1000));
  // Item 3 always fails to demonstrate error recovery
  if (id === 3) {
    throw new Error('Cannot delete. Permission denied.');
  }
}
```

</Sandpack>

جرّب حذف 'Deploy to production'. عندما يفشل الحذف، يعود العنصر إلى القائمة تلقائيًا.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### تظهر لي رسالة خطأ: "An optimistic state update occurred outside a Transition or Action" {/*an-optimistic-state-update-occurred-outside-a-transition-or-action*/}

قد ترى هذا الخطأ:

<ConsoleBlockMulti>

<ConsoleLogLine level="error">

An optimistic state update occurred outside a Transition or Action. To fix, move the update to an Action, or wrap with `startTransition`.

</ConsoleLogLine>

</ConsoleBlockMulti>

يجب استدعاء دالة الضبط التفاؤلية داخل `startTransition`:

```js
// 🚩 Incorrect: outside a Transition
function handleClick() {
  setOptimistic(newValue);  // Warning!
  // ...
}

// ✅ Correct: inside a Transition
function handleClick() {
  startTransition(async () => {
    setOptimistic(newValue);
    // ...
  });
}

// ✅ Also correct: inside an Action prop
function submitAction(formData) {
  setOptimistic(newValue);
  // ...
}
```

عندما تستدعي دالة الضبط خارج إجراء، ستظهر الحالة التفاؤلية لوقت قصير ثم تعود فورًا إلى القيمة الأصلية. ويحدث ذلك لأنه لا يوجد انتقال (Transition) "يحتفظ" بالحالة التفاؤلية أثناء تنفيذ إجرائك.

### تظهر لي رسالة خطأ: "Cannot update optimistic state while rendering" {/*cannot-update-optimistic-state-while-rendering*/}

قد ترى هذا الخطأ:

<ConsoleBlockMulti>

<ConsoleLogLine level="error">

Cannot update optimistic state while rendering.

</ConsoleLogLine>

</ConsoleBlockMulti>

يحدث هذا الخطأ عندما تستدعي دالة الضبط التفاؤلية أثناء مرحلة تصيير المكوّن. لا يمكنك استدعاؤها إلا من معالجات الأحداث أو التأثيرات (Effects) أو الدوال الراجعة الأخرى:

```js
// 🚩 Incorrect: calling during render
function MyComponent({ items }) {
  const [isPending, setPending] = useOptimistic(false);

  // This runs during render - not allowed!
  setPending(true);

  // ...
}

// ✅ Correct: calling inside startTransition
function MyComponent({ items }) {
  const [isPending, setPending] = useOptimistic(false);

  function handleClick() {
    startTransition(() => {
      setPending(true);
      // ...
    });
  }

  // ...
}

// ✅ Also correct: calling from an Action
function MyComponent({ items }) {
  const [isPending, setPending] = useOptimistic(false);

  function action() {
    setPending(true);
    // ...
  }

  // ...
}
```

### تعرض تحديثاتي التفاؤلية قيمًا قديمة {/*my-optimistic-updates-show-stale-values*/}

إذا بدت حالتك التفاؤلية مبنية على بيانات قديمة، ففكّر في استخدام دالة تحديث أو مخفِّض لحساب الحالة التفاؤلية بالنسبة إلى الحالة الحالية.

```js
// May show stale data if state changes during Action
const [optimistic, setOptimistic] = useOptimistic(count);
setOptimistic(5);  // Always sets to 5, even if count changed

// Better: relative updates handle state changes correctly
const [optimistic, adjust] = useOptimistic(count, (current, delta) => current + delta);
adjust(1);  // Always adds 1 to whatever the current count is
```

راجع [تحديث الحالة بناءً على الحالة الحالية](#updating-state-based-on-current-state) لمعرفة التفاصيل.

### لا أعرف ما إذا كان تحديثي التفاؤلي معلّقًا {/*i-dont-know-if-my-optimistic-update-is-pending*/}

لمعرفة ما إذا كان `useOptimistic` معلّقًا، لديك ثلاثة خيارات:

1. **افحص ما إذا كانت `optimisticValue === value`**

```js
const [optimistic, setOptimistic] = useOptimistic(value);
const isPending = optimistic !== value;
```

إذا لم تتساوَ القيمتان، فهناك انتقال (Transition) قيد التنفيذ.

2. **أضف `useTransition`**

```js
const [isPending, startTransition] = useTransition();
const [optimistic, setOptimistic] = useOptimistic(value);

//...
startTransition(() => {
  setOptimistic(state);
})
```

وبما أن `useTransition` يستخدم `useOptimistic` لحساب `isPending` في الخلفية، فهذا مكافئ للخيار 1.

3. **أضف علامة `pending` في المخفِّض**

```js
const [optimistic, addOptimistic] = useOptimistic(
  items,
  (state, newItem) => [...state, { ...newItem, isPending: true }]
);
```

وبما أن لكل عنصر تفاؤلي علامته الخاصة، يمكنك عرض حالة التحميل لكل عنصر على حدة.
