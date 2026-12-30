---
title: refs
---

<Intro>

تتحقق من الاستخدام الصحيح للـ refs، وعدم قراءتها أو الكتابة إليها أثناء الـ render. راجع قسم «المآزق» في [استخدام `useRef()`](/reference/react/useRef#usage).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

تحتفظ الـ refs بقيم لا تُستخدم في الـ render. وعلى عكس الحالة (state)، لا يؤدي تغيير الـ ref إلى حدوث re-render. وقراءة `ref.current` أو الكتابة إليه أثناء الـ render تخالف ما يتوقعه React. فقد لا تكون الـ refs مهيّأة عندما تحاول قراءتها، وقد تكون قيمها قديمة أو غير متسقة.

## كيف تكتشف القاعدة الـ refs {/*how-it-detects-refs*/}

لا يطبّق الـ lint هذه القواعد إلا على القيم التي يعرف أنها refs. وتُستنتج القيمة على أنها ref عندما يرى المصرّف (compiler) أيًّا من الأنماط التالية:

- أن تكون مُرجَعة من `useRef()` أو `React.createRef()`.

  ```js
  const scrollRef = useRef(null);
  ```

- معرّف اسمه `ref` أو ينتهي بـ `Ref` ويقرأ من `.current` أو يكتب إليه.

  ```js
  buttonRef.current = node;
  ```

- أن تُمرَّر عبر الـ prop `ref` في JSX (مثل `<div ref={someRef} />`).

  ```jsx
  <input ref={inputRef} />
  ```

بمجرد أن يُعلَّم شيء ما على أنه ref، يتبع هذا الاستنتاج القيمةَ عبر عمليات الإسناد أو التفكيك أو استدعاءات الدوال (function) المساعدة. وهذا يتيح للـ lint اكتشاف المخالفات حتى عند الوصول إلى `ref.current` داخل دالة أخرى استقبلت الـ ref وسيطًا (argument).

## المخالفات الشائعة {/*common-violations*/}

- قراءة `ref.current` أثناء الـ render
- تحديث `refs` أثناء الـ render
- استخدام `refs` لقيم ينبغي أن تكون حالة (state)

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

### نبّه الـ lint إلى كائن عادي لدي يحتوي على `.current` {/*plain-object-current*/}

يعامل الـ lint عمدًا كلًّا من `ref.current` و`fooRef.current` على أنه ref حقيقي، اعتمادًا على الاسم. إذا كنت تنمذج كائنًا (object) حاويًا مخصصًا، فاختر اسمًا مختلفًا (مثل `box`) أو انقل القيمة القابلة للتعديل إلى الحالة (state). ويتجنب تغيير الاسم تنبيه الـ lint لأن المصرّف (compiler) يتوقف عن استنتاجه ref.
