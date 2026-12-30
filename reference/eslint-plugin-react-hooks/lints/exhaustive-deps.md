---
title: exhaustive-deps
---

<Intro>

تتحقق من أن مصفوفات (array) الـ dependencies في الـ Hooks الخاصة بـ React تحتوي على جميع الـ dependencies اللازمة.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

تقبل الـ Hooks في React مثل `useEffect` و`useMemo` و`useCallback` مصفوفات (array) dependencies. وعندما لا تُدرج في مصفوفة الـ dependencies قيمةٌ مستخدمة داخل هذه الـ Hooks، فلن يعيد React تشغيل الـ Effect ولن يعيد حساب القيمة عند تغيّر ذلك الـ dependency. ينتج عن ذلك إغلاقات قديمة (stale closure) يستخدم فيها الـ hook قيمًا قديمة.

## المخالفات الشائعة {/*common-violations*/}

يحدث هذا الخطأ غالبًا عندما تحاول «خداع» React بشأن الـ dependencies للتحكم في وقت تشغيل الـ Effect. ينبغي استخدام الـ Effects لمزامنة الـ component مع الأنظمة الخارجية. وتخبر مصفوفة (array) الـ dependencies React بالقيم التي يستخدمها الـ Effect، ليعرف متى يعيد المزامنة.

إذا وجدت نفسك تصارع الـ linter، فالأرجح أنك تحتاج إلى إعادة هيكلة شيفرتك. راجع [إزالة الـ dependencies الخاصة بالـ Effect](/learn/removing-effect-dependencies) لتعرف كيف.

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ Missing dependency
useEffect(() => {
  console.log(count);
}, []); // Missing 'count'

// ❌ Missing prop
useEffect(() => {
  fetchUser(userId);
}, []); // Missing 'userId'

// ❌ Incomplete dependencies
useMemo(() => {
  return items.sort(sortOrder);
}, [items]); // Missing 'sortOrder'
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ All dependencies included
useEffect(() => {
  console.log(count);
}, [count]);

// ✅ All dependencies included
useEffect(() => {
  fetchUser(userId);
}, [userId]);
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### إضافة دالة كـ dependency تسبب حلقات لا نهائية {/*function-dependency-loops*/}

لديك Effect، لكنك تنشئ دالة (function) جديدة في كل render:

```js
// ❌ Causes infinite loop
const logItems = () => {
  console.log(items);
};

useEffect(() => {
  logItems();
}, [logItems]); // Infinite loop!
```

في معظم الحالات لا تحتاج إلى الـ Effect. استدعِ الدالة في المكان الذي يقع فيه الإجراء بدلًا من ذلك:

```js
// ✅ Call it from the event handler
const logItems = () => {
  console.log(items);
};

return <button onClick={logItems}>Log</button>;

// ✅ Or derive during render if there's no side effect
items.forEach(item => {
  console.log(item);
});
```

وإذا كنت تحتاج إلى الـ Effect فعلًا (مثلًا لعمل subscribe في شيء خارجي)، فاجعل الـ dependency مستقرًا:

```js
// ✅ useCallback keeps the function reference stable
const logItems = useCallback(() => {
  console.log(items);
}, [items]);

useEffect(() => {
  logItems();
}, [logItems]);

// ✅ Or move the logic straight into the effect
useEffect(() => {
  console.log(items);
}, [items]);
```

### تشغيل الـ Effect مرة واحدة فقط {/*effect-on-mount*/}

تريد تشغيل Effect مرة واحدة عند الـ mount، لكن الـ linter يشتكي من dependencies ناقصة:

```js
// ❌ Missing dependency
useEffect(() => {
  sendAnalytics(userId);
}, []); // Missing 'userId'
```

إما أن تُدرج الـ dependency (وهذا هو الموصى به)، أو تستخدم ref إذا كنت تحتاج فعلًا إلى التشغيل مرة واحدة:

```js
// ✅ Include dependency
useEffect(() => {
  sendAnalytics(userId);
}, [userId]);

// ✅ Or use a ref guard inside an effect
const sent = useRef(false);

useEffect(() => {
  if (sent.current) {
    return;
  }

  sent.current = true;
  sendAnalytics(userId);
}, [userId]);
```

## الخيارات {/*options*/}

يمكنك ضبط الـ custom Hooks الخاصة بالـ Effect باستخدام إعدادات ESLint المشتركة (متاحة في `eslint-plugin-react-hooks` بدءًا من الإصدار 6.1.1):

```js
{
  "settings": {
    "react-hooks": {
      "additionalEffectHooks": "(useMyEffect|useCustomEffect)"
    }
  }
}
```

- `additionalEffectHooks`: نمط تعبير نمطي (regex) يطابق الـ custom Hooks التي ينبغي فحص الـ dependencies الخاصة بها فحصًا شاملًا. وتُشارَك هذه الإعدادات بين جميع قواعد `react-hooks`.

للتوافق مع الإصدارات السابقة، تقبل هذه القاعدة أيضًا خيارًا على مستوى القاعدة:

```js
{
  "rules": {
    "react-hooks/exhaustive-deps": ["warn", {
      "additionalHooks": "(useMyCustomHook|useAnotherHook)"
    }]
  }
}
```

- `additionalHooks`: تعبير نمطي للـ Hooks التي ينبغي فحص الـ dependencies الخاصة بها فحصًا شاملًا. **ملاحظة:** إذا حُدد هذا الخيار على مستوى القاعدة، فستكون له الأولوية على إعدادات `settings` المشتركة.