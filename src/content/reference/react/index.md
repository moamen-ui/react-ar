---
title: نظرة عامة على مرجع React
---

<Intro>

يقدّم هذا القسم وثائق مرجعية مفصّلة للعمل مع React. للاطلاع على مقدمة عن React، يُرجى زيارة قسم [التعلّم](/learn).

</Intro>

تنقسم وثائق مرجع React إلى أقسام فرعية وظيفية:

## React {/*react*/}

ميزات React البرمجية:

* [الخطّافات (Hooks)](/reference/react/hooks) - استخدم ميزات React المختلفة من داخل مكوّناتك.
* [المكوّنات](/reference/react/components) - مكوّنات مدمجة يمكنك استخدامها في JSX.
* [واجهات API](/reference/react/apis) - واجهات مفيدة لتعريف المكوّنات.
* [التوجيهات (Directives)](/reference/rsc/directives) - تعطي تعليمات لأدوات التحزيم المتوافقة مع مكوّنات الخادم.

## React DOM {/*react-dom*/}

يحتوي React DOM على ميزات مدعومة فقط في تطبيقات الويب (التي تعمل في بيئة DOM الخاصة بالمتصفح). ينقسم هذا القسم إلى ما يلي:

* [الخطّافات](/reference/react-dom/hooks) - خطّافات لتطبيقات الويب التي تعمل في بيئة DOM الخاصة بالمتصفح.
* [المكوّنات](/reference/react-dom/components) - يدعم React جميع مكوّنات HTML وSVG المدمجة في المتصفح.
* [واجهات API](/reference/react-dom) - تحتوي الحزمة `react-dom` على دوال مدعومة فقط في تطبيقات الويب.
* [واجهات API للعميل](/reference/react-dom/client) - تتيح لك واجهات `react-dom/client` تصيير مكوّنات React على العميل (في المتصفح).
* [واجهات API للخادم](/reference/react-dom/server) - تتيح لك واجهات `react-dom/server` تصيير مكوّنات React إلى HTML على الخادم.
* [واجهات API الثابتة](/reference/react-dom/static) - تتيح لك واجهات `react-dom/static` إنشاء HTML ثابت لمكوّنات React.

## مصرِّف React (React Compiler) {/*react-compiler*/}

مصرِّف React هو أداة تحسين تعمل وقت البناء، وتحفظ نتائج مكوّناتك وقيمك في React تلقائيًا (memoization):

* [الإعدادات](/reference/react-compiler/configuration) - خيارات الإعداد الخاصة بمصرِّف React.
* [التوجيهات](/reference/react-compiler/directives) - توجيهات على مستوى الدالة للتحكم في التصريف.
* [تصريف المكتبات](/reference/react-compiler/compiling-libraries) - دليل لنشر شيفرة المكتبات المصرَّفة مسبقًا.

## إضافة ESLint لخطّافات React {/*eslint-plugin-react-hooks*/}

تساعد [إضافة ESLint لخطّافات React](/reference/eslint-plugin-react-hooks) على فرض قواعد React:

* [قواعد الفحص (Lints)](/reference/eslint-plugin-react-hooks) - وثائق مفصّلة لكل قاعدة فحص مع أمثلة.

## قواعد React {/*rules-of-react*/}

لدى React أعراف، أو قواعد، لكيفية التعبير عن الأنماط بطريقة سهلة الفهم تنتج تطبيقات عالية الجودة:

* [يجب أن تكون المكوّنات والخطّافات نقية](/reference/rules/components-and-hooks-must-be-pure) – النقاء يجعل شيفرتك أسهل في الفهم وتصحيح الأخطاء، ويتيح لـ React تحسين مكوّناتك وخطّافاتك تلقائيًا بالشكل الصحيح.
* [React يستدعي المكوّنات والخطّافات](/reference/rules/react-calls-components-and-hooks) – React مسؤول عن تصيير المكوّنات والخطّافات عند الحاجة لتحسين تجربة المستخدم.
* [قواعد الخطّافات](/reference/rules/rules-of-hooks) – تُعرَّف الخطّافات بدوال JavaScript، لكنها تمثّل نوعًا خاصًا من منطق واجهة المستخدم القابل لإعادة الاستخدام، وله قيود على الأماكن التي يمكن استدعاؤه منها.

## واجهات API القديمة {/*legacy-apis*/}

* [واجهات API القديمة](/reference/react/legacy) - مُصدَّرة من الحزمة `react`، لكن لا يُنصح باستخدامها في الشيفرة المكتوبة حديثًا.
