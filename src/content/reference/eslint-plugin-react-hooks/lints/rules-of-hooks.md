---
title: rules-of-hooks
---

<Intro>

تتحقق من أن المكوّنات والخطّافات (Hooks) تتبع [قواعد الخطّافات](/reference/rules/rules-of-hooks).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يعتمد React على ترتيب استدعاء الخطّافات ليحافظ على الحالة بشكل صحيح بين عمليات التصيير. ففي كل مرة يُصيَّر فيها المكوّن، يتوقع React أن تُستدعى الخطّافات نفسها بالترتيب نفسه تمامًا. وعندما تُستدعى الخطّافات بشكل شرطي أو داخل حلقات، يفقد React القدرة على معرفة أي حالة تقابل أي استدعاء خطّاف، مما يؤدي إلى أخطاء مثل عدم تطابق الحالة ورسائل الخطأ "Rendered fewer/more hooks than expected".

## المخالفات الشائعة {/*common-violations*/}

تخالف هذه الأنماط قواعد الخطّافات:

- **الخطّافات داخل الشروط** (`if`/`else`، العامل الثلاثي، `&&`/`||`)
- **الخطّافات داخل الحلقات** (`for`، `while`، `do-while`)
- **الخطّافات بعد عبارة return مبكرة**
- **الخطّافات داخل دوال الاستدعاء ومعالجات الأحداث**
- **الخطّافات داخل الدوال غير المتزامنة**
- **الخطّافات داخل دوال الأصناف (class)**
- **الخطّافات على مستوى الوحدة (module)**

<Note>

### الخطّاف `use` {/*use-hook*/}

يختلف الخطّاف `use` عن بقية خطّافات React، إذ يمكنك استدعاؤه بشكل شرطي وداخل الحلقات:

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
- يجب استدعاؤه داخل مكوّن أو خطّاف

اقرأ المزيد: [مرجع واجهة `use`](/reference/react/use)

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

استدعِ الخطّاف دائمًا دون شرط، وتحقق من الشرط في داخله:

```js
// ✅ Condition inside hook
useEffect(() => {
  if (isLoggedIn) {
    fetchUserData();
  }
}, [isLoggedIn]);
```

<Note>

توجد طرق أفضل لجلب البيانات من استخدام useEffect. فكّر في استخدام TanStack Query أو useSWR أو React Router 6.4+ لجلب البيانات. تتولى هذه الحلول إزالة تكرار الطلبات، وتخزين الاستجابات مؤقتًا، وتجنّب سلاسل الطلبات المتتابعة على الشبكة (network waterfalls).

اقرأ المزيد: [جلب البيانات](/learn/synchronizing-with-effects#fetching-data)

</Note>

### أحتاج إلى حالة مختلفة لسيناريوهات مختلفة {/*conditional-state-initialization*/}

أنت تحاول تهيئة الحالة بشكل شرطي:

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

يمكنك ضبط خطّافات تأثيرات (Effects) مخصصة باستخدام إعدادات ESLint المشتركة (متاحة في `eslint-plugin-react-hooks` الإصدار 6.1.1 وما بعده):

```js
{
  "settings": {
    "react-hooks": {
      "additionalEffectHooks": "(useMyEffect|useCustomEffect)"
    }
  }
}
```

- `additionalEffectHooks`: تعبير نمطي (regex) يطابق الخطّافات المخصصة التي يجب التعامل معها على أنها تأثيرات. يتيح هذا استدعاء `useEffectEvent` ودوال الأحداث المشابهة من خطّافات التأثيرات المخصصة لديك.

تستخدم قاعدتا `rules-of-hooks` و`exhaustive-deps` هذه الإعدادات المشتركة، مما يضمن سلوكًا متسقًا في كل عمليات الفحص المتعلقة بالخطّافات.
