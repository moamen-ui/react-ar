---
title: purity
---

<Intro>

يتحقق من أن [الـ components والـ hooks نقية (pure)](/reference/rules/components-and-hooks-must-be-pure) عبر التأكد من أنها لا تستدعي دوالَّ (function) معروفة بأنها غير نقية (impure).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يجب أن تكون الـ components في React دوالَّ نقية (pure function)؛ أي إنها إذا أُعطيت الـ props نفسها فعليها أن تُرجع JSX نفسه دائمًا. وعندما تستخدم الـ components دوالَّ مثل `Math.random()` أو `Date.now()` أثناء الـ render، فإنها تنتج مخرجات مختلفة في كل مرة، وهذا يخالف افتراضات React ويسبب أخطاء مثل عدم تطابق الـ hydration، وخطأ الـ memoization، وسلوكًا لا يمكن التنبؤ به.

## المخالفات الشائعة {/*common-violations*/}

عمومًا، أي API يُرجع قيمة مختلفة للمدخلات نفسها يخالف هذه القاعدة. ومن الأمثلة المعتادة:

- `Math.random()`
- `Date.now()` / `new Date()`
- `crypto.randomUUID()`
- `performance.now()`

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ Math.random() in render
function Component() {
  const id = Math.random(); // Different every render
  return <div key={id}>Content</div>;
}

// ❌ Date.now() for values
function Component() {
  const timestamp = Date.now(); // Changes every render
  return <div>Created at: {timestamp}</div>;
}
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ Stable IDs from initial state
function Component() {
  const [id] = useState(() => crypto.randomUUID());
  return <div key={id}>Content</div>;
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أحتاج إلى عرض الوقت الحالي {/*current-time*/}

استدعاء `Date.now()` أثناء الـ render يجعل الـ component غير نقي (impure):

```js {expectedErrors: {'react-compiler': [3]}}
// ❌ Wrong: Time changes every render
function Clock() {
  return <div>Current time: {Date.now()}</div>;
}
```

بدلًا من ذلك، [انقل الدالة (function) غير النقية خارج الـ render](/reference/rules/components-and-hooks-must-be-pure#components-and-hooks-must-be-idempotent):

```js
function Clock() {
  const [time, setTime] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return <div>Current time: {time}</div>;
}
```
