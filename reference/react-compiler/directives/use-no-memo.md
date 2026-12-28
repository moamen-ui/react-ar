---
title: "use no memo"
titleForTitleTag: "توجيه 'use no memo'"
---

<Intro>

يمنع `"use no memo"` مصرِّف React (React Compiler) من تحسين الدالة.

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `"use no memo"` {/*use-no-memo*/}

أضف `"use no memo"` في بداية الدالة لمنع المصرِّف من تحسينها.

```js {1}
function MyComponent() {
  "use no memo";
  // ...
}
```

عندما تحتوي الدالة على `"use no memo"`، يتجاوزها مصرِّف React بالكامل أثناء التحسين. يفيد هذا كمخرج مؤقت عند تصحيح الأخطاء، أو عند التعامل مع شيفرة لا تعمل بشكل صحيح مع المصرِّف.

#### محاذير {/*caveats*/}

* يجب أن يكون `"use no memo"` في بداية جسم الدالة تمامًا، قبل أي استيراد أو شيفرة أخرى (التعليقات مسموحة).
* يجب كتابة التوجيه بعلامات اقتباس مزدوجة أو مفردة، لا بعلامات الاقتباس المائلة (backticks).
* يجب أن يطابق التوجيه تمامًا `"use no memo"` أو اسمه البديل `"use no forget"`.
* يتقدّم هذا التوجيه على جميع أنماط التصريف والتوجيهات الأخرى.
* هو مخصص أداةً مؤقتة لتصحيح الأخطاء، لا حلًّا دائمًا.

### كيف يستثني `"use no memo"` الدالة من التحسين {/*how-use-no-memo-opts-out*/}

يحلّل مصرِّف React شيفرتك وقت البناء ليطبّق التحسينات. ويضع `"use no memo"` حدًّا صريحًا يخبر المصرِّف بأن يتجاوز الدالة بالكامل.

يتقدّم هذا التوجيه على جميع الإعدادات الأخرى:
* في وضع `all`: تُتجاوز الدالة رغم الإعداد العام
* في وضع `infer`: تُتجاوز الدالة حتى لو كانت القواعد الاستدلالية ستحسّنها

يعامل المصرِّف هذه الدوال كما لو أن مصرِّف React غير مفعَّل، فيتركها تمامًا كما كُتبت.

### متى تستخدم `"use no memo"` {/*when-to-use*/}

ينبغي استخدام `"use no memo"` باعتدال وبصورة مؤقتة. ومن الحالات الشائعة:

#### تصحيح مشكلات المصرِّف {/*debugging-compiler*/}
عندما تشك في أن المصرِّف يسبب مشكلات، عطّل التحسين مؤقتًا لعزل المشكلة:

```js
function ProblematicComponent({ data }) {
  "use no memo"; // TODO: Remove after fixing issue #123

  // Rules of React violations that weren't statically detected
  // ...
}
```

#### التكامل مع المكتبات الخارجية {/*third-party*/}
عند التكامل مع مكتبات قد لا تكون متوافقة مع المصرِّف:

```js
function ThirdPartyWrapper() {
  "use no memo";

  useThirdPartyHook(); // Has side effects that compiler might optimize incorrectly
  // ...
}
```

---

## الاستخدام {/*usage*/}

يُوضع التوجيه `"use no memo"` في بداية جسم الدالة ليمنع مصرِّف React من تحسينها:

```js
function MyComponent() {
  "use no memo";
  // Function body
}
```

ويمكن أيضًا وضعه في أعلى الملف ليشمل جميع الدوال في تلك الوحدة:

```js
"use no memo";

// All functions in this file will be skipped by the compiler
```

ويتغلّب `"use no memo"` على مستوى الدالة على التوجيه على مستوى الوحدة.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### التوجيه لا يمنع التصريف {/*not-preventing*/}

إذا كان `"use no memo"` لا يعمل:

```js
// ❌ Wrong - directive after code
function Component() {
  const data = getData();
  "use no memo"; // Too late!
}

// ✅ Correct - directive first
function Component() {
  "use no memo";
  const data = getData();
}
```

تحقق أيضًا مما يلي:
* الإملاء: يجب أن يكون `"use no memo"` تمامًا
* علامات الاقتباس: يجب أن تكون مفردة أو مزدوجة، لا علامات الاقتباس المائلة

### أفضل الممارسات {/*best-practices*/}

**وثّق دائمًا سبب تعطيل التحسين:**

```js
// ✅ Good - clear explanation and tracking
function DataProcessor() {
  "use no memo"; // TODO: Remove after fixing rule of react violation
  // ...
}

// ❌ Bad - no explanation
function Mystery() {
  "use no memo";
  // ...
}
```

### انظر أيضًا {/*see-also*/}

* [`"use memo"`](/reference/react-compiler/directives/use-memo) - للاشتراك في التصريف
* [React Compiler](/learn/react-compiler) - دليل البدء
