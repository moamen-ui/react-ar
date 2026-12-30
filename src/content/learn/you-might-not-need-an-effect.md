---
title: 'قد لا تحتاج إلى Effect'
---

<Intro>

الـ Effects هي مخرج طوارئ (escape hatch) من نموذج React. فهي تتيح لك "الخروج" من React ومزامنة الـ components مع نظام خارجي، مثل أداة غير مبنية على React، أو الشبكة، أو الـ DOM في المتصفح. إذا لم يكن هناك نظام خارجي، كأن تريد تحديث حالة (state) الـ component عند تغيّر بعض الـ props أو الحالة، فلا ينبغي أن تحتاج إلى Effect. إزالة الـ Effects غير الضرورية تجعل شيفرتك أسهل في المتابعة، وأسرع في التنفيذ، وأقل عرضة للأخطاء.

</Intro>

<YouWillLearn>

* لماذا وكيف تزيل الـ Effects غير الضرورية من الـ components
* كيف تعمل cache للحسابات المكلفة دون Effects
* كيف تعيد ضبط حالة الـ component وتعدّلها دون Effects
* كيف تشارك المنطق بين معالجات الأحداث (event handler)
* أي منطق ينبغي نقله إلى معالجات الأحداث
* كيف تُخطر الـ components الأب (parent) بالتغييرات

</YouWillLearn>

## كيف تزيل الـ Effects غير الضرورية {/*how-to-remove-unnecessary-effects*/}

هناك حالتان شائعتان لا تحتاج فيهما إلى Effects:

* **لا تحتاج إلى Effects لتحويل البيانات قبل الـ render.** فمثلًا، لنفترض أنك تريد تصفية قائمة قبل عرضها. قد تميل إلى كتابة Effect يحدّث متغير حالة (state variable) عندما تتغير القائمة. لكن هذا غير كفء. فعندما تحدّث الحالة، سيستدعي React أولًا دوال (function) الـ components لحساب ما ينبغي أن يظهر على الشاشة. ثم سيعمل React [commit](/learn/render-and-commit) لهذه التغييرات في الـ DOM، فتتحدث الشاشة. ثم سيشغّل React الـ Effects. وإذا كان الـ Effect *يحدّث الحالة أيضًا* فورًا، فستبدأ العملية كلها من جديد! لتجنب جولات الـ render غير الضرورية، حوّل كل البيانات في المستوى الأعلى من الـ components. سيُعاد تشغيل هذه الشيفرة تلقائيًا كلما تغيّرت الـ props أو الحالة.
* **لا تحتاج إلى Effects لمعالجة أحداث (event) المستخدم.** فمثلًا، لنفترض أنك تريد إرسال طلب (request) POST إلى `/api/buy` وعرض إشعار عندما يشتري المستخدم منتجًا. في معالج حدث (event handler) النقر على زر الشراء، تعرف تمامًا ما حدث. أما عند تشغيل الـ Effect، فلا تعرف *ما* فعله المستخدم (مثل أي زر نقر). لهذا ستعالج أحداث المستخدم عادةً في معالجات الأحداث المقابلة.

أنت *تحتاج* إلى Effects [للمزامنة](/learn/synchronizing-with-effects#what-are-effects-and-how-are-they-different-from-events) مع الأنظمة الخارجية. فمثلًا، يمكنك كتابة Effect يُبقي أداة jQuery متزامنة مع حالة React. ويمكنك أيضًا جلب البيانات بالـ Effects: فمثلًا، يمكنك مزامنة نتائج البحث مع استعلام البحث الحالي. وتذكّر أن [أُطر العمل (framework)](/learn/creating-a-react-app#full-stack-frameworks) الحديثة توفر آليات مدمجة لجلب البيانات أكثر كفاءة من كتابة الـ Effects مباشرةً في الـ components.

لمساعدتك على تكوين الحدس الصحيح، لننظر في بعض الأمثلة الملموسة الشائعة!

### تحديث الحالة بناءً على الـ props أو الحالة {/*updating-state-based-on-props-or-state*/}

لنفترض أن لديك component فيه متغيرا حالة (state variable): `firstName` و`lastName`. تريد حساب `fullName` منهما بوصل أحدهما بالآخر. وفوق ذلك، تريد أن يتحدث `fullName` كلما تغيّر `firstName` أو `lastName`. قد يكون أول ما يخطر لك إضافة متغير حالة `fullName` وتحديثه في Effect:

```js {expectedErrors: {'react-compiler': [8]}} {5-9}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');

  // 🔴 Avoid: redundant state and unnecessary Effect
  const [fullName, setFullName] = useState('');
  useEffect(() => {
    setFullName(firstName + ' ' + lastName);
  }, [firstName, lastName]);
  // ...
}
```

هذا أكثر تعقيدًا مما يلزم. وهو غير كفء أيضًا: فهو يُجري جولة render كاملة بقيمة قديمة لـ `fullName`، ثم يعمل re-render فورًا بالقيمة المحدَّثة. أزل متغير الحالة والـ Effect:

```js {4-5}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  // ✅ Good: calculated during rendering
  const fullName = firstName + ' ' + lastName;
  // ...
}
```

**عندما يمكن حساب شيء من الـ props أو الحالة الموجودة، [فلا تضعه في الحالة.](/learn/choosing-the-state-structure#avoid-redundant-state) بل احسبه أثناء الـ render.** هذا يجعل شيفرتك أسرع (إذ تتجنب التحديثات "المتتالية" الإضافية)، وأبسط (إذ تحذف بعض الشيفرة)، وأقل عرضة للأخطاء (إذ تتجنب الأخطاء الناتجة عن فقدان التزامن بين متغيرات حالة مختلفة). إذا كان هذا النهج جديدًا عليك، فإن [التفكير بطريقة React](/learn/thinking-in-react#step-3-find-the-minimal-but-complete-representation-of-ui-state) يشرح ما ينبغي وضعه في الحالة.

### عمل cache للحسابات المكلفة {/*caching-expensive-calculations*/}

يحسب هذا الـ component `visibleTodos` بأخذ `todos` التي يستقبلها عبر الـ props وتصفيتها بحسب الـ prop `filter`. قد تميل إلى تخزين النتيجة في الحالة (state) وتحديثها من Effect:

```js {expectedErrors: {'react-compiler': [7]}} {4-8}
function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');

  // 🔴 Avoid: redundant state and unnecessary Effect
  const [visibleTodos, setVisibleTodos] = useState([]);
  useEffect(() => {
    setVisibleTodos(getFilteredTodos(todos, filter));
  }, [todos, filter]);

  // ...
}
```

كما في المثال السابق، هذا غير ضروري وغير كفء معًا. أولًا، أزل الحالة والـ Effect:

```js {3-4}
function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');
  // ✅ This is fine if getFilteredTodos() is not slow.
  const visibleTodos = getFilteredTodos(todos, filter);
  // ...
}
```

عادةً لا بأس بهذه الشيفرة! لكن ربما تكون `getFilteredTodos()` بطيئة أو لديك الكثير من `todos`. في هذه الحالة لا تريد إعادة حساب `getFilteredTodos()` إذا تغيّر متغير حالة (state variable) غير ذي صلة مثل `newTodo`.

يمكنك عمل cache لحساب مكلف (أو عمل [memoize](https://en.wikipedia.org/wiki/Memoization) له) بتغليفه في الـ Hook [`useMemo`](/reference/react/useMemo):

<Note>

يمكن لـ [React Compiler](/learn/react-compiler) أن يعمل memoize للحسابات المكلفة تلقائيًا نيابةً عنك، فيلغي الحاجة إلى استخدام `useMemo` يدويًا في حالات كثيرة.

</Note>

```js {5-8}
import { useMemo, useState } from 'react';

function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');
  const visibleTodos = useMemo(() => {
    // ✅ Does not re-run unless todos or filter change
    return getFilteredTodos(todos, filter);
  }, [todos, filter]);
  // ...
}
```

أو مكتوبًا في سطر واحد:

```js {5-6}
import { useMemo, useState } from 'react';

function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');
  // ✅ Does not re-run getFilteredTodos() unless todos or filter change
  const visibleTodos = useMemo(() => getFilteredTodos(todos, filter), [todos, filter]);
  // ...
}
```

**هذا يخبر React بأنك لا تريد إعادة تشغيل الدالة (function) الداخلية ما لم يتغير `todos` أو `filter`.** سيتذكر React القيمة المُرجعة من `getFilteredTodos()` أثناء الـ render الأول. وفي عمليات الـ render التالية، سيتحقق مما إذا كان `todos` أو `filter` مختلفين. إذا كانا مثل المرة السابقة، فسيُرجع `useMemo` آخر نتيجة خزّنها. أما إذا كانا مختلفين، فسيستدعي React الدالة الداخلية مجددًا (ويخزّن نتيجتها).

الدالة التي تغلّفها في [`useMemo`](/reference/react/useMemo) تعمل أثناء الـ render، لذا فهذا لا يصلح إلا [للحسابات النقية (pure).](/learn/keeping-components-pure)

<DeepDive>

#### كيف تعرف أن الحساب مكلف؟ {/*how-to-tell-if-a-calculation-is-expensive*/}

عمومًا، ما لم تكن تنشئ آلاف الكائنات (object) أو تمرّ عليها بحلقة، فالأرجح أن الحساب ليس مكلفًا. وإذا أردت مزيدًا من الثقة، فيمكنك إضافة سجل في وحدة التحكم (console) لقياس الوقت المستغرق في جزء من الشيفرة:

```js {1,3}
console.time('filter array');
const visibleTodos = getFilteredTodos(todos, filter);
console.timeEnd('filter array');
```

نفّذ التفاعل الذي تقيسه (مثل الكتابة في حقل الإدخال). ستظهر لك عندها في وحدة التحكم سجلات مثل `filter array: 0.15ms`. إذا بلغ مجموع الوقت المسجَّل قيمة كبيرة (لنقل `1ms` أو أكثر)، فقد يكون من المنطقي عمل memoize لذلك الحساب. وكتجربة، يمكنك بعد ذلك تغليف الحساب في `useMemo` للتحقق مما إذا كان إجمالي الوقت المسجَّل قد انخفض في ذلك التفاعل أم لا:

```js
console.time('filter array');
const visibleTodos = useMemo(() => {
  return getFilteredTodos(todos, filter); // Skipped if todos and filter haven't changed
}, [todos, filter]);
console.timeEnd('filter array');
```

لن يجعل `useMemo` الـ render *الأول* أسرع. فهو يساعدك فقط على تخطّي العمل غير الضروري عند التحديثات.

تذكّر أن جهازك على الأرجح أسرع من أجهزة مستخدميك، لذا من الجيد اختبار الأداء مع إبطاء مصطنع. فمثلًا، يوفر Chrome خيار [تقييد وحدة المعالجة المركزية (CPU Throttling)](https://developer.chrome.com/blog/new-in-devtools-61/#throttling) لهذا الغرض.

ولاحظ أيضًا أن قياس الأداء أثناء التطوير لن يعطيك أدق النتائج. (فمثلًا، عندما يكون [الـ Strict Mode](/reference/react/StrictMode) مفعّلًا، سترى React يعمل render لكل component مرتين بدلًا من مرة واحدة.) للحصول على أدق التوقيتات، ابنِ تطبيقك للإنتاج واختبره على جهاز مثل أجهزة مستخدميك.

</DeepDive>

### إعادة ضبط كل الحالة عند تغيّر prop {/*resetting-all-state-when-a-prop-changes*/}

يستقبل هذا الـ component `ProfilePage` الـ prop `userId`. تحتوي الصفحة على حقل لإدخال تعليق، وتستخدم متغير الحالة (state variable) `comment` لحفظ قيمته. وذات يوم تلاحظ مشكلة: عندما تنتقل من ملف شخصي إلى آخر، لا يُعاد ضبط الحالة `comment`. ونتيجة لذلك، يسهل نشر تعليق عن طريق الخطأ على الملف الشخصي لمستخدم آخر. ولإصلاح المشكلة، تريد مسح متغير الحالة `comment` كلما تغيّر `userId`:

```js {expectedErrors: {'react-compiler': [6]}} {4-7}
export default function ProfilePage({ userId }) {
  const [comment, setComment] = useState('');

  // 🔴 Avoid: Resetting state on prop change in an Effect
  useEffect(() => {
    setComment('');
  }, [userId]);
  // ...
}
```

هذا غير كفء لأن React سيعمل render لـ `ProfilePage` وأبنائه (child) أولًا بالقيمة القديمة، ثم يعمل render لها مرة أخرى. وهو معقّد أيضًا لأنك ستحتاج إلى فعل ذلك في *كل* component فيه حالة داخل `ProfilePage`. فمثلًا، إذا كانت واجهة التعليق متداخلة (nested)، فستريد مسح حالة التعليق المتداخل أيضًا.

بدلًا من ذلك، يمكنك إخبار React بأن الملف الشخصي لكل مستخدم هو من الناحية المفهومية ملف شخصي _مختلف_، بإعطائه مفتاحًا (key) صريحًا. قسّم الـ component إلى اثنين من الـ components ومرّر السمة `key` من الـ component الخارجي إلى الداخلي:

```js {5,11-12}
export default function ProfilePage({ userId }) {
  return (
    <Profile
      userId={userId}
      key={userId}
    />
  );
}

function Profile({ userId }) {
  // ✅ This and any other state below will reset on key change automatically
  const [comment, setComment] = useState('');
  // ...
}
```

عادةً يحافظ React على الحالة عندما يعمل render للـ component نفسه في الموضع نفسه. **بتمرير `userId` على أنه `key` إلى الـ component `Profile`، فأنت تطلب من React أن يعامل اثنين من الـ components `Profile` لهما `userId` مختلف على أنهما components مختلفة لا ينبغي أن تتشارك أي حالة.** وكلما تغيّر المفتاح (الذي ضبطته على `userId`)، سيعيد React إنشاء الـ DOM و[يعيد ضبط الحالة](/learn/preserving-and-resetting-state#option-2-resetting-state-with-a-key) الخاصة بالـ component `Profile` وبكل أبنائه. الآن سيُمسح حقل `comment` تلقائيًا عند التنقل بين الملفات الشخصية.

لاحظ أنه في هذا المثال يُصدَّر الـ component الخارجي `ProfilePage` وحده ويكون مرئيًا للملفات الأخرى في المشروع. لا تحتاج الـ components التي تعمل render لـ `ProfilePage` إلى تمرير المفتاح إليه: فهي تمرّر `userId` كـ prop عادي. أما كون `ProfilePage` يمرّره على أنه `key` إلى الـ component الداخلي `Profile` فهو تفصيل تنفيذي.

### تعديل جزء من الحالة عند تغيّر prop {/*adjusting-some-state-when-a-prop-changes*/}

أحيانًا قد تريد إعادة ضبط جزء من الحالة (state) أو تعديله عند تغيّر prop، لا كل الحالة.

يستقبل هذا الـ component `List` قائمة `items` كـ prop، ويحتفظ بالعنصر المحدَّد في متغير الحالة (state variable) `selection`. تريد إعادة ضبط `selection` إلى `null` كلما استقبل الـ prop `items` مصفوفة (array) مختلفة:

```js {expectedErrors: {'react-compiler': [7]}} {5-8}
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selection, setSelection] = useState(null);

  // 🔴 Avoid: Adjusting state on prop change in an Effect
  useEffect(() => {
    setSelection(null);
  }, [items]);
  // ...
}
```

هذا أيضًا ليس مثاليًا. ففي كل مرة تتغير فيها `items`، سيعمل React render لـ `List` والـ components الأبناء (child) التابعة له في البداية بقيمة `selection` قديمة. ثم سيحدّث React الـ DOM ويشغّل الـ Effects. وأخيرًا، سيتسبب استدعاء `setSelection(null)` في عمل re-render آخر لـ `List` والـ components الأبناء التابعة له، فتبدأ العملية كلها من جديد.

ابدأ بحذف الـ Effect. وبدلًا منه، عدّل الحالة مباشرةً أثناء الـ render:

```js {5-11}
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selection, setSelection] = useState(null);

  // Better: Adjust the state while rendering
  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) {
    setPrevItems(items);
    setSelection(null);
  }
  // ...
}
```

[تخزين معلومات من عمليات render سابقة](/reference/react/useState#storing-information-from-previous-renders) بهذه الطريقة قد يكون صعب الفهم، لكنه أفضل من تحديث الحالة نفسها في Effect. في المثال أعلاه، تُستدعى `setSelection` مباشرةً أثناء الـ render. سيعمل React re-render لـ `List` *فورًا* بعد خروجه من الدالة بعبارة `return`. لم يعمل React render لأبناء `List` ولم يحدّث الـ DOM بعد، لذا فهذا يتيح لأبناء `List` تخطّي الـ render لقيمة `selection` القديمة.

عندما تحدّث component أثناء الـ render، يتخلص React من JSX المُرجَع ويعيد محاولة الـ render فورًا. ولتجنب محاولات إعادة متتالية بطيئة جدًا، لا يسمح لك React إلا بتحديث حالة الـ component *نفسه* أثناء الـ render. وإذا حدّثت حالة component آخر أثناء الـ render، فسيظهر لك خطأ. ووجود شرط مثل `items !== prevItems` ضروري لتجنب الحلقات. يمكنك تعديل الحالة بهذه الطريقة، لكن أي side effects أخرى (مثل تغيير الـ DOM أو ضبط مؤقّتات) ينبغي أن تبقى في معالجات الأحداث (event handler) أو الـ Effects [لإبقاء الـ components نقية (pure).](/learn/keeping-components-pure)

**مع أن هذا النمط أكثر كفاءة من الـ Effect، فإن أغلب الـ components لا ينبغي أن تحتاج إليه أيضًا.** وبغض النظر عن الطريقة، فإن تعديل الحالة بناءً على الـ props أو حالة أخرى يجعل تدفق بياناتك أصعب في الفهم وتصحيح الأخطاء. تحقق دائمًا مما إذا كان بإمكانك [إعادة ضبط كل الحالة بمفتاح (key)](#resetting-all-state-when-a-prop-changes) أو [حساب كل شيء أثناء الـ render](#updating-state-based-on-props-or-state) بدلًا من ذلك. فمثلًا، بدلًا من تخزين *العنصر* المحدَّد (وإعادة ضبطه)، يمكنك تخزين *معرّف العنصر* المحدَّد:

```js {3-5}
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  // ✅ Best: Calculate everything during rendering
  const selection = items.find(item => item.id === selectedId) ?? null;
  // ...
}
```

الآن لا حاجة إلى "تعديل" الحالة إطلاقًا. إذا كان العنصر ذو المعرّف المحدَّد موجودًا في القائمة، فيبقى محدَّدًا. وإن لم يكن موجودًا، فستكون `selection` المحسوبة أثناء الـ render `null` لأنه لم يُعثر على عنصر مطابق. هذا السلوك مختلف، لكنه على الأرجح أفضل لأن أغلب التغييرات في `items` تُبقي التحديد.

### مشاركة المنطق بين معالجات الأحداث {/*sharing-logic-between-event-handlers*/}

لنفترض أن لديك صفحة منتج فيها زران (شراء وإتمام الطلب)، وكلاهما يتيح لك شراء ذلك المنتج. تريد عرض إشعار كلما وضع المستخدم المنتج في السلة. استدعاء `showNotification()` في معالجَي النقر (event handler) للزرين يبدو تكرارًا، فقد تميل إلى وضع هذا المنطق في Effect:

```js {2-7}
function ProductPage({ product, addToCart }) {
  // 🔴 Avoid: Event-specific logic inside an Effect
  useEffect(() => {
    if (product.isInCart) {
      showNotification(`Added ${product.name} to the shopping cart!`);
    }
  }, [product]);

  function handleBuyClick() {
    addToCart(product);
  }

  function handleCheckoutClick() {
    addToCart(product);
    navigateTo('/checkout');
  }
  // ...
}
```

هذا الـ Effect غير ضروري. وهو على الأرجح سيسبب أخطاءً أيضًا. فمثلًا، لنفترض أن تطبيقك "يتذكر" سلة التسوق بين عمليات إعادة تحميل الصفحة. إذا أضفت منتجًا إلى السلة مرة ثم حدّثت الصفحة، فسيظهر الإشعار مرة أخرى. وسيستمر ظهوره في كل مرة تحدّث فيها صفحة ذلك المنتج. وذلك لأن `product.isInCart` ستكون `true` أصلًا عند تحميل الصفحة، فيستدعي الـ Effect أعلاه `showNotification()`.

**عندما لا تكون متأكدًا مما إذا كانت شيفرة ما ينبغي أن تكون في Effect أو في معالج حدث، فاسأل نفسك *لماذا* تحتاج هذه الشيفرة إلى العمل. استخدم الـ Effects فقط للشيفرة التي ينبغي أن تعمل *لأن* الـ component عُرض للمستخدم.** في هذا المثال، ينبغي أن يظهر الإشعار لأن المستخدم *ضغط على الزر*، لا لأن الصفحة عُرضت! احذف الـ Effect وضع المنطق المشترك في دالة (function) تُستدعى من معالجَي الحدث كليهما:

```js {2-6,9,13}
function ProductPage({ product, addToCart }) {
  // ✅ Good: Event-specific logic is called from event handlers
  function buyProduct() {
    addToCart(product);
    showNotification(`Added ${product.name} to the shopping cart!`);
  }

  function handleBuyClick() {
    buyProduct();
  }

  function handleCheckoutClick() {
    buyProduct();
    navigateTo('/checkout');
  }
  // ...
}
```

هذا يزيل الـ Effect غير الضروري ويصلح الخطأ في آن واحد.

### إرسال طلب POST {/*sending-a-post-request*/}

يرسل هذا الـ component `Form` نوعين من طلبات (request) POST. يرسل حدث (event) تحليلات عند الـ mount. وعندما تملأ النموذج وتنقر زر الإرسال، سيرسل طلب POST إلى نقطة النهاية `/api/register`:

```js {5-8,10-16}
function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // ✅ Good: This logic should run because the component was displayed
  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_form' });
  }, []);

  // 🔴 Avoid: Event-specific logic inside an Effect
  const [jsonToSubmit, setJsonToSubmit] = useState(null);
  useEffect(() => {
    if (jsonToSubmit !== null) {
      post('/api/register', jsonToSubmit);
    }
  }, [jsonToSubmit]);

  function handleSubmit(e) {
    e.preventDefault();
    setJsonToSubmit({ firstName, lastName });
  }
  // ...
}
```

لنطبّق المعيار نفسه الذي طبّقناه في المثال السابق.

ينبغي أن يبقى طلب POST الخاص بالتحليلات في Effect. وذلك لأن _سبب_ إرسال حدث التحليلات هو أن النموذج عُرض. (سيُنفَّذ مرتين أثناء التطوير، لكن [اطّلع هنا](/learn/synchronizing-with-effects#sending-analytics) على كيفية التعامل مع ذلك.)

أما طلب POST إلى `/api/register` فلا يحدث بسبب _عرض_ النموذج. أنت تريد إرسال الطلب في لحظة محددة واحدة فقط: عندما يضغط المستخدم الزر. ينبغي أن يحدث _في ذلك التفاعل بالذات_ فقط. احذف الـ Effect الثاني وانقل طلب POST ذاك إلى معالج الحدث (event handler):

```js {12-13}
function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // ✅ Good: This logic runs because the component was displayed
  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_form' });
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    // ✅ Good: Event-specific logic is in the event handler
    post('/api/register', { firstName, lastName });
  }
  // ...
}
```

عندما تختار بين وضع منطق ما في معالج حدث أو في Effect، فإن السؤال الرئيسي الذي عليك الإجابة عنه هو _ما نوع هذا المنطق_ من منظور المستخدم. إذا كان هذا المنطق ناتجًا عن تفاعل معيّن، فأبقِه في معالج الحدث. وإذا كان ناتجًا عن _رؤية_ المستخدم للـ component على الشاشة، فأبقِه في الـ Effect.

### سلاسل الحسابات {/*chains-of-computations*/}

أحيانًا قد تميل إلى ربط Effects في سلسلة، يعدّل كل منها جزءًا من الحالة (state) بناءً على حالة أخرى:

```js {7-29}
function Game() {
  const [card, setCard] = useState(null);
  const [goldCardCount, setGoldCardCount] = useState(0);
  const [round, setRound] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);

  // 🔴 Avoid: Chains of Effects that adjust the state solely to trigger each other
  useEffect(() => {
    if (card !== null && card.gold) {
      setGoldCardCount(c => c + 1);
    }
  }, [card]);

  useEffect(() => {
    if (goldCardCount > 3) {
      setRound(r => r + 1)
      setGoldCardCount(0);
    }
  }, [goldCardCount]);

  useEffect(() => {
    if (round > 5) {
      setIsGameOver(true);
    }
  }, [round]);

  useEffect(() => {
    alert('Good game!');
  }, [isGameOver]);

  function handlePlaceCard(nextCard) {
    if (isGameOver) {
      throw Error('Game already ended.');
    } else {
      setCard(nextCard);
    }
  }

  // ...
```

هناك مشكلتان في هذه الشيفرة.

المشكلة الأولى أنها ضعيفة الكفاءة جدًا: فالـ component (وأبناؤه) يضطر إلى عمل re-render بين كل استدعاء `set` وآخر في السلسلة. في المثال أعلاه، وفي أسوأ الحالات (`setCard` ← render ← `setGoldCardCount` ← render ← `setRound` ← render ← `setIsGameOver` ← render) هناك ثلاث عمليات re-render غير ضرورية للشجرة (tree) التي تحته.

والمشكلة الثانية أنه حتى لو لم تكن بطيئة، فمع تطور شيفرتك ستصادف حالات لا تناسب فيها "السلسلة" التي كتبتها المتطلبات الجديدة. تخيّل أنك تضيف طريقة للتنقل عبر تاريخ حركات اللعبة. ستفعل ذلك بتحديث كل متغير حالة (state variable) إلى قيمة من الماضي. لكن ضبط الحالة `card` على قيمة من الماضي سيشغّل سلسلة الـ Effects مرة أخرى ويغيّر البيانات التي تعرضها. مثل هذه الشيفرة غالبًا ما تكون جامدة وهشّة.

في هذه الحالة، من الأفضل أن تحسب ما تستطيع أثناء الـ render، وأن تعدّل الحالة في معالج الحدث (event handler):

```js {6-7,14-26}
function Game() {
  const [card, setCard] = useState(null);
  const [goldCardCount, setGoldCardCount] = useState(0);
  const [round, setRound] = useState(1);

  // ✅ Calculate what you can during rendering
  const isGameOver = round > 5;

  function handlePlaceCard(nextCard) {
    if (isGameOver) {
      throw Error('Game already ended.');
    }

    // ✅ Calculate all the next state in the event handler
    setCard(nextCard);
    if (nextCard.gold) {
      if (goldCardCount < 3) {
        setGoldCardCount(goldCardCount + 1);
      } else {
        setGoldCardCount(0);
        setRound(round + 1);
        if (round === 5) {
          alert('Good game!');
        }
      }
    }
  }

  // ...
```

هذا أكثر كفاءة بكثير. وأيضًا، إذا نفّذت طريقة لعرض تاريخ اللعبة، فستتمكن الآن من ضبط كل متغير حالة على حركة من الماضي دون تشغيل سلسلة الـ Effects التي تعدّل كل قيمة أخرى. وإذا احتجت إلى إعادة استخدام المنطق بين عدة معالجات أحداث، فيمكنك [استخراج دالة (function)](#sharing-logic-between-event-handlers) واستدعاؤها من تلك المعالجات.

تذكّر أن [الحالة داخل معالجات الأحداث تسلك سلوك اللقطة (snapshot).](/learn/state-as-a-snapshot) فمثلًا، حتى بعد استدعاء `setRound(round + 1)`، سيظل المتغير `round` يعكس القيمة وقت نقر المستخدم على الزر. وإذا احتجت إلى استخدام القيمة التالية في الحسابات، فعرّفها يدويًا مثل `const nextRound = round + 1`.

في بعض الحالات، *لا يمكنك* حساب الحالة التالية مباشرةً في معالج الحدث. فمثلًا، تخيّل نموذجًا فيه عدة قوائم منسدلة تعتمد خيارات القائمة التالية فيها على القيمة المحدَّدة في القائمة السابقة. عندها تكون سلسلة الـ Effects مناسبة لأنك تزامن مع الشبكة.

### تهيئة التطبيق {/*initializing-the-application*/}

بعض المنطق ينبغي أن يعمل مرة واحدة فقط عند تحميل التطبيق.

قد تميل إلى وضعه في Effect في الـ component الموجود في المستوى الأعلى:

```js {2-6}
function App() {
  // 🔴 Avoid: Effects with logic that should only ever run once
  useEffect(() => {
    loadDataFromLocalStorage();
    checkAuthToken();
  }, []);
  // ...
}
```

لكنك ستكتشف سريعًا أنه [يعمل مرتين أثناء التطوير.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development) قد يسبب هذا مشكلات، فمثلًا قد يُبطل رمز المصادقة لأن الدالة (function) لم تُصمَّم لتُستدعى مرتين. عمومًا، ينبغي أن تكون الـ components قادرة على تحمّل الـ remount. ويشمل هذا الـ component `App` الموجود في المستوى الأعلى.

ومع أنه قد لا يحدث له remount أبدًا عمليًا في الإنتاج، فإن اتباع القيود نفسها في كل الـ components يسهّل نقل الشيفرة وإعادة استخدامها. وإذا كان لا بد أن يعمل منطق ما *مرة واحدة لكل تحميل للتطبيق* بدلًا من *مرة واحدة لكل mount للـ component*، فأضف متغيرًا (variable) في المستوى الأعلى لتتبع ما إذا كان قد نُفّذ بالفعل:

```js {1,5-6,10}
let didInit = false;

function App() {
  useEffect(() => {
    if (!didInit) {
      didInit = true;
      // ✅ Only runs once per app load
      loadDataFromLocalStorage();
      checkAuthToken();
    }
  }, []);
  // ...
}
```

ويمكنك أيضًا تشغيله أثناء تهيئة الـ module وقبل عمل render للتطبيق:

```js {1,5}
if (typeof window !== 'undefined') { // Check if we're running in the browser.
   // ✅ Only runs once per app load
  checkAuthToken();
  loadDataFromLocalStorage();
}

function App() {
  // ...
}
```

الشيفرة في المستوى الأعلى تعمل مرة واحدة عند استيراد الـ component، حتى لو لم يعمل React render له في النهاية. لتجنب البطء أو السلوك المفاجئ عند استيراد أي components، لا تفرط في استخدام هذا النمط. أبقِ منطق التهيئة على مستوى التطبيق في الـ modules الخاصة بالـ root component مثل `App.js` أو في نقطة دخول تطبيقك.

### إخطار الـ components الأب بتغيّر الحالة {/*notifying-parent-components-about-state-changes*/}

لنفترض أنك تكتب component `Toggle` فيه حالة (state) داخلية `isOn` يمكن أن تكون `true` أو `false`. هناك عدة طرق لتبديله (بالنقر أو بالسحب). تريد إخطار الـ component الأب (parent) كلما تغيّرت الحالة الداخلية لـ `Toggle`، فتكشف الحدث `onChange` وتستدعيه من Effect:

```js {4-7}
function Toggle({ onChange }) {
  const [isOn, setIsOn] = useState(false);

  // 🔴 Avoid: The onChange handler runs too late
  useEffect(() => {
    onChange(isOn);
  }, [isOn, onChange])

  function handleClick() {
    setIsOn(!isOn);
  }

  function handleDragEnd(e) {
    if (isCloserToRightEdge(e)) {
      setIsOn(true);
    } else {
      setIsOn(false);
    }
  }

  // ...
}
```

كما سبق، هذا ليس مثاليًا. يحدّث `Toggle` حالته أولًا، ثم يحدّث React الشاشة. ثم يشغّل React الـ Effect الذي يستدعي الدالة `onChange` الممرَّرة من component أب. الآن سيحدّث الـ component الأب حالته الخاصة، فتبدأ جولة render أخرى. سيكون من الأفضل أن يتم كل شيء في جولة واحدة.

احذف الـ Effect، وبدلًا منه حدّث حالة *كلا الـ components* داخل معالج الحدث (event handler) نفسه:

```js {5-7,11,16,18}
function Toggle({ onChange }) {
  const [isOn, setIsOn] = useState(false);

  function updateToggle(nextIsOn) {
    // ✅ Good: Perform all updates during the event that caused them
    setIsOn(nextIsOn);
    onChange(nextIsOn);
  }

  function handleClick() {
    updateToggle(!isOn);
  }

  function handleDragEnd(e) {
    if (isCloserToRightEdge(e)) {
      updateToggle(true);
    } else {
      updateToggle(false);
    }
  }

  // ...
}
```

بهذا النهج، يحدّث كلا الـ components، أي `Toggle` والـ component الأب له، حالتيهما أثناء الحدث (event). يقوم React [بتجميع التحديثات (batching)](/learn/queueing-a-series-of-state-updates) من الـ components المختلفة معًا، لذا لن تكون هناك سوى جولة render واحدة.

وقد تتمكن أيضًا من إزالة الحالة تمامًا، واستقبال `isOn` من الـ component الأب بدلًا من ذلك:

```js {1,2}
// ✅ Also good: the component is fully controlled by its parent
function Toggle({ isOn, onChange }) {
  function handleClick() {
    onChange(!isOn);
  }

  function handleDragEnd(e) {
    if (isCloserToRightEdge(e)) {
      onChange(true);
    } else {
      onChange(false);
    }
  }

  // ...
}
```

[رفع الحالة إلى الأعلى (lifting state up)](/learn/sharing-state-between-components) يتيح للـ component الأب التحكم الكامل في `Toggle` عن طريق تبديل حالة الأب نفسه. يعني هذا أن الـ component الأب سيحتوي على منطق أكثر، لكن ستكون هناك حالة أقل إجمالًا تشغل بالك. كلما حاولت إبقاء متغيري حالة (state variable) مختلفين متزامنين، فجرّب رفع الحالة إلى الأعلى بدلًا من ذلك!

### تمرير البيانات إلى الأب {/*passing-data-to-the-parent*/}

يجلب هذا الـ component `Child` بعض البيانات ثم يمرّرها إلى الـ component `Parent` في Effect:

```js {9-14}
function Parent() {
  const [data, setData] = useState(null);
  // ...
  return <Child onFetched={setData} />;
}

function Child({ onFetched }) {
  const data = useSomeAPI();
  // 🔴 Avoid: Passing data to the parent in an Effect
  useEffect(() => {
    if (data) {
      onFetched(data);
    }
  }, [onFetched, data]);
  // ...
}
```

في React، تتدفق البيانات من الـ components الأب (parent) إلى أبنائها (child). وعندما ترى شيئًا خاطئًا على الشاشة، يمكنك تتبع مصدر المعلومات بالصعود في سلسلة الـ components حتى تعرف أي component يمرّر الـ prop الخاطئ أو لديه الحالة (state) الخاطئة. وعندما تحدّث الـ components الأبناء حالة الـ components الأب في الـ Effects، يصبح تتبع تدفق البيانات صعبًا جدًا. وبما أن الابن والأب يحتاجان إلى البيانات نفسها، فدع الـ component الأب يجلب تلك البيانات، و*مرّرها إلى الأسفل* إلى الابن بدلًا من ذلك:

```js {4-5}
function Parent() {
  const data = useSomeAPI();
  // ...
  // ✅ Good: Passing data down to the child
  return <Child data={data} />;
}

function Child({ data }) {
  // ...
}
```

هذا أبسط ويُبقي تدفق البيانات متوقعًا: تتدفق البيانات إلى الأسفل من الأب إلى الابن.

### عمل subscribe في store خارجي {/*subscribing-to-an-external-store*/}

أحيانًا قد تحتاج الـ components إلى عمل subscribe في بيانات خارج حالة (state) React. قد تأتي هذه البيانات من مكتبة خارجية أو من API مدمج في المتصفح. وبما أن هذه البيانات قد تتغير دون علم React، فعليك أن تجعل الـ components تعمل subscribe فيها يدويًا. وغالبًا ما يتم هذا بـ Effect، مثلًا:

```js {2-17}
function useOnlineStatus() {
  // Not ideal: Manual store subscription in an Effect
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function updateState() {
      setIsOnline(navigator.onLine);
    }

    updateState();

    window.addEventListener('online', updateState);
    window.addEventListener('offline', updateState);
    return () => {
      window.removeEventListener('online', updateState);
      window.removeEventListener('offline', updateState);
    };
  }, []);
  return isOnline;
}

function ChatIndicator() {
  const isOnline = useOnlineStatus();
  // ...
}
```

هنا يعمل الـ component subscribe في store بيانات خارجي (في هذه الحالة الـ API الخاص بالمتصفح `navigator.onLine`). وبما أن هذا الـ API غير موجود على الخادم (server)، فلا يمكن استخدامه في HTML الأولي، ولذلك تُضبط الحالة في البداية على `true`. وكلما تغيّرت قيمة الـ store ذاك في المتصفح، يحدّث الـ component حالته.

مع أن استخدام الـ Effects لهذا الغرض شائع، فإن React يوفر Hook مصمَّمًا خصيصًا لعمل subscribe في store خارجي، وهو المفضّل بدلًا من ذلك. احذف الـ Effect واستبدله باستدعاء [`useSyncExternalStore`](/reference/react/useSyncExternalStore):

```js {11-16}
function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function useOnlineStatus() {
  // ✅ Good: Subscribing to an external store with a built-in Hook
  return useSyncExternalStore(
    subscribe, // React won't resubscribe for as long as you pass the same function
    () => navigator.onLine, // How to get the value on the client
    () => true // How to get the value on the server
  );
}

function ChatIndicator() {
  const isOnline = useOnlineStatus();
  // ...
}
```

هذا النهج أقل عرضة للأخطاء من مزامنة بيانات قابلة للتعديل مع حالة React يدويًا بـ Effect. عادةً ستكتب custom Hook مثل `useOnlineStatus()` أعلاه حتى لا تضطر إلى تكرار هذه الشيفرة في كل component. [اقرأ المزيد عن عمل subscribe في الـ stores الخارجية من الـ components في React.](/reference/react/useSyncExternalStore)

### جلب البيانات {/*fetching-data*/}

كثير من التطبيقات تستخدم الـ Effects لبدء جلب البيانات. من الشائع جدًا كتابة Effect لجلب البيانات هكذا:

```js {5-10}
function SearchResults({ query }) {
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    // 🔴 Avoid: Fetching without cleanup logic
    fetchResults(query, page).then(json => {
      setResults(json);
    });
  }, [query, page]);

  function handleNextPageClick() {
    setPage(page + 1);
  }
  // ...
}
```

أنت *لا* تحتاج إلى نقل هذا الجلب إلى معالج حدث (event handler).

قد يبدو هذا متناقضًا مع الأمثلة السابقة التي احتجت فيها إلى وضع المنطق في معالجات الأحداث! لكن تأمّل أن *حدث (event) الكتابة* ليس السبب الرئيسي للجلب. فحقول البحث كثيرًا ما تُملأ مسبقًا من عنوان URL، وقد يتنقل المستخدم رجوعًا وتقدمًا دون أن يلمس حقل الإدخال.

لا يهم من أين تأتي `page` و`query`. فما دام هذا الـ component ظاهرًا، تريد إبقاء `results` [متزامنة](/learn/synchronizing-with-effects) مع بيانات الشبكة للقيمتين الحاليتين `page` و`query`. ولهذا السبب يوضع هذا المنطق في Effect.

لكن الشيفرة أعلاه فيها خطأ. تخيّل أنك كتبت `"hello"` بسرعة. عندها سيتغير `query` من `"h"` إلى `"he"` ثم `"hel"` ثم `"hell"` ثم `"hello"`. سيبدأ هذا عمليات جلب منفصلة، لكن لا ضمان لترتيب وصول الاستجابات (response). فمثلًا، قد تصل استجابة `"hell"` *بعد* استجابة `"hello"`. وبما أنها ستكون آخر من يستدعي `setResults()`، فستعرض نتائج بحث خاطئة. يسمى هذا ["حالة سباق" (race condition)](https://en.wikipedia.org/wiki/Race_condition): طلبان (request) مختلفان "تسابقا" ووصلا بترتيب مختلف عما توقعت.

**لإصلاح حالة السباق، عليك [إضافة دالة التنظيف (cleanup function)](/learn/synchronizing-with-effects#fetching-data) لتجاهل الاستجابات القديمة:**

```js {5,7,9,11-13}
function SearchResults({ query }) {
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  useEffect(() => {
    let ignore = false;
    fetchResults(query, page).then(json => {
      if (!ignore) {
        setResults(json);
      }
    });
    return () => {
      ignore = true;
    };
  }, [query, page]);

  function handleNextPageClick() {
    setPage(page + 1);
  }
  // ...
}
```

هذا يضمن أنه عندما يجلب الـ Effect البيانات، تُتجاهل كل الاستجابات عدا آخر استجابة مطلوبة.

معالجة حالات السباق ليست الصعوبة الوحيدة في تنفيذ جلب البيانات. فقد تريد أيضًا التفكير في عمل cache للاستجابات (ليتمكن المستخدم من النقر على رجوع ورؤية الشاشة السابقة فورًا)، وفي كيفية جلب البيانات على الخادم (server)، حتى يحتوي HTML الأولي الناتج عن الـ server rendering على المحتوى المجلوب بدلًا من مؤشر تحميل، وفي كيفية تجنب الـ waterfalls في الشبكة (ليتمكن الابن (child) من جلب البيانات دون انتظار كل الآباء (parent)).

**تنطبق هذه المشكلات على أي مكتبة لواجهات المستخدم، لا على React وحدها. وحلها ليس بسيطًا، ولهذا السبب توفر [أُطر العمل (framework)](/learn/creating-a-react-app#full-stack-frameworks) الحديثة آليات مدمجة لجلب البيانات أكثر كفاءة من جلب البيانات في الـ Effects.**

إذا كنت لا تستخدم إطار عمل (ولا تريد بناء إطارك الخاص) لكنك تريد جعل جلب البيانات من الـ Effects أسهل استخدامًا، ففكّر في استخراج منطق الجلب إلى custom Hook كما في هذا المثال:

```js {4}
function SearchResults({ query }) {
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ query, page });
  const results = useData(`/api/search?${params}`);

  function handleNextPageClick() {
    setPage(page + 1);
  }
  // ...
}

function useData(url) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let ignore = false;
    fetch(url)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setData(json);
        }
      });
    return () => {
      ignore = true;
    };
  }, [url]);
  return data;
}
```

ستحتاج على الأرجح أيضًا إلى إضافة بعض المنطق لمعالجة الأخطاء وتتبع ما إذا كان المحتوى قيد التحميل. يمكنك بناء Hook كهذا بنفسك أو استخدام أحد الحلول الكثيرة المتاحة أصلًا في منظومة React. **ومع أن هذا وحده لن يكون بكفاءة آلية جلب البيانات المدمجة في إطار عمل، فإن نقل منطق جلب البيانات إلى custom Hook سيسهّل عليك لاحقًا اعتماد استراتيجية فعّالة لجلب البيانات.**

عمومًا، كلما اضطررت إلى كتابة Effects، فانتبه إلى الحالات التي يمكنك فيها استخراج جزء من الوظائف إلى custom Hook بـ API أكثر تصريحية (declarative) ومصمَّم لغرض محدد مثل `useData` أعلاه. وكلما قلّت استدعاءات `useEffect` الخام في الـ components، وجدت صيانة تطبيقك أسهل.

<Recap>

- إذا كان بإمكانك حساب شيء أثناء الـ render، فلا تحتاج إلى Effect.
- لعمل cache للحسابات المكلفة، أضف `useMemo` بدلًا من `useEffect`.
- لإعادة ضبط حالة (state) شجرة (tree) الـ components كاملة، مرّر إليها `key` مختلفًا.
- لإعادة ضبط جزء معيّن من الحالة استجابةً لتغيّر prop، اضبطه أثناء الـ render.
- الشيفرة التي تعمل لأن component *عُرض* ينبغي أن تكون في الـ Effects، والباقي ينبغي أن يكون في الأحداث.
- إذا احتجت إلى تحديث حالة عدة components، فمن الأفضل فعل ذلك في حدث واحد.
- كلما حاولت مزامنة متغيرات حالة (state variable) في components مختلفة، ففكّر في رفع الحالة إلى الأعلى (lifting state up).
- يمكنك جلب البيانات بالـ Effects، لكن عليك تنفيذ التنظيف لتجنب حالات السباق.

</Recap>

<Challenges>

#### حوّل البيانات دون Effects {/*transform-data-without-effects*/}

يعرض الـ component `TodoList` أدناه قائمة مهام. عندما يكون مربع الاختيار "Show only active todos" محدَّدًا، لا تظهر المهام المنجزة في القائمة. وبغض النظر عن المهام الظاهرة، يعرض التذييل عدد المهام غير المنجزة بعد.

بسّط هذا الـ component بإزالة كل الحالة (state) والـ Effects غير الضرورية.

<Sandpack>

```js {expectedErrors: {'react-compiler': [12, 16, 20]}}
import { useState, useEffect } from 'react';
import { initialTodos, createTodo } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const [activeTodos, setActiveTodos] = useState([]);
  const [visibleTodos, setVisibleTodos] = useState([]);
  const [footer, setFooter] = useState(null);

  useEffect(() => {
    setActiveTodos(todos.filter(todo => !todo.completed));
  }, [todos]);

  useEffect(() => {
    setVisibleTodos(showActive ? activeTodos : todos);
  }, [showActive, todos, activeTodos]);

  useEffect(() => {
    setFooter(
      <footer>
        {activeTodos.length} todos left
      </footer>
    );
  }, [activeTodos]);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <NewTodo onAdd={newTodo => setTodos([...todos, newTodo])} />
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
      {footer}
    </>
  );
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('');

  function handleAddClick() {
    setText('');
    onAdd(createTodo(text));
  }

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

<Hint>

إذا كان بإمكانك حساب شيء أثناء الـ render، فلا تحتاج إلى حالة ولا إلى Effect يحدّثها.

</Hint>

<Solution>

هناك جزءان أساسيان فقط من الحالة في هذا المثال: قائمة `todos` ومتغير الحالة (state variable) `showActive` الذي يمثل ما إذا كان مربع الاختيار محدَّدًا. أما كل متغيرات الحالة الأخرى فهي [زائدة عن الحاجة](/learn/choosing-the-state-structure#avoid-redundant-state) ويمكن حسابها أثناء الـ render بدلًا من ذلك. ويشمل هذا `footer` الذي يمكنك نقله مباشرةً إلى JSX المحيط به.

ينبغي أن تبدو نتيجتك هكذا:

<Sandpack>

```js
import { useState } from 'react';
import { initialTodos, createTodo } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <NewTodo onAdd={newTodo => setTodos([...todos, newTodo])} />
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
      <footer>
        {activeTodos.length} todos left
      </footer>
    </>
  );
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('');

  function handleAddClick() {
    setText('');
    onAdd(createTodo(text));
  }

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

</Solution>

#### اعمل cache لحساب دون Effects {/*cache-a-calculation-without-effects*/}

في هذا المثال، استُخرجت تصفية المهام إلى دالة (function) منفصلة اسمها `getVisibleTodos()`. تحتوي هذه الدالة بداخلها على استدعاء `console.log()` يساعدك على ملاحظة وقت استدعائها. بدّل مربع الاختيار "Show only active todos" ولاحظ أنه يتسبب في إعادة تشغيل `getVisibleTodos()`. هذا متوقع لأن المهام الظاهرة تتغير عندما تبدّل أيّها تريد عرضه.

مهمتك هي إزالة الـ Effect الذي يعيد حساب القائمة `visibleTodos` في الـ component `TodoList`. لكن عليك التأكد من أن `getVisibleTodos()` *لا* يُعاد تشغيلها (ولذلك لا تطبع أي سجلات) عند الكتابة في حقل الإدخال.

<Hint>

أحد الحلول إضافة استدعاء `useMemo` لعمل cache للمهام الظاهرة. وهناك حل آخر أقل وضوحًا.

</Hint>

<Sandpack>

```js {expectedErrors: {'react-compiler': [11]}}
import { useState, useEffect } from 'react';
import { initialTodos, createTodo, getVisibleTodos } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const [text, setText] = useState('');
  const [visibleTodos, setVisibleTodos] = useState([]);

  useEffect(() => {
    setVisibleTodos(getVisibleTodos(todos, showActive));
  }, [todos, showActive]);

  function handleAddClick() {
    setText('');
    setTodos([...todos, createTodo(text)]);
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;
let calls = 0;

export function getVisibleTodos(todos, showActive) {
  console.log(`getVisibleTodos() was called ${++calls} times`);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;
  return visibleTodos;
}

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

<Solution>

أزل متغير الحالة (state variable) والـ Effect، وبدلًا منهما أضف استدعاء `useMemo` لعمل cache لنتيجة استدعاء `getVisibleTodos()`:

<Sandpack>

```js
import { useState, useMemo } from 'react';
import { initialTodos, createTodo, getVisibleTodos } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const [text, setText] = useState('');
  const visibleTodos = useMemo(
    () => getVisibleTodos(todos, showActive),
    [todos, showActive]
  );

  function handleAddClick() {
    setText('');
    setTodos([...todos, createTodo(text)]);
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;
let calls = 0;

export function getVisibleTodos(todos, showActive) {
  console.log(`getVisibleTodos() was called ${++calls} times`);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;
  return visibleTodos;
}

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

بهذا التغيير، لن تُستدعى `getVisibleTodos()` إلا إذا تغيّر `todos` أو `showActive`. الكتابة في حقل الإدخال تغيّر فقط متغير الحالة `text`، ولذلك لا تتسبب في استدعاء `getVisibleTodos()`.

وهناك حل آخر لا يحتاج إلى `useMemo`. فبما أن متغير الحالة `text` لا يمكن أن يؤثر في قائمة المهام، فيمكنك استخراج نموذج `NewTodo` إلى component منفصل، ونقل متغير الحالة `text` إلى داخله:

<Sandpack>

```js
import { useState, useMemo } from 'react';
import { initialTodos, createTodo, getVisibleTodos } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const visibleTodos = getVisibleTodos(todos, showActive);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <NewTodo onAdd={newTodo => setTodos([...todos, newTodo])} />
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
    </>
  );
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('');

  function handleAddClick() {
    setText('');
    onAdd(createTodo(text));
  }

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;
let calls = 0;

export function getVisibleTodos(todos, showActive) {
  console.log(`getVisibleTodos() was called ${++calls} times`);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;
  return visibleTodos;
}

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

يحقق هذا النهج المتطلبات أيضًا. عندما تكتب في حقل الإدخال، يتحدث متغير الحالة `text` وحده. وبما أن متغير الحالة `text` موجود في الـ component الابن (child) `NewTodo`، فلن يعمل React re-render للـ component الأب (parent) `TodoList`. ولهذا لا تُستدعى `getVisibleTodos()` عند الكتابة. (وستظل تُستدعى إذا عمل React re-render لـ `TodoList` لسبب آخر.)

</Solution>

#### أعد ضبط الحالة دون Effects {/*reset-state-without-effects*/}

يستقبل هذا الـ component `EditContact` كائن (object) جهة اتصال بالشكل `{ id, name, email }` عبر الـ prop `savedContact`. جرّب تعديل حقلَي الاسم والبريد الإلكتروني. عندما تضغط Save، يتحدث زر جهة الاتصال فوق النموذج إلى الاسم المعدَّل. وعندما تضغط Reset، تُهمَل أي تغييرات معلّقة في النموذج. جرّب هذه الواجهة لتكوّن فكرة عنها.

عندما تحدد جهة اتصال بالأزرار في الأعلى، يُعاد ضبط النموذج ليعكس تفاصيل جهة الاتصال تلك. يتم هذا بـ Effect داخل `EditContact.js`. أزل هذا الـ Effect. وابحث عن طريقة أخرى لإعادة ضبط النموذج عندما يتغير `savedContact.id`.

<Sandpack>

```js src/App.js hidden
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        savedContact={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js hidden
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js {expectedErrors: {'react-compiler': [8, 9]}} src/EditContact.js active
import { useState, useEffect } from 'react';

export default function EditContact({ savedContact, onSave }) {
  const [name, setName] = useState(savedContact.name);
  const [email, setEmail] = useState(savedContact.email);

  useEffect(() => {
    setName(savedContact.name);
    setEmail(savedContact.email);
  }, [savedContact]);

  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: savedContact.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(savedContact.name);
        setEmail(savedContact.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

<Hint>

سيكون من الجيد لو كانت هناك طريقة لإخبار React بأنه عندما يختلف `savedContact.id`، فإن نموذج `EditContact` هو من الناحية المفهومية _نموذج جهة اتصال مختلفة_ ولا ينبغي أن يحافظ على الحالة (state). هل تتذكر طريقة كهذه؟

</Hint>

<Solution>

قسّم الـ component `EditContact` إلى اثنين من الـ components. انقل كل حالة النموذج إلى الـ component الداخلي `EditForm`. وصدّر الـ component الخارجي `EditContact`، واجعله يمرّر `savedContact.id` على أنه `key` إلى الـ component الداخلي `EditForm`. ونتيجة لذلك، يعيد الـ component الداخلي `EditForm` ضبط كل حالة النموذج ويعيد إنشاء الـ DOM كلما حددت جهة اتصال مختلفة.

<Sandpack>

```js src/App.js hidden
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        savedContact={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js hidden
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/EditContact.js active
import { useState } from 'react';

export default function EditContact(props) {
  return (
    <EditForm
      {...props}
      key={props.savedContact.id}
    />
  );
}

function EditForm({ savedContact, onSave }) {
  const [name, setName] = useState(savedContact.name);
  const [email, setEmail] = useState(savedContact.email);

  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: savedContact.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(savedContact.name);
        setEmail(savedContact.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

</Solution>

#### أرسل نموذجًا دون Effects {/*submit-a-form-without-effects*/}

يتيح لك هذا الـ component `Form` إرسال رسالة إلى صديق. عندما ترسل النموذج، يُضبط متغير الحالة (state variable) `showForm` على `false`. يشغّل هذا Effect يستدعي `sendMessage(message)`، فيرسل الرسالة، ويمكنك رؤيتها في وحدة التحكم (console). بعد إرسال الرسالة، ترى مربع حوار "Thank you" فيه زر "Open chat" يتيح لك العودة إلى النموذج.

مستخدمو تطبيقك يرسلون رسائل كثيرة جدًا. ولجعل الدردشة أصعب قليلًا، قررت عرض مربع حوار "Thank you" *أولًا* بدلًا من النموذج. غيّر تهيئة متغير الحالة `showForm` لتكون `false` بدلًا من `true`. وبمجرد أن تُجري هذا التغيير، ستُظهر وحدة التحكم أن رسالة فارغة أُرسلت. هناك خلل في هذا المنطق!

ما السبب الجذري لهذه المشكلة؟ وكيف يمكنك إصلاحها؟

<Hint>

هل ينبغي أن تُرسل الرسالة _لأن_ المستخدم رأى مربع حوار "Thank you"؟ أم أن العكس هو الصحيح؟

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Form() {
  const [showForm, setShowForm] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!showForm) {
      sendMessage(message);
    }
  }, [showForm, message]);

  function handleSubmit(e) {
    e.preventDefault();
    setShowForm(false);
  }

  if (!showForm) {
    return (
      <>
        <h1>Thanks for using our services!</h1>
        <button onClick={() => {
          setMessage('');
          setShowForm(true);
        }}>
          Open chat
        </button>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit" disabled={message === ''}>
        Send
      </button>
    </form>
  );
}

function sendMessage(message) {
  console.log('Sending message: ' + message);
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

</Sandpack>

<Solution>

يحدد متغير الحالة `showForm` ما إذا كان سيُعرض النموذج أو مربع حوار "Thank you". لكنك لا ترسل الرسالة لأن مربع حوار "Thank you" _عُرض_. أنت تريد إرسال الرسالة لأن المستخدم _أرسل النموذج._ احذف الـ Effect المضلِّل وانقل استدعاء `sendMessage` إلى داخل معالج الحدث (event handler) `handleSubmit`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Form() {
  const [showForm, setShowForm] = useState(true);
  const [message, setMessage] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setShowForm(false);
    sendMessage(message);
  }

  if (!showForm) {
    return (
      <>
        <h1>Thanks for using our services!</h1>
        <button onClick={() => {
          setMessage('');
          setShowForm(true);
        }}>
          Open chat
        </button>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit" disabled={message === ''}>
        Send
      </button>
    </form>
  );
}

function sendMessage(message) {
  console.log('Sending message: ' + message);
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

</Sandpack>

لاحظ أنه في هذه النسخة، لا يتسبب في إرسال الرسالة إلا _إرسال النموذج_، وهو حدث (event). وهي تعمل بالجودة نفسها سواء ضُبط `showForm` في البداية على `true` أو `false`. (اضبطه على `false` ولاحظ عدم ظهور رسائل إضافية في وحدة التحكم.)

</Solution>

</Challenges>
