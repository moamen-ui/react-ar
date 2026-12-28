---
title: "use memo"
titleForTitleTag: "'use memo' directive"
---

<Intro>

يضع `"use memo"` علامة على دالة لتحسينها بواسطة React Compiler.

</Intro>

<Note>

في معظم الحالات لا تحتاج إلى `"use memo"`. فهو مطلوب أساسًا في الوضع `annotation` الذي يجب فيه وسم الدوال صراحةً لتحسينها. أما في الوضع `infer`، فيكتشف المصرِّف المكوّنات والخطّافات تلقائيًا من أنماط تسميتها (PascalCase للمكوّنات، والبادئة `use` للخطّافات). وإذا لم يُصرَّف مكوّن أو خطّاف في الوضع `infer`، فعليك تصحيح تسميته لتتبع الاصطلاح بدلًا من فرض التصريف باستخدام `"use memo"`.

</Note>

<InlineToc />

---

## المرجع {/*reference*/}

### `"use memo"` {/*use-memo*/}

أضف `"use memo"` في بداية الدالة لوسمها للتحسين بواسطة React Compiler.

```js {1}
function MyComponent() {
  "use memo";
  // ...
}
```

عندما تحتوي الدالة على `"use memo"`، يحلل React Compiler الدالة ويحسّنها أثناء البناء. وسيحفظ المصرِّف نتائج القيم والمكوّنات تلقائيًا (memoize) لمنع إعادة الحساب وإعادة التصيير غير الضرورية.

#### محاذير {/*caveats*/}

* يجب أن يكون `"use memo"` في بداية جسم الدالة تمامًا، قبل أي استيراد أو شيفرة أخرى (التعليقات مسموحة).
* يجب كتابة التوجيه (directive) بعلامات اقتباس مزدوجة أو مفردة، وليس بعلامات الاقتباس المائلة (backticks).
* يجب أن يطابق التوجيه `"use memo"` تمامًا.
* يُعالَج أول توجيه فقط في الدالة، وتُتجاهل التوجيهات الإضافية.
* يعتمد أثر التوجيه على إعداد [`compilationMode`](/reference/react-compiler/compilationMode) لديك.

### كيف يضع `"use memo"` علامة على الدوال للتحسين {/*how-use-memo-marks*/}

في تطبيق React يستخدم React Compiler، تُحلَّل الدوال وقت البناء لتحديد إمكانية تحسينها. افتراضيًا يستنتج المصرِّف تلقائيًا المكوّنات التي سيحفظ نتائجها، لكن ذلك قد يعتمد على إعداد [`compilationMode`](/reference/react-compiler/compilationMode) إذا ضبطته.

يضع `"use memo"` علامة صريحة على الدالة لتحسينها، متجاوزًا السلوك الافتراضي:

* في الوضع `annotation`: تُحسَّن فقط الدوال التي تحمل `"use memo"`
* في الوضع `infer`: يستخدم المصرِّف قواعد الاستدلال، لكن `"use memo"` يفرض التحسين
* في الوضع `all`: يُحسَّن كل شيء افتراضيًا، مما يجعل `"use memo"` زائدًا عن الحاجة

يُنشئ التوجيه حدًّا واضحًا في قاعدة الشيفرة بين الشيفرة المحسَّنة وغير المحسَّنة، مما يمنحك تحكمًا دقيقًا في عملية التصريف.

### متى تستخدم `"use memo"` {/*when-to-use*/}

فكّر في استخدام `"use memo"` في الحالات التالية:

#### عندما تستخدم وضع annotation {/*annotation-mode-use*/}
في `compilationMode: 'annotation'`، يكون التوجيه مطلوبًا لكل دالة تريد تحسينها:

```js
// ✅ This component will be optimized
function OptimizedList() {
  "use memo";
  // ...
}

// ❌ This component won't be optimized
function SimpleWrapper() {
  // ...
}
```

#### عندما تعتمد React Compiler تدريجيًا {/*gradual-adoption*/}
ابدأ بالوضع `annotation` وحسّن المكوّنات المستقرة بشكل انتقائي:

```js
// Start by optimizing leaf components
function Button({ onClick, children }) {
  "use memo";
  // ...
}

// Gradually move up the tree as you verify behavior
function ButtonGroup({ buttons }) {
  "use memo";
  // ...
}
```

---

## الاستخدام {/*usage*/}

### العمل مع أوضاع التصريف المختلفة {/*compilation-modes*/}

يتغير سلوك `"use memo"` بحسب إعدادات المصرِّف لديك:

```js
// babel.config.js
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'annotation' // or 'infer' or 'all'
    }]
  ]
};
```

#### وضع annotation {/*annotation-mode-example*/}
```js
// ✅ Optimized with "use memo"
function ProductCard({ product }) {
  "use memo";
  // ...
}

// ❌ Not optimized (no directive)
function ProductList({ products }) {
  // ...
}
```

#### وضع infer (الافتراضي) {/*infer-mode-example*/}
```js
// Automatically memoized because this is named like a Component
function ComplexDashboard({ data }) {
  // ...
}

// Skipped: Is not named like a Component
function simpleDisplay({ text }) {
  // ...
}
```

في الوضع `infer`، يكتشف المصرِّف المكوّنات والخطّافات تلقائيًا من أنماط تسميتها (PascalCase للمكوّنات، والبادئة `use` للخطّافات). وإذا لم يُصرَّف مكوّن أو خطّاف في الوضع `infer`، فعليك تصحيح تسميته لتتبع الاصطلاح بدلًا من فرض التصريف باستخدام `"use memo"`.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### التحقق من التحسين {/*verifying-optimization*/}

للتأكد من أن مكوّنك يُحسَّن:

1. افحص الناتج المصرَّف في عملية البناء
2. استخدم React DevTools للبحث عن الشارة Memo ✨

### انظر أيضًا {/*see-also*/}

* [`"use no memo"`](/reference/react-compiler/directives/use-no-memo) - للاستثناء من التصريف
* [`compilationMode`](/reference/react-compiler/compilationMode) - لضبط سلوك التصريف
* [React Compiler](/learn/react-compiler) - دليل البدء
