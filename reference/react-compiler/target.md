---
title: target
---

<Intro>

يحدد الخيار `target` إصدار React الذي يجب أن يولّد المصرِّف (compiler) الشيفرة له.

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

- **`'19'`**: يستهدف React 19 (الافتراضي). لا يحتاج إلى أي بيئة تشغيل إضافية.
- **`'18'`**: يستهدف React 18. يتطلب الحزمة `react-compiler-runtime`.
- **`'17'`**: يستهدف React 17. يتطلب الحزمة `react-compiler-runtime`.

#### محاذير {/*caveats*/}

- استخدم دائمًا قيمًا نصية لا أرقامًا (مثلًا `'17'` وليس `17`)
- لا تضمّن أرقام إصدارات الترقيع (patch) (مثلًا استخدم `'18'` وليس `'18.2.0'`)
- يتضمن React 19 واجهات بيئة تشغيل المصرِّف مدمجةً فيه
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

سيستخدم المصرِّف واجهات بيئة التشغيل المدمجة في React 19:

```js
// Compiled output uses React 19's native APIs
import { c as _c } from 'react/compiler-runtime';
```

### استهداف React 17 أو 18 {/*targeting-react-17-or-18*/}

في مشاريع React 17 وReact 18 تحتاج إلى خطوتين:

1. ثبّت حزمة بيئة التشغيل:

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

سيستخدم المصرِّف بيئة التشغيل البديلة (polyfill) للإصدارين:

```js
// Compiled output uses the polyfill
import { c as _c } from 'react-compiler-runtime';
```

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أخطاء وقت التشغيل بسبب غياب بيئة تشغيل المصرِّف {/*missing-runtime*/}

إذا ظهرت لك أخطاء مثل "Cannot find module 'react/compiler-runtime'":

1. تحقق من إصدار React لديك:
   ```bash
   npm why react
   ```

2. إذا كنت تستخدم React 17 أو 18، فثبّت بيئة التشغيل:
   ```bash
   npm install react-compiler-runtime@latest
   ```

3. تأكد من أن قيمة target تطابق إصدار React لديك:
   ```js
   {
     target: '18' // Must match your React major version
   }
   ```

### حزمة بيئة التشغيل لا تعمل {/*runtime-not-working*/}

تأكد من أن حزمة بيئة التشغيل:

1. مثبّتة في مشروعك (وليس بصورة عامة على الجهاز)
2. مدرجة في تبعيات الملف `package.json`
3. بالإصدار الصحيح (الوسم `@latest`)
4. ليست ضمن `devDependencies` (فهي مطلوبة وقت التشغيل)

### فحص الناتج المصرَّف {/*checking-output*/}

للتحقق من استخدام بيئة التشغيل الصحيحة، لاحظ اختلاف الاستيراد (`react/compiler-runtime` للمدمجة، والحزمة المستقلة `react-compiler-runtime` للإصدارين 17 و18):

```js
// For React 19 (built-in runtime)
import { c } from 'react/compiler-runtime'
//                      ^

// For React 17/18 (polyfill runtime)
import { c } from 'react-compiler-runtime'
//                      ^
```
