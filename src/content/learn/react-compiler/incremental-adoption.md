---
title: الاعتماد التدريجي
---

<Intro>
يمكن اعتماد React Compiler تدريجيًا، مما يتيح لك تجربته أولًا على أجزاء محددة من قاعدة الشيفرة. يوضح لك هذا الدليل كيفية طرح المصرّف (compiler) تدريجيًا في المشاريع القائمة.
</Intro>

<YouWillLearn>

* لماذا يُوصى بالاعتماد التدريجي
* استخدام Babel overrides للاعتماد على مستوى المجلدات
* استخدام الـ directive "use memo" للتصريف بالاشتراك الاختياري
* استخدام الـ directive "use no memo" لاستثناء الـ components
* الـ feature flags وقت التشغيل (runtime) مع gating
* متابعة تقدّم الاعتماد

</YouWillLearn>

## لماذا الاعتماد التدريجي؟ {/*why-incremental-adoption*/}

صُمّم React Compiler لتحسين قاعدة الشيفرة بأكملها تلقائيًا، لكن لا يلزمك اعتماده دفعة واحدة. يمنحك الاعتماد التدريجي تحكمًا في عملية الطرح، فتختبر المصرّف (compiler) على أجزاء صغيرة من تطبيقك قبل التوسع إلى الباقي.

البدء على نطاق صغير يساعدك على بناء الثقة في تحسينات المصرّف. يمكنك التحقق من أن تطبيقك يعمل بشكل صحيح مع الشيفرة المصرَّفة، وقياس التحسن في الأداء، وتحديد أي حالات حدّية خاصة بقاعدة شيفرتك. وهذا النهج مفيد بوجه خاص للتطبيقات الإنتاجية التي يكون الاستقرار فيها أمرًا حاسمًا.

كما يسهّل الاعتماد التدريجي معالجة أي مخالفات لقواعد React قد يجدها المصرّف. فبدلًا من إصلاح المخالفات في قاعدة الشيفرة كلها دفعة واحدة، يمكنك معالجتها بشكل منهجي كلما وسّعت نطاق تغطية المصرّف. وهذا يُبقي الـ migration قابلًا للإدارة ويقلل خطر إدخال أخطاء.

وبالتحكم في الأجزاء التي تُصرَّف من شيفرتك، يمكنك أيضًا إجراء اختبارات A/B لقياس الأثر الفعلي لتحسينات المصرّف. تساعدك هذه البيانات على اتخاذ قرارات مدروسة بشأن الاعتماد الكامل، وتُظهر القيمة لفريقك.

## طرق الاعتماد التدريجي {/*approaches-to-incremental-adoption*/}

هناك ثلاث طرق رئيسية لاعتماد React Compiler تدريجيًا:

1. **Babel overrides** - تطبيق المصرّف (compiler) على مجلدات محددة
2. **الاشتراك الاختياري مع "use memo"** - تصريف الـ components التي اشتركت صراحةً فقط
3. **الـ gating وقت التشغيل (runtime)** - التحكم في التصريف بالـ feature flags

تتيح لك جميع الطرق اختبار المصرّف على أجزاء محددة من تطبيقك قبل الطرح الكامل.

## الاعتماد على مستوى المجلدات باستخدام Babel overrides {/*directory-based-adoption*/}

يتيح لك الخيار `overrides` في Babel تطبيق plugins مختلفة على أجزاء مختلفة من قاعدة الشيفرة. وهذا مثالي لاعتماد React Compiler تدريجيًا مجلدًا بعد مجلد.

### الإعداد الأساسي {/*basic-configuration*/}

ابدأ بتطبيق المصرّف (compiler) على مجلد محدد:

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

### مع خيارات المصرّف {/*with-compiler-options*/}

يمكنك أيضًا ضبط خيارات المصرّف (compiler) لكل override:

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

لأقصى درجات التحكم، يمكنك استخدام `compilationMode: 'annotation'` بحيث تُصرَّف فقط الـ components والـ Hooks التي اشتركت صراحةً بالـ directive `"use memo"`.

<Note>
يمنحك هذا النهج تحكمًا دقيقًا في كل component وHook على حدة. وهو مفيد عندما تريد اختبار المصرّف (compiler) على components محددة دون التأثير في مجلدات بأكملها.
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

### استخدام الـ directive {/*using-the-directive*/}

أضف `"use memo"` في بداية الدوال (function) التي تريد تصريفها:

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
- إضافة `"use memo"` إلى كل component تريد تحسينه
- إضافة `"use memo"` إلى كل custom Hook
- تذكّر إضافته إلى الـ components الجديدة

يمنحك هذا تحكمًا دقيقًا في الـ components التي تُصرَّف أثناء تقييمك لأثر المصرّف (compiler).

## الـ feature flags وقت التشغيل مع gating {/*runtime-feature-flags-with-gating*/}

يتيح لك الخيار `gating` التحكم في التصريف وقت التشغيل (runtime) باستخدام الـ feature flags. وهذا مفيد لإجراء اختبارات A/B أو لطرح المصرّف (compiler) تدريجيًا بحسب شرائح المستخدمين.

### كيف يعمل gating {/*how-gating-works*/}

يغلّف المصرّف (compiler) الشيفرة المحسَّنة بفحص وقت التشغيل (runtime). إذا أرجع الـ gate القيمة `true`، تعمل النسخة المحسَّنة. وإلا تعمل الشيفرة الأصلية.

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

### تنفيذ الـ feature flag {/*implementing-the-feature-flag*/}

أنشئ module يصدّر دالة (function) gating:

```js
// ReactCompilerFeatureFlags.js
export function isCompilerEnabled() {
  // Use your feature flag system
  return getFeatureFlag('react-compiler-enabled');
}
```

## استكشاف مشكلات الاعتماد وإصلاحها {/*troubleshooting-adoption*/}

إذا واجهت مشكلات أثناء الاعتماد:

1. استخدم `"use no memo"` لاستثناء الـ components المسببة للمشكلات مؤقتًا
2. راجع [دليل تصحيح الأخطاء](/learn/react-compiler/debugging) لمعرفة المشكلات الشائعة
3. أصلح مخالفات قواعد React التي يحددها الـ plugin الخاص بـ ESLint
4. فكّر في استخدام `compilationMode: 'annotation'` لاعتماد أكثر تدرجًا

## الخطوات التالية {/*next-steps*/}

- اقرأ [دليل الإعداد](/reference/react-compiler/configuration) لمعرفة المزيد من الخيارات
- تعرّف على [تقنيات تصحيح الأخطاء](/learn/react-compiler/debugging)
- راجع [مرجع الـ API](/reference/react-compiler/configuration) لجميع خيارات المصرّف (compiler)
