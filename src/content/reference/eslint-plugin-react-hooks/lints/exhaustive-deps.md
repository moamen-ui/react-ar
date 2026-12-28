---
title: exhaustive-deps
---

<Intro>

تتحقق من أن مصفوفات التبعيات في خطّافات (Hooks) React تحتوي على جميع التبعيات اللازمة.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

تقبل خطّافات React مثل `useEffect` و`useMemo` و`useCallback` مصفوفات تبعيات. وعندما لا تُدرج في مصفوفة التبعيات قيمةٌ مستخدمة داخل هذه الخطّافات، فلن يعيد React تشغيل التأثير (Effect) ولن يعيد حساب القيمة عند تغيّر تلك التبعية. ينتج عن ذلك إغلاقات قديمة (stale closures) يستخدم فيها الخطّاف قيمًا قديمة.

## المخالفات الشائعة {/*common-violations*/}

يحدث هذا الخطأ غالبًا عندما تحاول «خداع» React بشأن التبعيات للتحكم في وقت تشغيل التأثير. ينبغي أن تزامن التأثيرات مكوّنك مع الأنظمة الخارجية. وتخبر مصفوفة التبعيات React بالقيم التي يستخدمها التأثير، ليعرف متى يعيد المزامنة.

إذا وجدت نفسك تصارع أداة الفحص (linter)، فالأرجح أنك تحتاج إلى إعادة هيكلة شيفرتك. راجع [إزالة تبعيات التأثير](/learn/removing-effect-dependencies) لتعرف كيف.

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

### إضافة دالة كتبعية تسبب حلقات لا نهائية {/*function-dependency-loops*/}

لديك تأثير، لكنك تنشئ دالة جديدة في كل تصيير:

```js
// ❌ Causes infinite loop
const logItems = () => {
  console.log(items);
};

useEffect(() => {
  logItems();
}, [logItems]); // Infinite loop!
```

في معظم الحالات لا تحتاج إلى التأثير. استدعِ الدالة في المكان الذي يقع فيه الإجراء بدلًا من ذلك:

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

وإذا كنت تحتاج إلى التأثير فعلًا (مثلًا للاشتراك في شيء خارجي)، فاجعل التبعية مستقرة:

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

### تشغيل التأثير مرة واحدة فقط {/*effect-on-mount*/}

تريد تشغيل تأثير مرة واحدة عند التركيب، لكن أداة الفحص تشتكي من تبعيات ناقصة:

```js
// ❌ Missing dependency
useEffect(() => {
  sendAnalytics(userId);
}, []); // Missing 'userId'
```

إما أن تُدرج التبعية (وهذا هو الموصى به)، أو تستخدم مرجعًا (ref) إذا كنت تحتاج فعلًا إلى التشغيل مرة واحدة:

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

يمكنك ضبط خطّافات تأثير مخصصة باستخدام إعدادات ESLint المشتركة (متاحة في `eslint-plugin-react-hooks` بدءًا من الإصدار 6.1.1):

```js
{
  "settings": {
    "react-hooks": {
      "additionalEffectHooks": "(useMyEffect|useCustomEffect)"
    }
  }
}
```

- `additionalEffectHooks`: نمط تعبير نمطي (regex) يطابق الخطّافات المخصصة التي ينبغي فحص تبعياتها فحصًا شاملًا. وتُشارَك هذه الإعدادات بين جميع قواعد `react-hooks`.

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

- `additionalHooks`: تعبير نمطي للخطّافات التي ينبغي فحص تبعياتها فحصًا شاملًا. **ملاحظة:** إذا حُدد هذا الخيار على مستوى القاعدة، فستكون له الأولوية على إعدادات `settings` المشتركة.