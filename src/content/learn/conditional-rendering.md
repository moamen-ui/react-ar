---
title: العرض الشرطي
---

<Intro>

ستحتاج الـ components كثيرًا إلى عرض أشياء مختلفة بحسب شروط مختلفة. في React، يمكنك عرض JSX شرطيًا باستخدام صياغة (syntax) JavaScript مثل عبارات `if` والعاملَين `&&` و`? :`.

</Intro>

<YouWillLearn>

* كيفية إرجاع JSX مختلف بحسب شرط
* كيفية تضمين جزء من JSX أو استبعاده شرطيًا
* اختصارات الصياغة الشرطية الشائعة التي ستقابلها في قواعد شيفرة React

</YouWillLearn>

## إرجاع JSX شرطيًا {/*conditionally-returning-jsx*/}

لنفترض أن لديك component اسمه `PackingList` يعرض عدة `Item`، يمكن تمييز كل منها بأنه حُزم أو لم يُحزم:

<Sandpack>

```js
function Item({ name, isPacked }) {
  return <li className="item">{name}</li>;
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

لاحظ أن الـ prop باسم `isPacked` مضبوط على `true` في بعض الـ components `Item` بدلًا من `false`. تريد إضافة علامة صح (✅) إلى العناصر المحزومة إذا كان `isPacked={true}`.

يمكنك كتابة ذلك على شكل [عبارة `if`/`else`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else) هكذا:

```js
if (isPacked) {
  return <li className="item">{name} ✅</li>;
}
return <li className="item">{name}</li>;
```

إذا كان الـ prop `isPacked` هو `true`، فإن هذه الشيفرة **تُرجع شجرة (tree) JSX مختلفة.** ومع هذا التغيير، تظهر علامة صح في نهاية بعض العناصر:

<Sandpack>

```js
function Item({ name, isPacked }) {
  if (isPacked) {
    return <li className="item">{name} ✅</li>;
  }
  return <li className="item">{name}</li>;
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

جرّب تعديل ما يُرجَع في كل من الحالتين، وشاهد كيف تتغير النتيجة!

لاحظ أنك تنشئ منطقًا متفرعًا باستخدام عبارتي `if` و`return` في JavaScript. ففي React، تتولى JavaScript التحكم في سير التنفيذ (مثل الشروط).

### عدم إرجاع شيء شرطيًا باستخدام `null` {/*conditionally-returning-nothing-with-null*/}

في بعض الحالات، لن ترغب في عرض أي شيء على الإطلاق. لنفترض مثلًا أنك لا تريد إظهار العناصر المحزومة أبدًا. يجب أن يُرجع الـ component شيئًا ما. في هذه الحالة، يمكنك إرجاع `null`:

```js
if (isPacked) {
  return null;
}
return <li className="item">{name}</li>;
```

إذا كانت `isPacked` هي true، فلن يُرجع الـ component شيئًا، أي `null`. وإلا فسيُرجع JSX لعرضه.

<Sandpack>

```js
function Item({ name, isPacked }) {
  if (isPacked) {
    return null;
  }
  return <li className="item">{name}</li>;
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

عمليًا، إرجاع `null` من الـ component ليس شائعًا لأنه قد يفاجئ المطوّر الذي يحاول عمل render له. في الغالب، ستضمّن الـ component أو تستبعده شرطيًا في JSX الخاص بالـ component الأب (parent). وإليك كيفية ذلك!

## تضمين JSX شرطيًا {/*conditionally-including-jsx*/}

في المثال السابق، تحكّمت في شجرة (tree) JSX التي سيُرجعها الـ component (إن أرجع شيئًا!). وربما لاحظت بالفعل بعض التكرار في ناتج الـ render:

```js
<li className="item">{name} ✅</li>
```

يشبه كثيرًا

```js
<li className="item">{name}</li>
```

كلا الفرعين الشرطيين يُرجع `<li className="item">...</li>`:

```js
if (isPacked) {
  return <li className="item">{name} ✅</li>;
}
return <li className="item">{name}</li>;
```

مع أن هذا التكرار ليس ضارًا، فقد يجعل صيانة شيفرتك أصعب. ماذا لو أردت تغيير `className`؟ سيكون عليك فعل ذلك في موضعين من شيفرتك! في مثل هذه الحالة، يمكنك تضمين جزء صغير من JSX شرطيًا لتقليل التكرار في شيفرتك وفق مبدأ [DRY.](https://en.wikipedia.org/wiki/Don%27t_repeat_yourself)

### العامل الشرطي (الثلاثي) (`? :`) {/*conditional-ternary-operator--*/}

لدى JavaScript صياغة (syntax) موجزة لكتابة تعبير شرطي، وهي [العامل الشرطي](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_Operator) أو "العامل الثلاثي" (ternary operator).

بدلًا من هذا:

```js
if (isPacked) {
  return <li className="item">{name} ✅</li>;
}
return <li className="item">{name}</li>;
```

يمكنك كتابة هذا:

```js
return (
  <li className="item">
    {isPacked ? name + ' ✅' : name}
  </li>
);
```

يمكنك قراءتها هكذا: *"إذا كانت `isPacked` هي true، فعندئذٍ (`?`) اعرض `name + ' ✅'`، وإلا (`:`) فاعرض `name`"*.

<DeepDive>

#### هل هذان المثالان متكافئان تمامًا؟ {/*are-these-two-examples-fully-equivalent*/}

إذا كانت لديك خلفية في البرمجة كائنية التوجه، فقد تفترض أن المثالين أعلاه يختلفان اختلافًا طفيفًا لأن أحدهما قد ينشئ "نسختين" (instances) مختلفتين من `<li>`. لكن عناصر (element) JSX ليست "نسخًا" لأنها لا تحمل أي حالة (state) داخلية وليست عقد DOM (DOM node) حقيقية. إنها أوصاف خفيفة، مثل المخططات. لذا فإن هذين المثالين *متكافئان* تمامًا في الواقع. تشرح صفحة [الحفاظ على الحالة وإعادة ضبطها](/learn/preserving-and-resetting-state) بالتفصيل كيفية عمل ذلك.

</DeepDive>

لنفترض الآن أنك تريد تغليف نص العنصر المكتمل بوسم HTML آخر، مثل `<del>`، لشطبه. يمكنك إضافة مزيد من الأسطر الجديدة والأقواس ليسهل تضمين المزيد من JSX في كل حالة:

<Sandpack>

```js
function Item({ name, isPacked }) {
  return (
    <li className="item">
      {isPacked ? (
        <del>
          {name + ' ✅'}
        </del>
      ) : (
        name
      )}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

يعمل هذا الأسلوب جيدًا مع الشروط البسيطة، لكن استخدمه باعتدال. وإذا أصبحت الـ components فوضوية بسبب كثرة الترميز (markup) الشرطي المتداخل (nested)، ففكّر في استخراج components أبناء (child) لترتيبها. في React، الترميز جزء من شيفرتك، لذا يمكنك استخدام أدوات مثل المتغيرات (variable) والدوال (function) لترتيب التعبيرات المعقدة.

### العامل المنطقي AND (`&&`) {/*logical-and-operator-*/}

من الاختصارات الشائعة الأخرى التي ستقابلها [العامل المنطقي AND (`&&`) في JavaScript.](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND#:~:text=The%20logical%20AND%20(%20%26%26%20)%20operator,it%20returns%20a%20Boolean%20value.) داخل الـ components في React، يظهر غالبًا عندما تريد عرض بعض JSX إذا كان الشرط صحيحًا، **أو عدم عرض أي شيء خلاف ذلك.** باستخدام `&&`، يمكنك عرض علامة الصح شرطيًا فقط إذا كانت `isPacked` هي `true`:

```js
return (
  <li className="item">
    {name} {isPacked && '✅'}
  </li>
);
```

يمكنك قراءتها هكذا: *"إذا كانت `isPacked`، فعندئذٍ (`&&`) اعرض علامة الصح، وإلا فلا تعرض شيئًا"*.

وها هي عمليًا:

<Sandpack>

```js
function Item({ name, isPacked }) {
  return (
    <li className="item">
      {name} {isPacked && '✅'}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

يُرجع [تعبير && في JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND) قيمة جانبه الأيمن (وهو علامة الصح في حالتنا) إذا كان الجانب الأيسر (الشرط) هو `true`. أما إذا كان الشرط `false`، فيصبح التعبير كله `false`. ويعدّ React القيمة `false` "فجوة" في شجرة (tree) JSX، تمامًا مثل `null` أو `undefined`، ولا يعرض أي شيء مكانها.


<Pitfall>

**لا تضع أرقامًا في الجانب الأيسر من `&&`.**

لاختبار الشرط، تحوّل JavaScript الجانب الأيسر تلقائيًا إلى قيمة منطقية (boolean). لكن إذا كان الجانب الأيسر `0`، فإن التعبير كله يأخذ تلك القيمة (`0`)، وسيعرض React القيمة `0` بكل سرور بدلًا من ألا يعرض شيئًا.

على سبيل المثال، من الأخطاء الشائعة كتابة شيفرة مثل `messageCount && <p>New messages</p>`. من السهل أن تفترض أنها لا تعرض شيئًا عندما تكون `messageCount` هي `0`، لكنها في الحقيقة تعرض `0` نفسه!

لإصلاح ذلك، اجعل الجانب الأيسر قيمة منطقية: `messageCount > 0 && <p>New messages</p>`.

</Pitfall>

### إسناد JSX إلى متغير شرطيًا {/*conditionally-assigning-jsx-to-a-variable*/}

عندما تعيقك الاختصارات عن كتابة شيفرة بسيطة، جرّب استخدام عبارة `if` ومتغير (variable). يمكنك إعادة إسناد المتغيرات المعرّفة بـ [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let)، لذا ابدأ بتوفير المحتوى الافتراضي الذي تريد عرضه، وهو الاسم:

```js
let itemContent = name;
```

استخدم عبارة `if` لإعادة إسناد تعبير JSX إلى `itemContent` إذا كانت `isPacked` هي `true`:

```js
if (isPacked) {
  itemContent = name + " ✅";
}
```

[تفتح الأقواس المنحنية "نافذة إلى JavaScript".](/learn/javascript-in-jsx-with-curly-braces#using-curly-braces-a-window-into-the-javascript-world) ضمّن المتغير بأقواس منحنية في شجرة (tree) JSX المُرجعة، فيصبح التعبير المحسوب سابقًا متداخلًا داخل JSX:

```js
<li className="item">
  {itemContent}
</li>
```

هذا الأسلوب هو الأكثر إطالة، لكنه أيضًا الأكثر مرونة. وها هو عمليًا:

<Sandpack>

```js
function Item({ name, isPacked }) {
  let itemContent = name;
  if (isPacked) {
    itemContent = name + " ✅";
  }
  return (
    <li className="item">
      {itemContent}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

وكما في السابق، لا يعمل هذا مع النص فقط، بل مع أي JSX أيضًا:

<Sandpack>

```js
function Item({ name, isPacked }) {
  let itemContent = name;
  if (isPacked) {
    itemContent = (
      <del>
        {name + " ✅"}
      </del>
    );
  }
  return (
    <li className="item">
      {itemContent}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

إذا لم تكن معتادًا على JavaScript، فقد يبدو لك تنوع الأساليب هذا مربكًا في البداية. لكن تعلّمها سيساعدك على قراءة أي شيفرة JavaScript وكتابتها، وليس الـ components في React فقط! اختر الأسلوب الذي تفضله للبداية، ثم ارجع إلى هذا المرجع إذا نسيت كيف تعمل الأساليب الأخرى.

<Recap>

* في React، تتحكم في المنطق المتفرع باستخدام JavaScript.
* يمكنك إرجاع تعبير JSX شرطيًا باستخدام عبارة `if`.
* يمكنك حفظ بعض JSX في متغير شرطيًا ثم تضمينه داخل JSX آخر باستخدام الأقواس المنحنية.
* في JSX، تعني `{cond ? <A /> : <B />}` *"إذا تحقق `cond`، فاعرض `<A />`، وإلا فاعرض `<B />`"*.
* في JSX، تعني `{cond && <A />}` *"إذا تحقق `cond`، فاعرض `<A />`، وإلا فلا شيء"*.
* هذه الاختصارات شائعة، لكنك لست مضطرًا إلى استخدامها إذا كنت تفضّل `if` العادية.

</Recap>



<Challenges>

#### أظهر أيقونة للعناصر غير المكتملة باستخدام `? :` {/*show-an-icon-for-incomplete-items-with--*/}

استخدم العامل الشرطي (`cond ? a : b`) لعرض ❌ إذا لم تكن `isPacked` هي `true`.

<Sandpack>

```js
function Item({ name, isPacked }) {
  return (
    <li className="item">
      {name} {isPacked && '✅'}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

<Solution>

<Sandpack>

```js
function Item({ name, isPacked }) {
  return (
    <li className="item">
      {name} {isPacked ? '✅' : '❌'}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          isPacked={true}
          name="Space suit"
        />
        <Item
          isPacked={true}
          name="Helmet with a golden leaf"
        />
        <Item
          isPacked={false}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

</Solution>

#### أظهر أهمية العنصر باستخدام `&&` {/*show-the-item-importance-with-*/}

في هذا المثال، يتلقى كل `Item` الـ prop الرقمي `importance`. استخدم العامل `&&` لعرض "_(Importance: X)_" بخط مائل، لكن فقط للعناصر التي أهميتها غير صفرية. ينبغي أن تبدو قائمة العناصر في النهاية هكذا:

* Space suit _(Importance: 9)_
* Helmet with a golden leaf
* Photo of Tam _(Importance: 6)_

لا تنسَ إضافة مسافة بين النصين!

<Sandpack>

```js
function Item({ name, importance }) {
  return (
    <li className="item">
      {name}
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          importance={9}
          name="Space suit"
        />
        <Item
          importance={0}
          name="Helmet with a golden leaf"
        />
        <Item
          importance={6}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

<Solution>

ينبغي أن يفي هذا بالغرض:

<Sandpack>

```js
function Item({ name, importance }) {
  return (
    <li className="item">
      {name}
      {importance > 0 && ' '}
      {importance > 0 &&
        <i>(Importance: {importance})</i>
      }
    </li>
  );
}

export default function PackingList() {
  return (
    <section>
      <h1>Sally Ride's Packing List</h1>
      <ul>
        <Item
          importance={9}
          name="Space suit"
        />
        <Item
          importance={0}
          name="Helmet with a golden leaf"
        />
        <Item
          importance={6}
          name="Photo of Tam"
        />
      </ul>
    </section>
  );
}
```

</Sandpack>

لاحظ أنه يجب عليك كتابة `importance > 0 && ...` بدلًا من `importance && ...` حتى لا يُعرض `0` كنتيجة إذا كانت `importance` هي `0`!

في هذا الحل، يُستخدم شرطان منفصلان لإدراج مسافة بين الاسم ونص الأهمية. وبدلًا من ذلك، يمكنك استخدام Fragment يبدأ بمسافة: `importance > 0 && <> <i>...</i></>` أو إضافة مسافة مباشرةً داخل `<i>`:  `importance > 0 && <i> ...</i>`.

</Solution>

#### أعد هيكلة سلسلة من `? :` إلى `if` ومتغيرات {/*refactor-a-series-of---to-if-and-variables*/}

يستخدم هذا الـ component `Drink` سلسلة من شروط `? :` لإظهار معلومات مختلفة بحسب ما إذا كان الـ prop `name` هو `"tea"` أو `"coffee"`. المشكلة أن المعلومات المتعلقة بكل مشروب موزعة على عدة شروط. أعد هيكلة هذه الشيفرة لتستخدم عبارة `if` واحدة بدلًا من ثلاثة شروط `? :`.

<Sandpack>

```js
function Drink({ name }) {
  return (
    <section>
      <h1>{name}</h1>
      <dl>
        <dt>Part of plant</dt>
        <dd>{name === 'tea' ? 'leaf' : 'bean'}</dd>
        <dt>Caffeine content</dt>
        <dd>{name === 'tea' ? '15–70 mg/cup' : '80–185 mg/cup'}</dd>
        <dt>Age</dt>
        <dd>{name === 'tea' ? '4,000+ years' : '1,000+ years'}</dd>
      </dl>
    </section>
  );
}

export default function DrinkList() {
  return (
    <div>
      <Drink name="tea" />
      <Drink name="coffee" />
    </div>
  );
}
```

</Sandpack>

بعد أن تعيد هيكلة الشيفرة لاستخدام `if`، هل لديك أفكار أخرى لتبسيطها؟

<Solution>

هناك طرق متعددة لفعل ذلك، لكن إليك نقطة بداية:

<Sandpack>

```js
function Drink({ name }) {
  let part, caffeine, age;
  if (name === 'tea') {
    part = 'leaf';
    caffeine = '15–70 mg/cup';
    age = '4,000+ years';
  } else if (name === 'coffee') {
    part = 'bean';
    caffeine = '80–185 mg/cup';
    age = '1,000+ years';
  }
  return (
    <section>
      <h1>{name}</h1>
      <dl>
        <dt>Part of plant</dt>
        <dd>{part}</dd>
        <dt>Caffeine content</dt>
        <dd>{caffeine}</dd>
        <dt>Age</dt>
        <dd>{age}</dd>
      </dl>
    </section>
  );
}

export default function DrinkList() {
  return (
    <div>
      <Drink name="tea" />
      <Drink name="coffee" />
    </div>
  );
}
```

</Sandpack>

هنا جُمعت المعلومات المتعلقة بكل مشروب معًا بدلًا من توزيعها على عدة شروط. وهذا يسهّل إضافة مزيد من المشروبات في المستقبل.

وهناك حل آخر، وهو إزالة الشرط تمامًا بنقل المعلومات إلى كائنات (object):

<Sandpack>

```js
const drinks = {
  tea: {
    part: 'leaf',
    caffeine: '15–70 mg/cup',
    age: '4,000+ years'
  },
  coffee: {
    part: 'bean',
    caffeine: '80–185 mg/cup',
    age: '1,000+ years'
  }
};

function Drink({ name }) {
  const info = drinks[name];
  return (
    <section>
      <h1>{name}</h1>
      <dl>
        <dt>Part of plant</dt>
        <dd>{info.part}</dd>
        <dt>Caffeine content</dt>
        <dd>{info.caffeine}</dd>
        <dt>Age</dt>
        <dd>{info.age}</dd>
      </dl>
    </section>
  );
}

export default function DrinkList() {
  return (
    <div>
      <Drink name="tea" />
      <Drink name="coffee" />
    </div>
  );
}
```

</Sandpack>

</Solution>

</Challenges>
