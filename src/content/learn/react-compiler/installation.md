---
title: التثبيت
---

<Intro>
سيساعدك هذا الدليل على تثبيت React Compiler وإعداده في تطبيق React الخاص بك.
</Intro>

<YouWillLearn>

* كيف تثبّت React Compiler
* الإعداد الأساسي لأدوات البناء المختلفة
* كيف تتحقق من أن إعدادك يعمل

</YouWillLearn>

## المتطلبات الأساسية {/*prerequisites*/}

صُمم React Compiler ليعمل على أفضل وجه مع React 19، لكنه يدعم أيضًا React 17 و18. اعرف المزيد عن [توافق إصدارات React](/reference/react-compiler/target).

## التثبيت {/*installation*/}

ثبّت React Compiler بوصفه `devDependency`:

<TerminalBlock>
npm install -D babel-plugin-react-compiler@latest
</TerminalBlock>

أو باستخدام Yarn:

<TerminalBlock>
yarn add -D babel-plugin-react-compiler@latest
</TerminalBlock>

أو باستخدام pnpm:

<TerminalBlock>
pnpm install -D babel-plugin-react-compiler@latest
</TerminalBlock>

## الإعداد الأساسي {/*basic-setup*/}

صُمم React Compiler ليعمل افتراضيًا دون أي إعداد. ومع ذلك، إذا احتجت إلى ضبطه في ظروف خاصة (مثل استهداف إصدارات React الأقدم من 19)، فارجع إلى [مرجع خيارات المصرّف (compiler)](/reference/react-compiler/configuration).

تعتمد عملية الإعداد على أداة البناء التي تستخدمها. يتضمن React Compiler plugin لـ Babel يتكامل مع مسار البناء لديك.

<Pitfall>
يجب أن يعمل React Compiler **أولًا** في مسار الـ plugins الخاص بـ Babel لديك. يحتاج المصرّف إلى معلومات الشيفرة المصدرية الأصلية ليحلّلها تحليلًا صحيحًا، لذا يجب أن يعالج شيفرتك قبل التحويلات الأخرى.
</Pitfall>

### Babel {/*babel*/}

أنشئ الملف `babel.config.js` أو حدّثه:

```js {3}
module.exports = {
  plugins: [
    'babel-plugin-react-compiler', // must run first!
    // ... other plugins
  ],
  // ... other config
};
```

### Vite {/*vite*/}

إذا كنت تستخدم Vite مع الإصدار 6.0.0 أو أحدث من `@vitejs/plugin-react`، فيمكنك استخدام `reactCompilerPreset`:

<TerminalBlock>
npm install -D @rolldown/plugin-babel
</TerminalBlock>

```js {3-4,9-11}
// vite.config.js
import { defineConfig } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';

export default defineConfig({
  plugins: [
    react(),
    babel({
      presets: [reactCompilerPreset()]
    }),
  ],
});
```

<Note>
أُزيل خيار Babel المضمَّن (inline) في `@vitejs/plugin-react@6.0.0`. وإذا كنت تستخدم إصدارًا أقدم، فيمكنك استخدام:

```js
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['babel-plugin-react-compiler'],
      },
    }),
  ],
});
```
</Note>

وبدلًا من ذلك، يمكنك استخدام plugin Babel مباشرةً مع `@rolldown/plugin-babel`:

```js {3,9}
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';

export default defineConfig({
  plugins: [
    react(),
    babel({
      plugins: ['babel-plugin-react-compiler'],
    }),
  ],
});
```

### Next.js {/*usage-with-nextjs*/}

يُرجى الرجوع إلى [وثائق Next.js](https://nextjs.org/docs/app/api-reference/next-config-js/reactCompiler) لمزيد من المعلومات.

### React Router {/*usage-with-react-router*/}
ثبّت `vite-plugin-babel`، وأضف إليه plugin Babel الخاص بالمصرّف (compiler):

<TerminalBlock>
npm install vite-plugin-babel
</TerminalBlock>

```js {3-4,16}
// vite.config.js
import { defineConfig } from "vite";
import babel from "vite-plugin-babel";
import { reactRouter } from "@react-router/dev/vite";

const ReactCompilerConfig = { /* ... */ };

export default defineConfig({
  plugins: [
    reactRouter(),
    babel({
      filter: /\.[jt]sx?$/,
      babelConfig: {
        presets: ["@babel/preset-typescript"], // if you use TypeScript
        plugins: [
          ["babel-plugin-react-compiler", ReactCompilerConfig],
        ],
      },
    }),
  ],
});
```

### Webpack {/*usage-with-webpack*/}

يتوفر الآن محمِّل (loader) من المجتمع لـ webpack [في هذا الرابط](https://github.com/SukkaW/react-compiler-webpack).

### Expo {/*usage-with-expo*/}

يُرجى الرجوع إلى [وثائق Expo](https://docs.expo.dev/guides/react-compiler/) لتفعيل React Compiler واستخدامه في تطبيقات Expo.

### Metro (React Native) {/*usage-with-react-native-metro*/}

يستخدم React Native أداة Babel عبر Metro، لذا ارجع إلى قسم [الاستخدام مع Babel](#babel) للاطلاع على تعليمات التثبيت.

### Rspack {/*usage-with-rspack*/}

يُرجى الرجوع إلى [وثائق Rspack](https://rspack.dev/guide/tech/react#react-compiler) لتفعيل React Compiler واستخدامه في تطبيقات Rspack.

### Rsbuild {/*usage-with-rsbuild*/}

يُرجى الرجوع إلى [وثائق Rsbuild](https://rsbuild.dev/guide/framework/react#react-compiler) لتفعيل React Compiler واستخدامه في تطبيقات Rsbuild.


## التكامل مع ESLint {/*eslint-integration*/}

يتضمن React Compiler قاعدة ESLint تساعد على تحديد الشيفرة التي لا يمكن تحسينها. وعندما تُبلغ قاعدة ESLint عن خطأ، فهذا يعني أن المصرّف (compiler) سيتخطى تحسين ذلك الـ component أو الـ Hook تحديدًا. وهذا آمن: سيواصل المصرّف تحسين الأجزاء الأخرى من قاعدة الشيفرة. لست مضطرًا إلى إصلاح جميع المخالفات فورًا. عالجها وفق وتيرتك الخاصة لتزيد تدريجيًا عدد الـ components المحسَّنة.

ثبّت plugin ESLint:

<TerminalBlock>
npm install -D eslint-plugin-react-hooks@latest
</TerminalBlock>

إذا لم تكن قد أعددت eslint-plugin-react-hooks بعد، فاتبع [تعليمات التثبيت في ملف readme](https://github.com/react/react/blob/main/packages/eslint-plugin-react-hooks/README.md#installation). تتوفر قواعد المصرّف في الإعداد المسبق `recommended-latest`.

ستقوم قاعدة ESLint بما يلي:
- تحديد مخالفات [قواعد React](/reference/rules)
- توضيح الـ components التي لا يمكن تحسينها
- تقديم رسائل خطأ مفيدة لإصلاح المشكلات

## تحقق من إعدادك {/*verify-your-setup*/}

بعد التثبيت، تحقق من أن React Compiler يعمل بشكل صحيح.

### افحص React DevTools {/*check-react-devtools*/}

ستعرض React DevTools شارة "Memo ✨" على الـ components التي حسّنها React Compiler:

1. ثبّت إضافة المتصفح [React Developer Tools](/learn/react-developer-tools)
2. افتح تطبيقك في وضع التطوير
3. افتح React DevTools
4. ابحث عن الرمز ✨ بجانب أسماء الـ components

إذا كان المصرّف (compiler) يعمل:
- ستعرض React DevTools شارة "Memo ✨" على الـ components
- سيعمل المصرّف memoize للعمليات الحسابية المكلفة تلقائيًا
- لا حاجة إلى كتابة `useMemo` يدويًا

### افحص ناتج البناء {/*check-build-output*/}

يمكنك أيضًا التحقق من أن المصرّف (compiler) يعمل بفحص ناتج البناء. ستتضمن الشيفرة المصرَّفة منطق memoization التلقائي الذي يضيفه المصرّف تلقائيًا.

```js
import { c as _c } from "react/compiler-runtime";
export default function MyApp() {
  const $ = _c(1);
  let t0;
  if ($[0] === Symbol.for("react.memo_cache_sentinel")) {
    t0 = <div>Hello World</div>;
    $[0] = t0;
  } else {
    t0 = $[0];
  }
  return t0;
}

```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### استثناء components محددة {/*opting-out-specific-components*/}

إذا كان أحد الـ components يسبب مشكلات بعد التصريف، فيمكنك استثناؤه مؤقتًا باستخدام الـ directive `"use no memo"`:

```js
function ProblematicComponent() {
  "use no memo";
  // Component code here
}
```

يطلب هذا من المصرّف (compiler) تخطي التحسين لهذا الـ component تحديدًا. وينبغي أن تُصلح المشكلة الأساسية وتزيل الـ directive بعد حلّها.

لمزيد من المساعدة في استكشاف الأخطاء وإصلاحها، راجع [دليل تصحيح الأخطاء](/learn/react-compiler/debugging).

## الخطوات التالية {/*next-steps*/}

بعد أن ثبّتّ React Compiler، اعرف المزيد عن:

- [توافق إصدارات React](/reference/react-compiler/target) مع React 17 و18
- [خيارات الإعداد](/reference/react-compiler/configuration) لتخصيص المصرّف (compiler)
- [استراتيجيات التبنّي التدريجي](/learn/react-compiler/incremental-adoption) لقواعد الشيفرة الحالية
- [تقنيات تصحيح الأخطاء](/learn/react-compiler/debugging) لاستكشاف المشكلات وإصلاحها
- [دليل تصريف المكتبات](/reference/react-compiler/compiling-libraries) لتصريف مكتبة React الخاصة بك
