---
title: React يستدعي الـ components والـ Hooks
---

<Intro>
React مسؤول عن عمل render للـ components والـ Hooks عند الحاجة لتحسين تجربة المستخدم. وهو تصريحي (declarative): تخبر React بما يجب عرضه في منطق الـ component، ويتولى React تحديد أفضل طريقة لعرضه للمستخدم.
</Intro>

<InlineToc />

---

## لا تستدعِ دوال الـ components مباشرةً أبدًا {/*never-call-component-functions-directly*/}
يجب استخدام الـ components في JSX فقط. لا تستدعِها كأنها دوال (function) عادية. على React أن يستدعيها.

على React أن يقرر متى تُستدعى دالة الـ component [أثناء الـ render](/reference/rules/components-and-hooks-must-be-pure#how-does-react-run-your-code). وفي React تفعل ذلك باستخدام JSX.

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

إذا كان الـ component يحتوي على Hooks، فمن السهل مخالفة [قواعد الـ Hooks](/reference/rules/rules-of-hooks) عند استدعاء الـ components مباشرةً داخل حلقة أو بشكل شرطي.

كما أن ترك React ينسّق الـ render يمنح عددًا من الفوائد:

* **تصبح الـ components أكثر من مجرد دوال.** يمكن لـ React تعزيزها بميزات مثل _الحالة (state) المحلية_ عبر الـ Hooks المرتبطة بهوية الـ component في الشجرة (tree).
* **تشارك أنواع (type) الـ components في المطابقة (reconciliation).** عندما تترك React يستدعي الـ components، فإنك تخبره أكثر عن البنية المفهومية لشجرتك. فمثلًا، عند الانتقال من عرض `<Feed>` إلى صفحة `<Profile>`، لن يحاول React إعادة استخدامهما.
* **يستطيع React تحسين تجربة المستخدم.** فمثلًا، يمكنه ترك المتصفح ينجز بعض العمل بين استدعاءات الـ components، كي لا يحجب عمل re-render لشجرة الـ components الكبيرة الخيط الرئيسي.
* **تجربة أفضل في تصحيح الأخطاء.** إذا كانت الـ components عناصر من الدرجة الأولى تعرفها المكتبة، فبإمكاننا بناء أدوات مطوّرين غنية لفحصها أثناء التطوير.
* **مطابقة أكثر كفاءة.** يستطيع React تحديد الـ components التي تحتاج فعلًا إلى re-render في الشجرة وتخطّي التي لا تحتاج. وهذا يجعل تطبيقك أسرع وأكثر استجابة.

---

## لا تمرّر الـ Hooks بوصفها قيمًا عادية أبدًا {/*never-pass-around-hooks-as-regular-values*/}

يجب استدعاء الـ Hooks داخل الـ components أو الـ Hooks الأخرى فقط. لا تمرّرها أبدًا بوصفها قيمًا عادية.

تتيح لك الـ Hooks تعزيز الـ component بميزات React. ويجب دائمًا استدعاؤها بوصفها دوال (function)، وعدم تمريرها أبدًا بوصفها قيمًا عادية. وهذا يتيح _الاستدلال المحلي_، أي قدرة المطوّرين على فهم كل ما يستطيع الـ component فعله بالنظر إليه وحده.

مخالفة هذه القاعدة تجعل React لا يحسّن الـ component تلقائيًا.

### لا تعدّل الـ Hook ديناميكيًا {/*dont-dynamically-mutate-a-hook*/}

يجب أن تكون الـ Hooks «ثابتة» قدر الإمكان. وهذا يعني ألا تعدّلها ديناميكيًا. فمثلًا، لا ينبغي أن تكتب Hooks من رتبة أعلى (higher order Hooks):

```js {expectedErrors: {'react-compiler': [2, 3]}} {2}
function ChatInput() {
  const useDataWithLogging = withLogging(useData); // 🔴 Bad: don't write higher order Hooks
  const data = useDataWithLogging();
}
```

يجب أن تكون الـ Hooks immutable وألا تُعدَّل مباشرةً. وبدلًا من تعديل الـ Hook ديناميكيًا، أنشئ نسخة ثابتة منه بالوظيفة المطلوبة.

```js {2,6}
function ChatInput() {
  const data = useDataWithLogging(); // ✅ Good: Create a new version of the Hook
}

function useDataWithLogging() {
  // ... Create a new version of the Hook and inline the logic here
}
```

### لا تستخدم الـ Hooks ديناميكيًا {/*dont-dynamically-use-hooks*/}

كذلك يجب ألا تُستخدم الـ Hooks ديناميكيًا: فمثلًا، بدلًا من حقن الـ dependencies في الـ component بتمرير Hook بوصفه قيمة:

```js {expectedErrors: {'react-compiler': [2]}} {2}
function ChatInput() {
  return <Button useData={useDataWithLogging} /> // 🔴 Bad: don't pass Hooks as props
}
```

يجب دائمًا أن تضمّن استدعاء الـ Hook مباشرةً في ذلك الـ component وتعالج أي منطق داخله.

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

بهذه الطريقة يصبح `<Button />` أسهل بكثير في الفهم وتصحيح الأخطاء. فعندما تُستخدم الـ Hooks بطرق ديناميكية، يزداد تعقيد تطبيقك كثيرًا ويتعذّر الاستدلال المحلي، مما يقلل إنتاجية فريقك على المدى الطويل. كما يسهل أن تخالف عن غير قصد [قواعد الـ Hooks](/reference/rules/rules-of-hooks) التي تنص على ألا تُستدعى الـ Hooks بشكل شرطي. وإذا وجدت نفسك بحاجة إلى عمل mock للـ components في الاختبارات، فمن الأفضل عمل mock للخادم (server) ليردّ ببيانات جاهزة. وإن أمكن، فاختبار تطبيقك باختبارات شاملة (end-to-end) أكثر فعالية عادةً.
