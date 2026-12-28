---
title: useCallback
---

<Intro>

`useCallback` هو خطّاف (Hook) في React يتيح لك تخزين تعريف دالة مؤقتًا بين عمليات إعادة التصيير.

```js
const cachedFn = useCallback(fn, dependencies)
```

</Intro>

<Note>

يحفظ [مصرِّف React (React Compiler)](/learn/react-compiler) نتائج القيم والدوال تلقائيًا، مما يقلل الحاجة إلى استدعاءات `useCallback` اليدوية. يمكنك استخدام المصرِّف ليتولى حفظ النتائج تلقائيًا.

</Note>

<InlineToc />

---

## المرجع {/*reference*/}

### `useCallback(fn, dependencies)` {/*usecallback*/}

استدعِ `useCallback` في المستوى الأعلى من مكوّنك لتخزين تعريف دالة مؤقتًا بين عمليات إعادة التصيير:

```js {4,9}
import { useCallback } from 'react';

export default function ProductPage({ productId, referrer, theme }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]);
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `fn`: قيمة الدالة التي تريد تخزينها مؤقتًا. يمكنها قبول أي وسائط وإرجاع أي قيم. سيُرجع React دالتك إليك (دون استدعائها!) أثناء التصيير الأول. وفي عمليات التصيير التالية، سيعطيك React الدالة نفسها مرة أخرى إذا لم تتغير التبعيات (`dependencies`) منذ التصيير السابق. وإلا فسيعطيك الدالة التي مررتها في التصيير الحالي، ويخزّنها لاحتمال إعادة استخدامها لاحقًا. لن يستدعي React دالتك. تُرجَع إليك الدالة لتقرر أنت متى تستدعيها وهل تستدعيها أصلًا.

* `dependencies`: قائمة بجميع القيم التفاعلية (reactive values) المشار إليها داخل شيفرة `fn`. تشمل القيم التفاعلية الخصائص (props) والحالة (state) وجميع المتغيرات والدوال المعرَّفة مباشرةً داخل جسم مكوّنك. إذا كانت أداة التدقيق (linter) لديك [مضبوطة لـ React](/learn/editor-setup#linting)، فستتحقق من أن كل قيمة تفاعلية محددة بشكل صحيح كتبعية. يجب أن يكون عدد عناصر قائمة التبعيات ثابتًا وأن تُكتب مباشرةً بالشكل `[dep1, dep2, dep3]`. سيقارن React كل تبعية بقيمتها السابقة باستخدام خوارزمية المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is).

#### القيمة المُرجعة {/*returns*/}

في التصيير الأول، يُرجع `useCallback` الدالة `fn` التي مررتها.

وفي عمليات التصيير اللاحقة، سيُرجع إما الدالة `fn` المخزَّنة من التصيير الأخير (إذا لم تتغير التبعيات)، وإما الدالة `fn` التي مررتها في هذا التصيير.

#### محاذير {/*caveats*/}

* `useCallback` خطّاف (Hook)، لذا يمكنك استدعاؤه **فقط في المستوى الأعلى من مكوّنك** أو من خطّافاتك الخاصة. لا يمكنك استدعاؤه داخل الحلقات أو الشروط. وإذا احتجت إلى ذلك، فأنشئ مكوّنًا جديدًا وانقل الحالة إليه.
* **لن يتخلص React من الدالة المخزَّنة مؤقتًا إلا لسبب محدد.** فمثلًا، أثناء التطوير يتخلص React من ذاكرة التخزين المؤقت عندما تعدّل ملف مكوّنك. وفي التطوير والإنتاج معًا، سيتخلص React من ذاكرة التخزين المؤقت إذا عُلّق مكوّنك (suspend) أثناء التركيب الأول (initial mount). وقد يضيف React مستقبلًا ميزات أخرى تستفيد من التخلص من ذاكرة التخزين المؤقت؛ فمثلًا، إذا أضاف React دعمًا مدمجًا للقوائم الافتراضية (virtualized lists) في المستقبل، فمن المنطقي التخلص من ذاكرة التخزين المؤقت للعناصر التي تخرج من نافذة عرض الجدول الافتراضي أثناء التمرير. وينبغي أن يتوافق هذا مع توقعاتك إذا كنت تعتمد على `useCallback` كتحسين للأداء. وإلا فقد يكون [متغير الحالة](/reference/react/useState#im-trying-to-set-state-to-a-function-but-it-gets-called-instead) أو [المرجع (ref)](/reference/react/useRef#avoiding-recreating-the-ref-contents) أنسب.

---

## الاستخدام {/*usage*/}

### تخطي إعادة تصيير المكوّنات {/*skipping-re-rendering-of-components*/}

عندما تحسّن أداء التصيير، ستحتاج أحيانًا إلى تخزين الدوال التي تمررها إلى المكوّنات الأبناء مؤقتًا. لننظر أولًا إلى الصياغة (syntax) اللازمة لذلك، ثم نرى في أي الحالات يكون ذلك مفيدًا.

لتخزين دالة مؤقتًا بين عمليات إعادة تصيير مكوّنك، غلّف تعريفها بالخطّاف `useCallback`:

```js [[3, 4, "handleSubmit"], [2, 9, "[productId, referrer]"]]
import { useCallback } from 'react';

function ProductPage({ productId, referrer, theme }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]);
  // ...
```

عليك أن تمرر شيئين إلى `useCallback`:

1. تعريف الدالة التي تريد تخزينها مؤقتًا بين عمليات إعادة التصيير.
2. <CodeStep step={2}>قائمة تبعيات</CodeStep> تتضمن كل قيمة داخل مكوّنك تُستخدم داخل دالتك.

في التصيير الأول، ستكون <CodeStep step={3}>الدالة المُرجعة</CodeStep> التي تحصل عليها من `useCallback` هي الدالة التي مررتها.

وفي عمليات التصيير التالية، سيقارن React <CodeStep step={2}>التبعيات</CodeStep> بالتبعيات التي مررتها في التصيير السابق. وإذا لم تتغير أي من التبعيات (بالمقارنة باستخدام [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is))، فسيُرجع `useCallback` الدالة نفسها كما في السابق. وإلا فسيُرجع الدالة التي مررتها في *هذا* التصيير.

بعبارة أخرى، يخزّن `useCallback` دالةً مؤقتًا بين عمليات إعادة التصيير إلى أن تتغير تبعياتها.

**لنستعرض مثالًا لنرى متى يكون ذلك مفيدًا.**

لنفترض أنك تمرر الدالة `handleSubmit` من `ProductPage` إلى المكوّن `ShippingForm`:

```js {5}
function ProductPage({ productId, referrer, theme }) {
  // ...
  return (
    <div className={theme}>
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
```

لاحظتَ أن تبديل الخاصية `theme` يجمّد التطبيق للحظة، لكن إذا أزلت `<ShippingForm />` من JSX فإنه يبدو سريعًا. يخبرك هذا بأن من المجدي محاولة تحسين المكوّن `ShippingForm`.

**افتراضيًا، عندما يُعاد تصيير مكوّن، يعيد React تصيير جميع أبنائه تعاوديًا.** ولهذا السبب، عندما يُعاد تصيير `ProductPage` بقيمة `theme` مختلفة، يُعاد تصيير المكوّن `ShippingForm` *أيضًا*. وهذا مقبول للمكوّنات التي لا تتطلب حسابات كثيرة لإعادة التصيير. لكن إذا تحققت من أن إعادة التصيير بطيئة، فيمكنك إخبار `ShippingForm` بتخطي إعادة التصيير عندما تكون خصائصه نفسها كما في التصيير الأخير، وذلك بتغليفه بـ[`memo`:](/reference/react/memo)

```js {3,5}
import { memo } from 'react';

const ShippingForm = memo(function ShippingForm({ onSubmit }) {
  // ...
});
```

**مع هذا التغيير، سيتخطى `ShippingForm` إعادة التصيير إذا كانت جميع خصائصه *نفسها* كما في التصيير الأخير.** وهنا تصبح أهمية تخزين الدالة مؤقتًا واضحة! لنفترض أنك عرّفت `handleSubmit` بدون `useCallback`:

```js {2,3,8,12-13}
function ProductPage({ productId, referrer, theme }) {
  // Every time the theme changes, this will be a different function...
  function handleSubmit(orderDetails) {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }

  return (
    <div className={theme}>
      {/* ... so ShippingForm's props will never be the same, and it will re-render every time */}
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}
```

**في JavaScript، تنشئ `function () {}` أو `() => {}` دائمًا دالة _مختلفة_،** تمامًا كما ينشئ الكائن الحرفي `{}` كائنًا جديدًا دائمًا. وفي العادة لا تمثل هذه مشكلة، لكنها تعني أن خصائص `ShippingForm` لن تكون نفسها أبدًا، ولن يعمل تحسين [`memo`](/reference/react/memo) لديك. وهنا يأتي دور `useCallback`:

```js {2,3,8,12-13}
function ProductPage({ productId, referrer, theme }) {
  // Tell React to cache your function between re-renders...
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]); // ...so as long as these dependencies don't change...

  return (
    <div className={theme}>
      {/* ...ShippingForm will receive the same props and can skip re-rendering */}
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}
```

**بتغليف `handleSubmit` بـ`useCallback`، تضمن أنها الدالة *نفسها* بين عمليات إعادة التصيير** (إلى أن تتغير التبعيات). ليس عليك تغليف الدالة بـ`useCallback` ما لم تفعل ذلك لسبب محدد. في هذا المثال، السبب أنك تمررها إلى مكوّن مغلَّف بـ[`memo`،](/reference/react/memo) وهذا يتيح له تخطي إعادة التصيير. وهناك أسباب أخرى قد تحتاج فيها إلى `useCallback` موضحة لاحقًا في هذه الصفحة.

<Note>

**ينبغي ألا تعتمد على `useCallback` إلا كتحسين للأداء.** فإذا كانت شيفرتك لا تعمل بدونه، فابحث عن المشكلة الأساسية وأصلحها أولًا. ثم يمكنك إعادة إضافة `useCallback`.

</Note>

<DeepDive>

#### ما علاقة useCallback بـ useMemo؟ {/*how-is-usecallback-related-to-usememo*/}

ستشاهد غالبًا [`useMemo`](/reference/react/useMemo) إلى جانب `useCallback`. كلاهما مفيد عندما تحاول تحسين مكوّن ابن. فهما يتيحان لك [حفظ](https://en.wikipedia.org/wiki/Memoization) شيء تمرره إلى الأسفل (أو بعبارة أخرى، تخزينه مؤقتًا):

```js {6-8,10-15,19}
import { useMemo, useCallback } from 'react';

function ProductPage({ productId, referrer }) {
  const product = useData('/product/' + productId);

  const requirements = useMemo(() => { // Calls your function and caches its result
    return computeRequirements(product);
  }, [product]);

  const handleSubmit = useCallback((orderDetails) => { // Caches your function itself
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]);

  return (
    <div className={theme}>
      <ShippingForm requirements={requirements} onSubmit={handleSubmit} />
    </div>
  );
}
```

الفرق في *ما* يتيحان لك تخزينه مؤقتًا:

* **[`useMemo`](/reference/react/useMemo) يخزّن *نتيجة* استدعاء دالتك.** في هذا المثال، يخزّن نتيجة استدعاء `computeRequirements(product)` بحيث لا تتغير إلا إذا تغيّر `product`. وهذا يتيح لك تمرير الكائن `requirements` إلى الأسفل من غير إعادة تصيير `ShippingForm` بلا داعٍ. وعند الحاجة، سيستدعي React الدالة التي مررتها أثناء التصيير لحساب النتيجة.
* **`useCallback` يخزّن *الدالة نفسها.*** وعلى عكس `useMemo`، فهو لا يستدعي الدالة التي تقدمها. بل يخزّن الدالة التي قدمتها بحيث لا تتغير `handleSubmit` *نفسها* إلا إذا تغيّر `productId` أو `referrer`. وهذا يتيح لك تمرير الدالة `handleSubmit` إلى الأسفل من غير إعادة تصيير `ShippingForm` بلا داعٍ. ولن تعمل شيفرتك إلا عندما يرسل المستخدم النموذج.

إذا كنت تعرف [`useMemo`](/reference/react/useMemo) مسبقًا، فقد يفيدك أن تتخيل `useCallback` هكذا:

```js {expectedErrors: {'react-compiler': [3]}}
// Simplified implementation (inside React)
function useCallback(fn, dependencies) {
  return useMemo(() => fn, dependencies);
}
```

[اقرأ المزيد عن الفرق بين `useMemo` و`useCallback`.](/reference/react/useMemo#memoizing-a-function)

</DeepDive>

<DeepDive>

#### هل ينبغي أن تضيف useCallback في كل مكان؟ {/*should-you-add-usecallback-everywhere*/}

إذا كان تطبيقك يشبه هذا الموقع، وأغلب التفاعلات فيه واسعة النطاق (مثل استبدال صفحة أو قسم كامل)، فعادةً لا حاجة إلى حفظ النتائج. أما إذا كان تطبيقك أقرب إلى محرر رسم، وأغلب التفاعلات فيه دقيقة (مثل تحريك الأشكال)، فقد تجد حفظ النتائج مفيدًا جدًا.

تخزين دالة مؤقتًا باستخدام `useCallback` مفيد في حالات قليلة فقط:

- تمررها كخاصية (prop) إلى مكوّن مغلَّف بـ[`memo`.](/reference/react/memo) تريد تخطي إعادة التصيير إذا لم تتغير القيمة. فحفظ النتائج يتيح ألا يُعاد تصيير مكوّنك إلا إذا تغيّرت التبعيات.
- تُستخدم الدالة التي تمررها لاحقًا كتبعية لخطّاف ما. فمثلًا، تعتمد عليها دالة أخرى مغلَّفة بـ`useCallback`، أو تعتمد عليها داخل [`useEffect.`](/reference/react/useEffect)

لا فائدة من تغليف دالة بـ`useCallback` في الحالات الأخرى. ولا ضرر كبير من ذلك أيضًا، لذا تختار بعض الفرق ألا تفكر في كل حالة على حدة، وأن تحفظ النتائج قدر الإمكان. وعيب ذلك أن الشيفرة تصبح أقل قابلية للقراءة. كما أن حفظ النتائج ليس فعّالًا دائمًا: فقيمة واحدة «جديدة دائمًا» تكفي لإفساد حفظ النتائج لمكوّن بأكمله.

لاحظ أن `useCallback` لا يمنع *إنشاء* الدالة. فأنت تنشئ دالة دائمًا (وهذا لا بأس به!)، لكن React يتجاهلها ويعطيك دالة مخزَّنة مؤقتًا إذا لم يتغير شيء.

**عمليًا، يمكنك جعل كثير من حفظ النتائج غير ضروري باتباع بعض المبادئ:**

1. عندما يغلّف مكوّن مكوّنات أخرى بصريًا، دعه [يقبل JSX كأبناء (children).](/learn/passing-props-to-a-component#passing-jsx-as-children) عندها، إذا حدّث المكوّن المغلِّف حالته الخاصة، يعرف React أن أبناءه لا يحتاجون إلى إعادة التصيير.
2. فضّل الحالة المحلية ولا [ترفع الحالة للأعلى](/learn/sharing-state-between-components) أكثر مما يلزم. لا تحتفظ بالحالة المؤقتة، مثل النماذج وما إذا كان المؤشر فوق عنصر ما، في أعلى شجرتك أو في مكتبة حالة عامة.
3. أبقِ [منطق التصيير نقيًا.](/learn/keeping-components-pure) إذا تسببت إعادة تصيير مكوّن في مشكلة أو أنتجت أثرًا بصريًا ملحوظًا، فهذا خطأ في مكوّنك! أصلح الخطأ بدلًا من إضافة حفظ النتائج.
4. تجنب [التأثيرات (Effects) غير الضرورية التي تحدّث الحالة.](/learn/you-might-not-need-an-effect) تنتج معظم مشكلات الأداء في تطبيقات React عن سلاسل من التحديثات تنشأ من التأثيرات وتجعل مكوّناتك تُصيَّر مرارًا وتكرارًا.
5. حاول [إزالة التبعيات غير الضرورية من تأثيراتك.](/learn/removing-effect-dependencies) فمثلًا، بدلًا من حفظ النتائج، غالبًا ما يكون من الأبسط نقل كائن أو دالة إلى داخل التأثير أو إلى خارج المكوّن.

وإذا ظلّ تفاعل محدد يبدو بطيئًا، [فاستخدم أداة التحليل (profiler) في أدوات مطوّري React](https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html) لمعرفة المكوّنات التي تستفيد أكثر من حفظ النتائج، وأضف حفظ النتائج حيث يلزم. هذه المبادئ تجعل مكوّناتك أسهل في تصحيح الأخطاء والفهم، لذا من الجيد اتباعها في كل الأحوال. وعلى المدى الطويل، نبحث في [حفظ النتائج تلقائيًا](https://www.youtube.com/watch?v=lGEMwh32soc) لحل هذه المشكلة نهائيًا.

</DeepDive>

<Recipes titleText="الفرق بين useCallback وتعريف الدالة مباشرةً" titleId="examples-rerendering">

#### تخطي إعادة التصيير باستخدام `useCallback` و`memo` {/*skipping-re-rendering-with-usecallback-and-memo*/}

في هذا المثال، يُبطَّأ المكوّن `ShippingForm` **بشكل مصطنع** لترى ما يحدث عندما يكون مكوّن React الذي تصيّره بطيئًا فعلًا. جرّب زيادة العدّاد وتبديل السمة (theme).

تبدو زيادة العدّاد بطيئة لأنها تجبر `ShippingForm` المُبطَّأ على إعادة التصيير. وهذا متوقع لأن العدّاد تغيّر، ولذلك تحتاج إلى عكس اختيار المستخدم الجديد على الشاشة.

بعد ذلك، جرّب تبديل السمة. **بفضل `useCallback` مع [`memo`](/reference/react/memo)، يكون التبديل سريعًا رغم الإبطاء المصطنع!** فقد تخطى `ShippingForm` إعادة التصيير لأن الدالة `handleSubmit` لم تتغير. ولم تتغير `handleSubmit` لأن كلًّا من `productId` و`referrer` (تبعيات `useCallback` لديك) لم يتغيرا منذ التصيير الأخير.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ProductPage from './ProductPage.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <ProductPage
        referrerId="wizard_of_oz"
        productId={123}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/ProductPage.js active
import { useCallback } from 'react';
import ShippingForm from './ShippingForm.js';

export default function ProductPage({ productId, referrer, theme }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]);

  return (
    <div className={theme}>
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}

function post(url, data) {
  // Imagine this sends a request...
  console.log('POST /' + url);
  console.log(data);
}
```

```js {expectedErrors: {'react-compiler': [7, 8]}} src/ShippingForm.js
import { memo, useState } from 'react';

const ShippingForm = memo(function ShippingForm({ onSubmit }) {
  const [count, setCount] = useState(1);

  console.log('[ARTIFICIALLY SLOW] Rendering <ShippingForm />');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const orderDetails = {
      ...Object.fromEntries(formData),
      count
    };
    onSubmit(orderDetails);
  }

  return (
    <form onSubmit={handleSubmit}>
      <p><b>Note: <code>ShippingForm</code> is artificially slowed down!</b></p>
      <label>
        Number of items:
        <button type="button" onClick={() => setCount(count - 1)}>–</button>
        {count}
        <button type="button" onClick={() => setCount(count + 1)}>+</button>
      </label>
      <label>
        Street:
        <input name="street" />
      </label>
      <label>
        City:
        <input name="city" />
      </label>
      <label>
        Postal code:
        <input name="zipCode" />
      </label>
      <button type="submit">Submit</button>
    </form>
  );
});

export default ShippingForm;
```

```css
label {
  display: block; margin-top: 10px;
}

input {
  margin-left: 5px;
}

button[type="button"] {
  margin: 5px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

</Sandpack>

<Solution />

#### إعادة تصيير المكوّن دائمًا {/*always-re-rendering-a-component*/}

في هذا المثال أيضًا، يُبطَّأ تنفيذ `ShippingForm` **بشكل مصطنع** لترى ما يحدث عندما يكون مكوّن React الذي تصيّره بطيئًا فعلًا. جرّب زيادة العدّاد وتبديل السمة.

وعلى عكس المثال السابق، أصبح تبديل السمة بطيئًا أيضًا الآن! والسبب أنه **لا يوجد استدعاء لـ`useCallback` في هذه النسخة،** لذا فإن `handleSubmit` دالة جديدة دائمًا، ولا يستطيع المكوّن `ShippingForm` المُبطَّأ تخطي إعادة التصيير.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ProductPage from './ProductPage.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <ProductPage
        referrerId="wizard_of_oz"
        productId={123}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/ProductPage.js active
import ShippingForm from './ShippingForm.js';

export default function ProductPage({ productId, referrer, theme }) {
  function handleSubmit(orderDetails) {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }

  return (
    <div className={theme}>
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}

function post(url, data) {
  // Imagine this sends a request...
  console.log('POST /' + url);
  console.log(data);
}
```

```js {expectedErrors: {'react-compiler': [7, 8]}} src/ShippingForm.js
import { memo, useState } from 'react';

const ShippingForm = memo(function ShippingForm({ onSubmit }) {
  const [count, setCount] = useState(1);

  console.log('[ARTIFICIALLY SLOW] Rendering <ShippingForm />');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const orderDetails = {
      ...Object.fromEntries(formData),
      count
    };
    onSubmit(orderDetails);
  }

  return (
    <form onSubmit={handleSubmit}>
      <p><b>Note: <code>ShippingForm</code> is artificially slowed down!</b></p>
      <label>
        Number of items:
        <button type="button" onClick={() => setCount(count - 1)}>–</button>
        {count}
        <button type="button" onClick={() => setCount(count + 1)}>+</button>
      </label>
      <label>
        Street:
        <input name="street" />
      </label>
      <label>
        City:
        <input name="city" />
      </label>
      <label>
        Postal code:
        <input name="zipCode" />
      </label>
      <button type="submit">Submit</button>
    </form>
  );
});

export default ShippingForm;
```

```css
label {
  display: block; margin-top: 10px;
}

input {
  margin-left: 5px;
}

button[type="button"] {
  margin: 5px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

</Sandpack>


لكن إليك الشيفرة نفسها **بعد إزالة الإبطاء المصطنع.** هل يبدو غياب `useCallback` ملحوظًا أم لا؟

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ProductPage from './ProductPage.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <ProductPage
        referrerId="wizard_of_oz"
        productId={123}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/ProductPage.js active
import ShippingForm from './ShippingForm.js';

export default function ProductPage({ productId, referrer, theme }) {
  function handleSubmit(orderDetails) {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }

  return (
    <div className={theme}>
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
}

function post(url, data) {
  // Imagine this sends a request...
  console.log('POST /' + url);
  console.log(data);
}
```

```js src/ShippingForm.js
import { memo, useState } from 'react';

const ShippingForm = memo(function ShippingForm({ onSubmit }) {
  const [count, setCount] = useState(1);

  console.log('Rendering <ShippingForm />');

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const orderDetails = {
      ...Object.fromEntries(formData),
      count
    };
    onSubmit(orderDetails);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Number of items:
        <button type="button" onClick={() => setCount(count - 1)}>–</button>
        {count}
        <button type="button" onClick={() => setCount(count + 1)}>+</button>
      </label>
      <label>
        Street:
        <input name="street" />
      </label>
      <label>
        City:
        <input name="city" />
      </label>
      <label>
        Postal code:
        <input name="zipCode" />
      </label>
      <button type="submit">Submit</button>
    </form>
  );
});

export default ShippingForm;
```

```css
label {
  display: block; margin-top: 10px;
}

input {
  margin-left: 5px;
}

button[type="button"] {
  margin: 5px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

</Sandpack>


في كثير من الأحيان تعمل الشيفرة بدون حفظ النتائج بشكل جيد. وإذا كانت تفاعلاتك سريعة بما يكفي، فلا تحتاج إلى حفظ النتائج.

ضع في اعتبارك أنك تحتاج إلى تشغيل React في وضع الإنتاج، وتعطيل [أدوات مطوّري React](/learn/react-developer-tools)، واستخدام أجهزة مشابهة لأجهزة مستخدمي تطبيقك، لتحصل على تصور واقعي لما يبطّئ تطبيقك فعلًا.

<Solution />

</Recipes>

---

### تحديث الحالة من دالة استدعاء محفوظة النتيجة {/*updating-state-from-a-memoized-callback*/}

قد تحتاج أحيانًا إلى تحديث الحالة اعتمادًا على الحالة السابقة من داخل دالة استدعاء (callback) محفوظة النتيجة.

تحدد هذه الدالة `handleAddTodo` المتغير `todos` كتبعية لأنها تحسب قائمة المهام التالية منه:

```js {6,7}
function TodoList() {
  const [todos, setTodos] = useState([]);

  const handleAddTodo = useCallback((text) => {
    const newTodo = { id: nextId++, text };
    setTodos([...todos, newTodo]);
  }, [todos]);
  // ...
```

ستريد عادةً أن يكون لدى الدوال المحفوظة النتيجة أقل عدد ممكن من التبعيات. وعندما تقرأ حالة فقط لحساب الحالة التالية، يمكنك إزالة هذه التبعية بتمرير [دالة تحديث (updater function)](/reference/react/useState#updating-state-based-on-the-previous-state) بدلًا منها:

```js {6,7}
function TodoList() {
  const [todos, setTodos] = useState([]);

  const handleAddTodo = useCallback((text) => {
    const newTodo = { id: nextId++, text };
    setTodos(todos => [...todos, newTodo]);
  }, []); // ✅ No need for the todos dependency
  // ...
```

هنا، بدلًا من جعل `todos` تبعية وقراءتها بالداخل، تمرر إلى React تعليمات عن *كيفية* تحديث الحالة (`todos => [...todos, newTodo]`). [اقرأ المزيد عن دوال التحديث.](/reference/react/useState#updating-state-based-on-the-previous-state)

---

### منع تشغيل التأثير مرات كثيرة {/*preventing-an-effect-from-firing-too-often*/}

قد ترغب أحيانًا في استدعاء دالة من داخل [تأثير (Effect):](/learn/synchronizing-with-effects)

```js {4-9,12}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  function createOptions() {
    return {
      serverUrl: 'https://localhost:1234',
      roomId: roomId
    };
  }

  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    // ...
```

وهذا يسبب مشكلة. [يجب التصريح بكل قيمة تفاعلية كتبعية لتأثيرك.](/learn/lifecycle-of-reactive-effects#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) لكن إذا صرّحت بـ`createOptions` كتبعية، فسيجعل ذلك تأثيرك يعيد الاتصال بغرفة الدردشة باستمرار:


```js {6}
  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [createOptions]); // 🔴 Problem: This dependency changes on every render
  // ...
```

ولحل ذلك، يمكنك تغليف الدالة التي تحتاج إلى استدعائها من تأثير بـ`useCallback`:

```js {4-9,16}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const createOptions = useCallback(() => {
    return {
      serverUrl: 'https://localhost:1234',
      roomId: roomId
    };
  }, [roomId]); // ✅ Only changes when roomId changes

  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [createOptions]); // ✅ Only changes when createOptions changes
  // ...
```

يضمن هذا أن تكون الدالة `createOptions` نفسها بين عمليات إعادة التصيير إذا كان `roomId` نفسه. **لكن الأفضل أن تتخلص من الحاجة إلى تبعية دالة أصلًا.** انقل دالتك *إلى داخل* التأثير:

```js {5-10,16}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    function createOptions() { // ✅ No need for useCallback or function dependencies!
      return {
        serverUrl: 'https://localhost:1234',
        roomId: roomId
      };
    }

    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ Only changes when roomId changes
  // ...
```

الآن أصبحت شيفرتك أبسط ولا تحتاج إلى `useCallback`. [اعرف المزيد عن إزالة تبعيات التأثير.](/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)

---

### تحسين خطّاف مخصص {/*optimizing-a-custom-hook*/}

إذا كنت تكتب [خطّافًا مخصصًا،](/learn/reusing-logic-with-custom-hooks) فيُوصى بتغليف أي دوال يُرجعها بـ`useCallback`:

```js {4-6,8-10}
function useRouter() {
  const { dispatch } = useContext(RouterStateContext);

  const navigate = useCallback((url) => {
    dispatch({ type: 'navigate', url });
  }, [dispatch]);

  const goBack = useCallback(() => {
    dispatch({ type: 'back' });
  }, [dispatch]);

  return {
    navigate,
    goBack,
  };
}
```

يضمن هذا أن يتمكن مستهلكو خطّافك من تحسين شيفرتهم الخاصة عند الحاجة.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### في كل مرة يُصيَّر فيها مكوّني، يُرجع `useCallback` دالة مختلفة {/*every-time-my-component-renders-usecallback-returns-a-different-function*/}

تأكد من أنك حدّدت مصفوفة التبعيات كوسيط ثانٍ!

إذا نسيت مصفوفة التبعيات، فسيُرجع `useCallback` دالة جديدة في كل مرة:

```js {7}
function ProductPage({ productId, referrer }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }); // 🔴 Returns a new function every time: no dependency array
  // ...
```

وهذه هي النسخة المصحَّحة التي تمرر مصفوفة التبعيات كوسيط ثانٍ:

```js {7}
function ProductPage({ productId, referrer }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails,
    });
  }, [productId, referrer]); // ✅ Does not return a new function unnecessarily
  // ...
```

إذا لم يفد ذلك، فالمشكلة أن إحدى تبعياتك على الأقل تختلف عن التصيير السابق. يمكنك تتبّع هذه المشكلة بتسجيل تبعياتك يدويًا في وحدة التحكم (console):

```js {5}
  const handleSubmit = useCallback((orderDetails) => {
    // ..
  }, [productId, referrer]);

  console.log([productId, referrer]);
```

يمكنك بعد ذلك النقر بزر الفأرة الأيمن على المصفوفتين من عمليتي إعادة تصيير مختلفتين في وحدة التحكم، واختيار "Store as a global variable" لكلتيهما. وبافتراض أن الأولى حُفظت باسم `temp1` والثانية باسم `temp2`، يمكنك استخدام وحدة تحكم المتصفح للتحقق مما إذا كانت كل تبعية في المصفوفتين هي نفسها:

```js
Object.is(temp1[0], temp2[0]); // Is the first dependency the same between the arrays?
Object.is(temp1[1], temp2[1]); // Is the second dependency the same between the arrays?
Object.is(temp1[2], temp2[2]); // ... and so on for every dependency ...
```

عندما تعرف أي تبعية تفسد حفظ النتائج، فإما أن تجد طريقة لإزالتها، وإما أن [تحفظ نتيجتها هي أيضًا.](/reference/react/useMemo#memoizing-a-dependency-of-another-hook)

---

### أحتاج إلى استدعاء `useCallback` لكل عنصر في قائمة داخل حلقة، لكن هذا غير مسموح {/*i-need-to-call-usememo-for-each-list-item-in-a-loop-but-its-not-allowed*/}

لنفترض أن المكوّن `Chart` مغلَّف بـ[`memo`](/reference/react/memo). تريد تخطي إعادة تصيير كل `Chart` في القائمة عندما يُعاد تصيير المكوّن `ReportList`. لكنك لا تستطيع استدعاء `useCallback` داخل حلقة:

```js {expectedErrors: {'react-compiler': [6]}} {5-14}
function ReportList({ items }) {
  return (
    <article>
      {items.map(item => {
        // 🔴 You can't call useCallback in a loop like this:
        const handleClick = useCallback(() => {
          sendReport(item)
        }, [item]);

        return (
          <figure key={item.id}>
            <Chart onClick={handleClick} />
          </figure>
        );
      })}
    </article>
  );
}
```

بدلًا من ذلك، استخرج مكوّنًا لكل عنصر على حدة، وضع `useCallback` فيه:

```js {5,12-21}
function ReportList({ items }) {
  return (
    <article>
      {items.map(item =>
        <Report key={item.id} item={item} />
      )}
    </article>
  );
}

function Report({ item }) {
  // ✅ Call useCallback at the top level:
  const handleClick = useCallback(() => {
    sendReport(item)
  }, [item]);

  return (
    <figure>
      <Chart onClick={handleClick} />
    </figure>
  );
}
```

أو يمكنك حذف `useCallback` من المقطع الأخير وتغليف `Report` نفسه بـ[`memo`.](/reference/react/memo) فإذا لم تتغير الخاصية `item`، سيتخطى `Report` إعادة التصيير، وبالتالي سيتخطى `Chart` إعادة التصيير أيضًا:

```js {5,6-8,15}
function ReportList({ items }) {
  // ...
}

const Report = memo(function Report({ item }) {
  function handleClick() {
    sendReport(item);
  }

  return (
    <figure>
      <Chart onClick={handleClick} />
    </figure>
  );
});
```
