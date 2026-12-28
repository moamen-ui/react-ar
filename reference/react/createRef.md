---
title: createRef
---

<Pitfall>

يُستخدم `createRef` في الغالب مع [مكوّنات الأصناف (class components).](/reference/react/Component) أما مكوّنات الدوال فتعتمد عادةً على [`useRef`](/reference/react/useRef) بدلًا منه.

</Pitfall>

<Intro>

ينشئ `createRef` كائن [مرجع (ref)](/learn/referencing-values-with-refs) يمكنه أن يحتوي على أي قيمة.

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

استدعِ `createRef` لتعريف [مرجع](/learn/referencing-values-with-refs) داخل [مكوّن صنف.](/reference/react/Component)

```js
import { createRef, Component } from 'react';

class MyComponent extends Component {
  intervalRef = createRef();
  inputRef = createRef();
  // ...
```

[اطّلع على المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

لا يأخذ `createRef` أي معاملات.

#### القيمة المُرجعة {/*returns*/}

يُرجع `createRef` كائنًا له خاصية واحدة:

* `current`: تكون قيمتها في البداية `null`. يمكنك لاحقًا ضبطها على شيء آخر. وإذا مرّرت كائن المرجع إلى React بوصفه السمة `ref` لعقدة JSX، فسيضبط React خاصيته `current`.

#### محاذير {/*caveats*/}

* يُرجع `createRef` دائمًا كائنًا *مختلفًا*. وهو يعادل كتابة `{ current: null }` بنفسك.
* في مكوّن الدالة، ربما تريد استخدام [`useRef`](/reference/react/useRef) بدلًا منه، فهو يُرجع دائمًا الكائن نفسه.
* الشيفرة `const ref = useRef()` تعادل `const [ref, _] = useState(() => createRef(null))`.

---

## الاستخدام {/*usage*/}

### تعريف مرجع في مكوّن صنف {/*declaring-a-ref-in-a-class-component*/}

لتعريف مرجع داخل [مكوّن صنف،](/reference/react/Component) استدعِ `createRef` وأسند نتيجته إلى حقل في الصنف:

```js {4}
import { Component, createRef } from 'react';

class Form extends Component {
  inputRef = createRef();

  // ...
}
```

إذا مرّرت الآن `ref={this.inputRef}` إلى عنصر `<input>` في JSX، فسيملأ React الخاصية `this.inputRef.current` بعقدة DOM الخاصة بحقل الإدخال. فمثلًا، إليك طريقة بناء زر ينقل التركيز إلى حقل الإدخال:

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

يُستخدم `createRef` في الغالب مع [مكوّنات الأصناف.](/reference/react/Component) أما مكوّنات الدوال فتعتمد عادةً على [`useRef`](/reference/react/useRef) بدلًا منه.

</Pitfall>

---

## البدائل {/*alternatives*/}

### الانتقال من صنف يستخدم `createRef` إلى دالة تستخدم `useRef` {/*migrating-from-a-class-with-createref-to-a-function-with-useref*/}

نوصي باستخدام مكوّنات الدوال بدلًا من [مكوّنات الأصناف](/reference/react/Component) في الشيفرة الجديدة. وإذا كانت لديك مكوّنات أصناف قائمة تستخدم `createRef`، فإليك طريقة تحويلها. هذه هي الشيفرة الأصلية:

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

عندما [تحوّل هذا المكوّن من صنف إلى دالة،](/reference/react/Component#alternatives) استبدل استدعاءات `createRef` باستدعاءات [`useRef`:](/reference/react/useRef)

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
