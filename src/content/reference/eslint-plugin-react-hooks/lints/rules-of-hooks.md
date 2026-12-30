---
title: rules-of-hooks
---

<Intro>

تتحقق من أن الـ components والـ hooks تتبع [قواعد الـ Hooks](/reference/rules/rules-of-hooks).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يعتمد React على ترتيب استدعاء الـ hooks ليحافظ على الحالة (state) بشكل صحيح بين عمليات الـ render. ففي كل مرة يعمل فيها React render للـ component، يتوقع أن تُستدعى الـ hooks نفسها بالترتيب نفسه تمامًا. وعندما تُستدعى الـ hooks بشكل شرطي أو داخل حلقات، يفقد React القدرة على معرفة أي حالة تقابل أي استدعاء hook، مما يؤدي إلى أخطاء مثل عدم تطابق الحالة ورسائل الخطأ "Rendered fewer/more hooks than expected".

## المخالفات الشائعة {/*common-violations*/}

تخالف هذه الأنماط قواعد الـ Hooks:

- **الـ hooks داخل الشروط** (`if`/`else`، العامل الثلاثي، `&&`/`||`)
- **الـ hooks داخل الحلقات** (`for`، `while`، `do-while`)
- **الـ hooks بعد عبارة return مبكرة**
- **الـ hooks داخل الـ callbacks ومعالجات الأحداث (event handler)**
- **الـ hooks داخل الدوال (function) غير المتزامنة (asynchronous)**
- **الـ hooks داخل دوال الأصناف (class)**
- **الـ hooks على مستوى الـ module**

<Note>

### الـ hook `use` {/*use-hook*/}

يختلف الـ hook `use` عن بقية الـ hooks في React، إذ يمكنك استدعاؤه بشكل شرطي وداخل الحلقات:

```js
// ✅ `use` can be conditional
if (shouldFetch) {
  const data = use(fetchPromise);
}

// ✅ `use` can be in loops
for (const promise of promises) {
  results.push(use(promise));
}
```

لكن ما زالت هناك قيود على `use`:
- لا يمكن وضعه داخل try/catch
- يجب استدعاؤه داخل component أو hook

اقرأ المزيد: [مرجع الـ API `use`](/reference/react/use)

</Note>

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ Hook in condition
if (isLoggedIn) {
  const [user, setUser] = useState(null);
}

// ❌ Hook after early return
if (!data) return <Loading />;
const [processed, setProcessed] = useState(data);

// ❌ Hook in callback
<button onClick={() => {
  const [clicked, setClicked] = useState(false);
}}/>

// ❌ `use` in try/catch
try {
  const data = use(promise);
} catch (e) {
  // error handling
}

// ❌ Hook at module level
const globalState = useState(0); // Outside component
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
function Component({ isSpecial, shouldFetch, fetchPromise }) {
  // ✅ Hooks at top level
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');

  if (!isSpecial) {
    return null;
  }

  if (shouldFetch) {
    // ✅ `use` can be conditional
    const data = use(fetchPromise);
    return <div>{data}</div>;
  }

  return <div>{name}: {count}</div>;
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أريد جلب البيانات بناءً على شرط ما {/*conditional-data-fetching*/}

أنت تحاول استدعاء useEffect بشكل شرطي:

```js
// ❌ Conditional hook
if (isLoggedIn) {
  useEffect(() => {
    fetchUserData();
  }, []);
}
```

استدعِ الـ hook دائمًا دون شرط، وتحقق من الشرط في داخله:

```js
// ✅ Condition inside hook
useEffect(() => {
  if (isLoggedIn) {
    fetchUserData();
  }
}, [isLoggedIn]);
```

<Note>

توجد طرق أفضل لجلب البيانات من استخدام useEffect. فكّر في استخدام TanStack Query أو useSWR أو React Router 6.4+ لجلب البيانات. تتولى هذه الحلول إزالة تكرار الطلبات (request)، وتخزين الاستجابات (response) مؤقتًا، وتجنّب الـ waterfalls على الشبكة.

اقرأ المزيد: [جلب البيانات](/learn/synchronizing-with-effects#fetching-data)

</Note>

### أحتاج إلى حالة مختلفة لسيناريوهات مختلفة {/*conditional-state-initialization*/}

أنت تحاول تهيئة الحالة (state) بشكل شرطي:

```js
// ❌ Conditional state
if (userType === 'admin') {
  const [permissions, setPermissions] = useState(adminPerms);
} else {
  const [permissions, setPermissions] = useState(userPerms);
}
```

استدعِ useState دائمًا، واضبط القيمة الأولية بشكل شرطي:

```js
// ✅ Conditional initial value
const [permissions, setPermissions] = useState(
  userType === 'admin' ? adminPerms : userPerms
);
```

## الخيارات {/*options*/}

يمكنك ضبط الـ custom hooks الخاصة بالـ Effects باستخدام إعدادات ESLint المشتركة (متاحة في `eslint-plugin-react-hooks` الإصدار 6.1.1 وما بعده):

```js
{
  "settings": {
    "react-hooks": {
      "additionalEffectHooks": "(useMyEffect|useCustomEffect)"
    }
  }
}
```

- `additionalEffectHooks`: تعبير نمطي (regex) يطابق الـ custom hooks التي يجب التعامل معها على أنها Effects. يتيح هذا استدعاء `useEffectEvent` ودوال (function) الأحداث (event) المشابهة من الـ custom hooks الخاصة بالـ Effects لديك.

تستخدم قاعدتا `rules-of-hooks` و`exhaustive-deps` هذه الإعدادات المشتركة، مما يضمن سلوكًا متسقًا في كل عمليات الفحص المتعلقة بالـ hooks.
