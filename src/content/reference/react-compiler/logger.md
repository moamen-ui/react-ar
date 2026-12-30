---
title: logger
---

<Intro>

يوفّر الخيار `logger` تسجيلًا مخصصًا لأحداث (event) React Compiler أثناء التصريف.

</Intro>

```js
{
  logger: {
    logEvent(filename, event) {
      console.log(`[Compiler] ${event.kind}: ${filename}`);
    }
  }
}
```

<InlineToc />

---

## المرجع {/*reference*/}

### `logger` {/*logger*/}

يضبط تسجيلًا مخصصًا لتتبّع سلوك المصرّف (compiler) وتصحيح الأخطاء.

#### النوع {/*type*/}

```
{
  logEvent: (filename: string | null, event: LoggerEvent) => void;
} | null
```

#### القيمة الافتراضية {/*default-value*/}

`null`

#### الدوال {/*methods*/}

- **`logEvent`**: تُستدعى عند كل حدث (event) في المصرّف (compiler)، وتستقبل اسم الملف وتفاصيل الحدث

#### أنواع الأحداث {/*event-types*/}

- **`CompileSuccess`**: صُرِّفت الدالة (function) بنجاح
- **`CompileError`**: تُخطّيت الدالة بسبب أخطاء
- **`CompileDiagnostic`**: معلومات تشخيصية غير حرجة
- **`CompileSkip`**: تُخطّيت الدالة لأسباب أخرى
- **`PipelineError`**: خطأ غير متوقع في التصريف
- **`Timing`**: معلومات عن توقيت الأداء

#### محاذير {/*caveats*/}

- قد تتغير بنية الحدث (event) بين الإصدارات
- تُنتج قواعد الشيفرة الكبيرة عددًا كبيرًا من مدخلات السجل

---

## الاستخدام {/*usage*/}

### التسجيل الأساسي {/*basic-logging*/}

تتبّع نجاح التصريف وفشله:

```js
{
  logger: {
    logEvent(filename, event) {
      switch (event.kind) {
        case 'CompileSuccess': {
          console.log(`✅ Compiled: ${filename}`);
          break;
        }
        case 'CompileError': {
          console.log(`❌ Skipped: ${filename}`);
          break;
        }
        default: {}
      }
    }
  }
}
```

### تسجيل الأخطاء بالتفصيل {/*detailed-error-logging*/}

احصل على معلومات محددة عن حالات فشل التصريف:

```js
{
  logger: {
    logEvent(filename, event) {
      if (event.kind === 'CompileError') {
        console.error(`\nCompilation failed: ${filename}`);
        console.error(`Reason: ${event.detail.reason}`);

        if (event.detail.description) {
          console.error(`Details: ${event.detail.description}`);
        }

        if (event.detail.loc) {
          const { line, column } = event.detail.loc.start;
          console.error(`Location: Line ${line}, Column ${column}`);
        }

        if (event.detail.suggestions) {
          console.error('Suggestions:', event.detail.suggestions);
        }
      }
    }
  }
}
```
