---
title: useOptimistic
---

<Intro>

الـ Hook `useOptimistic` في React يتيح لك تحديث واجهة المستخدم تحديثًا متفائلًا (optimistic).

```js
const [optimisticState, setOptimistic] = useOptimistic(value, reducer?);
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useOptimistic(value, reducer?)` {/*useoptimistic*/}

استدعِ `useOptimistic` في المستوى الأعلى من الـ component لإنشاء حالة تفاؤلية (optimistic state) لقيمة ما.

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

* `value`: القيمة التي تُرجَع عندما لا توجد Actions معلّقة.
* **اختياري** `reducer(currentState, action)`: دالة (function) الـ reducer التي تحدد كيف تُحدَّث الحالة (state) التفاؤلية. يجب أن تكون نقيّة (pure)، وأن تأخذ الحالة الحالية والـ reducer action وسيطين (argument)، وأن تُرجع الحالة التفاؤلية التالية.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useOptimistic` مصفوفة (array) تحتوي على قيمتين بالضبط:

1. `optimisticState`: الحالة (state) التفاؤلية الحالية. وتساوي `value` ما لم يكن هناك Action معلّق، وعندها تساوي الحالة التي أرجعها `reducer`، أو القيمة الممرَّرة إلى دالة الضبط (set function) إذا لم يُمرَّر `reducer`.
2. [دالة الضبط `set`](#setoptimistic) التي تتيح لك تحديث الحالة التفاؤلية إلى قيمة مختلفة داخل Action.

---

### دوال الضبط `set`، مثل `setOptimistic(optimisticState)` {/*setoptimistic*/}

تتيح لك دالة الضبط `set` التي يُرجعها `useOptimistic` تحديث الحالة (state) طوال مدة [Action](reference/react/useTransition#functions-called-in-starttransition-are-called-actions). ويمكنك تمرير الحالة التالية مباشرةً، أو دالة (function) تحسبها من الحالة السابقة:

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

* `optimisticState`: القيمة التي تريد أن تكون عليها الحالة (state) التفاؤلية خلال [Action](reference/react/useTransition#functions-called-in-starttransition-are-called-actions). وإذا مرّرت `reducer` إلى `useOptimistic`، فستُمرَّر هذه القيمة وسيطًا (argument) ثانيًا إلى الـ reducer. ويمكن أن تكون قيمة من أي نوع (type).
    * إذا مرّرت دالة (function) بوصفها `optimisticState`، فستُعامَل على أنها _updater_. يجب أن تكون نقيّة (pure)، وأن تأخذ الحالة المعلّقة وسيطًا وحيدًا لها، وأن تُرجع الحالة التفاؤلية التالية. سيضع React الـ updater في قائمة الانتظار (queue) ويعمل re-render للـ component. وفي الـ render التالي، سيحسب React الحالة التالية بتطبيق الـ updaters الموجودة في القائمة على الحالة السابقة، على نحو مشابه لـ[الـ updaters في `useState`](/reference/react/useState#setstate-parameters).

#### القيمة المُرجعة {/*setoptimistic-returns*/}

دوال الضبط `set` لا تُرجع أي قيمة.

#### محاذير {/*setoptimistic-caveats*/}

* يجب استدعاء دالة الضبط `set` داخل [Action](reference/react/useTransition#functions-called-in-starttransition-are-called-actions). فإذا استدعيت دالة الضبط (set function) خارج الـ Action، [فسيعرض React تحذيرًا](#an-optimistic-state-update-occurred-outside-a-transition-or-action) وستُعرض الحالة (state) التفاؤلية لوقت قصير.

<DeepDive>

#### كيف تعمل الحالة التفاؤلية {/*how-optimistic-state-works*/}

الـ Hook `useOptimistic` يتيح لك عرض قيمة مؤقتة أثناء تنفيذ Action:

```js
const [value, setValue] = useState('a');
const [optimistic, setOptimistic] = useOptimistic(value);

startTransition(async () => {
  setOptimistic('b');
  const newValue = await saveChanges('b');
  setValue(newValue);
});
```

عندما تُستدعى دالة الضبط (set function) داخل Action، يؤدي `useOptimistic` إلى re-render لعرض تلك الحالة (state) أثناء تنفيذ الـ Action. وفيما عدا ذلك، تُرجَع القيمة `value` الممرَّرة إلى `useOptimistic`.

تسمى هذه الحالة "تفاؤلية" لأنها تُستخدم لعرض نتيجة تنفيذ الـ Action للمستخدم فورًا، مع أن الـ Action يستغرق وقتًا فعليًا ليكتمل.

**كيف يجري التحديث**

1. **تحديث فوري**: عند استدعاء `setOptimistic('b')`، يعمل React render فورًا بالقيمة `'b'`.

2. **(اختياري) الانتظار داخل الـ Action**: إذا استخدمت `await` داخل الـ Action، يواصل React عرض `'b'`.

3. **جدولة الـ Transition**: تجدول `setValue(newValue)` تحديثًا للحالة الحقيقية.

4. **(اختياري) انتظار Suspense**: إذا عمل `newValue` suspend، يواصل React عرض `'b'`.

5. **commit في render واحد**: أخيرًا، يعمل React commit للقيمة `newValue` لكلٍّ من `value` والحالة التفاؤلية `optimistic`.

لا يوجد render إضافي "لمسح" الحالة التفاؤلية. فالحالة التفاؤلية والحالة الحقيقية تلتقيان في الـ render نفسه عند اكتمال الـ Transition.

<Note>

#### الحالة التفاؤلية مؤقتة {/*optimistic-state-is-temporary*/}

لا تُعرض الحالة التفاؤلية إلا أثناء تنفيذ Action، وفيما عدا ذلك تُعرض `value`.

فإذا أرجعت `saveChanges` القيمة `'c'`، فستكون كل من `value` و`optimistic` مساوية لـ `'c'`، لا `'b'`.

</Note>

**كيف تُحدَّد الحالة النهائية**

الوسيط (argument) `value` الممرَّر إلى `useOptimistic` هو ما يحدد ما يُعرض بعد انتهاء الـ Action. وتعتمد آلية ذلك على النمط الذي تستخدمه:

- **القيم المكتوبة مباشرةً في الشيفرة** مثل `useOptimistic(false)`: بعد الـ Action، تظل `state` تساوي `false`، فتعرض الواجهة `false`. وهذا مفيد لحالات الانتظار التي تبدأ فيها دائمًا من `false`.

- **الـ props أو الحالة (state) الممرَّرة** مثل `useOptimistic(isLiked)`: إذا حدّث الـ component الأب (parent) `isLiked` أثناء الـ Action، تُستخدم القيمة الجديدة بعد اكتمال الـ Action. وبهذه الطريقة تعكس الواجهة نتيجة الـ Action.

- **نمط الـ reducer** مثل `useOptimistic(items, fn)`: إذا تغيّرت `items` أثناء بقاء الـ Action معلّقًا، يعيد React تشغيل `reducer` بقيمة `items` الجديدة لإعادة حساب الحالة. وهذا يُبقي إضافاتك التفاؤلية فوق أحدث البيانات.

**ماذا يحدث عندما يفشل الـ Action**

إذا رمى الـ Action خطأً، ينتهي الـ Transition رغم ذلك، ويعمل React render بالقيمة الحالية لـ `value`. وبما أن الـ component الأب لا يحدّث `value` عادةً إلا عند النجاح، فإن الفشل يعني أن `value` لم تتغيّر، فتعرض الواجهة ما كانت تعرضه قبل التحديث المتفائل (optimistic). ويمكنك التقاط الخطأ لعرض رسالة للمستخدم.

</DeepDive>

---

## الاستخدام {/*usage*/}

### إضافة حالة تفاؤلية إلى component {/*adding-optimistic-state-to-a-component*/}

استدعِ `useOptimistic` في المستوى الأعلى من الـ component للتصريح بحالة (state) تفاؤلية واحدة أو أكثر.

```js [[1, 4, "age"], [1, 5, "name"], [1, 6, "todos"], [2, 4, "optimisticAge"], [2, 5, "optimisticName"], [2, 6, "optimisticTodos"], [3, 4, "setOptimisticAge"], [3, 5, "setOptimisticName"], [3, 6, "setOptimisticTodos"], [4, 6, "reducer"]]
import { useOptimistic } from 'react';

function MyComponent({age, name, todos}) {
  const [optimisticAge, setOptimisticAge] = useOptimistic(age);
  const [optimisticName, setOptimisticName] = useOptimistic(name);
  const [optimisticTodos, setOptimisticTodos] = useOptimistic(todos, reducer);
  // ...
```

يُرجع `useOptimistic` مصفوفة (array) تحتوي على عنصرين بالضبط:

1. <CodeStep step={2}>الحالة التفاؤلية</CodeStep>، وتكون في البداية مساوية لـ<CodeStep step={1}>القيمة</CodeStep> المُمرَّرة.
2. <CodeStep step={3}>دالة الضبط (set function)</CodeStep> التي تتيح لك تغيير الحالة مؤقتًا أثناء [Action](reference/react/useTransition#functions-called-in-starttransition-are-called-actions).
   * إذا مُرِّر <CodeStep step={4}>reducer</CodeStep>، فسيعمل قبل إرجاع الحالة التفاؤلية.

ولاستخدام <CodeStep step={2}>الحالة التفاؤلية</CodeStep>، استدعِ دالة الضبط `set` داخل Action.

الـ Actions هي دوال (function) تُستدعى داخل `startTransition`:

```js {3}
function onAgeChange(e) {
  startTransition(async () => {
    setOptimisticAge(42);
    const newAge = await postAge(42);
    setAge(newAge);
  });
}
```

سيعرض React الحالة التفاؤلية `42` أولًا بينما تظل `age` هي العمر الحالي. ينتظر الـ Action طلب POST، ثم يعرض React القيمة `newAge` لكلٍّ من `age` و`optimisticAge`.

راجع [كيف تعمل الحالة التفاؤلية](#how-optimistic-state-works) لنظرة أعمق.

<Note>

عند استخدام [الـ Action props](/reference/react/useTransition#exposing-action-props-from-components)، يمكنك استدعاء دالة الضبط دون `startTransition`:

```js [[3, 2, "setOptimisticName"]]
async function submitAction() {
  setOptimisticName('Taylor');
  await updateName('Taylor');
}
```

ويعمل ذلك لأن الـ Action props تُستدعى أصلًا داخل `startTransition`.

للاطلاع على مثال، راجع: [استخدام الحالة التفاؤلية في الـ Action props](#using-optimistic-state-in-action-props).

</Note>

---

### استخدام الحالة التفاؤلية في الـ Action props {/*using-optimistic-state-in-action-props*/}

داخل [الـ Action prop](/reference/react/useTransition#exposing-action-props-from-components)، يمكنك استدعاء دالة الضبط (set function) التفاؤلية مباشرةً دون `startTransition`.

يضبط هذا المثال الحالة (state) التفاؤلية داخل الـ prop `submitAction` في `<form>`:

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

في هذا المثال، عندما يرسل المستخدم النموذج، تُحدَّث `optimisticName` فورًا لتعرض `newName` بشكل متفائل (optimistic) أثناء تنفيذ الطلب (request) إلى الخادم (server). وعند اكتمال الطلب، تُعرض `name` و`optimisticName` بقيمة `updatedName` الفعلية القادمة من الاستجابة (response).

<DeepDive>

#### لماذا لا يحتاج هذا إلى `startTransition`؟ {/*why-doesnt-this-need-starttransition*/}

جرت العادة أن تُسمّى الـ props التي تُستدعى داخل `startTransition` بأسماء تحتوي على "Action".

وبما أن `submitAction` اسمها يحتوي على "Action"، فأنت تعلم أنها تُستدعى أصلًا داخل `startTransition`.

راجع [كشف الـ prop `action` من الـ components](/reference/react/useTransition#exposing-action-props-from-components) لنمط الـ Action prop.

</DeepDive>

---

### إضافة حالة تفاؤلية إلى الـ Action props {/*adding-optimistic-state-to-action-props*/}

عند إنشاء [Action prop](/reference/react/useTransition#exposing-action-props-from-components)، يمكنك إضافة `useOptimistic` لعرض ردّ فعل فوري.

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

عند النقر على الزر، تستخدم `setIsPending(true)` الحالة (state) التفاؤلية لعرض "Submitting..." فورًا وتعطيل الزر. وعند انتهاء الـ Action، تُعرض `isPending` بالقيمة `false` تلقائيًا.

يعرض هذا النمط حالة الانتظار تلقائيًا أيًّا كانت طريقة استخدام الـ prop `action` مع `Button`:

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

ستظهر حالة الانتظار حتى ينتهي كل ما في الـ prop `action`.

<Note>

يمكنك أيضًا استخدام [`useTransition`](/reference/react/useTransition) للحصول على حالة الانتظار عبر `isPending`.

الفرق أن `useTransition` يمنحك الدالة `startTransition`، بينما يعمل `useOptimistic` مع أي Transition. استخدم ما يناسب احتياج الـ component.

</Note>

---

### تحديث الـ props أو الحالة بشكل متفائل {/*updating-props-or-state-optimistically*/}

يمكنك تغليف الـ props أو الحالة (state) بـ `useOptimistic` لتحديثها فورًا أثناء تنفيذ Action.

في هذا المثال، يستقبل `LikeButton` الـ prop `isLiked` ويقلبه فورًا عند النقر:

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

عند النقر على الزر، تحدّث `setOptimisticIsLiked` الحالة المعروضة فورًا لتُظهر القلب على أنه معجَب به. وفي هذه الأثناء، تعمل `await toggleLike` في الخلفية. وعند اكتمال `await`، تحدّث `setIsLiked` في الـ component الأب (parent) حالة `isLiked` "الحقيقية"، وتُعرض الحالة التفاؤلية لتطابق هذه القيمة الجديدة.

<Note>

يقرأ هذا المثال من `optimisticIsLiked` لحساب القيمة التالية. ويصلح هذا عندما لا تتغيّر الحالة الأساسية، لكن إذا كان من الممكن أن تتغيّر الحالة الأساسية أثناء بقاء الـ Action معلّقًا، فقد ترغب في استخدام updater للحالة أو الـ reducer.

راجع [تحديث الحالة بناءً على الحالة الحالية](#updating-state-based-on-current-state) للاطلاع على مثال.

</Note>

---

### تحديث عدة قيم معًا {/*updating-multiple-values-together*/}

عندما يؤثر التحديث المتفائل (optimistic) في عدة قيم مترابطة، استخدم reducer لتحديثها معًا. وهذا يضمن بقاء الواجهة متسقة.

هذا زر متابعة يحدّث حالة (state) المتابعة وعدد المتابعين معًا:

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

يستقبل الـ reducer القيمة الجديدة لـ `isFollowing` ويحسب كلًّا من حالة المتابعة الجديدة وعدد المتابعين المحدَّث في تحديث واحد. وهذا يضمن أن يظل نص الزر والعدد متزامنين دائمًا.


<DeepDive>

#### الاختيار بين الـ updaters والـ reducers {/*choosing-between-updaters-and-reducers*/}

الـ Hook `useOptimistic` يدعم نمطين لحساب الحالة (state) بناءً على الحالة الحالية:

**الـ updaters** تعمل مثل [الـ updaters في useState](/reference/react/useState#updating-state-based-on-the-previous-state). مرّر دالة (function) إلى دالة الضبط (set function):

```js
const [optimistic, setOptimistic] = useOptimistic(value);
setOptimistic(current => !current);
```

**الـ reducers** تفصل منطق التحديث عن استدعاء دالة الضبط:

```js
const [optimistic, dispatch] = useOptimistic(value, (current, action) => {
  // Calculate next state based on current and action
});
dispatch(action);
```

**استخدم الـ updaters** في الحسابات التي يصف فيها استدعاء دالة الضبط التحديث بشكل طبيعي. وهذا يشبه استخدام `setState(prev => ...)` مع `useState`.

**استخدم الـ reducers** عندما تحتاج إلى تمرير بيانات إلى التحديث (مثل أي عنصر ستضيفه)، أو عند التعامل مع عدة أنواع من التحديثات بـ hook واحد.

**لماذا نستخدم reducer؟**

الـ reducers ضرورية عندما يمكن أن تتغيّر الحالة الأساسية أثناء بقاء الـ Transition معلّقًا. فإذا تغيّرت `todos` أثناء بقاء إضافتك معلّقة (مثلًا أضاف مستخدم آخر مهمة)، سيعيد React تشغيل الـ reducer بقيمة `todos` الجديدة لإعادة حساب ما يُعرض. وهذا يضمن إضافة مهمتك الجديدة إلى أحدث قائمة، لا إلى نسخة قديمة.

أما الـ updater مثل `setOptimistic(prev => [...prev, newItem])` فلن يرى إلا الحالة وقت بدء الـ Transition، فتفوته أي تحديثات حدثت أثناء العمل غير المتزامن (asynchronous).

</DeepDive>

---

### الإضافة التفاؤلية إلى قائمة {/*optimistically-adding-to-a-list*/}

عندما تحتاج إلى إضافة عناصر إلى قائمة بشكل متفائل (optimistic)، استخدم `reducer`:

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

يستقبل `reducer` قائمة المهام الحالية والمهمة الجديدة المراد إضافتها. وهذا مهم لأنه إذا تغيّرت الـ prop `todos` أثناء بقاء إضافتك معلّقة (مثلًا أضاف مستخدم آخر مهمة)، سيحدّث React حالتك (state) التفاؤلية بإعادة تشغيل الـ reducer على القائمة المحدَّثة. وهذا يضمن إضافة مهمتك الجديدة إلى أحدث قائمة، لا إلى نسخة قديمة.

<Note>

يتضمن كل عنصر تفاؤلي العلامة `pending: true` لتتمكن من عرض حالة التحميل لكل عنصر على حدة. وعندما يردّ الخادم (server) ويحدّث الـ component الأب (parent) قائمة `todos` المعتمدة بالعنصر المحفوظ، تُحدَّث الحالة التفاؤلية إلى العنصر المؤكَّد دون علامة الانتظار.

</Note>

---

### التعامل مع عدة أنواع من `action` {/*handling-multiple-action-types*/}

عندما تحتاج إلى التعامل مع عدة أنواع (type) من التحديثات المتفائلة (optimistic)، مثل إضافة العناصر وإزالتها، استخدم نمط الـ reducer مع كائنات (object) `action`.

يوضح مثال سلة التسوق هذا كيفية التعامل مع الإضافة والإزالة بـ reducer واحد:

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

يتعامل الـ reducer مع ثلاثة أنواع من `action` (هي `add` و`remove` و`update_quantity`) ويُرجع الحالة (state) التفاؤلية الجديدة لكل منها. ويضبط كل `action` العلامة `pending: true` لتتمكن من عرض ردّ فعل مرئي أثناء تنفيذ [Server Function](/reference/rsc/server-functions).

---

### الحذف التفاؤلي مع التعافي من الأخطاء {/*optimistic-delete-with-error-recovery*/}

عند حذف العناصر بشكل متفائل (optimistic)، ينبغي أن تتعامل مع حالة فشل الـ Action.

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

يجب استدعاء دالة الضبط (set function) التفاؤلية داخل `startTransition`:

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

عندما تستدعي دالة الضبط خارج Action، ستظهر الحالة (state) التفاؤلية لوقت قصير ثم تعود فورًا إلى القيمة الأصلية. ويحدث ذلك لأنه لا يوجد Transition "يحتفظ" بالحالة التفاؤلية أثناء تنفيذ الـ Action.

### تظهر لي رسالة خطأ: "Cannot update optimistic state while rendering" {/*cannot-update-optimistic-state-while-rendering*/}

قد ترى هذا الخطأ:

<ConsoleBlockMulti>

<ConsoleLogLine level="error">

Cannot update optimistic state while rendering.

</ConsoleLogLine>

</ConsoleBlockMulti>

يحدث هذا الخطأ عندما تستدعي دالة الضبط (set function) التفاؤلية أثناء مرحلة الـ render للـ component. لا يمكنك استدعاؤها إلا من معالجات الأحداث (event handler) أو الـ Effects أو الـ callbacks الأخرى:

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

### تعرض تحديثاتي المتفائلة قيمًا قديمة {/*my-optimistic-updates-show-stale-values*/}

إذا بدت حالتك (state) التفاؤلية مبنية على بيانات قديمة، ففكّر في استخدام updater أو reducer لحساب الحالة التفاؤلية بالنسبة إلى الحالة الحالية.

```js
// May show stale data if state changes during Action
const [optimistic, setOptimistic] = useOptimistic(count);
setOptimistic(5);  // Always sets to 5, even if count changed

// Better: relative updates handle state changes correctly
const [optimistic, adjust] = useOptimistic(count, (current, delta) => current + delta);
adjust(1);  // Always adds 1 to whatever the current count is
```

راجع [تحديث الحالة بناءً على الحالة الحالية](#updating-state-based-on-current-state) لمعرفة التفاصيل.

### لا أعرف ما إذا كان تحديثي المتفائل معلّقًا {/*i-dont-know-if-my-optimistic-update-is-pending*/}

لمعرفة ما إذا كان `useOptimistic` معلّقًا، لديك ثلاثة خيارات:

1. **افحص ما إذا كانت `optimisticValue === value`**

```js
const [optimistic, setOptimistic] = useOptimistic(value);
const isPending = optimistic !== value;
```

إذا لم تتساوَ القيمتان، فهناك Transition قيد التنفيذ.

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

3. **أضف علامة `pending` في الـ reducer**

```js
const [optimistic, addOptimistic] = useOptimistic(
  items,
  (state, newItem) => [...state, { ...newItem, isPending: true }]
);
```

وبما أن لكل عنصر تفاؤلي علامته الخاصة، يمكنك عرض حالة (state) التحميل لكل عنصر على حدة.
