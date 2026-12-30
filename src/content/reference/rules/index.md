---
title: قواعد React
---

<Intro>
كما أن لكل لغة برمجة طرقها الخاصة في التعبير عن المفاهيم، فإن لـ React أساليبها الخاصة، أو قواعدها، للتعبير عن الأنماط بطريقة سهلة الفهم تُنتج تطبيقات عالية الجودة.
</Intro>

<InlineToc />

---

<Note>
لمعرفة المزيد عن بناء واجهات المستخدم باستخدام React، نوصي بقراءة [التفكير بأسلوب React](/learn/thinking-in-react).
</Note>

يصف هذا القسم القواعد التي عليك اتباعها لكتابة شيفرة React بأسلوبها المتعارف عليه (idiomatic). وتساعدك الكتابة بهذا الأسلوب على بناء تطبيقات منظمة وآمنة وقابلة للتركيب. تجعل هذه السمات تطبيقك أكثر مرونة أمام التغييرات، وتسهّل العمل مع المطورين الآخرين والمكتبات والأدوات.

تُعرف هذه القواعد باسم **قواعد React**. وهي قواعد لا مجرد إرشادات، بمعنى أنه إذا خُرقت فمن المرجح أن يحتوي تطبيقك على أخطاء. كما تخرج شيفرتك عن الأسلوب المتعارف عليه ويصعب فهمها والاستدلال عليها.

نوصي بشدة باستخدام [الـ Strict Mode](/reference/react/StrictMode) إلى جانب [الـ ESLint plugin](https://www.npmjs.com/package/eslint-plugin-react-hooks) الخاص بـ React لمساعدة شيفرتك على اتباع قواعد React. فباتباعك قواعد React ستتمكن من العثور على هذه الأخطاء ومعالجتها، وستحافظ على قابلية صيانة تطبيقك.

---

## يجب أن تكون الـ components والـ Hooks نقية {/*components-and-hooks-must-be-pure*/}

[النقاء في الـ components والـ Hooks](/reference/rules/components-and-hooks-must-be-pure) قاعدة أساسية في React تجعل تطبيقك قابلًا للتنبؤ وتسهّل تصحيح أخطائه، وتتيح لـ React تحسين شيفرتك تلقائيًا.

* [يجب أن تكون الـ components متماثلة القوة (idempotent)](/reference/rules/components-and-hooks-must-be-pure#components-and-hooks-must-be-idempotent) – يُفترض أن تُرجع الـ components في React المخرجات نفسها دائمًا للمدخلات نفسها، أي الـ props والحالة (state) والـ context.
* [يجب أن تعمل الـ side effects خارج الـ render](/reference/rules/components-and-hooks-must-be-pure#side-effects-must-run-outside-of-render) – يجب ألا تعمل الـ side effects أثناء الـ render، لأن React قد يعمل render للـ components أكثر من مرة لتقديم أفضل تجربة ممكنة للمستخدم.
* [الـ props والحالة immutable](/reference/rules/components-and-hooks-must-be-pure#props-and-state-are-immutable) – الـ props والحالة في الـ component لقطات (snapshot) immutable في render واحد. لا تعدّلها مباشرةً أبدًا.
* [القيم المُرجعة من الـ Hooks ووسائطها (argument) immutable](/reference/rules/components-and-hooks-must-be-pure#return-values-and-arguments-to-hooks-are-immutable) – بعد تمرير القيم إلى Hook، يجب ألا تعدّلها. وكما هي الحال مع الـ props في JSX، تصبح القيم immutable عند تمريرها إلى Hook.
* [القيم immutable بعد تمريرها إلى JSX](/reference/rules/components-and-hooks-must-be-pure#values-are-immutable-after-being-passed-to-jsx) – لا تعدّل القيم مباشرةً بعد استخدامها في JSX. انقل التعديل إلى ما قبل إنشاء JSX.

---

## يستدعي React الـ components والـ Hooks {/*react-calls-components-and-hooks*/}

[React مسؤول عن عمل render للـ components والـ Hooks عند الحاجة لتحسين تجربة المستخدم.](/reference/rules/react-calls-components-and-hooks) وهو تصريحي (declarative): تخبر React بما يجب عرضه في منطق الـ component، ويتولى React تحديد أفضل طريقة لعرضه للمستخدم.

* [لا تستدعِ دوال (function) الـ components مباشرةً أبدًا](/reference/rules/react-calls-components-and-hooks#never-call-component-functions-directly) – يجب استخدام الـ components في JSX فقط. لا تستدعِها كدوال عادية.
* [لا تمرّر الـ Hooks كقيم عادية أبدًا](/reference/rules/react-calls-components-and-hooks#never-pass-around-hooks-as-regular-values) – يجب ألا تُستدعى الـ Hooks إلا داخل الـ components. لا تمررها كقيمة عادية أبدًا.

---

## قواعد الـ Hooks {/*rules-of-hooks*/}

تُعرَّف الـ Hooks باستخدام دوال (function) JavaScript، لكنها تمثّل نوعًا خاصًا من منطق واجهة المستخدم القابل لإعادة الاستخدام، وله قيود على الأماكن التي يمكن استدعاؤها فيها. عليك اتباع [قواعد الـ Hooks](/reference/rules/rules-of-hooks) عند استخدامها.

* [لا تستدعِ الـ Hooks إلا في المستوى الأعلى](/reference/rules/rules-of-hooks#only-call-hooks-at-the-top-level) – لا تستدعِ الـ Hooks داخل الحلقات أو الشروط أو الدوال المتداخلة. بل استخدمها دائمًا في المستوى الأعلى من دالة React، قبل أي إرجاع مبكر.
* [لا تستدعِ الـ Hooks إلا من دوال React](/reference/rules/rules-of-hooks#only-call-hooks-from-react-functions) – لا تستدعِ الـ Hooks من دوال JavaScript العادية.
