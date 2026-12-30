---
title: 'التعامل مع الـ DOM باستخدام الـ refs'
---

<Intro>

يحدّث React الـ[DOM](https://developer.mozilla.org/docs/Web/API/Document_Object_Model/Introduction) تلقائيًا ليطابق ناتج الـ render لديك، لذا لن تحتاج الـ components لديك كثيرًا إلى التعامل معه مباشرةً. لكنك قد تحتاج أحيانًا إلى الوصول إلى عناصر (element) DOM التي يديرها React، مثلًا لنقل التركيز إلى عقدة (node) أو التمرير إليها أو قياس حجمها وموضعها. لا توجد طريقة مدمجة في React للقيام بهذه الأمور، لذا ستحتاج إلى *ref* لعقدة DOM.

</Intro>

<YouWillLearn>

- كيف تصل إلى عقدة DOM يديرها React باستخدام السمة `ref`
- ما علاقة سمة JSX المسماة `ref` بالـ Hook `useRef`
- كيف تصل إلى عقدة DOM تابعة لـ component آخر
- في أي الحالات يكون تعديل الـ DOM الذي يديره React آمنًا

</YouWillLearn>

## الحصول على ref إلى العقدة {/*getting-a-ref-to-the-node*/}

للوصول إلى عقدة DOM (DOM node) يديرها React، استورد أولًا الـ Hook `useRef`:

```js
import { useRef } from 'react';
```

ثم استخدمه لتعريف ref داخل الـ component:

```js
const myRef = useRef(null);
```

وأخيرًا، مرّر الـ ref كسمة (attribute) `ref` إلى وسم JSX الذي تريد الحصول على عقدة DOM الخاصة به:

```js
<div ref={myRef}>
```

يُرجع الـ Hook `useRef` كائنًا (object) له خاصية (property) واحدة تسمى `current`. في البداية ستكون `myRef.current` تساوي `null`. وعندما ينشئ React عقدة DOM لهذا العنصر `<div>`، سيضع React إشارة إلى هذه العقدة في `myRef.current`. يمكنك بعد ذلك الوصول إلى عقدة DOM هذه من [معالجات الأحداث (event handler)](/learn/responding-to-events) واستخدام [الـ APIs الخاصة بالمتصفح](https://developer.mozilla.org/docs/Web/API/Element) المدمجة المعرَّفة عليها.

```js
// You can use any browser APIs, for example:
myRef.current.scrollIntoView();
```

### مثال: نقل التركيز إلى حقل نصي {/*example-focusing-a-text-input*/}

في هذا المثال، يؤدي النقر على الزر إلى نقل التركيز إلى حقل الإدخال:

<Sandpack>

```js
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

</Sandpack>

لتنفيذ ذلك:

1. عرّف `inputRef` باستخدام الـ Hook `useRef`.
2. مرّره بالشكل `<input ref={inputRef}>`. يخبر هذا React بأن **يضع عقدة DOM (DOM node) الخاصة بهذا `<input>` في `inputRef.current`.**
3. في الدالة `handleClick`، اقرأ عقدة DOM الخاصة بحقل الإدخال من `inputRef.current` واستدعِ عليها [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) بالشكل `inputRef.current.focus()`.
4. مرّر معالج الحدث (event handler) `handleClick` إلى `<button>` عبر `onClick`.

مع أن التعامل مع الـ DOM هو أكثر استخدامات الـ refs شيوعًا، فإن الـ Hook `useRef` يمكن استخدامه لتخزين أشياء أخرى خارج React، مثل معرّفات المؤقتات. وكما هو الحال مع الحالة (state)، تبقى الـ refs بين عمليات الـ render. الـ refs أشبه بمتغيرات الحالة (state variable) التي لا تتسبب في re-render عند تغييرها. اقرأ عن الـ refs في [الإشارة إلى القيم باستخدام الـ refs.](/learn/referencing-values-with-refs)

### مثال: التمرير إلى عنصر {/*example-scrolling-to-an-element*/}

يمكن أن يكون في الـ component الواحد أكثر من ref. في هذا المثال، هناك شريط عرض دوّار (carousel) من ثلاث صور. يوسّط كل زر صورةً باستدعاء [`scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView) الخاصة بالمتصفح على عقدة DOM (DOM node) المقابلة:

<Sandpack>

```js
import { useRef } from 'react';

export default function CatFriends() {
  const firstCatRef = useRef(null);
  const secondCatRef = useRef(null);
  const thirdCatRef = useRef(null);

  function handleScrollToFirstCat() {
    firstCatRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  function handleScrollToSecondCat() {
    secondCatRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  function handleScrollToThirdCat() {
    thirdCatRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  return (
    <>
      <nav>
        <button onClick={handleScrollToFirstCat}>
          Neo
        </button>
        <button onClick={handleScrollToSecondCat}>
          Millie
        </button>
        <button onClick={handleScrollToThirdCat}>
          Bella
        </button>
      </nav>
      <div>
        <ul>
          <li>
            <img
              src="https://placecats.com/neo/300/200"
              alt="Neo"
              ref={firstCatRef}
            />
          </li>
          <li>
            <img
              src="https://placecats.com/millie/200/200"
              alt="Millie"
              ref={secondCatRef}
            />
          </li>
          <li>
            <img
              src="https://placecats.com/bella/199/200"
              alt="Bella"
              ref={thirdCatRef}
            />
          </li>
        </ul>
      </div>
    </>
  );
}
```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

</Sandpack>

<DeepDive>

#### كيف تدير قائمة من الـ refs باستخدام ref callback {/*how-to-manage-a-list-of-refs-using-a-ref-callback*/}

في الأمثلة أعلاه، عدد الـ refs محدد مسبقًا. لكنك قد تحتاج أحيانًا إلى ref لكل عنصر (element) في قائمة، دون أن تعرف كم سيكون عددها. شيء كهذا **لن يعمل**:

```js
<ul>
  {items.map((item) => {
    // Doesn't work!
    const ref = useRef(null);
    return <li ref={ref} />;
  })}
</ul>
```

والسبب أن **الـ Hooks يجب ألا تُستدعى إلا في المستوى الأعلى من الـ component.** لا يمكنك استدعاء `useRef` داخل حلقة أو شرط أو داخل استدعاء `map()`.

من الطرق الممكنة للالتفاف على ذلك أن تحصل على ref واحد إلى العنصر الأب (parent)، ثم تستخدم وسائل التعامل مع الـ DOM مثل [`querySelectorAll`](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelectorAll) لـ«إيجاد» عقد DOM الأبناء (child node) منه. لكن هذا هشّ وقد يتعطل إذا تغيّرت بنية الـ DOM لديك.

وهناك حل آخر هو **تمرير دالة (function) إلى السمة `ref`.** يُسمى هذا [`ref` callback.](/reference/react-dom/components/common#ref-callback) سيستدعي React الـ ref callback لديك ويمرر إليها عقدة DOM عندما يحين وقت ضبط الـ ref، ويستدعي دالة التنظيف (cleanup) التي يُرجعها الـ callback عندما يحين وقت مسحه. يتيح لك هذا الاحتفاظ بمصفوفة (array) خاصة بك أو [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)، والوصول إلى أي ref عبر فهرسه أو معرّف من نوع ما.

يوضح هذا المثال كيف يمكنك استخدام هذا الأسلوب للتمرير إلى أي عقدة في قائمة طويلة:

<Sandpack>

```js
import { useRef, useState } from "react";

export default function CatFriends() {
  const itemsRef = useRef(null);
  const [catList, setCatList] = useState(setupCatList);

  function scrollToCat(cat) {
    const map = getMap();
    const node = map.get(cat);
    node.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  function getMap() {
    if (!itemsRef.current) {
      // Initialize the Map on first usage.
      itemsRef.current = new Map();
    }
    return itemsRef.current;
  }

  return (
    <>
      <nav>
        <button onClick={() => scrollToCat(catList[0])}>Neo</button>
        <button onClick={() => scrollToCat(catList[5])}>Millie</button>
        <button onClick={() => scrollToCat(catList[8])}>Bella</button>
      </nav>
      <div>
        <ul>
          {catList.map((cat) => (
            <li
              key={cat.id}
              ref={(node) => {
                const map = getMap();
                map.set(cat, node);

                return () => {
                  map.delete(cat);
                };
              }}
            >
              <img src={cat.imageUrl} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function setupCatList() {
  const catCount = 10;
  const catList = new Array(catCount)
  for (let i = 0; i < catCount; i++) {
    let imageUrl = '';
    if (i < 5) {
      imageUrl = "https://placecats.com/neo/320/240";
    } else if (i < 8) {
      imageUrl = "https://placecats.com/millie/320/240";
    } else {
      imageUrl = "https://placecats.com/bella/320/240";
    }
    catList[i] = {
      id: i,
      imageUrl,
    };
  }
  return catList;
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

</Sandpack>

في هذا المثال، لا يحمل `itemsRef` عقدة DOM واحدة. بل يحمل [Map](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Map) من معرّف العنصر إلى عقدة DOM. ([يمكن للـ refs أن تحمل أي قيم!](/learn/referencing-values-with-refs)) ويتولى [الـ `ref` callback](/reference/react-dom/components/common#ref-callback) في كل عنصر من عناصر القائمة تحديث الـ Map:

```js
<li
  key={cat.id}
  ref={node => {
    const map = getMap();
    // Add to the Map
    map.set(cat, node);

    return () => {
      // Remove from the Map
      map.delete(cat);
    };
  }}
>
```

يتيح لك هذا قراءة عقد DOM الفردية من الـ Map لاحقًا.

<Note>

عند تفعيل الـ Strict Mode، ستعمل الـ ref callbacks مرتين أثناء التطوير.

اقرأ المزيد عن [كيف يساعد ذلك في اكتشاف الأخطاء](/reference/react/StrictMode#fixing-bugs-found-by-re-running-ref-callbacks-in-development) في الـ ref callbacks.

</Note>

</DeepDive>

## الوصول إلى عقد DOM التابعة لـ component آخر {/*accessing-another-components-dom-nodes*/}

<Pitfall>
الـ refs مخرج طوارئ (escape hatch). التعامل يدويًا مع عقد DOM (DOM node) التابعة لـ component _آخر_ قد يجعل شيفرتك هشّة.
</Pitfall>

يمكنك تمرير الـ refs من component أب (parent) إلى components ابنة (child) [تمامًا مثل أي prop آخر](/learn/passing-props-to-a-component).

```js {3-4,9}
import { useRef } from 'react';

function MyInput({ ref }) {
  return <input ref={ref} />;
}

function MyForm() {
  const inputRef = useRef(null);
  return <MyInput ref={inputRef} />
}
```

في المثال أعلاه، يُنشأ ref في الـ component الأب `MyForm` ويُمرَّر إلى الـ component الابن `MyInput`. ثم يمرر `MyInput` الـ ref إلى `<input>`. ولأن `<input>` [component مدمج](/reference/react-dom/components/common)، يضبط React الخاصية `.current` للـ ref على عنصر DOM (DOM element) الخاص بـ`<input>`.

الآن يشير `inputRef` الذي أُنشئ في `MyForm` إلى عنصر DOM الخاص بـ`<input>` الذي يُرجعه `MyInput`. ويمكن لمعالج نقر مُنشأ في `MyForm` أن يصل إلى `inputRef` ويستدعي `focus()` لنقل التركيز إلى `<input>`.

<Sandpack>

```js
import { useRef } from 'react';

function MyInput({ ref }) {
  return <input ref={ref} />;
}

export default function MyForm() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <MyInput ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

</Sandpack>

<DeepDive>

#### إتاحة جزء من الـ API باستخدام مقبض أمري {/*exposing-a-subset-of-the-api-with-an-imperative-handle*/}

في المثال أعلاه، يُمرَّر الـ ref الذي استلمه `MyInput` إلى عنصر (element) DOM الأصلي لحقل الإدخال. يتيح هذا للـ component الأب (parent) استدعاء `focus()` عليه. لكنه يتيح للـ component الأب أيضًا فعل أشياء أخرى، مثل تغيير أنماط CSS الخاصة به. وفي حالات غير شائعة، قد ترغب في تقييد الوظائف المتاحة. يمكنك فعل ذلك باستخدام [`useImperativeHandle`](/reference/react/useImperativeHandle):

<Sandpack>

```js
import { useRef, useImperativeHandle } from "react";

function MyInput({ ref }) {
  const realInputRef = useRef(null);
  useImperativeHandle(ref, () => ({
    // Only expose focus and nothing else
    focus() {
      realInputRef.current.focus();
    },
  }));
  return <input ref={realInputRef} />;
};

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <MyInput ref={inputRef} />
      <button onClick={handleClick}>Focus the input</button>
    </>
  );
}
```

</Sandpack>

هنا، يحمل `realInputRef` داخل `MyInput` عقدة DOM (DOM node) الفعلية لحقل الإدخال. لكن [`useImperativeHandle`](/reference/react/useImperativeHandle) يوجّه React إلى أن يوفّر كائنًا (object) خاصًا من صنعك كقيمة للـ ref في الـ component الأب. لذلك لن يحتوي `inputRef.current` داخل الـ component `Form` إلا على الدالة `focus`. وفي هذه الحالة، «مقبض» الـ ref ليس عقدة DOM، بل الكائن المخصص الذي تنشئه داخل استدعاء [`useImperativeHandle`](/reference/react/useImperativeHandle).

</DeepDive>

## متى يربط React الـ refs {/*when-react-attaches-the-refs*/}

في React، ينقسم كل تحديث إلى [مرحلتين](/learn/render-and-commit#step-3-react-commits-changes-to-the-dom):

* أثناء الـ **render،** يستدعي React الـ components لمعرفة ما ينبغي أن يظهر على الشاشة.
* أثناء الـ **commit،** يطبّق React التغييرات على الـ DOM.

عمومًا، [لا ينبغي](/learn/referencing-values-with-refs#best-practices-for-refs) أن تصل إلى الـ refs أثناء الـ render. وينطبق هذا على الـ refs التي تحمل عقد DOM (DOM node) أيضًا. ففي الـ render الأول لم تُنشأ عقد DOM بعد، لذا ستكون `ref.current` تساوي `null`. وأثناء عمل render للتحديثات، لم تُحدَّث عقد DOM بعد. لذا فالوقت ما زال مبكرًا جدًا لقراءتها.

يضبط React قيمة `ref.current` أثناء الـ commit. قبل تحديث الـ DOM، يضبط React قيم `ref.current` المتأثرة على `null`. وبعد تحديث الـ DOM، يضبطها فورًا على عقد DOM المقابلة.

**عادةً، ستصل إلى الـ refs من معالجات الأحداث (event handler).** وإذا أردت فعل شيء بـ ref لكن لا يوجد حدث معين تفعله فيه، فقد تحتاج إلى Effect. سنناقش الـ Effects في الصفحات التالية.

<DeepDive>

#### تنفيذ تحديثات الحالة بشكل متزامن باستخدام flushSync {/*flushing-state-updates-synchronously-with-flush-sync*/}

تأمل شيفرة كهذه، تضيف مهمة جديدة وتمرر الشاشة إلى آخر ابن (child) في القائمة. لاحظ كيف أنها، لسبب ما، تمرر دائمًا إلى المهمة التي كانت *قبل* آخر مهمة أُضيفت مباشرةً:

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function TodoList() {
  const listRef = useRef(null);
  const [text, setText] = useState('');
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAdd() {
    const newTodo = { id: nextId++, text: text };
    setText('');
    setTodos([ ...todos, newTodo]);
    listRef.current.lastChild.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }

  return (
    <>
      <button onClick={handleAdd}>
        Add
      </button>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <ul ref={listRef}>
        {todos.map(todo => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </>
  );
}

let nextId = 0;
let initialTodos = [];
for (let i = 0; i < 20; i++) {
  initialTodos.push({
    id: nextId++,
    text: 'Todo #' + (i + 1)
  });
}
```

</Sandpack>

تكمن المشكلة في هذين السطرين:

```js
setTodos([ ...todos, newTodo]);
listRef.current.lastChild.scrollIntoView();
```

في React، [تُوضع تحديثات الحالة (state) في قائمة الانتظار (queue).](/learn/queueing-a-series-of-state-updates) وهذا ما تريده عادةً. لكنه هنا يسبب مشكلة لأن `setTodos` لا يحدّث DOM فورًا. لذا عندما تمرر القائمة إلى آخر عنصر (element) فيها، لا تكون المهمة قد أُضيفت بعد. ولهذا يكون التمرير دائمًا «متأخرًا» بعنصر واحد.

لإصلاح هذه المشكلة، يمكنك إجبار React على تحديث الـ DOM («تفريغه» flush) بشكل متزامن (synchronous). لفعل ذلك، استورد `flushSync` من `react-dom` و**غلّف تحديث الحالة** باستدعاء `flushSync`:

```js
flushSync(() => {
  setTodos([ ...todos, newTodo]);
});
listRef.current.lastChild.scrollIntoView();
```

سيوجّه هذا React إلى تحديث الـ DOM بشكل متزامن مباشرةً بعد تنفيذ الشيفرة المغلَّفة بـ`flushSync`. ونتيجة لذلك، ستكون آخر مهمة موجودة في الـ DOM بالفعل عندما تحاول التمرير إليها:

<Sandpack>

```js
import { useState, useRef } from 'react';
import { flushSync } from 'react-dom';

export default function TodoList() {
  const listRef = useRef(null);
  const [text, setText] = useState('');
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAdd() {
    const newTodo = { id: nextId++, text: text };
    flushSync(() => {
      setText('');
      setTodos([ ...todos, newTodo]);
    });
    listRef.current.lastChild.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }

  return (
    <>
      <button onClick={handleAdd}>
        Add
      </button>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <ul ref={listRef}>
        {todos.map(todo => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </>
  );
}

let nextId = 0;
let initialTodos = [];
for (let i = 0; i < 20; i++) {
  initialTodos.push({
    id: nextId++,
    text: 'Todo #' + (i + 1)
  });
}
```

</Sandpack>

</DeepDive>

## أفضل الممارسات للتعامل مع الـ DOM باستخدام الـ refs {/*best-practices-for-dom-manipulation-with-refs*/}

الـ refs مخرج طوارئ. لا تستخدمها إلا عندما تضطر إلى «الخروج من React». ومن الأمثلة الشائعة على ذلك إدارة التركيز، أو موضع التمرير، أو استدعاء الـ APIs الخاصة بالمتصفح التي لا يوفرها React.

إذا التزمت بإجراءات غير هدّامة مثل نقل التركيز والتمرير، فلن تواجه أي مشكلات. لكن إذا حاولت **تعديل** DOM يدويًا، فقد تخاطر بالتعارض مع التغييرات التي يجريها React.

لتوضيح هذه المشكلة، يتضمن هذا المثال رسالة ترحيب وزرين. يبدّل الزر الأول ظهورها باستخدام [العرض الشرطي (conditional rendering)](/learn/conditional-rendering) و[الحالة (state)](/learn/state-a-components-memory)، كما تفعل عادةً في React. ويستخدم الزر الثاني [الـ DOM API `remove()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/remove) لإزالتها بالقوة من الـ DOM خارج سيطرة React.

جرّب الضغط على "Toggle with setState" عدة مرات. يجب أن تختفي الرسالة وتظهر من جديد. ثم اضغط على "Remove from the DOM". سيؤدي هذا إلى إزالتها بالقوة. وأخيرًا، اضغط على "Toggle with setState":

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Counter() {
  const [show, setShow] = useState(true);
  const ref = useRef(null);

  return (
    <div>
      <button
        onClick={() => {
          setShow(!show);
        }}>
        Toggle with setState
      </button>
      <button
        onClick={() => {
          ref.current.remove();
        }}>
        Remove from the DOM
      </button>
      {show && <p ref={ref}>Hello world</p>}
    </div>
  );
}
```

```css
p,
button {
  display: block;
  margin: 10px;
}
```

</Sandpack>

بعد أن تزيل عنصر DOM (DOM element) يدويًا، فإن محاولة استخدام `setState` لإظهاره مرة أخرى ستؤدي إلى تعطل. والسبب أنك غيّرت الـ DOM، ولا يعرف React كيف يواصل إدارته بشكل صحيح.

**تجنب تغيير عقد DOM (DOM node) التي يديرها React.** فتعديل العناصر (element) التي يديرها React، أو إضافة أبناء (child) إليها، أو إزالة أبناء منها، قد يؤدي إلى نتائج بصرية غير متسقة أو إلى تعطل كما في المثال أعلاه.

لكن هذا لا يعني أن ذلك ممنوع تمامًا، بل يتطلب الحذر. **يمكنك تعديل أجزاء من الـ DOM بأمان إذا لم يكن لدى React _أي سبب_ لتحديثها.** فمثلًا، إذا كان عنصر `<div>` ما فارغًا دائمًا في JSX، فلن يكون لدى React سبب للمساس بقائمة أبنائه. لذلك من الآمن إضافة عناصر إليه أو إزالتها منه يدويًا.

<Recap>

- الـ refs مفهوم عام، لكنك ستستخدمها في الغالب لحمل عناصر DOM.
- تخبر React بأن يضع عقدة DOM في `myRef.current` بتمرير `<div ref={myRef}>`.
- عادةً، ستستخدم الـ refs لإجراءات غير هدّامة مثل نقل التركيز أو التمرير أو قياس عناصر DOM.
- لا يتيح الـ component عقد DOM الخاصة به افتراضيًا. ويمكنك اختيار إتاحة عقدة DOM باستخدام الـ prop `ref`.
- تجنب تغيير عقد DOM التي يديرها React.
- إذا عدّلت عقد DOM التي يديرها React، فعدّل الأجزاء التي ليس لدى React سبب لتحديثها.

</Recap>

<Challenges>

#### تشغيل الفيديو وإيقافه مؤقتًا {/*play-and-pause-the-video*/}

في هذا المثال، يبدّل الزر متغير حالة (state variable) للتنقل بين حالتي التشغيل والإيقاف المؤقت. لكن لتشغيل الفيديو أو إيقافه مؤقتًا فعليًا، لا يكفي تبديل الحالة. تحتاج أيضًا إلى استدعاء [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) و[`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) على عنصر DOM (DOM element) الخاص بـ`<video>`. أضف ref إليه، واجعل الزر يعمل.

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);

  function handleClick() {
    const nextIsPlaying = !isPlaying;
    setIsPlaying(nextIsPlaying);
  }

  return (
    <>
      <button onClick={handleClick}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <video width="250">
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
      </video>
    </>
  )
}
```

```css
button { display: block; margin-bottom: 20px; }
```

</Sandpack>

وكتحدٍّ إضافي، أبقِ الزر "Play" متزامنًا مع حالة تشغيل الفيديو حتى لو نقر المستخدم بزر الفأرة الأيمن على الفيديو وشغّله باستخدام عناصر التحكم المدمجة في المتصفح. قد ترغب في الاستماع إلى `onPlay` و`onPause` على الفيديو لفعل ذلك.

<Solution>

عرّف ref وضعه على عنصر `<video>`. ثم استدعِ `ref.current.play()` و`ref.current.pause()` في معالج الحدث (event handler) بحسب الحالة التالية.

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ref = useRef(null);

  function handleClick() {
    const nextIsPlaying = !isPlaying;
    setIsPlaying(nextIsPlaying);

    if (nextIsPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }

  return (
    <>
      <button onClick={handleClick}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <video
        width="250"
        ref={ref}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
      </video>
    </>
  )
}
```

```css
button { display: block; margin-bottom: 20px; }
```

</Sandpack>

للتعامل مع عناصر التحكم المدمجة في المتصفح، يمكنك إضافة معالجَي `onPlay` و`onPause` إلى عنصر `<video>` واستدعاء `setIsPlaying` منهما. وبهذه الطريقة، إذا شغّل المستخدم الفيديو باستخدام عناصر تحكم المتصفح، ستتكيف الحالة وفقًا لذلك.

</Solution>

#### نقل التركيز إلى حقل البحث {/*focus-the-search-field*/}

اجعل النقر على الزر "Search" ينقل التركيز إلى الحقل.

<Sandpack>

```js
export default function Page() {
  return (
    <>
      <nav>
        <button>Search</button>
      </nav>
      <input
        placeholder="Looking for something?"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

</Sandpack>

<Solution>

أضف ref إلى حقل الإدخال، واستدعِ `focus()` على عقدة DOM (DOM node) لنقل التركيز إليها:

<Sandpack>

```js
import { useRef } from 'react';

export default function Page() {
  const inputRef = useRef(null);
  return (
    <>
      <nav>
        <button onClick={() => {
          inputRef.current.focus();
        }}>
          Search
        </button>
      </nav>
      <input
        ref={inputRef}
        placeholder="Looking for something?"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

</Sandpack>

</Solution>

#### التمرير في شريط عرض الصور {/*scrolling-an-image-carousel*/}

يحتوي شريط عرض الصور هذا على زر "Next" يبدّل الصورة النشطة. اجعل المعرض يمرر أفقيًا إلى الصورة النشطة عند النقر. ستحتاج إلى استدعاء [`scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView) على عقدة DOM (DOM node) الخاصة بالصورة النشطة:

```js
node.scrollIntoView({
  behavior: 'smooth',
  block: 'nearest',
  inline: 'center'
});
```

<Hint>

لا تحتاج إلى ref لكل صورة في هذا التمرين. يكفي أن يكون لديك ref إلى الصورة النشطة حاليًا، أو إلى القائمة نفسها. استخدم `flushSync` للتأكد من تحديث الـ DOM *قبل* أن تمرر.

</Hint>

<Sandpack>

```js
import { useState } from 'react';

export default function CatFriends() {
  const [index, setIndex] = useState(0);
  return (
    <>
      <nav>
        <button onClick={() => {
          if (index < catList.length - 1) {
            setIndex(index + 1);
          } else {
            setIndex(0);
          }
        }}>
          Next
        </button>
      </nav>
      <div>
        <ul>
          {catList.map((cat, i) => (
            <li key={cat.id}>
              <img
                className={
                  index === i ?
                    'active' :
                    ''
                }
                src={cat.imageUrl}
                alt={'Cat #' + cat.id}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

const catCount = 10;
const catList = new Array(catCount);
for (let i = 0; i < catCount; i++) {
  const bucket = Math.floor(Math.random() * catCount) % 2;
  let imageUrl = '';
  switch (bucket) {
    case 0: {
      imageUrl = "https://placecats.com/neo/250/200";
      break;
    }
    case 1: {
      imageUrl = "https://placecats.com/millie/250/200";
      break;
    }
    case 2:
    default: {
      imageUrl = "https://placecats.com/bella/250/200";
      break;
    }
  }
  catList[i] = {
    id: i,
    imageUrl,
  };
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}

img {
  padding: 10px;
  margin: -10px;
  transition: background 0.2s linear;
}

.active {
  background: rgba(0, 100, 150, 0.4);
}
```

</Sandpack>

<Solution>

يمكنك تعريف `selectedRef`، ثم تمريره بشكل شرطي إلى الصورة الحالية فقط:

```js
<li ref={index === i ? selectedRef : null}>
```

عندما تكون `index === i`، أي أن الصورة هي المحددة، سيستلم العنصر `<li>` الـ ref `selectedRef`. وسيضمن React أن `selectedRef.current` يشير دائمًا إلى عقدة DOM الصحيحة.

لاحظ أن استدعاء `flushSync` ضروري لإجبار React على تحديث الـ DOM قبل التمرير. وإلا فسيشير `selectedRef.current` دائمًا إلى العنصر المحدد سابقًا.

<Sandpack>

```js
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export default function CatFriends() {
  const selectedRef = useRef(null);
  const [index, setIndex] = useState(0);

  return (
    <>
      <nav>
        <button onClick={() => {
          flushSync(() => {
            if (index < catList.length - 1) {
              setIndex(index + 1);
            } else {
              setIndex(0);
            }
          });
          selectedRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
          });
        }}>
          Next
        </button>
      </nav>
      <div>
        <ul>
          {catList.map((cat, i) => (
            <li
              key={cat.id}
              ref={index === i ?
                selectedRef :
                null
              }
            >
              <img
                className={
                  index === i ?
                    'active'
                    : ''
                }
                src={cat.imageUrl}
                alt={'Cat #' + cat.id}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

const catCount = 10;
const catList = new Array(catCount);
for (let i = 0; i < catCount; i++) {
  const bucket = Math.floor(Math.random() * catCount) % 2;
  let imageUrl = '';
  switch (bucket) {
    case 0: {
      imageUrl = "https://placecats.com/neo/250/200";
      break;
    }
    case 1: {
      imageUrl = "https://placecats.com/millie/250/200";
      break;
    }
    case 2:
    default: {
      imageUrl = "https://placecats.com/bella/250/200";
      break;
    }
  }
  catList[i] = {
    id: i,
    imageUrl,
  };
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}

img {
  padding: 10px;
  margin: -10px;
  transition: background 0.2s linear;
}

.active {
  background: rgba(0, 100, 150, 0.4);
}
```

</Sandpack>

</Solution>

#### نقل التركيز إلى حقل البحث مع components منفصلة {/*focus-the-search-field-with-separate-components*/}

اجعل النقر على الزر "Search" ينقل التركيز إلى الحقل. لاحظ أن كل component معرَّف في ملف منفصل ولا ينبغي نقله منه. كيف تربط بينها؟

<Hint>

ستحتاج إلى تمرير `ref` كـ prop لتختار إتاحة عقدة DOM (DOM node) من الـ component الخاص بك مثل `SearchInput`.

</Hint>

<Sandpack>

```js src/App.js
import SearchButton from './SearchButton.js';
import SearchInput from './SearchInput.js';

export default function Page() {
  return (
    <>
      <nav>
        <SearchButton />
      </nav>
      <SearchInput />
    </>
  );
}
```

```js src/SearchButton.js
export default function SearchButton() {
  return (
    <button>
      Search
    </button>
  );
}
```

```js src/SearchInput.js
export default function SearchInput() {
  return (
    <input
      placeholder="Looking for something?"
    />
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

</Sandpack>

<Solution>

ستحتاج إلى إضافة الـ prop `onClick` إلى `SearchButton`، وجعل `SearchButton` يمررها إلى `<button>` الخاص بالمتصفح. وستمرر أيضًا ref إلى `<SearchInput>`، الذي سيعيد توجيهه إلى `<input>` الحقيقي فيمتلئ الـ ref بعقدته. وأخيرًا، في معالج النقر، ستستدعي `focus` على عقدة DOM المخزَّنة داخل ذلك الـ ref.

<Sandpack>

```js src/App.js
import { useRef } from 'react';
import SearchButton from './SearchButton.js';
import SearchInput from './SearchInput.js';

export default function Page() {
  const inputRef = useRef(null);
  return (
    <>
      <nav>
        <SearchButton onClick={() => {
          inputRef.current.focus();
        }} />
      </nav>
      <SearchInput ref={inputRef} />
    </>
  );
}
```

```js src/SearchButton.js
export default function SearchButton({ onClick }) {
  return (
    <button onClick={onClick}>
      Search
    </button>
  );
}
```

```js src/SearchInput.js
export default function SearchInput({ ref }) {
  return (
    <input
      ref={ref}
      placeholder="Looking for something?"
    />
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

</Sandpack>

</Solution>

</Challenges>
