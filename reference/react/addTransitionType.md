---
title: addTransitionType
---

<Intro>

تتيح لك `addTransitionType` تحديد سبب الانتقال (Transition).


```js
startTransition(() => {
  addTransitionType('my-transition-type');
  setState(newState);
});
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `addTransitionType` {/*addtransitiontype*/}

#### المعاملات {/*parameters*/}

- `type`: نوع الانتقال المراد إضافته. يمكن أن يكون أي سلسلة نصية.

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `addTransitionType` أي شيء.

#### محاذير {/*caveats*/}

- إذا دُمجت عدة انتقالات، تُجمع جميع أنواع الانتقال (Transition Types). ويمكنك أيضًا إضافة أكثر من نوع إلى انتقال واحد.
- تُعاد أنواع الانتقال إلى حالتها الأولى بعد كل التزام (commit). أي أن المحتوى البديل (fallback) الخاص بـ `<Suspense>` سيربط الأنواع بعد `startTransition`، أما كشف المحتوى فلن يربطها.

---

## الاستخدام {/*usage*/}

### إضافة سبب الانتقال {/*adding-the-cause-of-a-transition*/}

استدعِ `addTransitionType` داخل `startTransition` للإشارة إلى سبب الانتقال:

``` [[1, 6, "addTransitionType"], [2, 5, "startTransition", [3, 6, "'submit-click'"]]
import { startTransition, addTransitionType } from 'react';

function Submit({action) {
  function handleClick() {
    startTransition(() => {
      addTransitionType('submit-click');
      action();
    });
  }

  return <button onClick={handleClick}>Click me</button>;
}

```

عندما تستدعي <CodeStep step={1}>addTransitionType</CodeStep> داخل نطاق <CodeStep step={2}>startTransition</CodeStep>، يربط React القيمة <CodeStep step={3}>submit-click</CodeStep> بالانتقال بوصفها أحد أسبابه.

يمكن حاليًا استخدام أنواع الانتقال لتخصيص رسوم متحركة مختلفة بحسب سبب الانتقال. وأمامك ثلاث طرق للاختيار من بينها:

- [تخصيص الرسوم المتحركة باستخدام أنواع انتقال العرض في المتصفح](#customize-animations-using-browser-view-transition-types)
- [تخصيص الرسوم المتحركة باستخدام الصنف (Class) الخاص بـ `View Transition`](#customize-animations-using-view-transition-class)
- [تخصيص الرسوم المتحركة باستخدام أحداث `ViewTransition`](#customize-animations-using-viewtransition-events)

وفي المستقبل، نخطط لدعم حالات استخدام أخرى لسبب الانتقال.

---
### تخصيص الرسوم المتحركة باستخدام أنواع انتقال العرض في المتصفح {/*customize-animations-using-browser-view-transition-types*/}

عندما يُفعَّل [`ViewTransition`](/reference/react/ViewTransition) بسبب انتقال، يضيف React جميع أنواع الانتقال إلى العنصر بوصفها [أنواع انتقال العرض (view transition types)](https://www.w3.org/TR/css-view-transitions-2/#active-view-transition-pseudo-examples) في المتصفح.

يتيح لك ذلك تخصيص رسوم متحركة مختلفة بناءً على نطاقات CSS:

```js [11]
function Component() {
  return (
    <ViewTransition>
      <div>Hello</div>
    </ViewTransition>
  );
}

startTransition(() => {
  addTransitionType('my-transition-type');
  setShow(true);
});
```

```css
:root:active-view-transition-type(my-transition-type) {
  &::view-transition-...(...) {
    ...
  }
}
```

---

### تخصيص الرسوم المتحركة باستخدام الصنف الخاص بـ `View Transition` {/*customize-animations-using-view-transition-class*/}

يمكنك تخصيص الرسوم المتحركة لـ `ViewTransition` المُفعَّل بحسب النوع، وذلك بتمرير كائن إلى الصنف (Class) الخاص بـ View Transition:

```js
function Component() {
  return (
    <ViewTransition enter={{
      'my-transition-type': 'my-transition-class',
    }}>
      <div>Hello</div>
    </ViewTransition>
  );
}

// ...
startTransition(() => {
  addTransitionType('my-transition-type');
  setState(newState);
});
```

إذا تطابق أكثر من نوع، فإنها تُدمج معًا. وإذا لم يتطابق أي نوع، يُستخدم الإدخال الخاص "default" بدلًا منها. وإذا كانت قيمة أي نوع "none"، فإنها تتغلب على غيرها ويُعطَّل `ViewTransition` (أي لا يُسند إليه اسم).

ويمكن دمج ذلك مع الخصائص enter/exit/update/layout/share لتحقيق التطابق بحسب نوع المحفّز ونوع الانتقال.

```js
<ViewTransition enter={{
  'navigation-back': 'enter-right',
  'navigation-forward': 'enter-left',
}}
exit={{
  'navigation-back': 'exit-right',
  'navigation-forward': 'exit-left',
}}>
```

---

### تخصيص الرسوم المتحركة باستخدام أحداث `ViewTransition` {/*customize-animations-using-viewtransition-events*/}

يمكنك استخدام أحداث View Transition لتخصيص الرسوم المتحركة برمجيًا (imperatively) لـ `ViewTransition` المُفعَّل بحسب النوع:

```
<ViewTransition onUpdate={(inst, types) => {
  if (types.includes('navigation-back')) {
    ...
  } else if (types.includes('navigation-forward')) {
    ...
  } else {
    ...
  }
}}>
```

يتيح لك ذلك اختيار رسوم متحركة برمجية مختلفة بحسب السبب.
