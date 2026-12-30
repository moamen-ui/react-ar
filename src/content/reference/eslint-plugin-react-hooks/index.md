---
title: eslint-plugin-react-hooks
version: rc
---

<Intro>

يوفّر `eslint-plugin-react-hooks` قواعد ESLint لفرض [قواعد React](/reference/rules).

</Intro>

يساعدك هذا الـ plugin على اكتشاف مخالفات قواعد React في وقت البناء (build time)، فيضمن أن تتبع الـ components والـ Hooks قواعد React من حيث الصحة والأداء. وتغطي القواعد أنماط React الأساسية (exhaustive-deps وrules-of-hooks) والمشكلات التي يرصدها React Compiler. تظهر تشخيصات React Compiler تلقائيًا عبر هذه الإضافة، ويمكن استخدامها حتى لو لم يعتمد تطبيقك المصرّف (compiler) بعد.

<Note>
عندما يبلّغ المصرّف عن تشخيص، فهذا يعني أنه استطاع أن يكتشف بالتحليل الساكن نمطًا غير مدعوم أو يخالف قواعد React. وعند اكتشافه ذلك، يتخطى **تلقائيًا** تلك الـ components والـ Hooks، ويواصل تصريف بقية تطبيقك. وهذا يضمن تغطية مثلى للتحسينات الآمنة التي لن تكسر تطبيقك.

وما يعنيه ذلك بالنسبة إلى الـ linting أنك لا تحتاج إلى إصلاح جميع المخالفات فورًا. عالجها وفق وتيرتك لزيادة عدد الـ components المحسَّنة تدريجيًا.
</Note>

## القواعد الموصى بها {/*recommended*/}

هذه القواعد مضمّنة في الإعداد المسبق `recommended` في `eslint-plugin-react-hooks`:

* [`exhaustive-deps`](/reference/eslint-plugin-react-hooks/lints/exhaustive-deps) - تتحقق من أن مصفوفات (array) الـ dependencies في الـ Hooks الخاصة بـ React تحتوي على جميع الـ dependencies الضرورية
* [`rules-of-hooks`](/reference/eslint-plugin-react-hooks/lints/rules-of-hooks) - تتحقق من أن الـ components والـ Hooks تتبع قواعد الـ Hooks
* [`component-hook-factories`](/reference/eslint-plugin-react-hooks/lints/component-hook-factories) - تتحقق من عدم وجود دوال (function) من الرتبة العليا تعرّف components أو Hooks متداخلة (nested)
* [`config`](/reference/eslint-plugin-react-hooks/lints/config) - تتحقق من خيارات إعداد المصرّف (compiler)
* [`error-boundaries`](/reference/eslint-plugin-react-hooks/lints/error-boundaries) - تتحقق من استخدام Error Boundaries بدلًا من try/catch لأخطاء الـ components الأبناء (child)
* [`gating`](/reference/eslint-plugin-react-hooks/lints/gating) - تتحقق من إعداد وضع gating
* [`globals`](/reference/eslint-plugin-react-hooks/lints/globals) - تتحقق من عدم إسناد قيم إلى المتغيرات (variable) العامة أو تعديل قيمها نفسها (mutation) أثناء الـ render
* [`immutability`](/reference/eslint-plugin-react-hooks/lints/immutability) - تتحقق من عدم تعديل القيمة نفسها للـ props والحالة (state) وغيرها من القيم immutable
* [`incompatible-library`](/reference/eslint-plugin-react-hooks/lints/incompatible-library) - تتحقق من عدم استخدام مكتبات غير متوافقة مع الـ memoization
* [`preserve-manual-memoization`](/reference/eslint-plugin-react-hooks/lints/preserve-manual-memoization) - تتحقق من أن المصرّف يحافظ على الـ memoization اليدوي الموجود
* [`purity`](/reference/eslint-plugin-react-hooks/lints/purity) - تتحقق من أن الـ components/الـ Hooks نقية (pure) عبر فحص الدوال المعروفة بعدم نقائها
* [`refs`](/reference/eslint-plugin-react-hooks/lints/refs) - تتحقق من الاستخدام الصحيح للـ refs وعدم القراءة منها أو الكتابة فيها أثناء الـ render
* [`set-state-in-effect`](/reference/eslint-plugin-react-hooks/lints/set-state-in-effect) - تتحقق من عدم استدعاء setState بشكل متزامن (synchronous) داخل Effect
* [`set-state-in-render`](/reference/eslint-plugin-react-hooks/lints/set-state-in-render) - تتحقق من عدم ضبط الحالة أثناء الـ render
* [`static-components`](/reference/eslint-plugin-react-hooks/lints/static-components) - تتحقق من أن الـ components ثابتة وغير مُعاد إنشاؤها في كل render
* [`unsupported-syntax`](/reference/eslint-plugin-react-hooks/lints/unsupported-syntax) - تتحقق من عدم استخدام صياغة (syntax) لا يدعمها React Compiler
* [`use-memo`](/reference/eslint-plugin-react-hooks/lints/use-memo) - تتحقق من عدم استخدام الـ hook `useMemo` دون قيمة مُرجعة
