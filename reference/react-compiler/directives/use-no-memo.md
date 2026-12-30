---
title: "use no memo"
titleForTitleTag: "الـ directive 'use no memo'"
---

<Intro>

يمنع `"use no memo"` React Compiler من تحسين الدالة (function).

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `"use no memo"` {/*use-no-memo*/}

أضف `"use no memo"` في بداية الدالة (function) لمنع React Compiler من تحسينها.

```js {1}
function MyComponent() {
  "use no memo";
  // ...
}
```

عندما تحتوي الدالة على `"use no memo"`، يتجاوزها React Compiler بالكامل أثناء التحسين. يفيد هذا كمخرج طوارئ (escape hatch) مؤقت عند تصحيح الأخطاء، أو عند التعامل مع شيفرة لا تعمل بشكل صحيح مع المصرّف (compiler).

#### محاذير {/*caveats*/}

* يجب أن يكون `"use no memo"` في بداية جسم الدالة (function) تمامًا، قبل أي استيراد أو شيفرة أخرى (التعليقات مسموحة).
* يجب كتابة الـ directive بعلامات اقتباس مزدوجة أو مفردة، لا بعلامات الاقتباس المائلة (backticks).
* يجب أن يطابق الـ directive تمامًا `"use no memo"` أو اسمه البديل `"use no forget"`.
* يتقدّم هذا الـ directive على جميع أنماط التصريف والـ directives الأخرى.
* هو مخصص أداةً مؤقتة لتصحيح الأخطاء، لا حلًّا دائمًا.

### كيف يستثني `"use no memo"` الدالة من التحسين {/*how-use-no-memo-opts-out*/}

يحلّل React Compiler شيفرتك وقت البناء ليطبّق التحسينات. ويضع `"use no memo"` حدًّا صريحًا يخبر المصرّف (compiler) بأن يتجاوز الدالة (function) بالكامل.

يتقدّم هذا الـ directive على جميع الإعدادات الأخرى:
* في وضع `all`: تُتجاوز الدالة رغم الإعداد العام
* في وضع `infer`: تُتجاوز الدالة حتى لو كانت القواعد الاستدلالية ستحسّنها

يعامل المصرّف هذه الدوال كما لو أن React Compiler غير مفعَّل، فيتركها تمامًا كما كُتبت.

### متى تستخدم `"use no memo"` {/*when-to-use*/}

ينبغي استخدام `"use no memo"` باعتدال وبصورة مؤقتة. ومن الحالات الشائعة:

#### تصحيح مشكلات المصرّف {/*debugging-compiler*/}
عندما تشك في أن المصرّف (compiler) يسبب مشكلات، عطّل التحسين مؤقتًا لعزل المشكلة:

```js
function ProblematicComponent({ data }) {
  "use no memo"; // TODO: Remove after fixing issue #123

  // Rules of React violations that weren't statically detected
  // ...
}
```

#### التكامل مع المكتبات الخارجية {/*third-party*/}
عند التكامل مع مكتبات قد لا تكون متوافقة مع المصرّف (compiler):

```js
function ThirdPartyWrapper() {
  "use no memo";

  useThirdPartyHook(); // Has side effects that compiler might optimize incorrectly
  // ...
}
```

---

## الاستخدام {/*usage*/}

يوضع الـ directive `"use no memo"` في بداية جسم الدالة (function) ليمنع React Compiler من تحسينها:

```js
function MyComponent() {
  "use no memo";
  // Function body
}
```

ويمكن أيضًا وضعه في أعلى الملف ليشمل جميع الدوال في ذلك الـ module:

```js
"use no memo";

// All functions in this file will be skipped by the compiler
```

ويتغلّب `"use no memo"` على مستوى الدالة على الـ directive على مستوى الـ module.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### الـ directive لا يمنع التصريف {/*not-preventing*/}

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
