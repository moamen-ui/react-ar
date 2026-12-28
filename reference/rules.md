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

نوصي بشدة باستخدام [الوضع الصارم (Strict Mode)](/reference/react/StrictMode) إلى جانب [إضافة ESLint](https://www.npmjs.com/package/eslint-plugin-react-hooks) الخاصة بـ React لمساعدة شيفرتك على اتباع قواعد React. فباتباعك قواعد React ستتمكن من العثور على هذه الأخطاء ومعالجتها، وستحافظ على قابلية صيانة تطبيقك.

---

## يجب أن تكون المكوّنات والخطّافات نقية {/*components-and-hooks-must-be-pure*/}

[النقاء في المكوّنات والخطّافات](/reference/rules/components-and-hooks-must-be-pure) قاعدة أساسية في React تجعل تطبيقك قابلًا للتنبؤ وتسهّل تصحيح أخطائه، وتتيح لـ React تحسين شيفرتك تلقائيًا.

* [يجب أن تكون المكوّنات متماثلة القوة (idempotent)](/reference/rules/components-and-hooks-must-be-pure#components-and-hooks-must-be-idempotent) – يُفترض أن تُرجع مكوّنات React المخرجات نفسها دائمًا للمدخلات نفسها، أي الخصائص (props) والحالة والسياق.
* [يجب أن تعمل الآثار الجانبية خارج التصيير](/reference/rules/components-and-hooks-must-be-pure#side-effects-must-run-outside-of-render) – يجب ألا تعمل الآثار الجانبية أثناء التصيير، لأن React قد يصيّر المكوّنات أكثر من مرة لتقديم أفضل تجربة ممكنة للمستخدم.
* [الخصائص والحالة غير قابلة للتغيير](/reference/rules/components-and-hooks-must-be-pure#props-and-state-are-immutable) – خصائص المكوّن وحالته لقطات غير قابلة للتغيير في تصييرٍ واحد. لا تعدّلها مباشرةً أبدًا.
* [القيم المُرجعة من الخطّافات ووسائطها غير قابلة للتغيير](/reference/rules/components-and-hooks-must-be-pure#return-values-and-arguments-to-hooks-are-immutable) – بعد تمرير القيم إلى خطّاف، يجب ألا تعدّلها. وكما هي الحال مع الخصائص في JSX، تصبح القيم غير قابلة للتغيير عند تمريرها إلى خطّاف.
* [القيم غير قابلة للتغيير بعد تمريرها إلى JSX](/reference/rules/components-and-hooks-must-be-pure#values-are-immutable-after-being-passed-to-jsx) – لا تعدّل القيم مباشرةً بعد استخدامها في JSX. انقل التعديل إلى ما قبل إنشاء JSX.

---

## يستدعي React المكوّنات والخطّافات {/*react-calls-components-and-hooks*/}

[React مسؤول عن تصيير المكوّنات والخطّافات عند الحاجة لتحسين تجربة المستخدم.](/reference/rules/react-calls-components-and-hooks) وهو تصريحي (declarative): تخبر React بما يجب تصييره في منطق مكوّنك، ويتولى React تحديد أفضل طريقة لعرضه للمستخدم.

* [لا تستدعِ دوال المكوّنات مباشرةً أبدًا](/reference/rules/react-calls-components-and-hooks#never-call-component-functions-directly) – يجب استخدام المكوّنات في JSX فقط. لا تستدعِها كدوال عادية.
* [لا تمرّر الخطّافات كقيم عادية أبدًا](/reference/rules/react-calls-components-and-hooks#never-pass-around-hooks-as-regular-values) – يجب ألا تُستدعى الخطّافات إلا داخل المكوّنات. لا تمررها كقيمة عادية أبدًا.

---

## قواعد الخطّافات {/*rules-of-hooks*/}

تُعرَّف الخطّافات باستخدام دوال JavaScript، لكنها تمثّل نوعًا خاصًا من منطق واجهة المستخدم القابل لإعادة الاستخدام، وله قيود على الأماكن التي يمكن استدعاؤها فيها. عليك اتباع [قواعد الخطّافات](/reference/rules/rules-of-hooks) عند استخدامها.

* [لا تستدعِ الخطّافات إلا في المستوى الأعلى](/reference/rules/rules-of-hooks#only-call-hooks-at-the-top-level) – لا تستدعِ الخطّافات داخل الحلقات أو الشروط أو الدوال المتداخلة. بل استخدمها دائمًا في المستوى الأعلى من دالة React، قبل أي إرجاع مبكر.
* [لا تستدعِ الخطّافات إلا من دوال React](/reference/rules/rules-of-hooks#only-call-hooks-from-react-functions) – لا تستدعِ الخطّافات من دوال JavaScript العادية.
