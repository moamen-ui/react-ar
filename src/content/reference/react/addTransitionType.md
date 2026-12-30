---
title: addTransitionType
---

<Intro>

تتيح لك `addTransitionType` تحديد سبب الـ Transition.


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

- `type`: نوع الـ Transition المراد إضافته. يمكن أن يكون أي سلسلة نصية (string).

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `addTransitionType` أي شيء.

#### محاذير {/*caveats*/}

- إذا دُمجت عدة Transitions، تُجمع جميع أنواع الـ Transition. ويمكنك أيضًا إضافة أكثر من نوع إلى Transition واحد.
- تُعاد أنواع الـ Transition إلى حالتها الأولى بعد كل commit. أي أن الـ fallback الخاص بـ `<Suspense>` سيربط الأنواع بعد `startTransition`، أما كشف المحتوى فلن يربطها.

---

## الاستخدام {/*usage*/}

### إضافة سبب الـ Transition {/*adding-the-cause-of-a-transition*/}

استدعِ `addTransitionType` داخل `startTransition` للإشارة إلى سبب الـ Transition:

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

عندما تستدعي <CodeStep step={1}>addTransitionType</CodeStep> داخل نطاق <CodeStep step={2}>startTransition</CodeStep>، يربط React القيمة <CodeStep step={3}>submit-click</CodeStep> بالـ Transition بوصفها أحد أسبابه.

يمكن حاليًا استخدام أنواع الـ Transition لتخصيص رسوم متحركة مختلفة بحسب سبب الـ Transition. وأمامك ثلاث طرق للاختيار من بينها:

- [تخصيص الرسوم المتحركة باستخدام أنواع الـ View Transition في المتصفح](#customize-animations-using-browser-view-transition-types)
- [تخصيص الرسوم المتحركة باستخدام الصنف (class) الخاص بـ `View Transition`](#customize-animations-using-view-transition-class)
- [تخصيص الرسوم المتحركة باستخدام أحداث `ViewTransition`](#customize-animations-using-viewtransition-events)

وفي المستقبل، نخطط لدعم حالات استخدام أخرى لسبب الـ Transition.

---
### تخصيص الرسوم المتحركة باستخدام أنواع الـ View Transition في المتصفح {/*customize-animations-using-browser-view-transition-types*/}

عندما يُفعَّل [`ViewTransition`](/reference/react/ViewTransition) بسبب Transition، يضيف React جميع أنواع الـ Transition إلى العنصر (element) بوصفها [أنواع الـ View Transition](https://www.w3.org/TR/css-view-transitions-2/#active-view-transition-pseudo-examples) في المتصفح.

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

يمكنك تخصيص الرسوم المتحركة لـ `ViewTransition` المُفعَّل بحسب النوع، وذلك بتمرير كائن (object) إلى الصنف (class) الخاص بـ View Transition:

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

ويمكن دمج ذلك مع الـ props enter/exit/update/layout/share لتحقيق التطابق بحسب نوع المحفّز ونوع الـ Transition.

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

يمكنك استخدام الأحداث (event) الخاصة بـ View Transition لتخصيص الرسوم المتحركة برمجيًا (imperatively) لـ `ViewTransition` المُفعَّل بحسب النوع:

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
