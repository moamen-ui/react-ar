---
title: قواعد الخطّافات
---

<Intro>
تُعرَّف الخطّافات (Hooks) باستخدام دوال JavaScript، لكنها تمثّل نوعًا خاصًا من منطق واجهة المستخدم القابل لإعادة الاستخدام، وله قيود على الأماكن التي يمكن استدعاؤها منها.
</Intro>

<InlineToc />

---

##  استدعِ الخطّافات في المستوى الأعلى فقط {/*only-call-hooks-at-the-top-level*/}

تُسمّى الدوال التي تبدأ أسماؤها بـ `use` في React [*خطّافات*](/reference/react) (Hooks).

**لا تستدعِ الخطّافات داخل الحلقات أو الشروط أو الدوال المتداخلة أو كتل `try`/`catch`/`finally`.** بدلًا من ذلك، استخدم الخطّافات دائمًا في المستوى الأعلى من دالة React، قبل أي عبارة `return` مبكرة. لا يمكنك استدعاء الخطّافات إلا أثناء تصيير (render) مكوّن دالّي:

* ✅ استدعِها في المستوى الأعلى من جسم [المكوّن الدالّي](/learn/your-first-component).
* ✅ استدعِها في المستوى الأعلى من جسم [خطّاف مخصص](/learn/reusing-logic-with-custom-hooks).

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

استدعاء الخطّافات (الدوال التي تبدأ بـ `use`) في أي حالات أخرى **غير** مدعوم، مثل:

* 🔴 لا تستدعِ الخطّافات داخل الشروط أو الحلقات.
* 🔴 لا تستدعِ الخطّافات بعد عبارة `return` شرطية.
* 🔴 لا تستدعِ الخطّافات داخل معالجات الأحداث.
* 🔴 لا تستدعِ الخطّافات داخل مكوّنات الأصناف (class components).
* 🔴 لا تستدعِ الخطّافات داخل الدوال الممرَّرة إلى `useMemo` أو `useReducer` أو `useEffect`.
* 🔴 لا تستدعِ الخطّافات داخل كتل `try`/`catch`/`finally`.

إذا خالفت هذه القواعد، فقد يظهر لك هذا الخطأ.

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

function Bad() {
  try {
    // 🔴 Bad: inside try/catch/finally block (to fix, move it outside!)
    const [x, setX] = useState(0);
  } catch {
    const [x, setX] = useState(1);
  }
}
```

يمكنك استخدام [الإضافة `eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks) لاكتشاف هذه الأخطاء.

<Note>

*يجوز* لـ[الخطّافات المخصصة](/learn/reusing-logic-with-custom-hooks) أن تستدعي خطّافات أخرى (فهذا هو الغرض منها أصلًا). يعمل ذلك لأن من المفترض أيضًا ألا تُستدعى الخطّافات المخصصة إلا أثناء تصيير مكوّن دالّي.

</Note>

---

## استدعِ الخطّافات من دوال React فقط {/*only-call-hooks-from-react-functions*/}

لا تستدعِ الخطّافات من دوال JavaScript العادية. بدلًا من ذلك، يمكنك:

✅ استدعاء الخطّافات من مكوّنات React الدالّية.
✅ استدعاء الخطّافات من [الخطّافات المخصصة](/learn/reusing-logic-with-custom-hooks#extracting-your-own-custom-hook-from-a-component).

باتباع هذه القاعدة، تضمن أن يكون كل المنطق المرتبط بالحالة في المكوّن واضحًا في شيفرته المصدرية.

```js {2,5}
function FriendList() {
  const [onlineStatus, setOnlineStatus] = useOnlineStatus(); // ✅
}

function setOnlineStatus() { // ❌ Not a component or custom Hook!
  const [onlineStatus, setOnlineStatus] = useOnlineStatus();
}
```
