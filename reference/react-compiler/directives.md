---
title: التوجيهات
---

<Intro>
توجيهات React Compiler (directives) هي سلاسل نصية حرفية خاصة تتحكم فيما إذا كانت دوال محددة ستُصرَّف أم لا.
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

توفّر توجيهات React Compiler تحكمًا دقيقًا في الدوال التي يحسّنها المصرِّف. وهي سلاسل نصية حرفية توضع في بداية جسم الدالة أو في أعلى الوحدة (module).

### التوجيهات المتاحة {/*available-directives*/}

* **[`"use memo"`](/reference/react-compiler/directives/use-memo)** - يُدرج الدالة في التصريف
* **[`"use no memo"`](/reference/react-compiler/directives/use-no-memo)** - يستثني الدالة من التصريف

### مقارنة سريعة {/*quick-comparison*/}

| التوجيه | الغرض | متى تستخدمه |
|-----------|---------|-------------|
| [`"use memo"`](/reference/react-compiler/directives/use-memo) | فرض التصريف | عند استخدام وضع `annotation` أو لتجاوز الاستدلالات التي يعتمدها وضع `infer` |
| [`"use no memo"`](/reference/react-compiler/directives/use-no-memo) | منع التصريف | عند تصحيح الأخطاء أو العمل مع شيفرة غير متوافقة |

---

## الاستخدام {/*usage*/}

### التوجيهات على مستوى الدالة {/*function-level*/}

ضع التوجيهات في بداية الدالة للتحكم في تصريفها:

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

### التوجيهات على مستوى الوحدة {/*module-level*/}

ضع التوجيهات في أعلى الملف لتؤثر في كل الدوال في تلك الوحدة:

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

تتصرف التوجيهات بشكل مختلف بحسب [`compilationMode`](/reference/react-compiler/compilationMode):

* **وضع `annotation`**: تُصرَّف فقط الدوال التي تحمل `"use memo"`
* **وضع `infer`**: يقرر المصرِّف ما يُصرَّف، وتتجاوز التوجيهات قراراته
* **وضع `all`**: يُصرَّف كل شيء، ويمكن لـ `"use no memo"` استثناء دوال محددة

---

## أفضل الممارسات {/*best-practices*/}

### استخدم التوجيهات باعتدال {/*use-sparingly*/}

التوجيهات مخرج طوارئ. فضّل ضبط المصرِّف على مستوى المشروع:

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

### وثّق استخدام التوجيه {/*document-usage*/}

اشرح دائمًا سبب استخدام التوجيه:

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

ينبغي أن تكون توجيهات الاستثناء مؤقتة:

1. أضف التوجيه مع تعليق TODO
2. أنشئ بلاغًا (issue) لتتبّع المشكلة
3. أصلح المشكلة الأساسية
4. أزل التوجيه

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

للاطلاع على مشكلات محددة تتعلق بالتوجيهات، راجع أقسام استكشاف الأخطاء وإصلاحها في:

* [استكشاف أخطاء `"use memo"` وإصلاحها](/reference/react-compiler/directives/use-memo#troubleshooting)
* [استكشاف أخطاء `"use no memo"` وإصلاحها](/reference/react-compiler/directives/use-no-memo#troubleshooting)

### مشكلات شائعة {/*common-issues*/}

1. **تجاهُل التوجيه**: تحقق من موضعه (يجب أن يكون الأول) ومن إملائه
2. **التصريف ما زال يحدث**: تحقق من إعداد `ignoreUseNoForget`
3. **توجيه الوحدة لا يعمل**: تأكد من أنه يسبق كل عبارات الاستيراد

---

## انظر أيضًا {/*see-also*/}

* [`compilationMode`](/reference/react-compiler/compilationMode) - لضبط كيفية اختيار المصرِّف لما يحسّنه
* [`Configuration`](/reference/react-compiler/configuration) - كل خيارات إعداد المصرِّف
* [توثيق React Compiler](/learn/react-compiler) - دليل البدء
