---
title: استخدام TypeScript
re: https://github.com/reactjs/react.dev/issues/5960
---

<Intro>

TypeScript طريقة شائعة لإضافة تعريفات الأنواع إلى قواعد شيفرة JavaScript. يدعم TypeScript [صياغة JSX](/learn/writing-markup-with-jsx) مباشرةً، ويمكنك الحصول على دعم كامل لـ React Web بإضافة [`@types/react`](https://www.npmjs.com/package/@types/react) و[`@types/react-dom`](https://www.npmjs.com/package/@types/react-dom) إلى مشروعك.

</Intro>

<YouWillLearn>

* [TypeScript مع الـ components في React](/learn/typescript#typescript-with-react-components)
* [أمثلة على تحديد الأنواع مع الـ Hooks](/learn/typescript#example-hooks)
* [الأنواع الشائعة من `@types/react`](/learn/typescript#useful-types)
* [أماكن لمواصلة التعلم](/learn/typescript#further-learning)

</YouWillLearn>

## التثبيت {/*installation*/}

تدعم جميع [أُطر عمل (framework) React الجاهزة للإنتاج](/learn/creating-a-react-app#full-stack-frameworks) استخدام TypeScript. اتبع الدليل الخاص بإطار العمل الذي تستخدمه للتثبيت:

- [Next.js](https://nextjs.org/docs/app/building-your-application/configuring/typescript)
- [Remix](https://remix.run/docs/en/1.19.2/guides/typescript)
- [Gatsby](https://www.gatsbyjs.com/docs/how-to/custom-configuration/typescript/)
- [Expo](https://docs.expo.dev/guides/typescript/)

### إضافة TypeScript إلى مشروع React قائم {/*adding-typescript-to-an-existing-react-project*/}

لتثبيت أحدث إصدار من تعريفات أنواع React:

<TerminalBlock>
npm install --save-dev @types/react @types/react-dom
</TerminalBlock>

يجب ضبط خيارات المصرّف (compiler) التالية في الملف `tsconfig.json`:

1. يجب تضمين `dom` في [`lib`](https://www.typescriptlang.org/tsconfig/#lib) (ملاحظة: إذا لم يُحدَّد الخيار `lib`، فإن `dom` مضمَّن افتراضيًا).
2. يجب ضبط [`jsx`](https://www.typescriptlang.org/tsconfig/#jsx) على أحد الخيارات الصالحة. يكفي `preserve` لمعظم التطبيقات.
  إذا كنت تنشر مكتبة، فراجع [توثيق `jsx`](https://www.typescriptlang.org/tsconfig/#jsx) لمعرفة القيمة التي ينبغي اختيارها.

## TypeScript مع الـ components في React {/*typescript-with-react-components*/}

<Note>

يجب أن يستخدم كل ملف يحتوي على JSX الامتداد `.tsx`. وهو امتداد خاص بـ TypeScript يخبره بأن هذا الملف يحتوي على JSX.

</Note>

كتابة TypeScript مع React تشبه كثيرًا كتابة JavaScript مع React. والفرق الأساسي عند العمل مع الـ component هو أنه يمكنك تحديد أنواع للـ props الخاصة بالـ component. ويمكن استخدام هذه الأنواع للتحقق من الصحة وتوفير توثيق مضمَّن في المحررات.

إذا أخذنا [الـ component `MyButton`](/learn#components) من دليل [البدء السريع](/learn)، فيمكننا إضافة نوع يصف `title` الخاص بالزر:

<Sandpack>

```tsx src/App.tsx active
function MyButton({ title }: { title: string }) {
  return (
    <button>{title}</button>
  );
}

export default function MyApp() {
  return (
    <div>
      <h1>Welcome to my app</h1>
      <MyButton title="I'm a button" />
    </div>
  );
}
```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```
</Sandpack>

 <Note>

تستطيع هذه الـ sandboxes التعامل مع شيفرة TypeScript، لكنها لا تشغّل مدقّق الأنواع. هذا يعني أنه يمكنك تعديل الـ sandboxes الخاصة بـ TypeScript للتعلم، لكنك لن تحصل على أي أخطاء أو تحذيرات متعلقة بالأنواع. للحصول على التحقق من الأنواع، يمكنك استخدام [TypeScript Playground](https://www.typescriptlang.org/play) أو sandbox عبر الإنترنت أكثر اكتمالًا.

</Note>

هذه الصياغة المضمَّنة هي أبسط طريقة لتحديد الأنواع لـ component، لكنها قد تصبح غير عملية عندما يكون هناك عدة حقول لوصفها. وبدلًا من ذلك، يمكنك استخدام `interface` أو `type` لوصف الـ props الخاصة بالـ component:

<Sandpack>

```tsx src/App.tsx active
interface MyButtonProps {
  /** The text to display inside the button */
  title: string;
  /** Whether the button can be interacted with */
  disabled: boolean;
}

function MyButton({ title, disabled }: MyButtonProps) {
  return (
    <button disabled={disabled}>{title}</button>
  );
}

export default function MyApp() {
  return (
    <div>
      <h1>Welcome to my app</h1>
      <MyButton title="I'm a disabled button" disabled={true}/>
    </div>
  );
}
```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```

</Sandpack>

يمكن أن يكون النوع الذي يصف الـ props الخاصة بالـ component بسيطًا أو معقدًا بقدر ما تحتاج، مع أنه ينبغي أن يكون نوع كائن (object) يُوصف بـ`type` أو `interface`. يمكنك التعرف على كيفية وصف TypeScript للكائنات في [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html)، وقد يهمّك أيضًا استخدام [Union Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types) لوصف prop يمكن أن يكون من عدة أنواع مختلفة، ودليل [Creating Types from Types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html) لحالات الاستخدام الأكثر تقدمًا.


## أمثلة على الـ Hooks {/*example-hooks*/}

تتضمن تعريفات الأنواع في `@types/react` أنواعًا للـ Hooks المدمجة، فيمكنك استخدامها في الـ components دون أي إعداد إضافي. وقد بُنيت لتأخذ في الحسبان الشيفرة التي تكتبها في الـ component، فستحصل في أغلب الأحيان على [أنواع مستنتجة](https://www.typescriptlang.org/docs/handbook/type-inference.html)، وفي الوضع المثالي لن تحتاج إلى الخوض في تفاصيل تحديد الأنواع.

مع ذلك، يمكننا النظر في بعض الأمثلة على كيفية تحديد أنواع الـ Hooks.

### `useState` {/*typing-usestate*/}

يعيد [الـ Hook `useState`](/reference/react/useState) استخدام القيمة الممرَّرة بوصفها الحالة الابتدائية (state) لتحديد نوع القيمة. على سبيل المثال:

```ts
// Infer the type as "boolean"
const [enabled, setEnabled] = useState(false);
```

سيعطي هذا `enabled` النوع `boolean`، وستكون `setEnabled` دالة (function) تقبل وسيطًا من النوع `boolean`، أو دالة تُرجع `boolean`. إذا أردت تحديد نوع الحالة صراحةً، فيمكنك ذلك بتمرير وسيط نوع (type argument) إلى استدعاء `useState`:

```ts
// Explicitly set the type to "boolean"
const [enabled, setEnabled] = useState<boolean>(false);
```

هذا ليس مفيدًا كثيرًا في هذه الحالة، لكن من الحالات الشائعة التي قد ترغب فيها بتحديد نوع أن يكون لديك نوع اتحادي (union type). على سبيل المثال، يمكن أن تكون `status` هنا إحدى عدة سلاسل نصية (string) مختلفة:

```ts
type Status = "idle" | "loading" | "success" | "error";

const [status, setStatus] = useState<Status>("idle");
```

أو، كما يُوصى في [مبادئ هيكلة الحالة](/learn/choosing-the-state-structure#principles-for-structuring-state)، يمكنك تجميع الحالات المترابطة في كائن (object) ووصف الاحتمالات المختلفة عبر أنواع الكائنات:

```ts
type RequestState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success', data: any }
  | { status: 'error', error: Error };

const [requestState, setRequestState] = useState<RequestState>({ status: 'idle' });
```

### `useReducer` {/*typing-usereducer*/}

[الـ Hook `useReducer`](/reference/react/useReducer) هو Hook أكثر تعقيدًا يأخذ دالة (function) الـ reducer وحالة ابتدائية (state). تُستنتج أنواع دالة الـ reducer من الحالة الابتدائية. ويمكنك اختياريًا تمرير وسيط نوع (type argument) إلى استدعاء `useReducer` لتحديد نوع الحالة، لكن غالبًا ما يكون من الأفضل تحديد النوع على الحالة الابتدائية بدلًا من ذلك:

<Sandpack>

```tsx src/App.tsx active
import {useReducer} from 'react';

interface State {
   count: number
};

type CounterAction =
  | { type: "reset" }
  | { type: "setCount"; value: State["count"] }

const initialState: State = { count: 0 };

function stateReducer(state: State, action: CounterAction): State {
  switch (action.type) {
    case "reset":
      return initialState;
    case "setCount":
      return { ...state, count: action.value };
    default:
      throw new Error("Unknown action");
  }
}

export default function App() {
  const [state, dispatch] = useReducer(stateReducer, initialState);

  const addFive = () => dispatch({ type: "setCount", value: state.count + 5 });
  const reset = () => dispatch({ type: "reset" });

  return (
    <div>
      <h1>Welcome to my counter</h1>

      <p>Count: {state.count}</p>
      <button onClick={addFive}>Add 5</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}

```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```

</Sandpack>


نستخدم TypeScript في بضعة مواضع أساسية:

 - `interface State` تصف شكل حالة الـ reducer.
 - `type CounterAction` تصف الـ actions المختلفة التي يمكن عمل dispatch لها إلى الـ reducer.
 - `const initialState: State` تحدد نوع الحالة الابتدائية، وهو أيضًا النوع الذي يستخدمه `useReducer` افتراضيًا.
 - `stateReducer(state: State, action: CounterAction): State` تحدد أنواع وسائط دالة الـ reducer وقيمتها المُرجعة.

بديل أكثر صراحةً عن تحديد النوع على `initialState` هو تمرير وسيط نوع إلى `useReducer`:

```ts
import { stateReducer, State } from './your-reducer-implementation';

const initialState = { count: 0 };

export default function App() {
  const [state, dispatch] = useReducer<State>(stateReducer, initialState);
}
```

### `useContext` {/*typing-usecontext*/}

[الـ Hook `useContext`](/reference/react/useContext) أسلوب لتمرير البيانات إلى أسفل شجرة (tree) الـ components دون الحاجة إلى تمرير الـ props عبر الـ components. ويُستخدم بإنشاء provider component، وغالبًا بإنشاء Hook لاستهلاك القيمة في component ابن (child).

يُستنتج نوع القيمة التي يوفرها الـ context من القيمة الممرَّرة إلى استدعاء `createContext`:

<Sandpack>

```tsx src/App.tsx active
import { createContext, useContext, useState } from 'react';

type Theme = "light" | "dark" | "system";
const ThemeContext = createContext<Theme>("system");

const useGetTheme = () => useContext(ThemeContext);

export default function MyApp() {
  const [theme, setTheme] = useState<Theme>('light');

  return (
    <ThemeContext value={theme}>
      <MyComponent />
    </ThemeContext>
  )
}

function MyComponent() {
  const theme = useGetTheme();

  return (
    <div>
      <p>Current theme: {theme}</p>
    </div>
  )
}
```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```

</Sandpack>

ينجح هذا الأسلوب عندما تكون لديك قيمة افتراضية منطقية، لكن هناك أحيانًا حالات لا تكون لديك فيها قيمة كهذه، وفي هذه الحالات قد تبدو `null` قيمة افتراضية معقولة. ومع ذلك، لكي يفهم نظام الأنواع شيفرتك، عليك ضبط `ContextShape | null` صراحةً في `createContext`.

ينتج عن هذا أنك تحتاج إلى إزالة `| null` من النوع لدى الـ context consumers. توصيتنا أن يجري الـ Hook فحصًا وقت التشغيل (runtime) لوجود القيمة، ويرمي خطأً عند غيابها:

```js {5, 16-20}
import { createContext, useContext, useState, useMemo } from 'react';

// This is a simpler example, but you can imagine a more complex object here
type ComplexObject = {
  kind: string
};

// The context is created with `| null` in the type, to accurately reflect the default value.
const Context = createContext<ComplexObject | null>(null);

// The `| null` will be removed via the check in the Hook.
const useGetComplexObject = () => {
  const object = useContext(Context);
  if (!object) { throw new Error("useGetComplexObject must be used within a Provider") }
  return object;
}

export default function MyApp() {
  const object = useMemo(() => ({ kind: "complex" }), []);

  return (
    <Context value={object}>
      <MyComponent />
    </Context>
  )
}

function MyComponent() {
  const object = useGetComplexObject();

  return (
    <div>
      <p>Current object: {object.kind}</p>
    </div>
  )
}
```

### `useMemo` {/*typing-usememo*/}

<Note>

يعمل [React Compiler](/learn/react-compiler) memoize للقيم والدوال (function) تلقائيًا، مما يقلل الحاجة إلى استدعاءات `useMemo` اليدوية. يمكنك استخدام المصرّف (compiler) للتعامل مع الـ memoization تلقائيًا.

</Note>

ينشئ الـ Hook [`useMemo`](/reference/react/useMemo) قيمة memoized من استدعاء دالة أو يعيد الوصول إليها، ولا يعيد تشغيل الدالة إلا عند تغيّر الـ dependencies الممرَّرة بوصفها المعامل (parameter) الثاني. ويُستنتج نوع نتيجة استدعاء الـ Hook من القيمة المُرجعة من الدالة في المعامل الأول. ويمكنك أن تكون أكثر صراحةً بتمرير وسيط نوع (type argument) إلى الـ Hook.

```ts
// The type of visibleTodos is inferred from the return value of filterTodos
const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
```


### `useCallback` {/*typing-usecallback*/}

<Note>

يعمل [React Compiler](/learn/react-compiler) memoize للقيم والدوال (function) تلقائيًا، مما يقلل الحاجة إلى استدعاءات `useCallback` اليدوية. يمكنك استخدام المصرّف (compiler) للتعامل مع الـ memoization تلقائيًا.

</Note>

يوفر [`useCallback`](/reference/react/useCallback) مرجعًا ثابتًا لدالة ما دامت الـ dependencies الممرَّرة في المعامل (parameter) الثاني نفسها. وكما في `useMemo`، يُستنتج نوع الدالة من القيمة المُرجعة من الدالة في المعامل الأول، ويمكنك أن تكون أكثر صراحةً بتمرير وسيط نوع (type argument) إلى الـ Hook.


```ts
const handleClick = useCallback(() => {
  // ...
}, [todos]);
```

عند العمل في الـ strict mode في TypeScript، يتطلب `useCallback` إضافة أنواع لمعاملات الـ callback. والسبب أن نوع الـ callback يُستنتج من القيمة المُرجعة من الدالة، ومن دون المعاملات لا يمكن فهم النوع فهمًا كاملًا.

بحسب تفضيلاتك في أسلوب كتابة الشيفرة، يمكنك استخدام الدوال `*EventHandler` من أنواع React لتحديد نوع معالج الحدث (event handler) في الوقت نفسه الذي تعرّف فيه الـ callback:

```ts
import { useState, useCallback } from 'react';

export default function Form() {
  const [value, setValue] = useState("Change me");

  const handleChange = useCallback<React.ChangeEventHandler<HTMLInputElement>>((event) => {
    setValue(event.currentTarget.value);
  }, [setValue])

  return (
    <>
      <input value={value} onChange={handleChange} />
      <p>Value: {value}</p>
    </>
  );
}
```

## الأنواع المفيدة {/*useful-types*/}

هناك مجموعة واسعة من الأنواع في الـ package `@types/react`، وتستحق الاطلاع عليها عندما تألف كيفية تفاعل React مع TypeScript. يمكنك العثور عليها [في مجلد React ضمن DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped/blob/master/types/react/index.d.ts). وسنتناول هنا بعض الأنواع الأكثر شيوعًا.

### أحداث DOM {/*typing-dom-events*/}

عند العمل مع أحداث (event) DOM في React، يمكن غالبًا استنتاج نوع الحدث من معالج الحدث (event handler). لكن عندما تريد استخراج دالة (function) لتمريرها إلى معالج حدث، ستحتاج إلى تحديد نوع الحدث صراحةً.

<Sandpack>

```tsx src/App.tsx active
import { useState } from 'react';

export default function Form() {
  const [value, setValue] = useState("Change me");

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.currentTarget.value);
  }

  return (
    <>
      <input value={value} onChange={handleChange} />
      <p>Value: {value}</p>
    </>
  );
}
```

```js src/App.js hidden
import AppTSX from "./App.tsx";
export default App = AppTSX;
```

</Sandpack>

هناك أنواع كثيرة من الأحداث في أنواع React، ويمكن العثور على القائمة الكاملة [هنا](https://github.com/DefinitelyTyped/DefinitelyTyped/blob/b580df54c0819ec9df62b0835a315dd48b8594a9/types/react/index.d.ts#L1247C1-L1373)، وهي مبنية على [أشهر الأحداث في الـ DOM](https://developer.mozilla.org/en-US/docs/Web/Events).

عند تحديد النوع الذي تبحث عنه، يمكنك أولًا النظر في المعلومات التي تظهر عند تمرير المؤشر (hover) فوق معالج الحدث الذي تستخدمه، إذ تعرض نوع الحدث.

إذا احتجت إلى استخدام حدث غير مدرج في هذه القائمة، فيمكنك استخدام النوع `React.SyntheticEvent`، وهو النوع الأساسي لجميع الأحداث.

### الـ children {/*typing-children*/}

هناك طريقتان شائعتان لوصف الـ children في الـ component. الأولى هي استخدام النوع `React.ReactNode`، وهو اتحاد لجميع الأنواع الممكنة التي يمكن تمريرها بوصفها children في JSX:

```ts
interface ModalRendererProps {
  title: string;
  children: React.ReactNode;
}
```

هذا تعريف واسع جدًا للـ children. والثانية هي استخدام النوع `React.ReactElement`، وهو لعناصر (element) JSX فقط، دون القيم الأولية في JavaScript مثل السلاسل النصية (string) أو الأرقام:

```ts
interface ModalRendererProps {
  title: string;
  children: React.ReactElement;
}
```

لاحظ أنه لا يمكنك استخدام TypeScript لوصف أن الـ children من نوع معيّن من عناصر JSX، فلا يمكنك استخدام نظام الأنواع لوصف component لا يقبل إلا عناصر `<li>` بوصفها children.

يمكنك رؤية مثال على كلٍّ من `React.ReactNode` و`React.ReactElement` مع مدقّق الأنواع في [ملعب TypeScript هذا](https://www.typescriptlang.org/play?#code/JYWwDg9gTgLgBAJQKYEMDG8BmUIjgIilQ3wChSB6CxYmAOmXRgDkIATJOdNJMGAZzgwAFpxAR+8YADswAVwGkZMJFEzpOjDKw4AFHGEEBvUnDhphwADZsi0gFw0mDWjqQBuUgF9yaCNMlENzgAXjgACjADfkctFnYkfQhDAEpQgD44AB42YAA3dKMo5P46C2tbJGkvLIpcgt9-QLi3AEEwMFCItJDMrPTTbIQ3dKywdIB5aU4kKyQQKpha8drhhIGzLLWODbNs3b3s8YAxKBQAcwXpAThMaGWDvbH0gFloGbmrgQfBzYpd1YjQZbEYARkB6zMwO2SHSAAlZlYIBCdtCRkZpHIrFYahQYQD8UYYFA5EhcfjyGYqHAXnJAsIUHlOOUbHYhMIIHJzsI0Qk4P9SLUBuRqXEXEwAKKfRZcNA8PiCfxWACecAAUgBlAAacFm80W-CU11U6h4TgwUv11yShjgJjMLMqDnN9Dilq+nh8pD8AXgCHdMrCkWisVoAet0R6fXqhWKhjKllZVVxMcavpd4Zg7U6Qaj+2hmdG4zeRF10uu-Aeq0LBfLMEe-V+T2L7zLVu+FBWLdLeq+lc7DYFf39deFVOotMCACNOCh1dq219a+30uC8YWoZsRyuEdjkevR8uvoVMdjyTWt4WiSSydXD4NqZP4AymeZE072ZzuUeZQKheQgA).

### الـ props الخاصة بالأنماط {/*typing-style-props*/}

عند استخدام الأنماط المضمَّنة (inline styles) في React، يمكنك استخدام `React.CSSProperties` لوصف الكائن (object) الممرَّر إلى الـ prop `style`. وهذا النوع اتحاد لجميع خصائص (property) CSS الممكنة، وهو وسيلة جيدة للتأكد من أنك تمرّر خصائص CSS صالحة إلى `style`، وللحصول على الإكمال التلقائي في محررك.

```ts
interface MyComponentProps {
  style: React.CSSProperties;
}
```

## مواصلة التعلم {/*further-learning*/}

غطّى هذا الدليل أساسيات استخدام TypeScript مع React، لكن ما زال هناك الكثير لتتعلمه.
قد تتضمن صفحات الـ APIs المنفردة في التوثيق شرحًا أعمق لكيفية استخدامها مع TypeScript.

نوصي بالمصادر التالية:

 - [The TypeScript handbook](https://www.typescriptlang.org/docs/handbook/) هو التوثيق الرسمي لـ TypeScript، ويغطي معظم ميزات اللغة الأساسية.

 - [The TypeScript release notes](https://devblogs.microsoft.com/typescript/) تغطي الميزات الجديدة بعمق.

 - [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/) ورقة مرجعية يصونها المجتمع لاستخدام TypeScript مع React، وتغطي الكثير من الحالات الحدّية المفيدة وتقدّم نطاقًا أوسع من هذا المستند.

 - [TypeScript Community Discord](https://discord.com/invite/typescript) مكان رائع لطرح الأسئلة والحصول على المساعدة في مشكلات TypeScript وReact.
