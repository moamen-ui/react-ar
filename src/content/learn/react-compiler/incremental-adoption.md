---
title: الاعتماد التدريجي
---

<Intro>
يمكن اعتماد React Compiler تدريجيًا، مما يتيح لك تجربته أولًا على أجزاء محددة من قاعدة الشيفرة. يوضح لك هذا الدليل كيفية طرح المصرِّف (compiler) تدريجيًا في المشاريع القائمة.
</Intro>

<YouWillLearn>

* لماذا يُوصى بالاعتماد التدريجي
* استخدام Babel overrides للاعتماد على مستوى المجلدات
* استخدام التوجيه (directive) "use memo" للتصريف بالاشتراك الاختياري
* استخدام التوجيه "use no memo" لاستثناء المكوّنات
* مفاتيح الميزات وقت التشغيل مع gating
* متابعة تقدّم الاعتماد

</YouWillLearn>

## لماذا الاعتماد التدريجي؟ {/*why-incremental-adoption*/}

صُمّم React Compiler لتحسين قاعدة الشيفرة بأكملها تلقائيًا، لكن لا يلزمك اعتماده دفعة واحدة. يمنحك الاعتماد التدريجي تحكمًا في عملية الطرح، فتختبر المصرِّف على أجزاء صغيرة من تطبيقك قبل التوسع إلى الباقي.

البدء على نطاق صغير يساعدك على بناء الثقة في تحسينات المصرِّف. يمكنك التحقق من أن تطبيقك يعمل بشكل صحيح مع الشيفرة المصرَّفة، وقياس التحسن في الأداء، وتحديد أي حالات حدّية خاصة بقاعدة شيفرتك. وهذا النهج مفيد بوجه خاص للتطبيقات الإنتاجية التي يكون الاستقرار فيها أمرًا حاسمًا.

كما يسهّل الاعتماد التدريجي معالجة أي مخالفات لقواعد React قد يجدها المصرِّف. فبدلًا من إصلاح المخالفات في قاعدة الشيفرة كلها دفعة واحدة، يمكنك معالجتها بشكل منهجي كلما وسّعت نطاق تغطية المصرِّف. وهذا يُبقي عملية الترحيل قابلة للإدارة ويقلل خطر إدخال أخطاء.

وبالتحكم في الأجزاء التي تُصرَّف من شيفرتك، يمكنك أيضًا إجراء اختبارات A/B لقياس الأثر الفعلي لتحسينات المصرِّف. تساعدك هذه البيانات على اتخاذ قرارات مدروسة بشأن الاعتماد الكامل، وتُظهر القيمة لفريقك.

## طرق الاعتماد التدريجي {/*approaches-to-incremental-adoption*/}

هناك ثلاث طرق رئيسية لاعتماد React Compiler تدريجيًا:

1. **Babel overrides** - تطبيق المصرِّف على مجلدات محددة
2. **الاشتراك الاختياري مع "use memo"** - تصريف المكوّنات التي اشتركت صراحةً فقط
3. **التحكم وقت التشغيل (gating)** - التحكم في التصريف بمفاتيح الميزات

تتيح لك جميع الطرق اختبار المصرِّف على أجزاء محددة من تطبيقك قبل الطرح الكامل.

## الاعتماد على مستوى المجلدات باستخدام Babel overrides {/*directory-based-adoption*/}

يتيح لك الخيار `overrides` في Babel تطبيق إضافات مختلفة على أجزاء مختلفة من قاعدة الشيفرة. وهذا مثالي لاعتماد React Compiler تدريجيًا مجلدًا بعد مجلد.

### الإعداد الأساسي {/*basic-configuration*/}

ابدأ بتطبيق المصرِّف على مجلد محدد:

```js
// babel.config.js
module.exports = {
  plugins: [
    // Global plugins that apply to all files
  ],
  overrides: [
    {
      test: './src/modern/**/*.{js,jsx,ts,tsx}',
      plugins: [
        'babel-plugin-react-compiler'
      ]
    }
  ]
};
```

### توسيع نطاق التغطية {/*expanding-coverage*/}

كلما زادت ثقتك، أضف المزيد من المجلدات:

```js
// babel.config.js
module.exports = {
  plugins: [
    // Global plugins
  ],
  overrides: [
    {
      test: ['./src/modern/**/*.{js,jsx,ts,tsx}', './src/features/**/*.{js,jsx,ts,tsx}'],
      plugins: [
        'babel-plugin-react-compiler'
      ]
    },
    {
      test: './src/legacy/**/*.{js,jsx,ts,tsx}',
      plugins: [
        // Different plugins for legacy code
      ]
    }
  ]
};
```

### مع خيارات المصرِّف {/*with-compiler-options*/}

يمكنك أيضًا ضبط خيارات المصرِّف لكل override:

```js
// babel.config.js
module.exports = {
  plugins: [],
  overrides: [
    {
      test: './src/experimental/**/*.{js,jsx,ts,tsx}',
      plugins: [
        ['babel-plugin-react-compiler', {
          // options ...
        }]
      ]
    },
    {
      test: './src/production/**/*.{js,jsx,ts,tsx}',
      plugins: [
        ['babel-plugin-react-compiler', {
          // options ...
        }]
      ]
    }
  ]
};
```


## وضع الاشتراك الاختياري مع "use memo" {/*opt-in-mode-with-use-memo*/}

لأقصى درجات التحكم، يمكنك استخدام `compilationMode: 'annotation'` بحيث تُصرَّف فقط المكوّنات والخطّافات (Hooks) التي اشتركت صراحةً بالتوجيه `"use memo"`.

<Note>
يمنحك هذا النهج تحكمًا دقيقًا في كل مكوّن وخطّاف على حدة. وهو مفيد عندما تريد اختبار المصرِّف على مكوّنات محددة دون التأثير في مجلدات بأكملها.
</Note>

### إعداد وضع annotation {/*annotation-mode-configuration*/}

```js
// babel.config.js
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      compilationMode: 'annotation',
    }],
  ],
};
```

### استخدام التوجيه {/*using-the-directive*/}

أضف `"use memo"` في بداية الدوال التي تريد تصريفها:

```js
function TodoList({ todos }) {
  "use memo"; // Opt this component into compilation

  const sortedTodos = todos.slice().sort();

  return (
    <ul>
      {sortedTodos.map(todo => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}

function useSortedData(data) {
  "use memo"; // Opt this hook into compilation

  return data.slice().sort();
}
```

مع `compilationMode: 'annotation'`، يجب عليك:
- إضافة `"use memo"` إلى كل مكوّن تريد تحسينه
- إضافة `"use memo"` إلى كل خطّاف مخصص
- تذكّر إضافته إلى المكوّنات الجديدة

يمنحك هذا تحكمًا دقيقًا في المكوّنات التي تُصرَّف أثناء تقييمك لأثر المصرِّف.

## مفاتيح الميزات وقت التشغيل مع gating {/*runtime-feature-flags-with-gating*/}

يتيح لك الخيار `gating` التحكم في التصريف وقت التشغيل باستخدام مفاتيح الميزات (feature flags). وهذا مفيد لإجراء اختبارات A/B أو لطرح المصرِّف تدريجيًا بحسب شرائح المستخدمين.

### كيف يعمل gating {/*how-gating-works*/}

يغلّف المصرِّف الشيفرة المحسَّنة بفحص وقت التشغيل. إذا أرجعت البوابة `true`، تعمل النسخة المحسَّنة. وإلا تعمل الشيفرة الأصلية.

### إعداد gating {/*gating-configuration*/}

```js
// babel.config.js
module.exports = {
  plugins: [
    ['babel-plugin-react-compiler', {
      gating: {
        source: 'ReactCompilerFeatureFlags',
        importSpecifierName: 'isCompilerEnabled',
      },
    }],
  ],
};
```

### تنفيذ مفتاح الميزة {/*implementing-the-feature-flag*/}

أنشئ وحدة (module) تصدّر دالة gating الخاصة بك:

```js
// ReactCompilerFeatureFlags.js
export function isCompilerEnabled() {
  // Use your feature flag system
  return getFeatureFlag('react-compiler-enabled');
}
```

## استكشاف مشكلات الاعتماد وإصلاحها {/*troubleshooting-adoption*/}

إذا واجهت مشكلات أثناء الاعتماد:

1. استخدم `"use no memo"` لاستثناء المكوّنات المسببة للمشكلات مؤقتًا
2. راجع [دليل تصحيح الأخطاء](/learn/react-compiler/debugging) لمعرفة المشكلات الشائعة
3. أصلح مخالفات قواعد React التي تحددها إضافة ESLint
4. فكّر في استخدام `compilationMode: 'annotation'` لاعتماد أكثر تدرجًا

## الخطوات التالية {/*next-steps*/}

- اقرأ [دليل الإعداد](/reference/react-compiler/configuration) لمعرفة المزيد من الخيارات
- تعرّف على [تقنيات تصحيح الأخطاء](/learn/react-compiler/debugging)
- راجع [مرجع واجهة البرمجة (API)](/reference/react-compiler/configuration) لجميع خيارات المصرِّف
