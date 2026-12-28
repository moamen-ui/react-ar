---
title: purity
---

<Intro>

يتحقق من أن [المكوّنات والخطّافات (Hooks) نقية](/reference/rules/components-and-hooks-must-be-pure) عبر التأكد من أنها لا تستدعي دوالَّ معروفة بأنها غير نقية.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يجب أن تكون مكوّنات React دوالَّ نقية؛ أي إنها إذا أُعطيت الخصائص (props) نفسها فعليها أن تُرجع JSX نفسه دائمًا. وعندما تستخدم المكوّنات دوالَّ مثل `Math.random()` أو `Date.now()` أثناء التصيير، فإنها تنتج مخرجات مختلفة في كل مرة، وهذا يخالف افتراضات React ويسبب أخطاء مثل عدم تطابق الترطيب (hydration)، وخطأ حفظ النتائج (memoization)، وسلوكًا لا يمكن التنبؤ به.

## المخالفات الشائعة {/*common-violations*/}

عمومًا، أي واجهة برمجية تُرجع قيمة مختلفة للمدخلات نفسها تخالف هذه القاعدة. ومن الأمثلة المعتادة:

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

استدعاء `Date.now()` أثناء التصيير يجعل مكوّنك غير نقي:

```js {expectedErrors: {'react-compiler': [3]}}
// ❌ Wrong: Time changes every render
function Clock() {
  return <div>Current time: {Date.now()}</div>;
}
```

بدلًا من ذلك، [انقل الدالة غير النقية خارج التصيير](/reference/rules/components-and-hooks-must-be-pure#components-and-hooks-must-be-idempotent):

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
