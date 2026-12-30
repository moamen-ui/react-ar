---
title: قواعد الـ Hooks
---

<Intro>
تُعرَّف الـ Hooks باستخدام دوال (function) JavaScript، لكنها تمثّل نوعًا خاصًا من منطق واجهة المستخدم القابل لإعادة الاستخدام، وله قيود على الأماكن التي يمكن استدعاؤها منها.
</Intro>

<InlineToc />

---

##  استدعِ الـ Hooks في المستوى الأعلى فقط {/*only-call-hooks-at-the-top-level*/}

تُسمّى الدوال (function) التي تبدأ أسماؤها بـ `use` في React [*Hooks*](/reference/react).

**لا تستدعِ الـ Hooks داخل الحلقات أو الشروط أو الدوال المتداخلة (nested) أو كتل `try`/`catch`/`finally`.** بدلًا من ذلك، استخدم الـ Hooks دائمًا في المستوى الأعلى من دالة React، قبل أي عبارة `return` مبكرة. لا يمكنك استدعاء الـ Hooks إلا بينما يعمل React render للـ function component:

* ✅ استدعِها في المستوى الأعلى من جسم [الـ function component](/learn/your-first-component).
* ✅ استدعِها في المستوى الأعلى من جسم [الـ custom Hook](/learn/reusing-logic-with-custom-hooks).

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

استدعاء الـ Hooks (الدوال التي تبدأ بـ `use`) في أي حالات أخرى **غير** مدعوم، مثل:

* 🔴 لا تستدعِ الـ Hooks داخل الشروط أو الحلقات.
* 🔴 لا تستدعِ الـ Hooks بعد عبارة `return` شرطية.
* 🔴 لا تستدعِ الـ Hooks داخل معالجات الأحداث (event handler).
* 🔴 لا تستدعِ الـ Hooks داخل الـ class components.
* 🔴 لا تستدعِ الـ Hooks داخل الدوال الممرَّرة إلى `useMemo` أو `useReducer` أو `useEffect`.
* 🔴 لا تستدعِ الـ Hooks داخل كتل `try`/`catch`/`finally`.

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

يمكنك استخدام [الـ plugin `eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks) لاكتشاف هذه الأخطاء.

<Note>

*يجوز* [للـ custom Hooks](/learn/reusing-logic-with-custom-hooks) أن تستدعي Hooks أخرى (فهذا هو الغرض منها أصلًا). يعمل ذلك لأن من المفترض أيضًا ألا تُستدعى الـ custom Hooks إلا أثناء عمل render للـ function component.

</Note>

---

## استدعِ الـ Hooks من دوال React فقط {/*only-call-hooks-from-react-functions*/}

لا تستدعِ الـ Hooks من دوال (function) JavaScript العادية. بدلًا من ذلك، يمكنك:

✅ استدعاء الـ Hooks من الـ function components في React.
✅ استدعاء الـ Hooks من [الـ custom Hooks](/learn/reusing-logic-with-custom-hooks#extracting-your-own-custom-hook-from-a-component).

باتباع هذه القاعدة، تضمن أن يكون كل المنطق المرتبط بالحالة (state) في الـ component واضحًا في شيفرته المصدرية.

```js {2,5}
function FriendList() {
  const [onlineStatus, setOnlineStatus] = useOnlineStatus(); // ✅
}

function setOnlineStatus() { // ❌ Not a component or custom Hook!
  const [onlineStatus, setOnlineStatus] = useOnlineStatus();
}
```
