---
title: تصريف المكتبات
---

<Intro>
يساعدك هذا الدليل، إن كنت مؤلف مكتبة، على فهم كيفية استخدام React Compiler لتقديم شيفرة مكتبة محسّنة إلى مستخدميك.
</Intro>

<InlineToc />

## لماذا تنشر شيفرة مصرَّفة؟ {/*why-ship-compiled-code*/}

بصفتك مؤلف مكتبة، يمكنك تصريف شيفرة مكتبتك قبل نشرها على npm. يوفر ذلك عدة فوائد:

- **تحسين الأداء لجميع المستخدمين** - يحصل مستخدمو مكتبتك على شيفرة محسّنة حتى لو لم يكونوا يستخدمون React Compiler بعد
- **لا حاجة إلى إعداد من المستخدمين** - تعمل التحسينات مباشرةً دون أي إعداد
- **سلوك متسق** - يحصل جميع المستخدمين على النسخة المحسّنة نفسها بغض النظر عن إعدادات البناء لديهم

## إعداد التصريف {/*setting-up-compilation*/}

أضف React Compiler إلى عملية بناء مكتبتك:

<TerminalBlock>
npm install -D babel-plugin-react-compiler@latest
</TerminalBlock>

اضبط أداة البناء لتصريف مكتبتك. على سبيل المثال، مع Babel:

```js
// babel.config.js
module.exports = {
  plugins: [
    'babel-plugin-react-compiler',
  ],
  // ... other config
};
```

## التوافق مع الإصدارات السابقة {/*backwards-compatibility*/}

إذا كانت مكتبتك تدعم إصدارات React الأقدم من 19، فستحتاج إلى إعداد إضافي:

### 1. ثبّت الـ package الخاص بوقت التشغيل {/*install-runtime-package*/}

ننصح بتثبيت react-compiler-runtime كـ dependency مباشرة:

<TerminalBlock>
npm install react-compiler-runtime@latest
</TerminalBlock>

```json
{
  "dependencies": {
    "react-compiler-runtime": "^1.0.0"
  },
  "peerDependencies": {
    "react": "^17.0.0 || ^18.0.0 || ^19.0.0"
  }
}
```

### 2. اضبط الإصدار المستهدف {/*configure-target-version*/}

حدّد أقل إصدار من React تدعمه مكتبتك:

```js
{
  target: '17', // Minimum supported React version
}
```

## استراتيجية الاختبار {/*testing-strategy*/}

اختبر مكتبتك مع التصريف وبدونه للتأكد من التوافق. شغّل مجموعة الاختبارات الحالية على الشيفرة المصرَّفة، وأنشئ أيضًا إعداد اختبار منفصلًا يتجاوز المصرّف (compiler). يساعدك ذلك على اكتشاف أي مشكلات قد تنتج عن عملية التصريف، ويضمن أن مكتبتك تعمل بشكل صحيح في جميع الحالات.

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### المكتبة لا تعمل مع إصدارات React الأقدم {/*library-doesnt-work-with-older-react-versions*/}

إذا كانت مكتبتك المصرَّفة ترمي أخطاءً في React 17 أو 18:

1. تحقق من أنك ثبّتّ `react-compiler-runtime` كـ dependency
2. تحقق من أن إعداد `target` يطابق أقل إصدار من React تدعمه
3. تأكد من أن الـ package الخاص بوقت التشغيل (runtime) مضمّن في الـ bundle الذي تنشره

### تعارض التصريف مع الـ plugins الأخرى في Babel {/*compilation-conflicts-with-other-babel-plugins*/}

قد تتعارض بعض الـ plugins في Babel مع React Compiler:

1. ضع `babel-plugin-react-compiler` في بداية قائمة الـ plugins
2. عطّل التحسينات المتعارضة في الـ plugins الأخرى
3. اختبر ناتج البناء جيدًا

### تعذر العثور على الـ module الخاص بوقت التشغيل {/*runtime-module-not-found*/}

إذا رأى المستخدمون الرسالة "Cannot find module 'react-compiler-runtime'":

1. تأكد من أن الـ package الخاص بوقت التشغيل (runtime) مدرج في `dependencies` لا في `devDependencies`
2. تحقق من أن الـ bundler يضمّن الـ package الخاص بوقت التشغيل في الناتج
3. تحقق من أن الـ package منشور على npm مع مكتبتك

## الخطوات التالية {/*next-steps*/}

- تعرّف على [تقنيات تصحيح الأخطاء](/learn/react-compiler/debugging) للشيفرة المصرَّفة
- اطّلع على [خيارات الإعداد](/reference/react-compiler/configuration) لمعرفة جميع خيارات المصرّف (compiler)
- استكشف [أوضاع التصريف](/reference/react-compiler/compilationMode) للتحسين الانتقائي
