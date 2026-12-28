---
title: set-state-in-render
---

<Intro>

تتحقق هذه القاعدة من عدم ضبط الحالة (state) دون شرط أثناء التصيير (render)، لأن ذلك قد يسبب عمليات تصيير إضافية وربما حلقات تصيير لا نهائية.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

استدعاء `setState` دون شرط أثناء التصيير يطلق عملية تصيير أخرى قبل أن تنتهي الحالية. وهذا يُنشئ حلقة لا نهائية تُعطّل تطبيقك.

## المخالفات الشائعة {/*common-violations*/}

### غير صالح {/*invalid*/}

```js {expectedErrors: {'react-compiler': [4]}}
// ❌ Unconditional setState directly in render
function Component({value}) {
  const [count, setCount] = useState(0);
  setCount(value); // Infinite loop!
  return <div>{count}</div>;
}
```

### صالح {/*valid*/}

```js
// ✅ Derive during render
function Component({items}) {
  const sorted = [...items].sort(); // Just calculate it in render
  return <ul>{sorted.map(/*...*/)}</ul>;
}

// ✅ Set state in event handler
function Component() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}

// ✅ Derive from props instead of setting state
function Component({user}) {
  const name = user?.name || '';
  const email = user?.email || '';
  return <div>{name}</div>;
}

// ✅ Conditionally derive state from props and state from previous renders
function Component({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selection, setSelection] = useState(null);

  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) { // This condition makes it valid
    setPrevItems(items);
    setSelection(null);
  }
  // ...
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أريد مزامنة الحالة مع خاصية {/*clamp-state-to-prop*/}

من المشكلات الشائعة محاولة «إصلاح» الحالة بعد التصيير. افترض أنك تريد منع العدّاد من تجاوز الخاصية `max`:

```js
// ❌ Wrong: clamps during render
function Counter({max}) {
  const [count, setCount] = useState(0);

  if (count > max) {
    setCount(max);
  }

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}
```

بمجرد أن يتجاوز `count` القيمة `max`، تبدأ حلقة لا نهائية.

الأفضل غالبًا نقل هذا المنطق إلى الحدث (المكان الذي تُضبط فيه الحالة أول مرة). فمثلًا، يمكنك فرض الحد الأقصى لحظة تحديث الحالة:

```js
// ✅ Clamp when updating
function Counter({max}) {
  const [count, setCount] = useState(0);

  const increment = () => {
    setCount(current => Math.min(current + 1, max));
  };

  return <button onClick={increment}>{count}</button>;
}
```

الآن لا تعمل دالة الضبط إلا استجابةً للنقر، فيُنهي React التصيير بشكل طبيعي، ولا يتجاوز `count` القيمة `max` أبدًا.

في حالات نادرة قد تحتاج إلى تعديل الحالة بناءً على معلومات من عمليات تصيير سابقة. في هذه الحالات، اتبع [هذا النمط](/reference/react/useState#storing-information-from-previous-renders) لضبط الحالة بشرط.
