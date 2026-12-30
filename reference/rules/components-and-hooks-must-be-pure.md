---
title: يجب أن تكون الـ components والـ Hooks نقية
---

<Intro>
الدوال النقية (pure functions) تجري عملية حسابية فقط ولا تفعل شيئًا آخر. يجعل ذلك شيفرتك أسهل في الفهم وتصحيح الأخطاء، ويتيح لـ React تحسين الـ components والـ Hooks تلقائيًا بشكل صحيح.
</Intro>

<Note>
تغطي صفحة المرجع هذه موضوعات متقدمة، وتتطلب إلمامًا بالمفاهيم الواردة في صفحة [الحفاظ على نقاء الـ components](/learn/keeping-components-pure).
</Note>

<InlineToc />

### لماذا يهم النقاء؟ {/*why-does-purity-matter*/}

من المفاهيم الأساسية التي تجعل React هو _React_ مفهوم _النقاء_ (purity). الـ component أو الـ Hook النقي (pure) هو الذي يتصف بما يلي:

* **Idempotent** – [تحصل دائمًا على النتيجة نفسها في كل مرة](/learn/keeping-components-pure#purity-components-as-formulas) تشغّله فيها بالمدخلات نفسها: الـ props والحالة (state) والـ context هي مدخلات الـ component، والوسائط (argument) هي مدخلات الـ Hook.
* **لا يحدث side effect أثناء الـ render** – ينبغي تشغيل الشيفرة ذات الـ side effects [**بمعزل عن الـ render**](#how-does-react-run-your-code). مثلًا في [معالج الحدث](/learn/responding-to-events) (event handler) حيث يتفاعل المستخدم مع الواجهة فيؤدي ذلك إلى تحديثها، أو في [Effect](/reference/react/useEffect) يعمل بعد الـ render.
* **لا يعدّل القيمة نفسها لقيم غير محلية (mutate)**: ينبغي ألا تعدّل الـ components والـ Hooks أبدًا [قيمًا لم تُنشأ محليًا](#mutation) أثناء الـ render.

عندما يبقى الـ render نقيًا، يستطيع React أن يحدد التحديثات الأهم التي ينبغي أن يراها المستخدم أولًا. ويصبح ذلك ممكنًا بفضل نقاء الـ render: فبما أن الـ components لا تحدث side effects [أثناء الـ render](#how-does-react-run-your-code)، يستطيع React إيقاف عمل render للـ components الأقل أهمية مؤقتًا، ولا يعود إليها إلا عند الحاجة.

عمليًا، يعني هذا أنه يمكن تشغيل منطق الـ render عدة مرات بطريقة تتيح لـ React تقديم تجربة مستخدم ممتعة. لكن إذا كان في الـ component side effect غير مُتتبَّع، مثل تعديل قيمة متغير (variable) عام [أثناء الـ render](#how-does-react-run-your-code)، فعندما يشغّل React شيفرة الـ render مرة أخرى ستُطلَق الـ side effects بشكل لا يطابق ما تريده. وغالبًا ما يؤدي ذلك إلى أخطاء غير متوقعة قد تسيء إلى تجربة مستخدميك مع تطبيقك. يمكنك الاطلاع على [مثال على ذلك في صفحة الحفاظ على نقاء الـ components](/learn/keeping-components-pure#side-effects-unintended-consequences).

#### كيف يشغّل React شيفرتك؟ {/*how-does-react-run-your-code*/}

React تصريحي (declarative): أنت تخبر React _بماذا_ يعرض، ويحدد React _كيف_ يعرضه للمستخدم على أفضل وجه. ولتحقيق ذلك، لدى React عدة مراحل يشغّل فيها شيفرتك. لست بحاجة إلى معرفة كل هذه المراحل لتستخدم React جيدًا. لكن بصورة عامة ينبغي أن تعرف أي شيفرة تعمل أثناء الـ _render_ وأيها يعمل خارجه.

يشير الـ _render_ إلى حساب الشكل الذي ينبغي أن تبدو عليه النسخة التالية من واجهتك. بعد الـ render، يأخذ React هذا الناتج ويقارنه بالناتج الذي استُخدم لإنشاء النسخة السابقة من واجهتك. ثم يعمل React commit لأقل قدر من التغييرات اللازمة على [DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model) (وهو ما يراه المستخدم فعليًا) لتطبيق التغييرات. وأخيرًا تُفرَّغ [الـ Effects](/learn/synchronizing-with-effects) (أي تُشغَّل حتى لا يبقى منها شيء). لمزيد من التفاصيل راجع وثائق [الـ Render](/learn/render-and-commit) و[الـ Commit والـ Effect Hooks](/reference/react/hooks#effect-hooks).

<DeepDive>

#### كيف تعرف أن الشيفرة تعمل أثناء الـ render {/*how-to-tell-if-code-runs-in-render*/}

قاعدة سريعة لمعرفة ما إذا كانت الشيفرة تعمل أثناء الـ render هي النظر إلى موضعها: إذا كُتبت في المستوى الأعلى كما في المثال أدناه، فمن المرجح أنها تعمل أثناء الـ render.

```js {2}
function Dropdown() {
  const selectedItems = new Set(); // created during render
  // ...
}
```

معالجات الأحداث (event handler) والـ Effects لا تعمل أثناء الـ render:

```js {4}
function Dropdown() {
  const selectedItems = new Set();
  const onSelect = (item) => {
    // this code is in an event handler, so it's only run when the user triggers this
    selectedItems.add(item);
  }
}
```

```js {4}
function Dropdown() {
  const selectedItems = new Set();
  useEffect(() => {
    // this code is inside of an Effect, so it only runs after rendering
    logForAnalytics(selectedItems);
  }, [selectedItems]);
}
```
</DeepDive>

---

## يجب أن تكون الـ components والـ Hooks idempotent {/*components-and-hooks-must-be-idempotent*/}

يجب أن تُرجع الـ components دائمًا المخرجات نفسها بالنسبة لمدخلاتها: الـ props والحالة (state) والـ context. ويُعرف ذلك بـ _idempotency_. [الـ Idempotency](https://en.wikipedia.org/wiki/Idempotence) مصطلح شاع في البرمجة الدالية، ويشير إلى فكرة أنك [تحصل دائمًا على النتيجة نفسها في كل مرة](learn/keeping-components-pure) تشغّل فيها ذلك الجزء من الشيفرة بالمدخلات نفسها.

هذا يعني أن _كل_ شيفرة تعمل [أثناء الـ render](#how-does-react-run-your-code) يجب أن تكون idempotent أيضًا لتصح هذه القاعدة. فمثلًا، هذا السطر من الشيفرة ليس idempotent (وبالتالي فالـ component ليس كذلك أيضًا):

```js {2}
function Clock() {
  const time = new Date(); // 🔴 Bad: always returns a different result!
  return <span>{time.toLocaleString()}</span>
}
```

الدالة `new Date()` ليست idempotent، لأنها تُرجع دائمًا التاريخ الحالي وتتغير نتيجتها في كل مرة تُستدعى فيها. وعندما تعمل render للـ component أعلاه، سيبقى الوقت المعروض على الشاشة ثابتًا عند وقت عمل render للـ component. وبالمثل، دوال (function) مثل `Math.random()` ليست idempotent أيضًا، لأنها تُرجع نتائج مختلفة في كل مرة تُستدعى فيها حتى مع المدخلات نفسها.

لا يعني هذا أنه لا ينبغي استخدام دوال غير idempotent مثل `new Date()` _إطلاقًا_، بل ينبغي فقط تجنب استخدامها [أثناء الـ render](#how-does-react-run-your-code). في هذه الحالة، يمكننا _مزامنة_ أحدث تاريخ مع هذا الـ component باستخدام [Effect](/reference/react/useEffect):

<Sandpack>

```js
import { useState, useEffect } from 'react';

function useTime() {
  // 1. Keep track of the current date's state. `useState` receives an initializer function as its
  //    initial state. It only runs once when the hook is called, so only the current date at the
  //    time the hook is called is set first.
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    // 2. Update the current date every second using `setInterval`.
    const id = setInterval(() => {
      setTime(new Date()); // ✅ Good: non-idempotent code no longer runs in render
    }, 1000);
    // 3. Return a cleanup function so we don't leak the `setInterval` timer.
    return () => clearInterval(id);
  }, []);

  return time;
}

export default function Clock() {
  const time = useTime();
  return <span>{time.toLocaleString()}</span>;
}
```

</Sandpack>

بتغليف استدعاء `new Date()` غير idempotent داخل Effect، تنتقل هذه العملية الحسابية [إلى خارج الـ render](#how-does-react-run-your-code).

وإذا كنت لا تحتاج إلى مزامنة حالة خارجية مع React، فيمكنك أيضًا التفكير في استخدام [معالج الحدث](/learn/responding-to-events) (event handler) إن كانت القيمة تحتاج إلى التحديث فقط استجابةً لتفاعل المستخدم.

---

## يجب أن تعمل الـ side effects خارج الـ render {/*side-effects-must-run-outside-of-render*/}

لا ينبغي أن تعمل [الـ side effects](/learn/keeping-components-pure#side-effects-unintended-consequences) [أثناء الـ render](#how-does-react-run-your-code)، لأن React قد يعمل render للـ components عدة مرات ليقدم أفضل تجربة مستخدم ممكنة.

<Note>
الـ side effect مصطلح أوسع من الـ Effect. فالـ Effects تشير تحديدًا إلى الشيفرة المغلّفة في `useEffect`، أما الـ side effect فهو مصطلح عام للشيفرة التي لها أي أثر ملحوظ غير نتيجتها الأساسية، وهي إرجاع قيمة إلى من استدعاها.

تُكتب الـ side effects عادةً داخل [معالجات الأحداث](/learn/responding-to-events) (event handler) أو الـ Effects، لكن ليس أثناء الـ render أبدًا.
</Note>

يجب أن يبقى الـ render نقيًا (pure)، لكن الـ side effects ضرورية في مرحلة ما حتى يفعل تطبيقك أي شيء مفيد، مثل عرض شيء على الشاشة! والنقطة الجوهرية في هذه القاعدة أن الـ side effects لا ينبغي أن تعمل [أثناء الـ render](#how-does-react-run-your-code)، لأن React قد يعمل render للـ components عدة مرات. وفي معظم الحالات ستستخدم [معالجات الأحداث](learn/responding-to-events) للتعامل مع الـ side effects. فاستخدام معالج الحدث يخبر React صراحةً أن هذه الشيفرة لا تحتاج إلى العمل أثناء الـ render، فيبقى الـ render نقيًا. وإذا استنفدت كل الخيارات، وكملاذ أخير فقط، يمكنك أيضًا التعامل مع الـ side effects باستخدام `useEffect`.

### متى يكون تعديل القيمة نفسها مقبولًا؟ {/*mutation*/}

#### تعديل القيمة نفسها محليًا {/*local-mutation*/}
من الأمثلة الشائعة على الـ side effect تعديل القيمة نفسها (mutation)، ويعني في JavaScript تغيير قيمة من نوع (type) غير [أولي](https://developer.mozilla.org/en-US/docs/Glossary/Primitive). عمومًا، تعديل القيمة نفسها ليس أسلوبًا معتادًا في React، لكن تعديلها _محليًا_ لا بأس به إطلاقًا:

```js {2,7}
function FriendList({ friends }) {
  const items = []; // ✅ Good: locally created
  for (let i = 0; i < friends.length; i++) {
    const friend = friends[i];
    items.push(
      <Friend key={friend.id} friend={friend} />
    ); // ✅ Good: local mutation is okay
  }
  return <section>{items}</section>;
}
```

لا حاجة إلى تعقيد شيفرتك لتجنب تعديل القيمة نفسها محليًا. يمكن أيضًا استخدام [`Array.map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map) هنا للاختصار، لكن لا عيب في إنشاء مصفوفة (array) محلية ثم دفع العناصر إليها [أثناء الـ render](#how-does-react-run-your-code).

مع أنه يبدو أننا نعدّل القيمة نفسها لـ `items`، فالنقطة المهمة هي أن هذه الشيفرة تفعل ذلك _محليًا_ فقط – فالتعديل لا «يُتذكَّر» عند عمل render للـ component مرة أخرى. بعبارة أخرى، يبقى `items` موجودًا ما دام الـ component موجودًا. ولأن `items` يُعاد _إنشاؤه_ في كل مرة يعمل فيها React render للـ `<FriendList />`، فسيُرجع الـ component دائمًا النتيجة نفسها.

أما إذا أُنشئ `items` خارج الـ component، فإنه يحتفظ بقيمه السابقة ويتذكر التغييرات:

```js {1,7}
const items = []; // 🔴 Bad: created outside of the component
function FriendList({ friends }) {
  for (let i = 0; i < friends.length; i++) {
    const friend = friends[i];
    items.push(
      <Friend key={friend.id} friend={friend} />
    ); // 🔴 Bad: mutates a value created outside of render
  }
  return <section>{items}</section>;
}
```

عندما يعمل `<FriendList />` مرة أخرى، سنواصل إضافة `friends` إلى `items` في كل مرة يعمل فيها ذلك الـ component، مما يؤدي إلى نتائج مكررة متعددة. هذه النسخة من `<FriendList />` لها side effects ملحوظة [أثناء الـ render](#how-does-react-run-your-code) و**تخرق القاعدة**.

#### التهيئة بطريقة lazy {/*lazy-initialization*/}

التهيئة بطريقة lazy مقبولة أيضًا رغم أنها ليست «نقية» (pure) تمامًا:

```js {2}
function ExpenseForm() {
  SuperCalculator.initializeIfNotReady(); // ✅ Good: if it doesn't affect other components
  // Continue rendering...
}
```

#### تغيير DOM {/*changing-the-dom*/}

الـ side effects التي تكون مرئية للمستخدم مباشرةً غير مسموح بها في منطق الـ render الخاص بالـ components في React. بعبارة أخرى، مجرد استدعاء دالة الـ component (function) لا ينبغي أن يُحدث بذاته تغييرًا على الشاشة.

```js {2}
function ProductDetailPage({ product }) {
  document.title = product.title; // 🔴 Bad: Changes the DOM
}
```

إحدى طرق تحقيق النتيجة المطلوبة، وهي تحديث `document.title` خارج الـ render، هي [مزامنة الـ component مع `document`](/learn/synchronizing-with-effects).

ما دام استدعاء الـ component عدة مرات آمنًا ولا يؤثر في الـ render الخاص بالـ components الأخرى، فلا يهتم React بأن يكون نقيًا (pure) 100% بالمعنى الصارم للبرمجة الدالية. الأهم هو أن [الـ components يجب أن تكون idempotent](/reference/rules/components-and-hooks-must-be-pure).

---

## الـ props والحالة immutable {/*props-and-state-are-immutable*/}

الـ props والحالة (state) الخاصة بالـ component هي [لقطات](learn/state-as-a-snapshot) (snapshot) immutable. لا تعدّل القيمة نفسها (mutate) لأي منها مباشرةً أبدًا. بدلًا من ذلك، مرّر props جديدة إلى الأسفل، واستخدم دالة الضبط (set function) من `useState`.

يمكنك أن تتخيل قيم الـ props والحالة على أنها لقطات تُحدَّث بعد الـ render. ولهذا لا تعدّل متغيرات الـ props أو متغيرات الحالة (state variable) مباشرةً، بل تمرر props جديدة، أو تستخدم دالة الضبط التي تُتاح لك لتخبر React أن الحالة تحتاج إلى التحديث في الـ render التالي للـ component.

### لا تعدّل القيمة نفسها للـ props {/*props*/}
الـ props immutable لأنك إن عدّلت القيمة نفسها (mutate) سينتج التطبيق مخرجات غير متسقة، ومن الصعب تصحيح ذلك لأنه قد يعمل أو لا يعمل بحسب الظروف.

```js {expectedErrors: {'react-compiler': [2]}} {2}
function Post({ item }) {
  item.url = new Url(item.url, base); // 🔴 Bad: never mutate props directly
  return <Link url={item.url}>{item.title}</Link>;
}
```

```js {2}
function Post({ item }) {
  const url = new Url(item.url, base); // ✅ Good: make a copy instead
  return <Link url={url}>{item.title}</Link>;
}
```

### لا تعدّل القيمة نفسها للحالة {/*state*/}
يُرجع `useState` متغير الحالة (state variable) ودالة الضبط (set function) لتحديث تلك الحالة.

```js
const [stateVariable, setter] = useState(0);
```

بدلًا من تحديث متغير الحالة في مكانه، علينا تحديثه باستخدام دالة الضبط التي يُرجعها `useState`. فتغيير القيم في متغير الحالة لا يجعل الـ component يتحدث، فيبقى لدى المستخدمين واجهة قديمة. أما استخدام دالة الضبط فيُعلم React أن الحالة تغيرت، وأننا نحتاج إلى وضع re-render في قائمة الانتظار (queue) لتحديث الواجهة.

```js {expectedErrors: {'react-compiler': [2, 5]}} {5}
function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    count = count + 1; // 🔴 Bad: never mutate state directly
  }

  return (
    <button onClick={handleClick}>
      You pressed me {count} times
    </button>
  );
}
```

```js {5}
function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1); // ✅ Good: use the setter function returned by useState
  }

  return (
    <button onClick={handleClick}>
      You pressed me {count} times
    </button>
  );
}
```

---

## القيم المُرجعة من الـ Hooks ووسائطها immutable {/*return-values-and-arguments-to-hooks-are-immutable*/}

بمجرد تمرير القيم إلى Hook، ينبغي ألا تعدّلها. فمثل الـ props في JSX، تصبح القيم immutable عند تمريرها إلى Hook.

```js {expectedErrors: {'react-compiler': [4]}} {4}
function useIconStyle(icon) {
  const theme = useContext(ThemeContext);
  if (icon.enabled) {
    icon.className = computeStyle(icon, theme); // 🔴 Bad: never mutate hook arguments directly
  }
  return icon;
}
```

```js {3}
function useIconStyle(icon) {
  const theme = useContext(ThemeContext);
  const newIcon = { ...icon }; // ✅ Good: make a copy instead
  if (icon.enabled) {
    newIcon.className = computeStyle(icon, theme);
  }
  return newIcon;
}
```

من المبادئ المهمة في React _الاستدلال المحلي_ (local reasoning): أي القدرة على فهم ما يفعله الـ component أو الـ Hook بالنظر إلى شيفرته بمعزل عن غيرها. ينبغي التعامل مع الـ Hooks كأنها «صناديق سوداء» عند استدعائها. فمثلًا، قد يستخدم الـ custom Hook وسائطه (argument) كـ dependencies لعمل memoize لقيم بداخله:

```js {4}
function useIconStyle(icon) {
  const theme = useContext(ThemeContext);

  return useMemo(() => {
    const newIcon = { ...icon };
    if (icon.enabled) {
      newIcon.className = computeStyle(icon, theme);
    }
    return newIcon;
  }, [icon, theme]);
}
```

إذا عدّلت القيمة نفسها (mutate) لوسائط الـ Hook، فسيصبح الـ memoization في الـ custom Hook غير صحيح، لذا من المهم تجنب ذلك.

```js {4}
style = useIconStyle(icon);         // `style` is memoized based on `icon`
icon.enabled = false;               // Bad: 🔴 never mutate hook arguments directly
style = useIconStyle(icon);         // previously memoized result is returned
```

```js {4}
style = useIconStyle(icon);         // `style` is memoized based on `icon`
icon = { ...icon, enabled: false }; // Good: ✅ make a copy instead
style = useIconStyle(icon);         // new value of `style` is calculated
```

وبالمثل، من المهم ألا تعدّل القيم المُرجعة من الـ Hooks، لأنها قد تكون memoized.

---

## القيم immutable بعد تمريرها إلى JSX {/*values-are-immutable-after-being-passed-to-jsx*/}

لا تعدّل القيم نفسها (mutate) بعد استخدامها في JSX. انقل تعديل القيمة نفسها إلى ما قبل إنشاء JSX.

عندما تستخدم JSX في تعبير، قد يقيّم React شيفرة JSX بشكل eager قبل أن ينتهي الـ component من عمل الـ render. يعني ذلك أن تعديل القيمة نفسها بعد تمريرها إلى JSX قد يؤدي إلى واجهات قديمة، لأن React لن يعرف أنه ينبغي تحديث مخرجات الـ component.

```js {expectedErrors: {'react-compiler': [4]}} {4}
function Page({ colour }) {
  const styles = { colour, size: "large" };
  const header = <Header styles={styles} />;
  styles.size = "small"; // 🔴 Bad: styles was already used in the JSX above
  const footer = <Footer styles={styles} />;
  return (
    <>
      {header}
      <Content />
      {footer}
    </>
  );
}
```

```js {4}
function Page({ colour }) {
  const headerStyles = { colour, size: "large" };
  const header = <Header styles={headerStyles} />;
  const footerStyles = { colour, size: "small" }; // ✅ Good: we created a new value
  const footer = <Footer styles={footerStyles} />;
  return (
    <>
      {header}
      <Content />
      {footer}
    </>
  );
}
```
