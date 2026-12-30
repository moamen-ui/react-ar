---
title: نظرة عامة على مرجع React
---

<Intro>

يقدّم هذا القسم وثائق مرجعية مفصّلة للعمل مع React. للاطلاع على مقدمة عن React، يُرجى زيارة قسم [التعلّم](/learn).

</Intro>

تنقسم وثائق مرجع React إلى أقسام فرعية وظيفية:

## React {/*react*/}

ميزات React البرمجية:

* [الـ Hooks](/reference/react/hooks) - استخدم ميزات React المختلفة من داخل الـ components.
* [الـ Components](/reference/react/components) - components مدمجة يمكنك استخدامها في JSX.
* [الـ APIs](/reference/react/apis) - APIs مفيدة لتعريف الـ components.
* [الـ Directives](/reference/rsc/directives) - تعطي تعليمات للـ bundlers المتوافقة مع React Server Components.

## React DOM {/*react-dom*/}

يحتوي React DOM على ميزات مدعومة فقط في تطبيقات الويب (التي تعمل في بيئة DOM الخاصة بالمتصفح). ينقسم هذا القسم إلى ما يلي:

* [الـ Hooks](/reference/react-dom/hooks) - Hooks لتطبيقات الويب التي تعمل في بيئة DOM الخاصة بالمتصفح.
* [الـ Components](/reference/react-dom/components) - يدعم React جميع الـ components الخاصة بـ HTML وSVG المدمجة في المتصفح.
* [الـ APIs](/reference/react-dom) - يحتوي الـ package `react-dom` على دوال (function) مدعومة فقط في تطبيقات الويب.
* [الـ APIs الخاصة بالعميل (client)](/reference/react-dom/client) - تتيح لك الـ APIs في `react-dom/client` عمل render للـ components في React على العميل (في المتصفح).
* [الـ APIs الخاصة بالخادم (server)](/reference/react-dom/server) - تتيح لك الـ APIs في `react-dom/server` عمل render للـ components في React إلى HTML على الخادم.
* [الـ APIs الثابتة](/reference/react-dom/static) - تتيح لك الـ APIs في `react-dom/static` إنشاء HTML ثابت للـ components في React.

## React Compiler {/*react-compiler*/}

يُعد React Compiler أداة تحسين تعمل وقت البناء (build time)، ويعمل memoize تلقائيًا للـ components والقيم في React:

* [الإعدادات](/reference/react-compiler/configuration) - خيارات الإعداد الخاصة بـ React Compiler.
* [الـ directives](/reference/react-compiler/directives) - Directives على مستوى الدالة (function) للتحكم في التصريف.
* [تصريف المكتبات](/reference/react-compiler/compiling-libraries) - دليل لنشر شيفرة المكتبات المصرَّفة مسبقًا.

## الـ ESLint plugin لـ React Hooks {/*eslint-plugin-react-hooks*/}

يساعد [الـ ESLint plugin لـ React Hooks](/reference/eslint-plugin-react-hooks) على فرض قواعد React:

* [الـ Lints](/reference/eslint-plugin-react-hooks) - وثائق مفصّلة لكل lint مع أمثلة.

## قواعد React {/*rules-of-react*/}

لدى React أعراف، أو قواعد، لكيفية التعبير عن الأنماط بطريقة سهلة الفهم تنتج تطبيقات عالية الجودة:

* [يجب أن تكون الـ components والـ Hooks نقية](/reference/rules/components-and-hooks-must-be-pure) – النقاء (purity) يجعل شيفرتك أسهل في الفهم وتصحيح الأخطاء، ويتيح لـ React تحسين الـ components والـ hooks تلقائيًا بالشكل الصحيح.
* [React يستدعي الـ components والـ Hooks](/reference/rules/react-calls-components-and-hooks) – يتولى React مسؤولية عمل render للـ components والـ hooks عند الحاجة لتحسين تجربة المستخدم.
* [قواعد الـ Hooks](/reference/rules/rules-of-hooks) – تُعرَّف الـ Hooks بدوال (function) JavaScript، لكنها تمثّل نوعًا خاصًا من منطق واجهة المستخدم القابل لإعادة الاستخدام، وله قيود على الأماكن التي يمكن استدعاؤه منها.

## الـ APIs القديمة {/*legacy-apis*/}

* [الـ APIs القديمة](/reference/react/legacy) - مُصدَّرة من الـ package `react`، لكن لا يُنصح باستخدامها في الشيفرة المكتوبة حديثًا.
