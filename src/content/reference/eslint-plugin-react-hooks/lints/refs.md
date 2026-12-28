---
title: refs
---

<Intro>

تتحقق من الاستخدام الصحيح للمراجع (refs)، وعدم قراءتها أو الكتابة إليها أثناء التصيير. راجع قسم «المآزق» في [استخدام `useRef()`](/reference/react/useRef#usage).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

تحتفظ المراجع بقيم لا تُستخدم في التصيير. وعلى عكس الحالة، لا يؤدي تغيير المرجع إلى إعادة التصيير. وقراءة `ref.current` أو الكتابة إليه أثناء التصيير تخالف ما يتوقعه React. فقد لا تكون المراجع مهيّأة عندما تحاول قراءتها، وقد تكون قيمها قديمة أو غير متسقة.

## كيف تكتشف القاعدة المراجع {/*how-it-detects-refs*/}

لا تطبّق أداة الفحص (lint) هذه القواعد إلا على القيم التي تعرف أنها مراجع. وتُستنتج القيمة على أنها مرجع عندما يرى المصرِّف أيًّا من الأنماط التالية:

- أن تكون مُرجَعة من `useRef()` أو `React.createRef()`.

  ```js
  const scrollRef = useRef(null);
  ```

- معرّف اسمه `ref` أو ينتهي بـ `Ref` ويقرأ من `.current` أو يكتب إليه.

  ```js
  buttonRef.current = node;
  ```

- أن تُمرَّر عبر الخاصية `ref` في JSX (مثل `<div ref={someRef} />`).

  ```jsx
  <input ref={inputRef} />
  ```

بمجرد أن يُعلَّم شيء ما على أنه مرجع، يتبع هذا الاستنتاج القيمةَ عبر عمليات الإسناد أو التفكيك أو استدعاءات الدوال المساعدة. وهذا يتيح للأداة اكتشاف المخالفات حتى عند الوصول إلى `ref.current` داخل دالة أخرى استقبلت المرجع وسيطًا.

## المخالفات الشائعة {/*common-violations*/}

- قراءة `ref.current` أثناء التصيير
- تحديث `refs` أثناء التصيير
- استخدام `refs` لقيم ينبغي أن تكون حالة

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ Reading ref during render
function Component() {
  const ref = useRef(0);
  const value = ref.current; // Don't read during render
  return <div>{value}</div>;
}

// ❌ Modifying ref during render
function Component({value}) {
  const ref = useRef(null);
  ref.current = value; // Don't modify during render
  return <div />;
}
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ Read ref in effects/handlers
function Component() {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      console.log(ref.current.offsetWidth); // OK in effect
    }
  });

  return <div ref={ref} />;
}

// ✅ Use state for UI values
function Component() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}

// ✅ Lazy initialization of ref value
function Component() {
  const ref = useRef(null);

  // Initialize only once on first use
  if (ref.current === null) {
    ref.current = expensiveComputation(); // OK - lazy initialization
  }

  const handleClick = () => {
    console.log(ref.current); // Use the initialized value
  };

  return <button onClick={handleClick}>Click</button>;
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### نبّهت أداة الفحص إلى كائن عادي لدي يحتوي على `.current` {/*plain-object-current*/}

تعامل الأداة عمدًا مع `ref.current` و`fooRef.current` على أنهما مرجعان حقيقيان، اعتمادًا على الاسم. إذا كنت تنمذج كائنًا حاويًا مخصصًا، فاختر اسمًا مختلفًا (مثل `box`) أو انقل القيمة القابلة للتعديل إلى الحالة. ويتجنب تغيير الاسم تنبيه الأداة لأن المصرِّف يتوقف عن استنتاجه مرجعًا.
