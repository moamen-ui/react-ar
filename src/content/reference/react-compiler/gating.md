---
title: gating
---

<Intro>

يتيح الخيار `gating` التصريف الشرطي، فيمكّنك من التحكم في وقت استخدام الشيفرة المحسّنة أثناء التشغيل.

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

يضبط التحكم في الدوال المصرَّفة أثناء التشغيل بواسطة مفتاح ميزة (feature flag).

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

- **`source`**: مسار الوحدة التي يُستورد منها مفتاح الميزة
- **`importSpecifierName`**: اسم الدالة المُصدَّرة التي ستُستورد

#### محاذير {/*caveats*/}

- يجب أن تُرجع دالة البوابة قيمة منطقية (boolean)
- تزيد النسختان، المصرَّفة والأصلية، من حجم الحزمة
- يُضاف الاستيراد إلى كل ملف يحتوي على دوال مصرَّفة

---

## الاستخدام {/*usage*/}

### إعداد مفتاح ميزة بسيط {/*basic-setup*/}

1. أنشئ وحدة لمفتاح الميزة:

```js
// src/utils/feature-flags.js
export function shouldUseCompiler() {
  // your logic here
  return getFeatureFlag('react-compiler-enabled');
}
```

2. اضبط المصرِّف:

```js
{
  gating: {
    source: './src/utils/feature-flags',
    importSpecifierName: 'shouldUseCompiler'
  }
}
```

3. يولّد المصرِّف الشيفرة المحميّة بالبوابة:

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

لاحظ أن دالة البوابة تُقيَّم مرة واحدة عند تحميل الوحدة، لذا بعد تحليل حزمة JS وتقييمها يبقى اختيار المكوّن ثابتًا لبقية جلسة المتصفح.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### مفتاح الميزة لا يعمل {/*flag-not-working*/}

تأكد من أن وحدة المفتاح تصدّر الدالة الصحيحة:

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
