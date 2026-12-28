---
title: يجب أن تكون المكوّنات والخطّافات نقية
---

<Intro>
الدوال النقية تجري عملية حسابية فقط ولا تفعل شيئًا آخر. يجعل ذلك شيفرتك أسهل في الفهم وتصحيح الأخطاء، ويتيح لـ React تحسين مكوّناتك وخطّافاتك تلقائيًا بشكل صحيح.
</Intro>

<Note>
تغطي صفحة المرجع هذه موضوعات متقدمة، وتتطلب إلمامًا بالمفاهيم الواردة في صفحة [الحفاظ على نقاء المكوّنات](/learn/keeping-components-pure).
</Note>

<InlineToc />

### لماذا يهم النقاء؟ {/*why-does-purity-matter*/}

من المفاهيم الأساسية التي تجعل React هو _React_ مفهوم _النقاء_ (purity). المكوّن أو الخطّاف النقي هو الذي يتصف بما يلي:

* **متماثل القوة (Idempotent)** – [تحصل دائمًا على النتيجة نفسها في كل مرة](/learn/keeping-components-pure#purity-components-as-formulas) تشغّله فيها بالمدخلات نفسها: الخصائص (props) والحالة والسياق (context) هي مدخلات المكوّن، والوسائط هي مدخلات الخطّاف.
* **لا يحدث أثرًا جانبيًا أثناء التصيير** – ينبغي تشغيل الشيفرة ذات الآثار الجانبية [**بمعزل عن التصيير**](#how-does-react-run-your-code). مثلًا في [معالج حدث](/learn/responding-to-events) حيث يتفاعل المستخدم مع الواجهة فيؤدي ذلك إلى تحديثها، أو في [تأثير (Effect)](/reference/react/useEffect) يعمل بعد التصيير.
* **لا يعدّل قيمًا غير محلية بشكل مباشر**: ينبغي ألا تعدّل المكوّنات والخطّافات أبدًا [قيمًا لم تُنشأ محليًا](#mutation) أثناء التصيير.

عندما يبقى التصيير نقيًا، يستطيع React أن يحدد التحديثات الأهم التي ينبغي أن يراها المستخدم أولًا. ويصبح ذلك ممكنًا بفضل نقاء التصيير: فبما أن المكوّنات لا تحدث آثارًا جانبية [أثناء التصيير](#how-does-react-run-your-code)، يستطيع React إيقاف تصيير المكوّنات الأقل أهمية مؤقتًا، ولا يعود إليها إلا عند الحاجة.

عمليًا، يعني هذا أنه يمكن تشغيل منطق التصيير عدة مرات بطريقة تتيح لـ React تقديم تجربة مستخدم ممتعة. لكن إذا كان في مكوّنك أثر جانبي غير مُتتبَّع، مثل تعديل قيمة متغير عام [أثناء التصيير](#how-does-react-run-your-code)، فعندما يشغّل React شيفرة التصيير مرة أخرى ستُطلَق آثارك الجانبية بشكل لا يطابق ما تريده. وغالبًا ما يؤدي ذلك إلى أخطاء غير متوقعة قد تسيء إلى تجربة مستخدميك مع تطبيقك. يمكنك الاطلاع على [مثال على ذلك في صفحة الحفاظ على نقاء المكوّنات](/learn/keeping-components-pure#side-effects-unintended-consequences).

#### كيف يشغّل React شيفرتك؟ {/*how-does-react-run-your-code*/}

React تصريحي (declarative): أنت تخبر React _بماذا_ يصيّر، ويحدد React _كيف_ يعرضه للمستخدم على أفضل وجه. ولتحقيق ذلك، لدى React عدة مراحل يشغّل فيها شيفرتك. لست بحاجة إلى معرفة كل هذه المراحل لتستخدم React جيدًا. لكن بصورة عامة ينبغي أن تعرف أي شيفرة تعمل أثناء _التصيير_ وأيها يعمل خارجه.

يشير _التصيير_ إلى حساب الشكل الذي ينبغي أن تبدو عليه النسخة التالية من واجهتك. بعد التصيير، يأخذ React هذا الناتج ويقارنه بالناتج الذي استُخدم لإنشاء النسخة السابقة من واجهتك. ثم يلتزم (commit) React بأقل قدر من التغييرات اللازمة على [DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model) (وهو ما يراه المستخدم فعليًا) لتطبيق التغييرات. وأخيرًا تُفرَّغ [التأثيرات](/learn/synchronizing-with-effects) (أي تُشغَّل حتى لا يبقى منها شيء). لمزيد من التفاصيل راجع وثائق [التصيير](/learn/render-and-commit) و[الالتزام وخطّافات التأثير](/reference/react/hooks#effect-hooks).

<DeepDive>

#### كيف تعرف أن الشيفرة تعمل أثناء التصيير {/*how-to-tell-if-code-runs-in-render*/}

قاعدة سريعة لمعرفة ما إذا كانت الشيفرة تعمل أثناء التصيير هي النظر إلى موضعها: إذا كُتبت في المستوى الأعلى كما في المثال أدناه، فمن المرجح أنها تعمل أثناء التصيير.

```js {2}
function Dropdown() {
  const selectedItems = new Set(); // created during render
  // ...
}
```

معالجات الأحداث والتأثيرات لا تعمل أثناء التصيير:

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

## يجب أن تكون المكوّنات والخطّافات متماثلة القوة (idempotent) {/*components-and-hooks-must-be-idempotent*/}

يجب أن تُرجع المكوّنات دائمًا المخرجات نفسها بالنسبة لمدخلاتها: الخصائص والحالة والسياق. ويُعرف ذلك بـ _تماثل القوة_ (idempotency). [تماثل القوة](https://en.wikipedia.org/wiki/Idempotence) مصطلح شاع في البرمجة الدالية، ويشير إلى فكرة أنك [تحصل دائمًا على النتيجة نفسها في كل مرة](learn/keeping-components-pure) تشغّل فيها ذلك الجزء من الشيفرة بالمدخلات نفسها.

هذا يعني أن _كل_ شيفرة تعمل [أثناء التصيير](#how-does-react-run-your-code) يجب أن تكون متماثلة القوة أيضًا لتصح هذه القاعدة. فمثلًا، هذا السطر من الشيفرة ليس متماثل القوة (وبالتالي فالمكوّن ليس كذلك أيضًا):

```js {2}
function Clock() {
  const time = new Date(); // 🔴 Bad: always returns a different result!
  return <span>{time.toLocaleString()}</span>
}
```

`new Date()` ليست متماثلة القوة، لأنها تُرجع دائمًا التاريخ الحالي وتتغير نتيجتها في كل مرة تُستدعى فيها. وعندما تصيّر المكوّن أعلاه، سيبقى الوقت المعروض على الشاشة ثابتًا عند وقت تصيير المكوّن. وبالمثل، دوال مثل `Math.random()` ليست متماثلة القوة أيضًا، لأنها تُرجع نتائج مختلفة في كل مرة تُستدعى فيها حتى مع المدخلات نفسها.

لا يعني هذا أنه لا ينبغي استخدام دوال غير متماثلة القوة مثل `new Date()` _إطلاقًا_، بل ينبغي فقط تجنب استخدامها [أثناء التصيير](#how-does-react-run-your-code). في هذه الحالة، يمكننا _مزامنة_ أحدث تاريخ مع هذا المكوّن باستخدام [تأثير](/reference/react/useEffect):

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

بتغليف استدعاء `new Date()` غير متماثل القوة داخل تأثير، تنتقل هذه العملية الحسابية [إلى خارج التصيير](#how-does-react-run-your-code).

وإذا كنت لا تحتاج إلى مزامنة حالة خارجية مع React، فيمكنك أيضًا التفكير في استخدام [معالج حدث](/learn/responding-to-events) إن كانت القيمة تحتاج إلى التحديث فقط استجابةً لتفاعل المستخدم.

---

## يجب أن تعمل الآثار الجانبية خارج التصيير {/*side-effects-must-run-outside-of-render*/}

لا ينبغي أن تعمل [الآثار الجانبية](/learn/keeping-components-pure#side-effects-unintended-consequences) [أثناء التصيير](#how-does-react-run-your-code)، لأن React قد يصيّر المكوّنات عدة مرات ليقدم أفضل تجربة مستخدم ممكنة.

<Note>
الأثر الجانبي مصطلح أوسع من التأثير. فالتأثيرات تشير تحديدًا إلى الشيفرة المغلّفة في `useEffect`، أما الأثر الجانبي فهو مصطلح عام للشيفرة التي لها أي أثر ملحوظ غير نتيجتها الأساسية، وهي إرجاع قيمة إلى من استدعاها.

تُكتب الآثار الجانبية عادةً داخل [معالجات الأحداث](/learn/responding-to-events) أو التأثيرات، لكن ليس أثناء التصيير أبدًا.
</Note>

يجب أن يبقى التصيير نقيًا، لكن الآثار الجانبية ضرورية في مرحلة ما حتى يفعل تطبيقك أي شيء مفيد، مثل عرض شيء على الشاشة! والنقطة الجوهرية في هذه القاعدة أن الآثار الجانبية لا ينبغي أن تعمل [أثناء التصيير](#how-does-react-run-your-code)، لأن React قد يصيّر المكوّنات عدة مرات. وفي معظم الحالات ستستخدم [معالجات الأحداث](learn/responding-to-events) للتعامل مع الآثار الجانبية. فاستخدام معالج حدث يخبر React صراحةً أن هذه الشيفرة لا تحتاج إلى العمل أثناء التصيير، فيبقى التصيير نقيًا. وإذا استنفدت كل الخيارات، وكملاذ أخير فقط، يمكنك أيضًا التعامل مع الآثار الجانبية باستخدام `useEffect`.

### متى يكون التعديل المباشر (mutation) مقبولًا؟ {/*mutation*/}

#### التعديل المحلي {/*local-mutation*/}
من الأمثلة الشائعة على الأثر الجانبي التعديل المباشر، ويعني في JavaScript تغيير قيمة من نوع غير [أولي](https://developer.mozilla.org/en-US/docs/Glossary/Primitive). عمومًا، التعديل المباشر ليس أسلوبًا معتادًا في React، لكن التعديل _المحلي_ لا بأس به إطلاقًا:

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

لا حاجة إلى تعقيد شيفرتك لتجنب التعديل المحلي. يمكن أيضًا استخدام [`Array.map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map) هنا للاختصار، لكن لا عيب في إنشاء مصفوفة محلية ثم دفع العناصر إليها [أثناء التصيير](#how-does-react-run-your-code).

مع أنه يبدو أننا نعدّل `items` مباشرةً، فالنقطة المهمة هي أن هذه الشيفرة تفعل ذلك _محليًا_ فقط – فالتعديل لا «يُتذكَّر» عند إعادة تصيير المكوّن. بعبارة أخرى، يبقى `items` موجودًا ما دام المكوّن موجودًا. ولأن `items` يُعاد _إنشاؤه_ في كل مرة يُصيَّر فيها `<FriendList />`، فسيُرجع المكوّن دائمًا النتيجة نفسها.

أما إذا أُنشئ `items` خارج المكوّن، فإنه يحتفظ بقيمه السابقة ويتذكر التغييرات:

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

عندما يعمل `<FriendList />` مرة أخرى، سنواصل إضافة `friends` إلى `items` في كل مرة يعمل فيها ذلك المكوّن، مما يؤدي إلى نتائج مكررة متعددة. هذه النسخة من `<FriendList />` لها آثار جانبية ملحوظة [أثناء التصيير](#how-does-react-run-your-code) و**تخرق القاعدة**.

#### التهيئة الكسولة {/*lazy-initialization*/}

التهيئة الكسولة (lazy initialization) مقبولة أيضًا رغم أنها ليست «نقية» تمامًا:

```js {2}
function ExpenseForm() {
  SuperCalculator.initializeIfNotReady(); // ✅ Good: if it doesn't affect other components
  // Continue rendering...
}
```

#### تغيير DOM {/*changing-the-dom*/}

الآثار الجانبية التي تكون مرئية للمستخدم مباشرةً غير مسموح بها في منطق تصيير مكوّنات React. بعبارة أخرى، مجرد استدعاء دالة المكوّن لا ينبغي أن يُحدث بذاته تغييرًا على الشاشة.

```js {2}
function ProductDetailPage({ product }) {
  document.title = product.title; // 🔴 Bad: Changes the DOM
}
```

إحدى طرق تحقيق النتيجة المطلوبة، وهي تحديث `document.title` خارج التصيير، هي [مزامنة المكوّن مع `document`](/learn/synchronizing-with-effects).

ما دام استدعاء المكوّن عدة مرات آمنًا ولا يؤثر في تصيير المكوّنات الأخرى، فلا يهتم React بأن يكون نقيًا 100% بالمعنى الصارم للبرمجة الدالية. الأهم هو أن [المكوّنات يجب أن تكون متماثلة القوة](/reference/rules/components-and-hooks-must-be-pure).

---

## الخصائص والحالة غير قابلة للتغيير {/*props-and-state-are-immutable*/}

خصائص المكوّن وحالته [لقطات](learn/state-as-a-snapshot) غير قابلة للتغيير. لا تعدّلها مباشرةً أبدًا. بدلًا من ذلك، مرّر خصائص جديدة إلى الأسفل، واستخدم دالة الضبط (setter) من `useState`.

يمكنك أن تتخيل قيم الخصائص والحالة على أنها لقطات تُحدَّث بعد التصيير. ولهذا لا تعدّل متغيرات الخصائص أو الحالة مباشرةً، بل تمرر خصائص جديدة، أو تستخدم دالة الضبط التي تُتاح لك لتخبر React أن الحالة تحتاج إلى التحديث في التصيير التالي للمكوّن.

### لا تعدّل الخصائص مباشرةً {/*props*/}
الخصائص غير قابلة للتغيير لأنك إن عدّلتها مباشرةً سينتج التطبيق مخرجات غير متسقة، ومن الصعب تصحيح ذلك لأنه قد يعمل أو لا يعمل بحسب الظروف.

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

### لا تعدّل الحالة مباشرةً {/*state*/}
يُرجع `useState` متغير الحالة ودالة ضبط لتحديث تلك الحالة.

```js
const [stateVariable, setter] = useState(0);
```

بدلًا من تحديث متغير الحالة في مكانه، علينا تحديثه باستخدام دالة الضبط التي يُرجعها `useState`. فتغيير القيم في متغير الحالة لا يجعل المكوّن يتحدث، فيبقى لدى المستخدمين واجهة قديمة. أما استخدام دالة الضبط فيُعلم React أن الحالة تغيرت، وأننا نحتاج إلى وضع إعادة تصيير في قائمة الانتظار لتحديث الواجهة.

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

## القيم المُرجعة من الخطّافات ووسائطها غير قابلة للتغيير {/*return-values-and-arguments-to-hooks-are-immutable*/}

بمجرد تمرير القيم إلى خطّاف، ينبغي ألا تعدّلها. فكالخصائص في JSX، تصبح القيم غير قابلة للتغيير عند تمريرها إلى خطّاف.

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

من المبادئ المهمة في React _الاستدلال المحلي_ (local reasoning): أي القدرة على فهم ما يفعله مكوّن أو خطّاف بالنظر إلى شيفرته بمعزل عن غيرها. ينبغي التعامل مع الخطّافات كأنها «صناديق سوداء» عند استدعائها. فمثلًا، قد يكون خطّاف مخصص استخدم وسائطه كتبعيات لحفظ نتائج قيم بداخله:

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

إذا عدّلت وسائط الخطّاف مباشرةً، فسيصبح حفظ النتائج في الخطّاف المخصص غير صحيح، لذا من المهم تجنب ذلك.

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

وبالمثل، من المهم ألا تعدّل القيم المُرجعة من الخطّافات، فقد تكون نتائجها محفوظة.

---

## القيم غير قابلة للتغيير بعد تمريرها إلى JSX {/*values-are-immutable-after-being-passed-to-jsx*/}

لا تعدّل القيم مباشرةً بعد استخدامها في JSX. انقل التعديل إلى ما قبل إنشاء JSX.

عندما تستخدم JSX في تعبير، قد يقيّم React شيفرة JSX مبكرًا قبل أن ينتهي المكوّن من التصيير. يعني ذلك أن تعديل القيم مباشرةً بعد تمريرها إلى JSX قد يؤدي إلى واجهات قديمة، لأن React لن يعرف أنه ينبغي تحديث مخرجات المكوّن.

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