---
title: gating
---

<Intro>

يتيح الخيار `gating` التصريف الشرطي، فيمكّنك من التحكم في متى تُستخدم الشيفرة المحسّنة في وقت التشغيل (runtime).

</Intro>

```js
{
  gating: {
    source: 'my-feature-flags',
    importSpecifierName: 'shouldUseCompiler'
  }
}
```

<InlineToc />

---

## المرجع {/*reference*/}

### `gating` {/*gating*/}

يضبط الـ gating في وقت التشغيل (runtime) للدوال (function) المصرَّفة بواسطة feature flag.

#### النوع {/*type*/}

```
{
  source: string;
  importSpecifierName: string;
} | null
```

#### القيمة الافتراضية {/*default-value*/}

`null`

#### الخصائص {/*properties*/}

- **`source`**: مسار الـ module الذي يُستورد منه الـ feature flag
- **`importSpecifierName`**: اسم الدالة (function) المُصدَّرة التي ستُستورد

#### محاذير {/*caveats*/}

- يجب أن تُرجع الدالة (function) الخاصة بالـ gating قيمة منطقية (boolean)
- تزيد النسختان، المصرَّفة والأصلية، من حجم الـ bundle
- يُضاف الاستيراد إلى كل ملف يحتوي على دوال مصرَّفة

---

## الاستخدام {/*usage*/}

### إعداد feature flag بسيط {/*basic-setup*/}

1. أنشئ module للـ feature flag:

```js
// src/utils/feature-flags.js
export function shouldUseCompiler() {
  // your logic here
  return getFeatureFlag('react-compiler-enabled');
}
```

2. اضبط المصرّف (compiler):

```js
{
  gating: {
    source: './src/utils/feature-flags',
    importSpecifierName: 'shouldUseCompiler'
  }
}
```

3. يولّد المصرّف الشيفرة الخاضعة للـ gating:

```js
// Input
function Button(props) {
  return <button>{props.label}</button>;
}

// Output (simplified)
import { shouldUseCompiler } from './src/utils/feature-flags';

const Button = shouldUseCompiler()
  ? function Button_optimized(props) { /* compiled version */ }
  : function Button_original(props) { /* original version */ };
```

لاحظ أن الدالة (function) الخاصة بالـ gating تُقيَّم مرة واحدة عند تحميل الـ module، لذا بعد تحليل الـ JS bundle وتقييمه يبقى اختيار الـ component ثابتًا لبقية جلسة المتصفح.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### الـ feature flag لا يعمل {/*flag-not-working*/}

تأكد من أن الـ module الخاص بالـ feature flag يصدّر الدالة (function) الصحيحة:

```js
// ❌ Wrong: Default export
export default function shouldUseCompiler() {
  return true;
}

// ✅ Correct: Named export matching importSpecifierName
export function shouldUseCompiler() {
  return true;
}
```

### أخطاء الاستيراد {/*import-errors*/}

تأكد من صحة مسار `source`:

```js
// ❌ Wrong: Relative to babel.config.js
{
  source: './src/flags',
  importSpecifierName: 'flag'
}

// ✅ Correct: Module resolution path
{
  source: '@myapp/feature-flags',
  importSpecifierName: 'flag'
}

// ✅ Also correct: Absolute path from project root
{
  source: './src/utils/flags',
  importSpecifierName: 'flag'
}
```
