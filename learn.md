---
title: بداية سريعة
---

<Intro>

مرحبًا بك في توثيق React! ستمنحك هذه الصفحة مقدمة إلى 80% من مفاهيم React التي ستستخدمها يوميًا.

</Intro>

<YouWillLearn>

- كيفية إنشاء الـ components وتضمينها
- كيفية إضافة الترميز (markup) والأنماط
- كيفية عرض البيانات
- كيفية عرض الشروط والقوائم
- كيفية الاستجابة للأحداث (event) وتحديث الشاشة
- كيفية مشاركة البيانات بين الـ components

</YouWillLearn>

## إنشاء الـ components وتضمينها {/*components*/}

تتكون تطبيقات React من *components*. الـ component جزء من واجهة المستخدم (UI) له منطقه ومظهره الخاصان. يمكن أن يكون الـ component صغيرًا مثل زر، أو كبيرًا مثل صفحة كاملة.

الـ components في React هي دوال (function) JavaScript تُرجع ترميزًا (markup):

```js
function MyButton() {
  return (
    <button>I'm a button</button>
  );
}
```

الآن بعد أن عرّفت `MyButton`، يمكنك تضمينه داخل component آخر:

```js {5}
export default function MyApp() {
  return (
    <div>
      <h1>Welcome to my app</h1>
      <MyButton />
    </div>
  );
}
```

لاحظ أن `<MyButton />` يبدأ بحرف كبير. هكذا تعرف أنه component في React. يجب أن تبدأ أسماء الـ components في React دائمًا بحرف كبير، بينما يجب أن تكون وسوم HTML بأحرف صغيرة.

ألقِ نظرة على النتيجة:

<Sandpack>

```js
function MyButton() {
  return (
    <button>
      I'm a button
    </button>
  );
}

export default function MyApp() {
  return (
    <div>
      <h1>Welcome to my app</h1>
      <MyButton />
    </div>
  );
}
```

</Sandpack>

تحدد الكلمتان المفتاحيتان `export default` الـ component الرئيسي في الملف. إذا لم تكن معتادًا على جزء من صياغة (syntax) JavaScript، فستجد مراجع رائعة في [MDN](https://developer.mozilla.org/en-US/docs/web/javascript/reference/statements/export) و[javascript.info](https://javascript.info/import-export).

## كتابة الترميز باستخدام JSX {/*writing-markup-with-jsx*/}

تسمى صياغة (syntax) الترميز (markup) التي رأيتها أعلاه *JSX*. استخدامها اختياري، لكن معظم مشاريع React تستخدم JSX لسهولتها. جميع [الأدوات التي نوصي بها للتطوير المحلي](/learn/installation) تدعم JSX مباشرةً دون إعداد إضافي.

JSX أكثر صرامة من HTML. يجب عليك إغلاق الوسوم مثل `<br />`. كما لا يمكن للـ component إرجاع عدة وسوم JSX. يجب عليك وضعها داخل أب (parent) مشترك، مثل `<div>...</div>` أو wrapper فارغ `<>...</>`:

```js {3,6}
function AboutPage() {
  return (
    <>
      <h1>About</h1>
      <p>Hello there.<br />How do you do?</p>
    </>
  );
}
```

إذا كان لديك الكثير من HTML لتحويله إلى JSX، فيمكنك استخدام [محوّل عبر الإنترنت.](https://transform.tools/html-to-jsx)

## إضافة الأنماط {/*adding-styles*/}

في React، تحدد صنف (class) CSS باستخدام `className`. وهي تعمل بالطريقة نفسها التي تعمل بها سمة (attribute) [`class`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/class) في HTML:

```js
<img className="avatar" />
```

ثم تكتب قواعد CSS الخاصة به في ملف CSS منفصل:

```css
/* In your CSS */
.avatar {
  border-radius: 50%;
}
```

لا يفرض React طريقة معينة لإضافة ملفات CSS. في أبسط الحالات، ستضيف وسم [`<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) إلى HTML لديك. إذا كنت تستخدم أداة بناء أو إطار عمل (framework)، فراجع توثيقه لمعرفة كيفية إضافة ملف CSS إلى مشروعك.

## عرض البيانات {/*displaying-data*/}

تتيح لك JSX وضع الترميز (markup) داخل JavaScript. وتتيح لك الأقواس المنحنية "العودة" إلى JavaScript حتى تتمكن من تضمين متغير (variable) من شيفرتك وعرضه للمستخدم. على سبيل المثال، سيعرض هذا `user.name`:

```js {3}
return (
  <h1>
    {user.name}
  </h1>
);
```

يمكنك أيضًا "الانتقال إلى JavaScript" من سمات (attribute) JSX، لكن يجب عليك استخدام الأقواس المنحنية *بدلًا من* علامات الاقتباس. على سبيل المثال، تمرّر `className="avatar"` السلسلة النصية (string) `"avatar"` كصنف (class) CSS، بينما تقرأ `src={user.imageUrl}` قيمة متغير JavaScript `user.imageUrl`، ثم تمرّر هذه القيمة كسمة `src`:

```js {3,4}
return (
  <img
    className="avatar"
    src={user.imageUrl}
  />
);
```

يمكنك أيضًا وضع تعبيرات أكثر تعقيدًا داخل أقواس JSX المنحنية، مثل [دمج السلاسل النصية](https://javascript.info/operators#string-concatenation-with-binary):

<Sandpack>

```js
const user = {
  name: 'Hedy Lamarr',
  imageUrl: 'https://react.dev/images/docs/scientists/yXOvdOSs.jpg',
  imageSize: 90,
};

export default function Profile() {
  return (
    <>
      <h1>{user.name}</h1>
      <img
        className="avatar"
        src={user.imageUrl}
        alt={'Photo of ' + user.name}
        style={{
          width: user.imageSize,
          height: user.imageSize
        }}
      />
    </>
  );
}
```

```css
.avatar {
  border-radius: 50%;
}

.large {
  border: 4px solid gold;
}
```

</Sandpack>

في المثال أعلاه، `style={{}}` ليست صياغة (syntax) خاصة، بل كائن (object) `{}` عادي داخل أقواس JSX المنحنية `style={ }`. يمكنك استخدام سمة `style` عندما تعتمد أنماطك على متغيرات JavaScript.

## العرض الشرطي {/*conditional-rendering*/}

في React، لا توجد صياغة (syntax) خاصة لكتابة الشروط. بدلًا من ذلك، ستستخدم الأساليب نفسها التي تستخدمها عند كتابة شيفرة JavaScript العادية. على سبيل المثال، يمكنك استخدام عبارة [`if`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else) لتضمين JSX شرطيًا:

```js
let content;
if (isLoggedIn) {
  content = <AdminPanel />;
} else {
  content = <LoginForm />;
}
return (
  <div>
    {content}
  </div>
);
```

إذا كنت تفضّل شيفرة أكثر اختصارًا، فيمكنك استخدام [المعامل الشرطي `?`.](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_Operator) على عكس `if`، يعمل هذا المعامل داخل JSX:

```js
<div>
  {isLoggedIn ? (
    <AdminPanel />
  ) : (
    <LoginForm />
  )}
</div>
```

عندما لا تحتاج إلى فرع `else`، يمكنك أيضًا استخدام [صياغة `&&` المنطقية](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND#short-circuit_evaluation) الأقصر:

```js
<div>
  {isLoggedIn && <AdminPanel />}
</div>
```

تعمل كل هذه الطرق أيضًا لتحديد السمات (attribute) شرطيًا. إذا لم تكن معتادًا على بعض صياغة JavaScript هذه، فيمكنك البدء باستخدام `if...else` دائمًا.

## عرض القوائم {/*rendering-lists*/}

ستعتمد على ميزات JavaScript مثل [حلقة `for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for) و[دالة `map()` الخاصة بالمصفوفات (array)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map) لعرض قوائم الـ components.

على سبيل المثال، لنفترض أن لديك مصفوفة من المنتجات:

```js
const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

داخل الـ component، استخدم الدالة `map()` لتحويل مصفوفة المنتجات إلى مصفوفة من عناصر (element) `<li>`:

```js
const listItems = products.map(product =>
  <li key={product.id}>
    {product.title}
  </li>
);

return (
  <ul>{listItems}</ul>
);
```

لاحظ أن لـ `<li>` سمة (attribute) `key`. لكل عنصر في القائمة، ينبغي أن تمرّر سلسلة نصية (string) أو رقمًا يميّز هذا العنصر عن أشقائه (sibling) تمييزًا فريدًا. عادةً ما يأتي المفتاح (key) من بياناتك، مثل معرّف قاعدة البيانات. يستخدم React مفاتيحك لمعرفة ما حدث إذا أدرجت العناصر أو حذفتها أو أعدت ترتيبها لاحقًا.

<Sandpack>

```js
const products = [
  { title: 'Cabbage', isFruit: false, id: 1 },
  { title: 'Garlic', isFruit: false, id: 2 },
  { title: 'Apple', isFruit: true, id: 3 },
];

export default function ShoppingList() {
  const listItems = products.map(product =>
    <li
      key={product.id}
      style={{
        color: product.isFruit ? 'magenta' : 'darkgreen'
      }}
    >
      {product.title}
    </li>
  );

  return (
    <ul>{listItems}</ul>
  );
}
```

</Sandpack>

## الاستجابة للأحداث {/*responding-to-events*/}

يمكنك الاستجابة للأحداث بتعريف دوال (function) *معالجات الأحداث (event handler)* داخل الـ components:

```js {2-4,7}
function MyButton() {
  function handleClick() {
    alert('You clicked me!');
  }

  return (
    <button onClick={handleClick}>
      Click me
    </button>
  );
}
```

لاحظ أن `onClick={handleClick}` لا تنتهي بقوسين! لا _تستدعِ_ دالة معالج الحدث: كل ما عليك هو *تمريرها*. سيستدعي React معالج الحدث عندما ينقر المستخدم على الزر.

## تحديث الشاشة {/*updating-the-screen*/}

غالبًا ما ستريد أن "يتذكر" الـ component بعض المعلومات ويعرضها. على سبيل المثال، ربما تريد حساب عدد مرات النقر على زر. لفعل ذلك، أضف *حالة (state)* إلى الـ component.

أولًا، استورد [`useState`](/reference/react/useState) من React:

```js
import { useState } from 'react';
```

يمكنك الآن تعريف *متغير حالة (state variable)* داخل الـ component:

```js
function MyButton() {
  const [count, setCount] = useState(0);
  // ...
```

ستحصل على شيئين من `useState`: الحالة الحالية (`count`)، والدالة (function) التي تتيح لك تحديثها (`setCount`). يمكنك تسميتهما بأي اسم، لكن المتعارف عليه هو كتابة `[something, setSomething]`.

في المرة الأولى التي يُعرض فيها الزر، ستكون `count` هي `0` لأنك مرّرت `0` إلى `useState()`. عندما تريد تغيير الحالة، استدعِ `setCount()` ومرّر القيمة الجديدة إليها. سيؤدي النقر على هذا الزر إلى زيادة العدّاد:

```js {5}
function MyButton() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      Clicked {count} times
    </button>
  );
}
```

استدعاء `setCount` يطلب من React استدعاء دالة الـ component مرة أخرى. يسمى هذا *re-render*. هذه المرة، ستكون `count` هي `1`. ثم ستكون `2`. وهكذا.

إذا عرضت الـ component نفسه عدة مرات، فستحصل كل نسخة منه على حالتها الخاصة. انقر على كل زر على حدة:

<Sandpack>

```js
import { useState } from 'react';

export default function MyApp() {
  return (
    <div>
      <h1>Counters that update separately</h1>
      <MyButton />
      <MyButton />
    </div>
  );
}

function MyButton() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      Clicked {count} times
    </button>
  );
}
```

```css
button {
  display: block;
  margin-bottom: 5px;
}
```

</Sandpack>

لاحظ كيف "يتذكر" كل زر حالة `count` الخاصة به ولا يؤثر في الأزرار الأخرى.

## استخدام الـ Hooks {/*using-hooks*/}

تسمى الدوال (function) التي تبدأ بـ `use` *Hooks*. يُعد `useState` Hook مدمجًا يوفره React. يمكنك العثور على الـ Hooks المدمجة الأخرى في [مرجع الـ API.](/reference/react) يمكنك أيضًا كتابة Hooks خاصة بك بالجمع بين الـ Hooks الموجودة.

الـ Hooks أكثر تقييدًا من الدوال الأخرى. لا يمكنك استدعاء الـ Hooks إلا *في أعلى* الـ components (أو Hooks أخرى). إذا أردت استخدام `useState` داخل شرط أو حلقة، فاستخرج component جديدًا وضعه هناك.

## مشاركة البيانات بين الـ components {/*sharing-data-between-components*/}

في المثال السابق، كان لكل `MyButton` قيمة `count` مستقلة خاصة به، وعند النقر على كل زر، لم تتغير إلا `count` الخاصة بالزر الذي نُقر عليه:

<DiagramGroup>

<Diagram name="sharing_data_child" height={367} width={407} alt="مخطط يوضح شجرة (tree) من ثلاثة components: أب باسم MyApp وابنان باسم MyButton. يحتوي كل component من نوع MyButton على count بقيمة صفر.">

في البداية، حالة `count` في كل `MyButton` هي `0`

</Diagram>

<Diagram name="sharing_data_child_clicked" height={367} width={407} alt="المخطط السابق نفسه، مع تمييز count في الـ component MyButton الابن الأول للدلالة على نقرة زادت قيمة count إلى واحد. لا يزال الـ component MyButton الثاني يحتوي على القيمة صفر." >

يحدّث `MyButton` الأول قيمة `count` الخاصة به إلى `1`

</Diagram>

</DiagramGroup>

لكنك ستحتاج غالبًا إلى components *تتشارك البيانات وتُحدَّث معًا دائمًا*.

لجعل الـ components `MyButton` الاثنين تعرض قيمة `count` نفسها وتُحدَّث معًا، تحتاج إلى نقل الحالة (state) من الأزرار الفردية "إلى الأعلى"، إلى أقرب component يحتويها جميعًا.

في هذا المثال، هذا الـ component هو `MyApp`:

<DiagramGroup>

<Diagram name="sharing_data_parent" height={385} width={410} alt="مخطط يوضح شجرة من ثلاثة components: أب باسم MyApp وابنان باسم MyButton. يحتوي MyApp على قيمة count تساوي صفرًا تُمرَّر إلى الـ components MyButton الاثنين، وهي تعرض أيضًا القيمة صفر." >

في البداية، حالة `count` في `MyApp` هي `0` وتُمرَّر إلى كلا الابنين (child)

</Diagram>

<Diagram name="sharing_data_parent_clicked" height={385} width={410} alt="المخطط السابق نفسه، مع تمييز count في الـ component الأب MyApp للدلالة على نقرة زادت القيمة إلى واحد. التدفق إلى الـ components MyButton الابنين مميَّز أيضًا، وقيمة count في كل ابن هي واحد للدلالة على أن القيمة مُرِّرت إلى الأسفل." >

عند النقر، يحدّث `MyApp` حالة `count` الخاصة به إلى `1` ويمرّرها إلى كلا الابنين

</Diagram>

</DiagramGroup>

الآن عندما تنقر على أيٍّ من الزرين، ستتغير `count` في `MyApp`، مما سيغيّر كلا العدّادين في `MyButton`. إليك كيفية التعبير عن ذلك في الشيفرة.

أولًا، *ارفع الحالة إلى الأعلى* من `MyButton` إلى `MyApp`:

```js {2-6,18}
export default function MyApp() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <div>
      <h1>Counters that update separately</h1>
      <MyButton />
      <MyButton />
    </div>
  );
}

function MyButton() {
  // ... we're moving code from here ...
}

```

ثم *مرّر الحالة إلى الأسفل* من `MyApp` إلى كل `MyButton`، مع معالج النقر المشترك. يمكنك تمرير المعلومات إلى `MyButton` باستخدام أقواس JSX المنحنية، تمامًا كما فعلت سابقًا مع الوسوم المدمجة مثل `<img>`:

```js {11-12}
export default function MyApp() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <div>
      <h1>Counters that update together</h1>
      <MyButton count={count} onClick={handleClick} />
      <MyButton count={count} onClick={handleClick} />
    </div>
  );
}
```

تسمى المعلومات التي تمرّرها إلى الأسفل بهذه الطريقة _props_. يحتوي الـ component `MyApp` الآن على حالة `count` ومعالج الحدث (event handler) `handleClick`، و*يمرّر كليهما كـ props* إلى كل زر.

أخيرًا، غيّر `MyButton` كي *يقرأ* الـ props التي مرّرتها من الـ component الأب (parent):

```js {1,3}
function MyButton({ count, onClick }) {
  return (
    <button onClick={onClick}>
      Clicked {count} times
    </button>
  );
}
```

عندما تنقر على الزر، يعمل معالج `onClick`. ضُبط الـ prop `onClick` في كل زر على الدالة `handleClick` داخل `MyApp`، لذا تعمل الشيفرة الموجودة داخلها. تستدعي هذه الشيفرة `setCount(count + 1)`، فتزيد متغير الحالة (state variable) `count`. تُمرَّر قيمة `count` الجديدة كـ prop إلى كل زر، لذا تعرض كل الأزرار القيمة الجديدة. يسمى هذا "رفع الحالة إلى الأعلى" (lifting state up). برفع الحالة إلى الأعلى، جعلتها مشتركة بين الـ components.

<Sandpack>

```js
import { useState } from 'react';

export default function MyApp() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <div>
      <h1>Counters that update together</h1>
      <MyButton count={count} onClick={handleClick} />
      <MyButton count={count} onClick={handleClick} />
    </div>
  );
}

function MyButton({ count, onClick }) {
  return (
    <button onClick={onClick}>
      Clicked {count} times
    </button>
  );
}
```

```css
button {
  display: block;
  margin-bottom: 5px;
}
```

</Sandpack>

## الخطوات التالية {/*next-steps*/}

أصبحت الآن تعرف أساسيات كتابة شيفرة React!

اطّلع على [الدرس التطبيقي](/learn/tutorial-tic-tac-toe) لتطبيقها عمليًا وبناء أول تطبيق مصغّر لك باستخدام React.
