---
title: eslint-plugin-react-hooks
version: rc
---

<Intro>

يوفّر `eslint-plugin-react-hooks` قواعد ESLint لفرض [قواعد React](/reference/rules).

</Intro>

تساعدك هذه الإضافة (plugin) على اكتشاف مخالفات قواعد React أثناء البناء، فتضمن أن تتبع مكوّناتك (components) وخطّافاتك (Hooks) قواعد React من حيث الصحة والأداء. وتغطي القواعد أنماط React الأساسية (exhaustive-deps وrules-of-hooks) والمشكلات التي يرصدها React Compiler. تظهر تشخيصات React Compiler تلقائيًا عبر هذه الإضافة، ويمكن استخدامها حتى لو لم يعتمد تطبيقك المصرِّف بعد.

<Note>
عندما يبلّغ المصرِّف عن تشخيص، فهذا يعني أنه استطاع أن يكتشف بالتحليل الساكن نمطًا غير مدعوم أو يخالف قواعد React. وعند اكتشافه ذلك، يتخطى **تلقائيًا** تلك المكوّنات والخطّافات، ويواصل تصريف بقية تطبيقك. وهذا يضمن تغطية مثلى للتحسينات الآمنة التي لن تكسر تطبيقك.

وما يعنيه ذلك بالنسبة إلى التدقيق (linting) أنك لا تحتاج إلى إصلاح جميع المخالفات فورًا. عالجها وفق وتيرتك لزيادة عدد المكوّنات المحسَّنة تدريجيًا.
</Note>

## القواعد الموصى بها {/*recommended*/}

هذه القواعد مضمّنة في الإعداد المسبق `recommended` في `eslint-plugin-react-hooks`:

* [`exhaustive-deps`](/reference/eslint-plugin-react-hooks/lints/exhaustive-deps) - تتحقق من أن مصفوفات التبعيات في خطّافات React تحتوي على جميع التبعيات الضرورية
* [`rules-of-hooks`](/reference/eslint-plugin-react-hooks/lints/rules-of-hooks) - تتحقق من أن المكوّنات والخطّافات تتبع قواعد الخطّافات
* [`component-hook-factories`](/reference/eslint-plugin-react-hooks/lints/component-hook-factories) - تتحقق من عدم وجود دوال من الرتبة العليا تعرّف مكوّنات أو خطّافات متداخلة
* [`config`](/reference/eslint-plugin-react-hooks/lints/config) - تتحقق من خيارات إعداد المصرِّف
* [`error-boundaries`](/reference/eslint-plugin-react-hooks/lints/error-boundaries) - تتحقق من استخدام حدود الخطأ (Error Boundaries) بدلًا من try/catch لأخطاء المكوّنات الأبناء
* [`gating`](/reference/eslint-plugin-react-hooks/lints/gating) - تتحقق من إعداد وضع gating
* [`globals`](/reference/eslint-plugin-react-hooks/lints/globals) - تتحقق من عدم إسناد قيم إلى المتغيرات العامة أو تعديلها مباشرةً أثناء التصيير
* [`immutability`](/reference/eslint-plugin-react-hooks/lints/immutability) - تتحقق من عدم التعديل المباشر للخصائص (props) والحالة (state) وغيرها من القيم غير القابلة للتغيير
* [`incompatible-library`](/reference/eslint-plugin-react-hooks/lints/incompatible-library) - تتحقق من عدم استخدام مكتبات غير متوافقة مع حفظ النتائج
* [`preserve-manual-memoization`](/reference/eslint-plugin-react-hooks/lints/preserve-manual-memoization) - تتحقق من أن المصرِّف يحافظ على حفظ النتائج اليدوي الموجود
* [`purity`](/reference/eslint-plugin-react-hooks/lints/purity) - تتحقق من أن المكوّنات/الخطّافات نقية عبر فحص الدوال المعروفة بعدم نقائها
* [`refs`](/reference/eslint-plugin-react-hooks/lints/refs) - تتحقق من الاستخدام الصحيح للمراجع (refs) وعدم القراءة منها أو الكتابة فيها أثناء التصيير
* [`set-state-in-effect`](/reference/eslint-plugin-react-hooks/lints/set-state-in-effect) - تتحقق من عدم استدعاء setState بشكل متزامن داخل تأثير (Effect)
* [`set-state-in-render`](/reference/eslint-plugin-react-hooks/lints/set-state-in-render) - تتحقق من عدم ضبط الحالة أثناء التصيير
* [`static-components`](/reference/eslint-plugin-react-hooks/lints/static-components) - تتحقق من أن المكوّنات ثابتة وغير مُعاد إنشاؤها في كل تصيير
* [`unsupported-syntax`](/reference/eslint-plugin-react-hooks/lints/unsupported-syntax) - تتحقق من عدم استخدام صياغة لا يدعمها React Compiler
* [`use-memo`](/reference/eslint-plugin-react-hooks/lints/use-memo) - تتحقق من عدم استخدام الخطّاف `useMemo` دون قيمة مُرجعة
