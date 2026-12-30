---
title: config
---

<Intro>

تتحقق من صحة [خيارات الإعداد](/reference/react-compiler/configuration) الخاصة بالمصرّف (compiler).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يقبل React Compiler [خيارات إعداد](/reference/react-compiler/configuration) متنوعة للتحكم في سلوكه. تتحقق هذه القاعدة من أن إعدادك يستخدم أسماء الخيارات وأنواع القيم الصحيحة، فتمنع الإخفاقات الصامتة الناتجة عن أخطاء إملائية أو إعدادات خاطئة.

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ Unknown option name
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compileMode: 'all' // Typo: should be compilationMode
    }]
  ]
};

// ❌ Invalid option value
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'everything' // Invalid: use 'all' or 'infer'
    }]
  ]
};
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ Valid compiler configuration
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'infer',
      panicThreshold: 'critical_errors'
    }]
  ]
};
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### الإعداد لا يعمل كما هو متوقع {/*config-not-working*/}

قد يحتوي إعداد المصرّف (compiler) على أخطاء إملائية أو قيم غير صحيحة:

```js
// ❌ Wrong: Common configuration mistakes
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      // Typo in option name
      compilationMod: 'all',
      // Wrong value type
      panicThreshold: true,
      // Unknown option
      optimizationLevel: 'max'
    }]
  ]
};
```

راجع [وثائق الإعداد](/reference/react-compiler/configuration) لمعرفة الخيارات الصالحة:

```js
// ✅ Better: Valid configuration
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'all', // or 'infer'
      panicThreshold: 'none', // or 'critical_errors', 'all_errors'
      // Only use documented options
    }]
  ]
};
```
