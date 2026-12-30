---
title: الإعدادات
---

<Intro>

تسرد هذه الصفحة جميع خيارات الإعداد المتاحة في React Compiler.

</Intro>

<Note>

تعمل الخيارات الافتراضية في معظم التطبيقات مباشرةً دون أي إعداد. وإذا كانت لديك حاجة خاصة، يمكنك استخدام هذه الخيارات المتقدمة.

</Note>

```js
// babel.config.js
module.exports = {
  plugins: [
    [
      'babel-plugin-react-compiler', {
        // compiler options
      }
    ]
  ]
};
```

---

## التحكم في التصريف {/*compilation-control*/}

تتحكم هذه الخيارات في *ما* يحسّنه المصرّف (compiler) وفي *كيفية* اختياره للـ components والـ hooks التي سيصرّفها.

* يتحكم [`compilationMode`](/reference/react-compiler/compilationMode) في استراتيجية اختيار الدوال (function) المراد تصريفها (مثل: جميع الدوال، أو الدوال الموسومة فقط، أو الاكتشاف الذكي).

```js
{
  compilationMode: 'annotation' // Only compile "use memo" functions
}
```

---

## توافق الإصدارات {/*version-compatibility*/}

يضمن إعداد إصدار React أن يولّد المصرّف (compiler) شيفرة متوافقة مع إصدار React الذي تستخدمه.

يحدد [`target`](/reference/react-compiler/target) إصدار React الذي تستخدمه (17 أو 18 أو 19).

```js
// For React 18 projects
{
  target: '18' // Also requires react-compiler-runtime package
}
```

---

## معالجة الأخطاء {/*error-handling*/}

تتحكم هذه الخيارات في كيفية استجابة المصرّف (compiler) للشيفرة التي لا تتبع [قواعد React](/reference/rules).

يحدد [`panicThreshold`](/reference/react-compiler/panicThreshold) ما إذا كان البناء سيفشل أم ستُتجاوز الـ components التي بها مشكلات.

```js
// Recommended for production
{
  panicThreshold: 'none' // Skip components with errors instead of failing the build
}
```

---

## تصحيح الأخطاء {/*debugging*/}

تساعدك خيارات التسجيل والتحليل على فهم ما يفعله المصرّف (compiler).

يوفّر [`logger`](/reference/react-compiler/logger) تسجيلًا مخصصًا لأحداث (event) التصريف.

```js
{
  logger: {
    logEvent(filename, event) {
      if (event.kind === 'CompileSuccess') {
        console.log('Compiled:', filename);
      }
    }
  }
}
```

---

## الـ feature flags {/*feature-flags*/}

يتيح لك التصريف الشرطي التحكم في الوقت الذي تُستخدم فيه الشيفرة المحسَّنة.

يفعّل [`gating`](/reference/react-compiler/gating) الـ feature flags في وقت التشغيل (runtime) لاختبارات A/B أو الإطلاق التدريجي.

```js
{
  gating: {
    source: 'my-feature-flags',
    importSpecifierName: 'isCompilerEnabled'
  }
}
```

---

## أنماط الإعداد الشائعة {/*common-patterns*/}

### الإعداد الافتراضي {/*default-configuration*/}

في معظم تطبيقات React 19، يعمل المصرّف (compiler) دون أي إعداد:

```js
// babel.config.js
module.exports = {
  plugins: [
    'babel-plugin-react-compiler'
  ]
};
```

### مشاريع React 17/18 {/*react-17-18*/}

تحتاج إصدارات React الأقدم إلى الـ package الخاص بوقت التشغيل (runtime) وإعداد target:

```bash
npm install react-compiler-runtime@latest
```

```js
{
  target: '18' // or '17'
}
```

### التبني التدريجي {/*incremental-adoption*/}

ابدأ بمجلدات محددة ثم وسّع النطاق تدريجيًا:

```js
{
  compilationMode: 'annotation' // Only compile "use memo" functions
}
```
