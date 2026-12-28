---
title: React يستدعي المكوّنات والخطّافات
---

<Intro>
React مسؤول عن تصيير المكوّنات والخطّافات (Hooks) عند الحاجة لتحسين تجربة المستخدم. وهو تصريحي (declarative): تخبر React بما يجب تصييره في منطق مكوّنك، ويتولى React تحديد أفضل طريقة لعرضه للمستخدم.
</Intro>

<InlineToc />

---

## لا تستدعِ دوال المكوّنات مباشرةً أبدًا {/*never-call-component-functions-directly*/}
يجب استخدام المكوّنات في JSX فقط. لا تستدعِها كأنها دوال عادية. على React أن يستدعيها.

على React أن يقرر متى تُستدعى دالة مكوّنك [أثناء التصيير](/reference/rules/components-and-hooks-must-be-pure#how-does-react-run-your-code). وفي React تفعل ذلك باستخدام JSX.

```js {2}
function BlogPost() {
  return <Layout><Article /></Layout>; // ✅ Good: Only use components in JSX
}
```

```js {expectedErrors: {'react-compiler': [2]}} {2}
function BlogPost() {
  return <Layout>{Article()}</Layout>; // 🔴 Bad: Never call them directly
}
```

إذا كان المكوّن يحتوي على خطّافات، فمن السهل مخالفة [قواعد الخطّافات](/reference/rules/rules-of-hooks) عند استدعاء المكوّنات مباشرةً داخل حلقة أو بشكل شرطي.

كما أن ترك React ينسّق التصيير يمنح عددًا من الفوائد:

* **تصبح المكوّنات أكثر من مجرد دوال.** يمكن لـ React تعزيزها بميزات مثل _الحالة المحلية_ عبر الخطّافات المرتبطة بهوية المكوّن في الشجرة.
* **تشارك أنواع المكوّنات في المطابقة (reconciliation).** عندما تترك React يستدعي مكوّناتك، فإنك تخبره أكثر عن البنية المفهومية لشجرتك. فمثلًا، عند الانتقال من تصيير `<Feed>` إلى صفحة `<Profile>`، لن يحاول React إعادة استخدامهما.
* **يستطيع React تحسين تجربة المستخدم.** فمثلًا، يمكنه ترك المتصفح ينجز بعض العمل بين استدعاءات المكوّنات، كي لا تحجب إعادة تصيير شجرة مكوّنات كبيرة الخيط الرئيسي.
* **تجربة أفضل في تصحيح الأخطاء.** إذا كانت المكوّنات عناصر من الدرجة الأولى تعرفها المكتبة، فبإمكاننا بناء أدوات مطوّرين غنية لفحصها أثناء التطوير.
* **مطابقة أكثر كفاءة.** يستطيع React تحديد المكوّنات التي تحتاج فعلًا إلى إعادة التصيير في الشجرة وتخطّي التي لا تحتاج. وهذا يجعل تطبيقك أسرع وأكثر استجابة.

---

## لا تمرّر الخطّافات بوصفها قيمًا عادية أبدًا {/*never-pass-around-hooks-as-regular-values*/}

يجب استدعاء الخطّافات داخل المكوّنات أو الخطّافات الأخرى فقط. لا تمرّرها أبدًا بوصفها قيمًا عادية.

تتيح لك الخطّافات تعزيز المكوّن بميزات React. ويجب دائمًا استدعاؤها بوصفها دوال، وعدم تمريرها أبدًا بوصفها قيمًا عادية. وهذا يتيح _الاستدلال المحلي_، أي قدرة المطوّرين على فهم كل ما يستطيع المكوّن فعله بالنظر إليه وحده.

مخالفة هذه القاعدة تجعل React لا يحسّن مكوّنك تلقائيًا.

### لا تعدّل الخطّاف ديناميكيًا {/*dont-dynamically-mutate-a-hook*/}

يجب أن تكون الخطّافات «ثابتة» قدر الإمكان. وهذا يعني ألا تعدّلها ديناميكيًا. فمثلًا، لا ينبغي أن تكتب خطّافات من رتبة أعلى (higher order Hooks):

```js {expectedErrors: {'react-compiler': [2, 3]}} {2}
function ChatInput() {
  const useDataWithLogging = withLogging(useData); // 🔴 Bad: don't write higher order Hooks
  const data = useDataWithLogging();
}
```

يجب أن تكون الخطّافات غير قابلة للتغيير وألا تُعدَّل مباشرةً. وبدلًا من تعديل الخطّاف ديناميكيًا، أنشئ نسخة ثابتة منه بالوظيفة المطلوبة.

```js {2,6}
function ChatInput() {
  const data = useDataWithLogging(); // ✅ Good: Create a new version of the Hook
}

function useDataWithLogging() {
  // ... Create a new version of the Hook and inline the logic here
}
```

### لا تستخدم الخطّافات ديناميكيًا {/*dont-dynamically-use-hooks*/}

كذلك يجب ألا تُستخدم الخطّافات ديناميكيًا: فمثلًا، بدلًا من حقن التبعيات (dependency injection) في مكوّن بتمرير خطّاف بوصفه قيمة:

```js {expectedErrors: {'react-compiler': [2]}} {2}
function ChatInput() {
  return <Button useData={useDataWithLogging} /> // 🔴 Bad: don't pass Hooks as props
}
```

يجب دائمًا أن تضمّن استدعاء الخطّاف مباشرةً في ذلك المكوّن وتعالج أي منطق داخله.

```js {6}
function ChatInput() {
  return <Button />
}

function Button() {
  const data = useDataWithLogging(); // ✅ Good: Use the Hook directly
}

function useDataWithLogging() {
  // If there's any conditional logic to change the Hook's behavior, it should be inlined into
  // the Hook
}
```

بهذه الطريقة يصبح `<Button />` أسهل بكثير في الفهم وتصحيح الأخطاء. فعندما تُستخدم الخطّافات بطرق ديناميكية، يزداد تعقيد تطبيقك كثيرًا ويتعذّر الاستدلال المحلي، مما يقلل إنتاجية فريقك على المدى الطويل. كما يسهل أن تخالف عن غير قصد [قواعد الخطّافات](/reference/rules/rules-of-hooks) التي تنص على ألا تُستدعى الخطّافات بشكل شرطي. وإذا وجدت نفسك بحاجة إلى محاكاة المكوّنات في الاختبارات، فمن الأفضل محاكاة الخادم ليردّ ببيانات جاهزة. وإن أمكن، فاختبار تطبيقك باختبارات شاملة (end-to-end) أكثر فعالية عادةً.
