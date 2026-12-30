---
title: الـ directives
---

<Intro>
الـ directives الخاصة بـ React Compiler هي سلاسل نصية (string) حرفية خاصة تتحكم فيما إذا كانت دوال (function) محددة ستُصرَّف أم لا.
</Intro>

```js
function MyComponent() {
  "use memo"; // Opt this component into compilation
  return <div>{/* ... */}</div>;
}
```

<InlineToc />

---

## نظرة عامة {/*overview*/}

توفّر الـ directives الخاصة بـ React Compiler تحكمًا دقيقًا في الدوال (function) التي يحسّنها المصرّف (compiler). وهي سلاسل نصية (string) حرفية توضع في بداية جسم الدالة أو في أعلى الـ module.

### الـ directives المتاحة {/*available-directives*/}

* **[`"use memo"`](/reference/react-compiler/directives/use-memo)** - يُدرج الدالة (function) في التصريف
* **[`"use no memo"`](/reference/react-compiler/directives/use-no-memo)** - يستثني الدالة من التصريف

### مقارنة سريعة {/*quick-comparison*/}

| الـ directive | الغرض | متى تستخدمه |
|-----------|---------|-------------|
| [`"use memo"`](/reference/react-compiler/directives/use-memo) | فرض التصريف | عند استخدام وضع `annotation` أو لتجاوز الاستدلالات التي يعتمدها وضع `infer` |
| [`"use no memo"`](/reference/react-compiler/directives/use-no-memo) | منع التصريف | عند تصحيح الأخطاء أو العمل مع شيفرة غير متوافقة |

---

## الاستخدام {/*usage*/}

### الـ directives على مستوى الدالة {/*function-level*/}

ضع الـ directives في بداية الدالة (function) للتحكم في تصريفها:

```js
// Opt into compilation
function OptimizedComponent() {
  "use memo";
  return <div>This will be optimized</div>;
}

// Opt out of compilation
function UnoptimizedComponent() {
  "use no memo";
  return <div>This won't be optimized</div>;
}
```

### الـ directives على مستوى الـ module {/*module-level*/}

ضع الـ directives في أعلى الملف لتؤثر في كل الدوال (function) في ذلك الـ module:

```js
// At the very top of the file
"use memo";

// All functions in this file will be compiled
function Component1() {
  return <div>Compiled</div>;
}

function Component2() {
  return <div>Also compiled</div>;
}

// Can be overridden at function level
function Component3() {
  "use no memo"; // This overrides the module directive
  return <div>Not compiled</div>;
}
```

### التفاعل مع أوضاع التصريف {/*compilation-modes*/}

تتصرف الـ directives بشكل مختلف بحسب [`compilationMode`](/reference/react-compiler/compilationMode):

* **وضع `annotation`**: تُصرَّف فقط الدوال (function) التي تحمل `"use memo"`
* **وضع `infer`**: يقرر المصرّف (compiler) ما يُصرَّف، وتتجاوز الـ directives قراراته
* **وضع `all`**: يُصرَّف كل شيء، ويمكن لـ `"use no memo"` استثناء دوال محددة

---

## أفضل الممارسات {/*best-practices*/}

### استخدم الـ directives باعتدال {/*use-sparingly*/}

الـ directives مخارج طوارئ (escape hatch). فضّل ضبط المصرّف (compiler) على مستوى المشروع:

```js
// ✅ Good - project-wide configuration
{
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'infer'
    }]
  ]
}

// ⚠️ Use directives only when needed
function SpecialCase() {
  "use no memo"; // Document why this is needed
  // ...
}
```

### وثّق استخدام الـ directive {/*document-usage*/}

اشرح دائمًا سبب استخدام الـ directive:

```js
// ✅ Good - clear explanation
function DataGrid() {
  "use no memo"; // TODO: Remove after fixing issue with dynamic row heights (JIRA-123)
  // Complex grid implementation
}

// ❌ Bad - no explanation
function Mystery() {
  "use no memo";
  // ...
}
```

### خطّط لإزالته {/*plan-removal*/}

ينبغي أن تكون الـ directives المستخدمة للاستثناء مؤقتة:

1. أضف الـ directive مع تعليق TODO
2. أنشئ بلاغًا (issue) لتتبّع المشكلة
3. أصلح المشكلة الأساسية
4. أزل الـ directive

```js
function TemporaryWorkaround() {
  "use no memo"; // TODO: Remove after upgrading ThirdPartyLib to v2.0
  return <ThirdPartyComponent />;
}
```

---

## أنماط شائعة {/*common-patterns*/}

### الاعتماد التدريجي {/*gradual-adoption*/}

عند اعتماد React Compiler في قاعدة شيفرة كبيرة:

```js
// Start with annotation mode
{
  compilationMode: 'annotation'
}

// Opt in stable components
function StableComponent() {
  "use memo";
  // Well-tested component
}

// Later, switch to infer mode and opt out problematic ones
function ProblematicComponent() {
  "use no memo"; // Fix issues before removing
  // ...
}
```


---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

للاطلاع على مشكلات محددة تتعلق بالـ directives، راجع أقسام استكشاف الأخطاء وإصلاحها في:

* [استكشاف أخطاء `"use memo"` وإصلاحها](/reference/react-compiler/directives/use-memo#troubleshooting)
* [استكشاف أخطاء `"use no memo"` وإصلاحها](/reference/react-compiler/directives/use-no-memo#troubleshooting)

### مشكلات شائعة {/*common-issues*/}

1. **تجاهُل الـ directive**: تحقق من موضعه (يجب أن يكون الأول) ومن إملائه
2. **التصريف ما زال يحدث**: تحقق من إعداد `ignoreUseNoForget`
3. **الـ directive الخاص بالـ module لا يعمل**: تأكد من أنه يسبق كل عبارات الاستيراد

---

## انظر أيضًا {/*see-also*/}

* [`compilationMode`](/reference/react-compiler/compilationMode) - لضبط كيفية اختيار المصرّف (compiler) لما يحسّنه
* [`Configuration`](/reference/react-compiler/configuration) - كل خيارات إعداد المصرّف
* [توثيق React Compiler](/learn/react-compiler) - دليل البدء
