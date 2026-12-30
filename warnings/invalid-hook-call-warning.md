---
title: قواعد الـ Hooks
---

أنت هنا على الأرجح لأنك تلقيت رسالة الخطأ التالية:

<ConsoleBlock level="error">

Hooks can only be called inside the body of a function component.

</ConsoleBlock>

هناك ثلاثة أسباب شائعة قد تجعلك تراها:

1. ربما **تخالف قواعد الـ Hooks**.
2. ربما لديك **إصدارات غير متطابقة** من React وReact DOM.
3. ربما لديك **أكثر من نسخة من React** في التطبيق نفسه.

لنلقِ نظرة على كل حالة من هذه الحالات.

## مخالفة قواعد الـ Hooks {/*breaking-rules-of-hooks*/}

تسمى الدوال (function) التي تبدأ أسماؤها بـ `use` [*Hooks*](/reference/react) في React.

**لا تستدعِ الـ Hooks داخل الحلقات أو الشروط أو الدوال المتداخلة (nested).** بدلًا من ذلك، استخدم الـ Hooks دائمًا في المستوى الأعلى من دالة React، قبل أي إرجاع مبكر. لا يمكنك استدعاء الـ Hooks إلا أثناء عمل React render للـ function component:

* ✅ استدعِها في المستوى الأعلى داخل جسم [الـ function component](/learn/your-first-component).
* ✅ استدعِها في المستوى الأعلى داخل جسم [الـ custom Hook](/learn/reusing-logic-with-custom-hooks).

```js{2-3,8-9}
function Counter() {
  // ✅ Good: top-level in a function component
  const [count, setCount] = useState(0);
  // ...
}

function useWindowWidth() {
  // ✅ Good: top-level in a custom Hook
  const [width, setWidth] = useState(window.innerWidth);
  // ...
}
```

استدعاء الـ Hooks (الدوال التي تبدأ بـ `use`) في أي حالات أخرى **غير** مدعوم، على سبيل المثال:

* 🔴 لا تستدعِ الـ Hooks داخل الشروط أو الحلقات.
* 🔴 لا تستدعِ الـ Hooks بعد عبارة `return` شرطية.
* 🔴 لا تستدعِ الـ Hooks في معالجات الأحداث (event handler).
* 🔴 لا تستدعِ الـ Hooks في الـ class components.
* 🔴 لا تستدعِ الـ Hooks داخل الدوال الممررة إلى `useMemo` أو `useReducer` أو `useEffect`.

إذا خالفت هذه القواعد، فقد ترى هذا الخطأ.

```js{3-4,11-12,20-21}
function Bad({ cond }) {
  if (cond) {
    // 🔴 Bad: inside a condition (to fix, move it outside!)
    const theme = useContext(ThemeContext);
  }
  // ...
}

function Bad() {
  for (let i = 0; i < 10; i++) {
    // 🔴 Bad: inside a loop (to fix, move it outside!)
    const theme = useContext(ThemeContext);
  }
  // ...
}

function Bad({ cond }) {
  if (cond) {
    return;
  }
  // 🔴 Bad: after a conditional return (to fix, move it before the return!)
  const theme = useContext(ThemeContext);
  // ...
}

function Bad() {
  function handleClick() {
    // 🔴 Bad: inside an event handler (to fix, move it outside!)
    const theme = useContext(ThemeContext);
  }
  // ...
}

function Bad() {
  const style = useMemo(() => {
    // 🔴 Bad: inside useMemo (to fix, move it outside!)
    const theme = useContext(ThemeContext);
    return createStyle(theme);
  });
  // ...
}

class Bad extends React.Component {
  render() {
    // 🔴 Bad: inside a class component (to fix, write a function component instead of a class!)
    useEffect(() => {})
    // ...
  }
}
```

يمكنك استخدام [الـ plugin `eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks) لاكتشاف هذه الأخطاء.

<Note>

*يجوز* [للـ custom Hooks](/learn/reusing-logic-with-custom-hooks) أن تستدعي Hooks أخرى (فهذا هو الغرض منها أصلًا). ينجح ذلك لأن الـ custom Hooks يُفترض أيضًا ألا تُستدعى إلا أثناء عمل render للـ function component.

</Note>

## إصدارات غير متطابقة من React وReact DOM {/*mismatching-versions-of-react-and-react-dom*/}

ربما تستخدم إصدارًا من `react-dom` (أقدم من 16.8.0) أو `react-native` (أقدم من 0.59) لا يدعم الـ Hooks بعد. يمكنك تشغيل `npm ls react-dom` أو `npm ls react-native` في مجلد تطبيقك لمعرفة الإصدار الذي تستخدمه. إذا وجدت أكثر من إصدار، فقد يسبب ذلك مشاكل أيضًا (المزيد عن ذلك أدناه).

## تكرار React {/*duplicate-react*/}

لكي تعمل الـ Hooks، يجب أن يشير استيراد `react` في شيفرة تطبيقك إلى الـ module نفسه الذي يشير إليه استيراد `react` من داخل الـ package `react-dom`.

إذا كانت عمليات استيراد `react` هذه تشير إلى كائنين (object) مختلفين للتصدير، فسترى هذا التحذير. قد يحدث ذلك إذا **انتهى بك الأمر دون قصد إلى نسختين** من الـ package `react`.

إذا كنت تستخدم Node لإدارة الـ packages، فيمكنك إجراء هذا الفحص في مجلد مشروعك:

<TerminalBlock>

npm ls react

</TerminalBlock>

إذا رأيت أكثر من نسخة من React، فستحتاج إلى معرفة سبب حدوث ذلك وإصلاح شجرة الـ dependencies (dependency tree). على سبيل المثال، ربما تحدد مكتبة تستخدمها `react` بشكل غير صحيح كـ dependency (بدلًا من peer dependency). وإلى أن تُصلح تلك المكتبة، تُعد [ميزة resolutions في Yarn](https://yarnpkg.com/lang/en/docs/selective-version-resolutions/) أحد الحلول البديلة الممكنة.

يمكنك أيضًا محاولة تصحيح هذه المشكلة بإضافة بعض عبارات التسجيل (logs) وإعادة تشغيل خادم التطوير (development server):

```js
// Add this in node_modules/react-dom/index.js
window.React1 = require('react');

// Add this in your component file
require('react-dom');
window.React2 = require('react');
console.log(window.React1 === window.React2);
```

إذا طبع `false`، فقد تكون لديك نسختان من React وتحتاج إلى معرفة سبب حدوث ذلك. تتضمن [هذه المشكلة](https://github.com/react/react/issues/13991) بعض الأسباب الشائعة التي واجهها المجتمع.

قد تظهر هذه المشكلة أيضًا عند استخدام `npm link` أو ما يكافئه. في هذه الحالة، قد "يرى" الـ bundler نسختين من React: واحدة في مجلد التطبيق وأخرى في مجلد مكتبتك. إذا افترضنا أن `myapp` و`mylib` مجلدان شقيقان، فأحد الحلول الممكنة هو تشغيل `npm link ../myapp/node_modules/react` من `mylib`. من المفترض أن يجعل ذلك المكتبة تستخدم نسخة React الخاصة بالتطبيق.

<Note>

بشكل عام، يدعم React استخدام عدة نسخ مستقلة في صفحة واحدة، على سبيل المثال إذا كان كل من التطبيق وأداة واجهة (widget) من طرف ثالث يستخدمه. ولا تحدث المشكلة إلا إذا كان `require('react')` يشير إلى شيئين مختلفين بين الـ component ونسخة `react-dom` التي استُخدمت لعمل render له.

</Note>

## أسباب أخرى {/*other-causes*/}

إذا لم ينجح أي مما سبق، فاكتب تعليقًا في [هذه المشكلة](https://github.com/react/react/issues/13991) وسنحاول مساعدتك. حاول إنشاء مثال صغير يعيد إنتاج المشكلة، فقد تكتشف سببها أثناء ذلك.
