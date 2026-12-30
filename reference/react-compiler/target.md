---
title: target
---

<Intro>

يحدد الخيار `target` إصدار React الذي يجب أن يولّد المصرّف (compiler) الشيفرة له.

</Intro>

```js
{
  target: '19' // or '18', '17'
}
```

<InlineToc />

---

## المرجع {/*reference*/}

### `target` {/*target*/}

يضبط إصدار React الذي يتوافق معه الناتج المصرَّف.

#### النوع {/*type*/}

```
'17' | '18' | '19'
```

#### القيمة الافتراضية {/*default-value*/}

`'19'`

#### القيم الصالحة {/*valid-values*/}

- **`'19'`**: يستهدف React 19 (الافتراضي). لا يحتاج إلى أي بيئة تشغيل (runtime) إضافية.
- **`'18'`**: يستهدف React 18. يتطلب الـ package `react-compiler-runtime`.
- **`'17'`**: يستهدف React 17. يتطلب الـ package `react-compiler-runtime`.

#### محاذير {/*caveats*/}

- استخدم دائمًا سلاسل نصية (string) لا أرقامًا (مثلًا `'17'` وليس `17`)
- لا تضمّن أرقام إصدارات الترقيع (patch) (مثلًا استخدم `'18'` وليس `'18.2.0'`)
- يتضمن React 19 الـ APIs الخاصة ببيئة تشغيل (runtime) المصرّف (compiler) مدمجةً فيه
- يتطلب React 17 و18 تثبيت `react-compiler-runtime@latest`

---

## الاستخدام {/*usage*/}

### استهداف React 19 (الافتراضي) {/*targeting-react-19*/}

مع React 19 لا حاجة إلى أي إعداد خاص:

```js
{
  // defaults to target: '19'
}
```

سيستخدم المصرّف (compiler) الـ APIs المدمجة لبيئة التشغيل (runtime) في React 19:

```js
// Compiled output uses React 19's native APIs
import { c as _c } from 'react/compiler-runtime';
```

### استهداف React 17 أو 18 {/*targeting-react-17-or-18*/}

في مشاريع React 17 وReact 18 تحتاج إلى خطوتين:

1. ثبّت الـ package الخاص ببيئة التشغيل (runtime):

```bash
npm install react-compiler-runtime@latest
```

2. اضبط الخيار target:

```js
// For React 18
{
  target: '18'
}

// For React 17
{
  target: '17'
}
```

سيستخدم المصرّف (compiler) الـ polyfill الخاص ببيئة التشغيل للإصدارين:

```js
// Compiled output uses the polyfill
import { c as _c } from 'react-compiler-runtime';
```

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أخطاء وقت التشغيل بسبب غياب بيئة تشغيل المصرّف {/*missing-runtime*/}

إذا ظهرت لك أخطاء مثل "Cannot find module 'react/compiler-runtime'":

1. تحقق من إصدار React لديك:
   ```bash
   npm why react
   ```

2. إذا كنت تستخدم React 17 أو 18، فثبّت بيئة التشغيل (runtime):
   ```bash
   npm install react-compiler-runtime@latest
   ```

3. تأكد من أن قيمة target تطابق إصدار React لديك:
   ```js
   {
     target: '18' // Must match your React major version
   }
   ```

### الـ package الخاص ببيئة التشغيل لا يعمل {/*runtime-not-working*/}

تأكد من أن الـ package الخاص ببيئة التشغيل (runtime):

1. مثبّت في مشروعك (وليس بصورة عامة على الجهاز)
2. مدرج في الـ dependencies الموجودة في الملف `package.json`
3. بالإصدار الصحيح (الوسم `@latest`)
4. ليس ضمن `devDependencies` (فهو مطلوب وقت التشغيل)

### فحص الناتج المصرَّف {/*checking-output*/}

للتحقق من استخدام بيئة التشغيل (runtime) الصحيحة، لاحظ اختلاف الاستيراد (`react/compiler-runtime` للمدمجة، والـ package المستقل `react-compiler-runtime` للإصدارين 17 و18):

```js
// For React 19 (built-in runtime)
import { c } from 'react/compiler-runtime'
//                      ^

// For React 17/18 (polyfill runtime)
import { c } from 'react-compiler-runtime'
//                      ^
```
