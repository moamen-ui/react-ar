---
title: useCallback
---

<Intro>

الـ Hook `useCallback` في React يتيح لك عمل cache لتعريف دالة (function) بين عمليات الـ re-render.

```js
const cachedFn = useCallback(fn, dependencies)
```

</Intro>

<Note>

يعمل [React Compiler](/learn/react-compiler) memoize للقيم والدوال تلقائيًا، مما يقلل الحاجة إلى استدعاءات `useCallback` اليدوية. يمكنك استخدام المصرّف (compiler) ليتولى الـ memoization تلقائيًا.

</Note>

<InlineToc />

---

## المرجع {/*reference*/}

### `useCallback(fn, dependencies)` {/*usecallback*/}

استدعِ `useCallback` في المستوى الأعلى من الـ component لعمل cache لتعريف دالة (function) بين عمليات الـ re-render:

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

* `fn`: قيمة الدالة (function) التي تريد عمل cache لها. يمكنها قبول أي وسائط (argument) وإرجاع أي قيم. سيُرجع React دالتك إليك (دون استدعائها!) أثناء الـ render الأول. وفي عمليات الـ render التالية، سيعطيك React الدالة نفسها مرة أخرى إذا لم تتغير `dependencies` منذ الـ render السابق. وإلا فسيعطيك الدالة التي مررتها في الـ render الحالي، ويخزّنها لاحتمال إعادة استخدامها لاحقًا. لن يستدعي React دالتك. تُرجَع إليك الدالة لتقرر أنت متى تستدعيها وهل تستدعيها أصلًا.

* `dependencies`: قائمة بجميع القيم التفاعلية (reactive) المشار إليها داخل شيفرة `fn`. تشمل القيم التفاعلية الـ props والحالة (state) وجميع المتغيرات (variable) والدوال المعرَّفة مباشرةً داخل جسم الـ component. إذا كان الـ linter لديك [مضبوطًا لـ React](/learn/editor-setup#linting)، فسيتحقق من أن كل قيمة تفاعلية محددة بشكل صحيح كـ dependency. يجب أن يكون عدد عناصر قائمة الـ dependencies ثابتًا وأن تُكتب مباشرةً (inline) بالشكل `[dep1, dep2, dep3]`. سيقارن React كل dependency بقيمتها السابقة باستخدام خوارزمية المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is).

#### القيمة المُرجعة {/*returns*/}

في الـ render الأول، يُرجع `useCallback` الدالة `fn` التي مررتها.

وفي عمليات الـ render اللاحقة، سيُرجع إما الدالة `fn` المخزَّنة من الـ render الأخير (إذا لم تتغير الـ dependencies)، وإما الدالة `fn` التي مررتها في هذا الـ render.

#### محاذير {/*caveats*/}

* بما أن `useCallback` هو Hook، فيمكنك استدعاؤه **فقط في المستوى الأعلى من الـ component** أو من الـ Hooks الخاصة بك. لا يمكنك استدعاؤه داخل الحلقات أو الشروط. وإذا احتجت إلى ذلك، فأنشئ component جديدًا وانقل الحالة (state) إليه.
* **لن يتخلص React من الدالة (function) المخزَّنة في الـ cache إلا لسبب محدد.** فمثلًا، أثناء التطوير يتخلص React من الـ cache عندما تعدّل ملف الـ component. وفي التطوير والإنتاج معًا، سيتخلص React من الـ cache إذا عمل الـ component suspend أثناء الـ mount الأول. وقد يضيف React مستقبلًا ميزات أخرى تستفيد من التخلص من الـ cache؛ فمثلًا، إذا أضاف React دعمًا مدمجًا للقوائم الافتراضية (virtualized lists) في المستقبل، فمن المنطقي التخلص من الـ cache للعناصر التي تخرج من نافذة عرض الجدول الافتراضي أثناء التمرير. وينبغي أن يتوافق هذا مع توقعاتك إذا كنت تعتمد على `useCallback` كتحسين للأداء. وإلا فقد يكون [متغير الحالة (state variable)](/reference/react/useState#im-trying-to-set-state-to-a-function-but-it-gets-called-instead) أو [الـ ref](/reference/react/useRef#avoiding-recreating-the-ref-contents) أنسب.

---

## الاستخدام {/*usage*/}

### تخطي الـ re-render للـ components {/*skipping-re-rendering-of-components*/}

عندما تحسّن أداء الـ render، ستحتاج أحيانًا إلى عمل cache للدوال (function) التي تمررها إلى الـ components الأبناء (child). لننظر أولًا إلى الصياغة (syntax) اللازمة لذلك، ثم نرى في أي الحالات يكون ذلك مفيدًا.

لعمل cache لدالة بين عمليات الـ re-render للـ component، غلّف تعريفها بالـ Hook `useCallback`:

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

1. تعريف الدالة التي تريد عمل cache لها بين عمليات الـ re-render.
2. <CodeStep step={2}>قائمة الـ dependencies</CodeStep> تتضمن كل قيمة داخل الـ component تُستخدم داخل دالتك.

في الـ render الأول، ستكون <CodeStep step={3}>الدالة المُرجعة</CodeStep> التي تحصل عليها من `useCallback` هي الدالة التي مررتها.

وفي عمليات الـ render التالية، سيقارن React <CodeStep step={2}>الـ dependencies</CodeStep> بالـ dependencies التي مررتها في الـ render السابق. وإذا لم تتغير أي من الـ dependencies (بالمقارنة باستخدام [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is))، فسيُرجع `useCallback` الدالة نفسها كما في السابق. وإلا فسيُرجع الدالة التي مررتها في *هذا* الـ render.

بعبارة أخرى، يعمل `useCallback` cache لدالة بين عمليات الـ re-render إلى أن تتغير الـ dependencies الخاصة بها.

**لنستعرض مثالًا لنرى متى يكون ذلك مفيدًا.**

لنفترض أنك تمرر الدالة `handleSubmit` من `ProductPage` إلى الـ component `ShippingForm`:

```js {5}
function ProductPage({ productId, referrer, theme }) {
  // ...
  return (
    <div className={theme}>
      <ShippingForm onSubmit={handleSubmit} />
    </div>
  );
```

لاحظتَ أن تبديل الـ prop `theme` يجمّد التطبيق للحظة، لكن إذا أزلت `<ShippingForm />` من JSX فإنه يبدو سريعًا. يخبرك هذا بأن من المجدي محاولة تحسين الـ component `ShippingForm`.

**افتراضيًا، عندما يحدث re-render لـ component، يعمل React re-render لجميع الـ children الخاصة به تعاوديًا.** ولهذا السبب، عندما يحدث re-render لـ `ProductPage` بقيمة `theme` مختلفة، يحدث re-render للـ component `ShippingForm` *أيضًا*. وهذا مقبول للـ components التي لا تتطلب حسابات كثيرة لعمل re-render لها. لكن إذا تحققت من أن الـ re-render بطيء، فيمكنك إخبار `ShippingForm` بتخطي الـ re-render عندما تكون الـ props الخاصة به نفسها كما في الـ render الأخير، وذلك بتغليفه بـ[`memo`:](/reference/react/memo)

```js {3,5}
import { memo } from 'react';

const ShippingForm = memo(function ShippingForm({ onSubmit }) {
  // ...
});
```

**مع هذا التغيير، سيتخطى `ShippingForm` الـ re-render إذا كانت جميع الـ props الخاصة به *نفسها* كما في الـ render الأخير.** وهنا تصبح أهمية عمل cache للدالة واضحة! لنفترض أنك عرّفت `handleSubmit` بدون `useCallback`:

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

**في JavaScript، تنشئ `function () {}` أو `() => {}` دائمًا دالة _مختلفة_،** تمامًا كما ينشئ الكائن (object) الحرفي `{}` كائنًا جديدًا دائمًا. وفي العادة لا تمثل هذه مشكلة، لكنها تعني أن الـ props الخاصة بـ`ShippingForm` لن تكون نفسها أبدًا، ولن يعمل تحسين [`memo`](/reference/react/memo) لديك. وهنا يأتي دور `useCallback`:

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

**بتغليف `handleSubmit` بـ`useCallback`، تضمن أنها الدالة *نفسها* بين عمليات الـ re-render** (إلى أن تتغير الـ dependencies). ليس عليك تغليف الدالة بـ`useCallback` ما لم تفعل ذلك لسبب محدد. في هذا المثال، السبب أنك تمررها إلى component مغلَّف بـ[`memo`،](/reference/react/memo) وهذا يتيح له تخطي الـ re-render. وهناك أسباب أخرى قد تحتاج فيها إلى `useCallback` موضحة لاحقًا في هذه الصفحة.

<Note>

**ينبغي ألا تعتمد على `useCallback` إلا كتحسين للأداء.** فإذا كانت شيفرتك لا تعمل بدونه، فابحث عن المشكلة الأساسية وأصلحها أولًا. ثم يمكنك إعادة إضافة `useCallback`.

</Note>

<DeepDive>

#### ما علاقة useCallback بـ useMemo؟ {/*how-is-usecallback-related-to-usememo*/}

ستشاهد غالبًا [`useMemo`](/reference/react/useMemo) إلى جانب `useCallback`. كلاهما مفيد عندما تحاول تحسين component ابن (child). فهما يتيحان لك عمل [memoize](https://en.wikipedia.org/wiki/Memoization) لشيء تمرره إلى الأسفل (أو بعبارة أخرى، عمل cache له):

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

الفرق في *ما* يتيحان لك عمل cache له:

* **يعمل [`useMemo`](/reference/react/useMemo) cache لـ*نتيجة* استدعاء دالتك (function).** في هذا المثال، يعمل cache لنتيجة استدعاء `computeRequirements(product)` بحيث لا تتغير إلا إذا تغيّر `product`. وهذا يتيح لك تمرير الكائن (object) `requirements` إلى الأسفل من غير عمل re-render لـ`ShippingForm` بلا داعٍ. وعند الحاجة، سيستدعي React الدالة التي مررتها أثناء الـ render لحساب النتيجة.
* **يعمل `useCallback` cache لـ*الدالة نفسها.*** وعلى عكس `useMemo`، فهو لا يستدعي الدالة التي تقدمها. بل يعمل cache للدالة التي قدمتها بحيث لا تتغير `handleSubmit` *نفسها* إلا إذا تغيّر `productId` أو `referrer`. وهذا يتيح لك تمرير الدالة `handleSubmit` إلى الأسفل من غير عمل re-render لـ`ShippingForm` بلا داعٍ. ولن تعمل شيفرتك إلا عندما يرسل المستخدم النموذج.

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

إذا كان تطبيقك يشبه هذا الموقع، وأغلب التفاعلات فيه واسعة النطاق (مثل استبدال صفحة أو قسم كامل)، فعادةً لا حاجة إلى الـ memoization. أما إذا كان تطبيقك أقرب إلى محرر رسم، وأغلب التفاعلات فيه دقيقة (مثل تحريك الأشكال)، فقد تجد الـ memoization مفيدًا جدًا.

عمل cache لدالة (function) باستخدام `useCallback` مفيد في حالات قليلة فقط:

- تمررها كـ prop إلى component مغلَّف بـ[`memo`.](/reference/react/memo) تريد تخطي الـ re-render إذا لم تتغير القيمة. فالـ memoization يتيح ألا يحدث re-render للـ component إلا إذا تغيّرت الـ dependencies.
- تُستخدم الدالة التي تمررها لاحقًا كـ dependency لـ Hook ما. فمثلًا، تعتمد عليها دالة أخرى مغلَّفة بـ`useCallback`، أو تعتمد عليها داخل [`useEffect.`](/reference/react/useEffect)

لا فائدة من تغليف دالة بـ`useCallback` في الحالات الأخرى. ولا ضرر كبير من ذلك أيضًا، لذا تختار بعض الفرق ألا تفكر في كل حالة على حدة، وأن تعمل memoize لأكبر قدر ممكن. وعيب ذلك أن الشيفرة تصبح أقل قابلية للقراءة. كما أن الـ memoization ليس فعّالًا دائمًا: فقيمة واحدة «جديدة دائمًا» تكفي لإفساد الـ memoization لـ component بأكمله.

لاحظ أن `useCallback` لا يمنع *إنشاء* الدالة. فأنت تنشئ دالة دائمًا (وهذا لا بأس به!)، لكن React يتجاهلها ويعطيك الدالة المخزَّنة في الـ cache إذا لم يتغير شيء.

**عمليًا، يمكنك جعل كثير من الـ memoization غير ضروري باتباع بعض المبادئ:**

1. عندما يغلّف أحد الـ components components أخرى بصريًا، دعه [يقبل JSX كـ children.](/learn/passing-props-to-a-component#passing-jsx-as-children) عندها، إذا حدّث الـ component المغلِّف حالته (state) الخاصة، يعرف React أن الـ children الخاصة به لا تحتاج إلى عمل re-render.
2. فضّل الحالة المحلية ولا [ترفع الحالة إلى الأعلى (lifting state up)](/learn/sharing-state-between-components) أكثر مما يلزم. لا تحتفظ بالحالة المؤقتة، مثل النماذج وما إذا كان المؤشر فوق عنصر ما، في أعلى شجرتك (tree) أو في مكتبة حالة عامة.
3. أبقِ [منطق الـ render نقيًا (pure).](/learn/keeping-components-pure) إذا تسبب عمل re-render لـ component في مشكلة أو أنتج أثرًا بصريًا ملحوظًا، فهذا خطأ في الـ component! أصلح الخطأ بدلًا من إضافة الـ memoization.
4. تجنب [الـ Effects غير الضرورية التي تحدّث الحالة.](/learn/you-might-not-need-an-effect) تنتج معظم مشكلات الأداء في تطبيقات React عن سلاسل من التحديثات تنشأ من الـ Effects وتجعل الـ components تعمل render مرارًا وتكرارًا.
5. حاول [إزالة الـ dependencies غير الضرورية من الـ Effects.](/learn/removing-effect-dependencies) فمثلًا، بدلًا من الـ memoization، غالبًا ما يكون من الأبسط نقل كائن (object) أو دالة إلى داخل الـ Effect أو إلى خارج الـ component.

وإذا ظلّ تفاعل محدد يبدو بطيئًا، [فاستخدم الـ profiler في React Developer Tools](https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html) لمعرفة الـ components التي تستفيد أكثر من الـ memoization، وأضف الـ memoization حيث يلزم. هذه المبادئ تجعل الـ components أسهل في تصحيح الأخطاء والفهم، لذا من الجيد اتباعها في كل الأحوال. وعلى المدى الطويل، نبحث في [عمل الـ memoization تلقائيًا](https://www.youtube.com/watch?v=lGEMwh32soc) لحل هذه المشكلة نهائيًا.

</DeepDive>

<Recipes titleText="الفرق بين useCallback وتعريف الدالة مباشرةً" titleId="examples-rerendering">

#### تخطي الـ re-render باستخدام `useCallback` و`memo` {/*skipping-re-rendering-with-usecallback-and-memo*/}

في هذا المثال، يُبطَّأ الـ component `ShippingForm` **بشكل مصطنع** لترى ما يحدث عندما يكون React component الذي تعمل له render بطيئًا فعلًا. جرّب زيادة العدّاد وتبديل السمة (theme).

تبدو زيادة العدّاد بطيئة لأنها تجبر `ShippingForm` المُبطَّأ على عمل re-render. وهذا متوقع لأن العدّاد تغيّر، ولذلك تحتاج إلى عكس اختيار المستخدم الجديد على الشاشة.

بعد ذلك، جرّب تبديل السمة. **بفضل `useCallback` مع [`memo`](/reference/react/memo)، يكون التبديل سريعًا رغم الإبطاء المصطنع!** فقد تخطى `ShippingForm` الـ re-render لأن الدالة `handleSubmit` لم تتغير. ولم تتغير `handleSubmit` لأن كلًّا من `productId` و`referrer` (الـ dependencies الخاصة بـ`useCallback` لديك) لم يتغيرا منذ الـ render الأخير.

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

#### عمل re-render للـ component دائمًا {/*always-re-rendering-a-component*/}

في هذا المثال أيضًا، يُبطَّأ تنفيذ `ShippingForm` **بشكل مصطنع** لترى ما يحدث عندما يكون React component الذي تعمل له render بطيئًا فعلًا. جرّب زيادة العدّاد وتبديل السمة.

وعلى عكس المثال السابق، أصبح تبديل السمة بطيئًا أيضًا الآن! والسبب أنه **لا يوجد استدعاء لـ`useCallback` في هذه النسخة،** لذا فإن `handleSubmit` دالة (function) جديدة دائمًا، ولا يستطيع الـ component `ShippingForm` المُبطَّأ تخطي الـ re-render.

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


في كثير من الأحيان تعمل الشيفرة بدون الـ memoization بشكل جيد. وإذا كانت تفاعلاتك سريعة بما يكفي، فلا تحتاج إلى الـ memoization.

ضع في اعتبارك أنك تحتاج إلى تشغيل React في وضع الإنتاج، وتعطيل [React Developer Tools](/learn/react-developer-tools)، واستخدام أجهزة مشابهة لأجهزة مستخدمي تطبيقك، لتحصل على تصور واقعي لما يبطّئ تطبيقك فعلًا.

<Solution />

</Recipes>

---

### تحديث الحالة من callback memoized {/*updating-state-from-a-memoized-callback*/}

قد تحتاج أحيانًا إلى تحديث الحالة (state) اعتمادًا على الحالة السابقة من داخل callback memoized.

تحدد هذه الدالة `handleAddTodo` المتغير `todos` كـ dependency لأنها تحسب قائمة المهام التالية منه:

```js {6,7}
function TodoList() {
  const [todos, setTodos] = useState([]);

  const handleAddTodo = useCallback((text) => {
    const newTodo = { id: nextId++, text };
    setTodos([...todos, newTodo]);
  }, [todos]);
  // ...
```

ستريد عادةً أن يكون لدى الدوال (function) التي تعمل لها memoize أقل عدد ممكن من الـ dependencies. وعندما تقرأ حالة فقط لحساب الحالة التالية، يمكنك إزالة هذا الـ dependency بتمرير [الـ updater function](/reference/react/useState#updating-state-based-on-the-previous-state) بدلًا منها:

```js {6,7}
function TodoList() {
  const [todos, setTodos] = useState([]);

  const handleAddTodo = useCallback((text) => {
    const newTodo = { id: nextId++, text };
    setTodos(todos => [...todos, newTodo]);
  }, []); // ✅ No need for the todos dependency
  // ...
```

هنا، بدلًا من جعل `todos` dependency وقراءتها بالداخل، تمرر إلى React تعليمات عن *كيفية* تحديث الحالة (`todos => [...todos, newTodo]`). [اقرأ المزيد عن دوال الـ updater.](/reference/react/useState#updating-state-based-on-the-previous-state)

---

### منع تشغيل الـ Effect مرات كثيرة {/*preventing-an-effect-from-firing-too-often*/}

قد ترغب أحيانًا في استدعاء دالة (function) من داخل [Effect:](/learn/synchronizing-with-effects)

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

وهذا يسبب مشكلة. [يجب التصريح بكل قيمة تفاعلية (reactive) كـ dependency للـ Effect.](/learn/lifecycle-of-reactive-effects#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) لكن إذا صرّحت بـ`createOptions` كـ dependency، فسيجعل ذلك الـ Effect يعيد الاتصال بغرفة الدردشة باستمرار:


```js {6}
  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [createOptions]); // 🔴 Problem: This dependency changes on every render
  // ...
```

ولحل ذلك، يمكنك تغليف الدالة التي تحتاج إلى استدعائها من Effect بـ`useCallback`:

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

يضمن هذا أن تكون الدالة `createOptions` نفسها بين عمليات الـ re-render إذا كان `roomId` نفسه. **لكن الأفضل أن تتخلص من الحاجة إلى dependency على دالة أصلًا.** انقل دالتك *إلى داخل* الـ Effect:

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

الآن أصبحت شيفرتك أبسط ولا تحتاج إلى `useCallback`. [اعرف المزيد عن إزالة الـ dependencies الخاصة بالـ Effect.](/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)

---

### تحسين custom Hook {/*optimizing-a-custom-hook*/}

إذا كنت تكتب [custom Hook،](/learn/reusing-logic-with-custom-hooks) فيُوصى بتغليف أي دوال (function) يُرجعها بـ`useCallback`:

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

يضمن هذا أن يتمكن مستخدمو الـ Hook الخاص بك من تحسين شيفرتهم الخاصة عند الحاجة.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### في كل مرة يحدث فيها render للـ component، يُرجع `useCallback` دالة مختلفة {/*every-time-my-component-renders-usecallback-returns-a-different-function*/}

تأكد من أنك حدّدت مصفوفة الـ dependencies كوسيط (argument) ثانٍ!

إذا نسيت مصفوفة الـ dependencies، فسيُرجع `useCallback` دالة (function) جديدة في كل مرة:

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

وهذه هي النسخة المصحَّحة التي تمرر مصفوفة الـ dependencies كوسيط ثانٍ:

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

إذا لم يفد ذلك، فالمشكلة أن إحدى الـ dependencies لديك على الأقل تختلف عن الـ render السابق. يمكنك تتبّع هذه المشكلة بتسجيل الـ dependencies يدويًا في وحدة التحكم (console):

```js {5}
  const handleSubmit = useCallback((orderDetails) => {
    // ..
  }, [productId, referrer]);

  console.log([productId, referrer]);
```

يمكنك بعد ذلك النقر بزر الفأرة الأيمن على المصفوفتين (array) من عمليتي re-render مختلفتين في وحدة التحكم، واختيار "Store as a global variable" لكلتيهما. وبافتراض أن الأولى حُفظت باسم `temp1` والثانية باسم `temp2`، يمكنك استخدام وحدة تحكم المتصفح للتحقق مما إذا كانت كل dependency في المصفوفتين هي نفسها:

```js
Object.is(temp1[0], temp2[0]); // Is the first dependency the same between the arrays?
Object.is(temp1[1], temp2[1]); // Is the second dependency the same between the arrays?
Object.is(temp1[2], temp2[2]); // ... and so on for every dependency ...
```

عندما تعرف أي dependency تفسد الـ memoization، فإما أن تجد طريقة لإزالتها، وإما أن [تعمل memoize لها هي أيضًا.](/reference/react/useMemo#memoizing-a-dependency-of-another-hook)

---

### أحتاج إلى استدعاء `useCallback` لكل عنصر في قائمة داخل حلقة، لكن هذا غير مسموح {/*i-need-to-call-usememo-for-each-list-item-in-a-loop-but-its-not-allowed*/}

لنفترض أن الـ component `Chart` مغلَّف بـ[`memo`](/reference/react/memo). تريد تخطي الـ re-render لكل `Chart` في القائمة عندما يحدث re-render للـ component `ReportList`. لكنك لا تستطيع استدعاء `useCallback` داخل حلقة:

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

بدلًا من ذلك، استخرج component لكل عنصر على حدة، وضع `useCallback` فيه:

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

أو يمكنك حذف `useCallback` من المقطع الأخير وتغليف `Report` نفسه بـ[`memo`.](/reference/react/memo) فإذا لم تتغير الـ prop `item`، سيتخطى `Report` الـ re-render، وبالتالي سيتخطى `Chart` الـ re-render أيضًا:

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
