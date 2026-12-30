---
title: createRef
---

<Pitfall>

يُستخدم `createRef` في الغالب مع [الـ class components.](/reference/react/Component) أما الـ function components فتعتمد عادةً على [`useRef`](/reference/react/useRef) بدلًا منه.

</Pitfall>

<Intro>

ينشئ `createRef` كائن (object) [ref](/learn/referencing-values-with-refs) يمكنه أن يحتوي على أي قيمة.

```js
class MyInput extends Component {
  inputRef = createRef();
  // ...
}
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `createRef()` {/*createref*/}

استدعِ `createRef` لتعريف [ref](/learn/referencing-values-with-refs) داخل [الـ class component.](/reference/react/Component)

```js
import { createRef, Component } from 'react';

class MyComponent extends Component {
  intervalRef = createRef();
  inputRef = createRef();
  // ...
```

[اطّلع على المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

لا يأخذ `createRef` أي معاملات (parameter).

#### القيمة المُرجعة {/*returns*/}

يُرجع `createRef` كائنًا (object) له خاصية (property) واحدة:

* `current`: تكون قيمتها في البداية `null`. يمكنك لاحقًا ضبطها على شيء آخر. وإذا مرّرت كائن الـ ref إلى React بوصفه السمة `ref` لعقدة (node) JSX، فسيضبط React خاصيته `current`.

#### محاذير {/*caveats*/}

* يُرجع `createRef` دائمًا كائنًا (object) *مختلفًا*. وهو يعادل كتابة `{ current: null }` بنفسك.
* في الـ function component، ربما تريد استخدام [`useRef`](/reference/react/useRef) بدلًا منه، فهو يُرجع دائمًا الكائن نفسه.
* الشيفرة `const ref = useRef()` تعادل `const [ref, _] = useState(() => createRef(null))`.

---

## الاستخدام {/*usage*/}

### تعريف ref في الـ class component {/*declaring-a-ref-in-a-class-component*/}

لتعريف ref داخل [الـ class component،](/reference/react/Component) استدعِ `createRef` وأسند نتيجته إلى حقل في الصنف (class):

```js {4}
import { Component, createRef } from 'react';

class Form extends Component {
  inputRef = createRef();

  // ...
}
```

إذا مرّرت الآن `ref={this.inputRef}` إلى عنصر `<input>` في JSX، فسيملأ React الخاصية `this.inputRef.current` بعقدة DOM (DOM node) الخاصة بحقل الإدخال. فمثلًا، إليك طريقة بناء زر ينقل التركيز إلى حقل الإدخال:

<Sandpack>

```js
import { Component, createRef } from 'react';

export default class Form extends Component {
  inputRef = createRef();

  handleClick = () => {
    this.inputRef.current.focus();
  }

  render() {
    return (
      <>
        <input ref={this.inputRef} />
        <button onClick={this.handleClick}>
          Focus the input
        </button>
      </>
    );
  }
}
```

</Sandpack>

<Pitfall>

يُستخدم `createRef` في الغالب مع [الـ class components.](/reference/react/Component) أما الـ function components فتعتمد عادةً على [`useRef`](/reference/react/useRef) بدلًا منه.

</Pitfall>

---

## البدائل {/*alternatives*/}

### الانتقال من صنف يستخدم `createRef` إلى دالة تستخدم `useRef` {/*migrating-from-a-class-with-createref-to-a-function-with-useref*/}

نوصي باستخدام الـ function components بدلًا من [الـ class components](/reference/react/Component) في الشيفرة الجديدة. وإذا كانت لديك بعض الـ class components القائمة التي تستخدم `createRef`، فإليك طريقة تحويلها. هذه هي الشيفرة الأصلية:

<Sandpack>

```js
import { Component, createRef } from 'react';

export default class Form extends Component {
  inputRef = createRef();

  handleClick = () => {
    this.inputRef.current.focus();
  }

  render() {
    return (
      <>
        <input ref={this.inputRef} />
        <button onClick={this.handleClick}>
          Focus the input
        </button>
      </>
    );
  }
}
```

</Sandpack>

عندما [تحوّل هذا الـ component من صنف (class) إلى دالة (function)،](/reference/react/Component#alternatives) استبدل استدعاءات `createRef` باستدعاءات [`useRef`:](/reference/react/useRef)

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
