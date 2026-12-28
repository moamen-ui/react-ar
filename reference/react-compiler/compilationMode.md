---
title: compilationMode
---

<Intro>

يتحكم الخيار `compilationMode` في كيفية اختيار React Compiler للدوال التي سيصرّفها.

</Intro>

```js
{
  compilationMode: 'infer' // or 'annotation', 'syntax', 'all'
}
```

<InlineToc />

---

## المرجع {/*reference*/}

### `compilationMode` {/*compilationmode*/}

يتحكم في الاستراتيجية التي يحدد بها React Compiler الدوال التي سيحسّنها.

#### النوع {/*type*/}

```
'infer' | 'syntax' | 'annotation' | 'all'
```

#### القيمة الافتراضية {/*default-value*/}

`'infer'`

#### الخيارات {/*options*/}

- **`'infer'`** (الافتراضي): يستخدم المصرِّف قواعد استدلال ذكية لتحديد المكوّنات والخطّافات في React:
  - الدوال الموسومة صراحةً بالتوجيه `"use memo"`
  - الدوال التي تُسمّى مثل المكوّنات (PascalCase) أو الخطّافات (بالبادئة `use`) وتُنشئ JSX و/أو تستدعي خطّافات أخرى

- **`'annotation'`**: يصرّف فقط الدوال الموسومة صراحةً بالتوجيه `"use memo"`. مثالي للتبني التدريجي.

- **`'syntax'`**: يصرّف فقط المكوّنات والخطّافات التي تستخدم صياغة [component](https://flow.org/en/docs/react/component-syntax/) و[hook](https://flow.org/en/docs/react/hook-syntax/) الخاصة بـ Flow.

- **`'all'`**: يصرّف جميع الدوال في المستوى الأعلى. لا يُنصح به لأنه قد يصرّف دوالَّ ليست من React.

#### محاذير {/*caveats*/}

- يتطلب الوضع `'infer'` أن تتبع الدوال اصطلاحات التسمية في React حتى يمكن اكتشافها
- قد يضر استخدام الوضع `'all'` بالأداء لأنه يصرّف الدوال المساعدة
- يتطلب الوضع `'syntax'` استخدام Flow ولا يعمل مع TypeScript
- بغض النظر عن الوضع، تُتجاهل دائمًا الدوال التي تحمل التوجيه `"use no memo"`

---

## الاستخدام {/*usage*/}

### وضع الاستدلال الافتراضي {/*default-inference-mode*/}

يناسب الوضع الافتراضي `'infer'` معظم قواعد الشيفرة التي تتبع اصطلاحات React:

```js
{
  compilationMode: 'infer'
}
```

مع هذا الوضع، ستُصرَّف هذه الدوال:

```js
// ✅ Compiled: Named like a component + returns JSX
function Button(props) {
  return <button>{props.label}</button>;
}

// ✅ Compiled: Named like a hook + calls hooks
function useCounter() {
  const [count, setCount] = useState(0);
  return [count, setCount];
}

// ✅ Compiled: Explicit directive
function expensiveCalculation(data) {
  "use memo";
  return data.reduce(/* ... */);
}

// ❌ Not compiled: Not a component/hook pattern
function calculateTotal(items) {
  return items.reduce((a, b) => a + b, 0);
}
```

### التبني التدريجي مع وضع annotation {/*incremental-adoption*/}

للانتقال التدريجي، استخدم الوضع `'annotation'` لتصريف الدوال الموسومة فقط:

```js
{
  compilationMode: 'annotation'
}
```

ثم ضع العلامة صراحةً على الدوال التي تريد تصريفها:

```js
// Only this function will be compiled
function ExpensiveList(props) {
  "use memo";
  return (
    <ul>
      {props.items.map(item => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
}

// This won't be compiled without the directive
function NormalComponent(props) {
  return <div>{props.content}</div>;
}
```

### استخدام وضع صياغة Flow {/*flow-syntax-mode*/}

إذا كانت قاعدة الشيفرة لديك تستخدم Flow بدلًا من TypeScript:

```js
{
  compilationMode: 'syntax'
}
```

ثم استخدم صياغة component في Flow:

```js
// Compiled: Flow component syntax
component Button(label: string) {
  return <button>{label}</button>;
}

// Compiled: Flow hook syntax
hook useCounter(initial: number) {
  const [count, setCount] = useState(initial);
  return [count, setCount];
}

// Not compiled: Regular function syntax
function helper(data) {
  return process(data);
}
```

### استثناء دوال محددة {/*opting-out*/}

بغض النظر عن وضع التصريف، استخدم `"use no memo"` لتخطي تصريف دالة:

```js
function ComponentWithSideEffects() {
  "use no memo"; // Prevent compilation

  // This component has side effects that shouldn't be memoized
  logToAnalytics('component_rendered');

  return <div>Content</div>;
}
```

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### المكوّن لا يُصرَّف في وضع infer {/*component-not-compiled-infer*/}

في الوضع `'infer'`، تأكد من أن مكوّنك يتبع اصطلاحات React:

```js
// ❌ Won't be compiled: lowercase name
function button(props) {
  return <button>{props.label}</button>;
}

// ✅ Will be compiled: PascalCase name
function Button(props) {
  return <button>{props.label}</button>;
}

// ❌ Won't be compiled: doesn't create JSX or call hooks
function useData() {
  return window.localStorage.getItem('data');
}

// ✅ Will be compiled: calls a hook
function useData() {
  const [data] = useState(() => window.localStorage.getItem('data'));
  return data;
}
```
