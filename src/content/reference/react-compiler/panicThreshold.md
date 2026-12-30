---
title: panicThreshold
---

<Intro>

يتحكم الخيار `panicThreshold` في طريقة تعامل React Compiler مع الأخطاء أثناء التصريف.

</Intro>

```js
{
  panicThreshold: 'none' // Recommended
}
```

<InlineToc />

---

## المرجع {/*reference*/}

### `panicThreshold` {/*panicthreshold*/}

يحدد هل تُفشل أخطاء التصريف البناء أم يُتخطّى التحسين.

#### النوع {/*type*/}

```
'none' | 'critical_errors' | 'all_errors'
```

#### القيمة الافتراضية {/*default-value*/}

`'none'`

#### الخيارات {/*options*/}

- **`'none'`** (الافتراضي، وهو الموصى به): يتخطى الـ components التي لا يمكن تصريفها ويواصل البناء
- **`'critical_errors'`**: يُفشل البناء عند الأخطاء الحرجة في المصرّف (compiler) فقط
- **`'all_errors'`**: يُفشل البناء عند أي تشخيص يصدره المصرّف

#### محاذير {/*caveats*/}

- يجب أن تستخدم عمليات البناء الخاصة بالإنتاج القيمة `'none'` دائمًا
- فشل البناء يمنع بناء تطبيقك
- مع القيمة `'none'` يكتشف المصرّف (compiler) الشيفرة التي تسبب مشكلات ويتخطاها تلقائيًا
- العتبات الأعلى مفيدة فقط أثناء التطوير لتصحيح الأخطاء

---

## الاستخدام {/*usage*/}

### إعدادات الإنتاج (موصى بها) {/*production-configuration*/}

في عمليات البناء الخاصة بالإنتاج، استخدم `'none'` دائمًا. وهذه هي القيمة الافتراضية:

```js
{
  panicThreshold: 'none'
}
```

يضمن ذلك ما يلي:
- لا يفشل بناؤك أبدًا بسبب مشكلات في المصرّف (compiler)
- الـ components التي لا يمكن تحسينها تعمل بشكل عادي
- يُحسَّن أكبر عدد ممكن من الـ components
- عمليات نشر مستقرة في الإنتاج

### تصحيح الأخطاء أثناء التطوير {/*development-debugging*/}

استخدم عتبات أكثر صرامة بشكل مؤقت للعثور على المشكلات:

```js
const isDevelopment = process.env.NODE_ENV === 'development';

{
  panicThreshold: isDevelopment ? 'critical_errors' : 'none',
  logger: {
    logEvent(filename, event) {
      if (isDevelopment && event.kind === 'CompileError') {
        // ...
      }
    }
  }
}
```