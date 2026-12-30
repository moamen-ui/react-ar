---
title: globals
---

<Intro>

تتحقق هذه القاعدة من عدم إسناد قيم إلى المتغيرات العامة (globals) أو تعديل قيمها نفسها (mutation) أثناء الـ render، وذلك جزء من ضمان أن [الـ side effects يجب أن تعمل خارج الـ render](/reference/rules/components-and-hooks-must-be-pure#side-effects-must-run-outside-of-render).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

المتغيرات العامة (global variables) موجودة خارج نطاق تحكّم React. وعندما تعدّلها أثناء الـ render، فإنك تنقض افتراض React بأن الـ render نقي (pure). وقد يؤدي ذلك إلى سلوك مختلف للـ components بين التطوير والإنتاج، ويعطّل Fast Refresh، ويجعل من المستحيل تحسين تطبيقك بميزات مثل React Compiler.

### غير صالح {/*invalid*/}

أمثلة على الشيفرة الخاطئة لهذه القاعدة:

```js
// ❌ Global counter
let renderCount = 0;
function Component() {
  renderCount++; // Mutating global
  return <div>Count: {renderCount}</div>;
}

// ❌ Modifying window properties
function Component({userId}) {
  window.currentUser = userId; // Global mutation
  return <div>User: {userId}</div>;
}

// ❌ Global array push
const events = [];
function Component({event}) {
  events.push(event); // Mutating global array
  return <div>Events: {events.length}</div>;
}

// ❌ Cache manipulation
const cache = {};
function Component({id}) {
  if (!cache[id]) {
    cache[id] = fetchData(id); // Modifying cache during render
  }
  return <div>{cache[id]}</div>;
}
```

### صالح {/*valid*/}

أمثلة على الشيفرة الصحيحة لهذه القاعدة:

```js
// ✅ Use state for counters
function Component() {
  const [clickCount, setClickCount] = useState(0);

  const handleClick = () => {
    setClickCount(c => c + 1);
  };

  return (
    <button onClick={handleClick}>
      Clicked: {clickCount} times
    </button>
  );
}

// ✅ Use context for global values
function Component() {
  const user = useContext(UserContext);
  return <div>User: {user.id}</div>;
}

// ✅ Synchronize external state with React
function Component({title}) {
  useEffect(() => {
    document.title = title; // OK in effect
  }, [title]);

  return <div>Page: {title}</div>;
}
```
