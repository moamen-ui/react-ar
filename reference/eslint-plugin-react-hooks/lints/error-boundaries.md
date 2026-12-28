---
title: error-boundaries
---

<Intro>

تتحقق من استخدام حدود الأخطاء (Error Boundaries) بدلًا من try/catch لمعالجة الأخطاء في المكوّنات الأبناء.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

لا تستطيع كتل try/catch التقاط الأخطاء التي تحدث أثناء عملية التصيير في React. فالأخطاء التي تُرمى في دوال التصيير أو في الخطّافات (Hooks) تصعد عبر شجرة المكوّنات. وحدها [حدود الأخطاء](/reference/react/Component#catching-rendering-errors-with-an-error-boundary) تستطيع التقاط هذه الأخطاء.

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js {expectedErrors: {'react-compiler': [4]}}
// ❌ Try/catch won't catch render errors
function Parent() {
  try {
    return <ChildComponent />; // If this throws, catch won't help
  } catch (error) {
    return <div>Error occurred</div>;
  }
}
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ Using error boundary
function Parent() {
  return (
    <ErrorBoundary>
      <ChildComponent />
    </ErrorBoundary>
  );
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### لماذا يطلب مني المدقّق ألا ألفّ `use` داخل `try`/`catch`؟ {/*why-is-the-linter-telling-me-not-to-wrap-use-in-trycatch*/}

لا يرمي الخطّاف `use` الأخطاء بالمعنى التقليدي، بل يعلّق تنفيذ المكوّن. فعندما يواجه `use` وعدًا (promise) قيد الانتظار، يعلّق المكوّن ويتيح لـ React عرض المحتوى البديل (fallback). ولا يستطيع سوى Suspense وحدود الأخطاء التعامل مع هذه الحالات. ويحذّر المدقّق من وضع `use` داخل `try`/`catch` لتجنّب الالتباس، لأن كتلة `catch` لن تعمل أبدًا.

```js {expectedErrors: {'react-compiler': [5]}}
// ❌ Try/catch around `use` hook
function Component({promise}) {
  try {
    const data = use(promise); // Won't catch - `use` suspends, not throws
    return <div>{data}</div>;
  } catch (error) {
    return <div>Failed to load</div>; // Unreachable
  }
}

// ✅ Error boundary catches `use` errors
function App() {
  return (
    <ErrorBoundary fallback={<div>Failed to load</div>}>
      <Suspense fallback={<div>Loading...</div>}>
        <DataComponent promise={fetchData()} />
      </Suspense>
    </ErrorBoundary>
  );
}
```
