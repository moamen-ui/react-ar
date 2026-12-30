---
title: preserve-manual-memoization
---

<Intro>

تتحقق من أن المصرّف (compiler) يحافظ على الـ memoization اليدوي الموجود. لن يصرّف React Compiler الـ components والـ hooks إلا إذا كان استنتاجه [يطابق الـ memoization اليدوي الموجود أو يتفوق عليه](/learn/react-compiler/introduction#what-should-i-do-about-usememo-usecallback-and-reactmemo).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يحافظ React Compiler على استدعاءات `useMemo` و`useCallback` و`React.memo` الموجودة في شيفرتك. فإذا عملتَ memoize لشيء ما يدويًا، يفترض المصرّف (compiler) أن لديك سببًا وجيهًا، ولن يزيله. لكن الـ dependencies الناقصة تمنع المصرّف من فهم تدفق البيانات في شيفرتك وتطبيق مزيد من التحسينات.

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ Missing dependencies in useMemo
function Component({ data, filter }) {
  const filtered = useMemo(
    () => data.filter(filter),
    [data] // Missing 'filter' dependency
  );

  return <List items={filtered} />;
}

// ❌ Missing dependencies in useCallback
function Component({ onUpdate, value }) {
  const handleClick = useCallback(() => {
    onUpdate(value);
  }, [onUpdate]); // Missing 'value'

  return <button onClick={handleClick}>Update</button>;
}
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ Complete dependencies
function Component({ data, filter }) {
  const filtered = useMemo(
    () => data.filter(filter),
    [data, filter] // All dependencies included
  );

  return <List items={filtered} />;
}

// ✅ Or let the compiler handle it
function Component({ data, filter }) {
  // No manual memoization needed
  const filtered = data.filter(filter);
  return <List items={filtered} />;
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### هل يجب أن أزيل الـ memoization اليدوي؟ {/*remove-manual-memoization*/}

قد تتساءل عمّا إذا كان React Compiler يجعل الـ memoization اليدوي غير ضروري:

```js
// Do I still need this?
function Component({items, sortBy}) {
  const sorted = useMemo(() => {
    return [...items].sort((a, b) => {
      return a[sortBy] - b[sortBy];
    });
  }, [items, sortBy]);

  return <List items={sorted} />;
}
```

يمكنك إزالته بأمان إذا كنت تستخدم React Compiler:

```js
// ✅ Better: Let the compiler optimize
function Component({items, sortBy}) {
  const sorted = [...items].sort((a, b) => {
    return a[sortBy] - b[sortBy];
  });

  return <List items={sorted} />;
}
```
