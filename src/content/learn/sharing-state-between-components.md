---
title: مشاركة الحالة بين الـ components
---

<Intro>

أحيانًا تريد أن تتغير حالة (state) اثنين من الـ components معًا دائمًا. ولتحقيق ذلك، أزل الحالة من كليهما، وانقلها إلى أقرب أب (parent) مشترك بينهما، ثم مرّرها إليهما عبر الـ props. يُعرف هذا بـ *رفع الحالة إلى الأعلى (lifting state up)*، وهو من أكثر الأمور التي ستفعلها شيوعًا عند كتابة شيفرة React.

</Intro>

<YouWillLearn>

- كيف تشارك الحالة بين الـ components برفعها للأعلى
- ما الـ components المتحكَّم بها (controlled) وغير المتحكَّم بها (uncontrolled)

</YouWillLearn>

## رفع الحالة إلى الأعلى بالمثال {/*lifting-state-up-by-example*/}

في هذا المثال، يعرض الـ component الأب (parent) `Accordion` اثنين من الـ components `Panel` منفصلين:

* `Accordion`
  - `Panel`
  - `Panel`

لكل component `Panel` حالة (state) منطقية (boolean) اسمها `isActive` تحدد ما إذا كان محتواه ظاهرًا.

اضغط على زر Show في اللوحتين:

<Sandpack>

```js
import { useState } from 'react';

function Panel({ title, children }) {
  const [isActive, setIsActive] = useState(false);
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={() => setIsActive(true)}>
          Show
        </button>
      )}
    </section>
  );
}

export default function Accordion() {
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel title="About">
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel title="Etymology">
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

</Sandpack>

لاحظ أن الضغط على زر إحدى اللوحتين لا يؤثر في اللوحة الأخرى، فهما مستقلتان.

<DiagramGroup>

<Diagram name="sharing_state_child" height={367} width={477} alt="رسم يوضح شجرة (tree) من ثلاثة components: أب اسمه Accordion وابنان (child) اسمهما Panel. يحتوي كل من الـ components Panel على isActive بالقيمة false.">

في البداية، تكون حالة `isActive` لكل `Panel` هي `false`، فيظهر كلاهما مطويًا

</Diagram>

<Diagram name="sharing_state_child_clicked" height={367} width={480} alt="الرسم نفسه السابق، مع إبراز isActive للـ component الابن Panel الأول للدلالة على نقرة غيّرت قيمته إلى true. ما زال الـ component Panel الثاني يحتوي على القيمة false." >

النقر على زر أي `Panel` سيحدّث حالة `isActive` لذلك `Panel` وحده فقط

</Diagram>

</DiagramGroup>

**لكن لنفترض الآن أنك تريد تغيير ذلك بحيث تكون لوحة واحدة فقط موسّعة في أي لحظة.** وفق هذا التصميم، يجب أن يؤدي توسيع اللوحة الثانية إلى طيّ الأولى. كيف ستفعل ذلك؟

لتنسيق هاتين اللوحتين، عليك «رفع حالتهما إلى الأعلى» (lifting state up) إلى component أب في ثلاث خطوات:

1. **أزل** الحالة من الـ components الأبناء.
2. **مرّر** بيانات مكتوبة مباشرةً في الشيفرة من الأب المشترك.
3. **أضف** الحالة إلى الأب المشترك ومرّرها للأسفل مع معالجات الأحداث (event handler).

سيتيح هذا للـ component `Accordion` تنسيق اللوحتين `Panel` وتوسيع واحدة فقط في كل مرة.

### الخطوة 1: أزل الحالة من الـ components الأبناء {/*step-1-remove-state-from-the-child-components*/}

ستمنح التحكم في `isActive` الخاصة بـ `Panel` إلى الـ component الأب (parent) الخاص به. أي أن الـ component الأب سيمرّر `isActive` إلى `Panel` كـ prop بدلًا من ذلك. ابدأ بـ **إزالة هذا السطر** من الـ component `Panel`:

```js
const [isActive, setIsActive] = useState(false);
```

وبدلًا منه، أضف `isActive` إلى قائمة الـ props الخاصة بـ `Panel`:

```js
function Panel({ title, children, isActive }) {
```

الآن يستطيع الـ component الأب لـ `Panel` أن *يتحكم* في `isActive` عبر [تمريرها للأسفل كـ prop.](/learn/passing-props-to-a-component) وبالمقابل، لم يعد للـ component `Panel` *أي تحكم* في قيمة `isActive`، فالأمر الآن بيد الـ component الأب!

### الخطوة 2: مرّر بيانات مكتوبة مباشرةً في الشيفرة من الأب المشترك {/*step-2-pass-hardcoded-data-from-the-common-parent*/}

لرفع الحالة إلى الأعلى (lifting state up)، عليك تحديد أقرب component أب (parent) مشترك لـ *كل* من الـ components الأبناء (child) التي تريد تنسيقها:

* `Accordion` *(أقرب أب مشترك)*
  - `Panel`
  - `Panel`

في هذا المثال، هو الـ component `Accordion`. وبما أنه فوق اللوحتين ويستطيع التحكم في الـ props الخاصة بهما، فسيصبح «مصدر الحقيقة» لمعرفة أي لوحة نشطة حاليًا. اجعل الـ component `Accordion` يمرّر قيمة `isActive` مكتوبة مباشرةً في الشيفرة (مثل `true`) إلى اللوحتين:

<Sandpack>

```js
import { useState } from 'react';

export default function Accordion() {
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel title="About" isActive={true}>
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel title="Etymology" isActive={true}>
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}

function Panel({ title, children, isActive }) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={() => setIsActive(true)}>
          Show
        </button>
      )}
    </section>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

</Sandpack>

جرّب تعديل قيم `isActive` المكتوبة مباشرةً في الـ component `Accordion` وشاهد النتيجة على الشاشة.

### الخطوة 3: أضف الحالة إلى الأب المشترك {/*step-3-add-state-to-the-common-parent*/}

كثيرًا ما يغيّر رفع الحالة إلى الأعلى (lifting state up) طبيعة ما تخزّنه كحالة (state).

في هذه الحالة، يجب أن تكون لوحة واحدة فقط نشطة في كل مرة. وهذا يعني أن الـ component الأب (parent) المشترك `Accordion` يحتاج إلى تتبّع *أي* لوحة هي النشطة. وبدلًا من قيمة `boolean`، يمكنه استخدام رقم يمثّل فهرس `Panel` النشط كمتغير للحالة (state variable):

```js
const [activeIndex, setActiveIndex] = useState(0);
```

عندما تكون `activeIndex` تساوي `0`، تكون اللوحة الأولى نشطة، وعندما تساوي `1` تكون الثانية.

يجب أن يغيّر النقر على زر «Show» في أي `Panel` الفهرس النشط في `Accordion`. ولا يستطيع `Panel` ضبط حالة `activeIndex` مباشرةً لأنها معرَّفة داخل `Accordion`. يجب أن *يسمح* الـ component `Accordion` صراحةً للـ component `Panel` بتغيير حالته عبر [تمرير معالج حدث (event handler) للأسفل كـ prop](/learn/responding-to-events#passing-event-handlers-as-props):

```js
<>
  <Panel
    isActive={activeIndex === 0}
    onShow={() => setActiveIndex(0)}
  >
    ...
  </Panel>
  <Panel
    isActive={activeIndex === 1}
    onShow={() => setActiveIndex(1)}
  >
    ...
  </Panel>
</>
```

سيستخدم الزر `<button>` داخل `Panel` الآن الـ prop `onShow` كمعالج لحدث النقر:

<Sandpack>

```js
import { useState } from 'react';

export default function Accordion() {
  const [activeIndex, setActiveIndex] = useState(0);
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel
        title="About"
        isActive={activeIndex === 0}
        onShow={() => setActiveIndex(0)}
      >
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel
        title="Etymology"
        isActive={activeIndex === 1}
        onShow={() => setActiveIndex(1)}
      >
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}

function Panel({
  title,
  children,
  isActive,
  onShow
}) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={onShow}>
          Show
        </button>
      )}
    </section>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

</Sandpack>

وبذلك يكتمل رفع الحالة إلى الأعلى! أتاح لك نقل الحالة إلى الـ component الأب المشترك تنسيق اللوحتين. وضمن استخدام الفهرس النشط بدلًا من علامتَي «معروضة» اثنتين أن تكون لوحة واحدة فقط نشطة في أي لحظة. وأتاح تمرير معالج الحدث إلى الابن (child) أن يغيّر الابنُ حالةَ الأب.

<DiagramGroup>

<Diagram name="sharing_state_parent" height={385} width={487} alt="رسم يوضح شجرة (tree) من ثلاثة components: أب اسمه Accordion وابنان اسمهما Panel. يحتوي Accordion على قيمة activeIndex تساوي صفرًا، تتحول إلى قيمة isActive تساوي true تُمرَّر إلى Panel الأول، وقيمة isActive تساوي false تُمرَّر إلى Panel الثاني." >

في البداية، تكون `activeIndex` في `Accordion` تساوي `0`، فيتلقى `Panel` الأول `isActive = true`

</Diagram>

<Diagram name="sharing_state_parent_clicked" height={385} width={521} alt="الرسم نفسه السابق، مع إبراز قيمة activeIndex في الـ component الأب Accordion للدلالة على نقرة غيّرت القيمة إلى واحد. كما يُبرَز التدفق إلى الـ components الأبناء Panel، وتصبح قيمة isActive المُمرَّرة إلى كل ابن عكس ما كانت: false للـ Panel الأول وtrue للثاني." >

عندما تتغير حالة `activeIndex` في `Accordion` إلى `1`، يتلقى `Panel` الثاني `isActive = true` بدلًا من ذلك

</Diagram>

</DiagramGroup>

<DeepDive>

#### الـ components المتحكَّم بها وغير المتحكَّم بها {/*controlled-and-uncontrolled-components*/}

من الشائع وصف الـ component الذي يملك حالة (state) محلية بأنه «غير متحكَّم به» (uncontrolled). فمثلًا، الـ component `Panel` الأصلي الذي يملك متغير الحالة (state variable) `isActive` غير متحكَّم به، لأن أباه (parent) لا يستطيع التأثير في كون اللوحة نشطة أم لا.

وبالمقابل، يمكنك القول إن الـ component «متحكَّم به» (controlled) عندما تُحدَّد المعلومات المهمة فيه بالـ props بدلًا من حالته المحلية. وهذا يتيح للـ component الأب أن يحدد سلوكه بالكامل. فالـ component `Panel` النهائي ذو الـ prop `isActive` متحكَّم به من الـ component `Accordion`.

الـ components غير المتحكَّم بها أسهل في الاستخدام داخل آبائها لأنها تحتاج إلى إعداد أقل. لكنها أقل مرونة عندما تريد تنسيقها معًا. أما الـ components المتحكَّم بها فهي الأكثر مرونة، لكنها تتطلب من الـ components الآباء ضبطها بالكامل عبر الـ props.

عمليًا، «متحكَّم به» و«غير متحكَّم به» ليسا مصطلحين تقنيين صارمين، فكل component يملك عادةً مزيجًا من الحالة المحلية والـ props. ومع ذلك، هذه طريقة مفيدة للحديث عن كيفية تصميم الـ components والإمكانات التي تقدمها.

عند كتابة component، فكّر في المعلومات التي ينبغي أن تكون متحكَّمًا بها (عبر الـ props)، وتلك التي ينبغي أن تكون غير متحكَّم بها (عبر الحالة). ويمكنك دائمًا تغيير رأيك وإعادة الهيكلة لاحقًا.

</DeepDive>

## مصدر حقيقة واحد لكل حالة {/*a-single-source-of-truth-for-each-state*/}

في تطبيق React، سيملك كثير من الـ components حالتها (state) الخاصة. قد «تعيش» بعض الحالات قرب الـ components الورقية، أي الـ components في أسفل الشجرة (tree)، مثل حقول الإدخال. وقد «تعيش» حالات أخرى قرب أعلى التطبيق. فمثلًا، حتى مكتبات الـ routing على جانب العميل (client) تُنفَّذ عادةً بتخزين المسار الحالي في حالة React وتمريره للأسفل عبر الـ props!

**لكل جزء فريد من الحالة، ستختار الـ component الذي «يمتلكه».** يُعرف هذا المبدأ أيضًا بامتلاك ["مصدر حقيقة واحد".](https://en.wikipedia.org/wiki/Single_source_of_truth) لا يعني ذلك أن كل الحالة تعيش في مكان واحد، بل أنه _لكل_ جزء من الحالة يوجد component _محدد_ يحتفظ بتلك المعلومة. فبدلًا من تكرار الحالة المشتركة بين الـ components، *ارفعها للأعلى* إلى أبيها (parent) المشترك، و*مرّرها للأسفل* إلى الأبناء (child) الذين يحتاجون إليها.

سيتغير تطبيقك أثناء عملك عليه. ومن الشائع أن تنقل الحالة للأسفل أو تعيدها للأعلى بينما ما زلت تكتشف أين «يعيش» كل جزء من الحالة. وهذا كله جزء من العملية!

ولترى كيف يبدو ذلك عمليًا مع مزيد من الـ components، اقرأ [التفكير بطريقة React.](/learn/thinking-in-react)

<Recap>

* عندما تريد تنسيق اثنين من الـ components، انقل حالتهما إلى أبيهما المشترك.
* ثم مرّر المعلومات للأسفل عبر الـ props من أبيهما المشترك.
* وأخيرًا، مرّر معالجات الأحداث (event handler) للأسفل ليتمكن الأبناء من تغيير حالة الأب.
* من المفيد اعتبار الـ components «متحكَّمًا بها» (controlled)، أي تحدّدها الـ props، أو «غير متحكَّم بها» (uncontrolled)، أي تحدّدها الحالة.

</Recap>

<Challenges>

#### حقول إدخال متزامنة {/*synced-inputs*/}

حقلا الإدخال هذان مستقلان. اجعلهما متزامنين: تعديل أحد الحقلين يجب أن يحدّث الحقل الآخر بالنص نفسه، والعكس صحيح.

<Hint>

ستحتاج إلى رفع حالتهما (state) للأعلى إلى الـ component الأب (parent).

</Hint>

<Sandpack>

```js
import { useState } from 'react';

export default function SyncedInputs() {
  return (
    <>
      <Input label="First input" />
      <Input label="Second input" />
    </>
  );
}

function Input({ label }) {
  const [text, setText] = useState('');

  function handleChange(e) {
    setText(e.target.value);
  }

  return (
    <label>
      {label}
      {' '}
      <input
        value={text}
        onChange={handleChange}
      />
    </label>
  );
}
```

```css
input { margin: 5px; }
label { display: block; }
```

</Sandpack>

<Solution>

انقل متغير الحالة (state variable) `text` إلى الـ component الأب مع المعالج `handleChange`. ثم مرّرهما كـ props إلى الـ components `Input` كليهما. سيبقيهما هذا متزامنين.

<Sandpack>

```js
import { useState } from 'react';

export default function SyncedInputs() {
  const [text, setText] = useState('');

  function handleChange(e) {
    setText(e.target.value);
  }

  return (
    <>
      <Input
        label="First input"
        value={text}
        onChange={handleChange}
      />
      <Input
        label="Second input"
        value={text}
        onChange={handleChange}
      />
    </>
  );
}

function Input({ label, value, onChange }) {
  return (
    <label>
      {label}
      {' '}
      <input
        value={value}
        onChange={onChange}
      />
    </label>
  );
}
```

```css
input { margin: 5px; }
label { display: block; }
```

</Sandpack>

</Solution>

#### تصفية قائمة {/*filtering-a-list*/}

في هذا المثال، يملك `SearchBar` حالة (state) `query` خاصة به تتحكم في حقل النص. ويعرض الـ component الأب (parent) `FilterableList` قائمة `List` من العناصر، لكنه لا يأخذ استعلام البحث في الاعتبار.

استخدم الدالة `filterItems(foods, query)` لتصفية القائمة وفق استعلام البحث. ولاختبار تغييراتك، تحقق من أن كتابة "s" في حقل الإدخال تصفّي القائمة إلى "Sushi" و"Shish kebab" و"Dim sum".

لاحظ أن `filterItems` منفَّذة ومستوردة مسبقًا، فلا تحتاج إلى كتابتها بنفسك!

<Hint>

ستحتاج إلى إزالة حالة `query` والمعالج `handleChange` من `SearchBar`، ونقلهما إلى `FilterableList`. ثم مرّرهما إلى `SearchBar` كـ props باسمَي `query` و`onChange`.

</Hint>

<Sandpack>

```js
import { useState } from 'react';
import { foods, filterItems } from './data.js';

export default function FilterableList() {
  return (
    <>
      <SearchBar />
      <hr />
      <List items={foods} />
    </>
  );
}

function SearchBar() {
  const [query, setQuery] = useState('');

  function handleChange(e) {
    setQuery(e.target.value);
  }

  return (
    <label>
      Search:{' '}
      <input
        value={query}
        onChange={handleChange}
      />
    </label>
  );
}

function List({ items }) {
  return (
    <table>
      <tbody>
        {items.map(food => (
          <tr key={food.id}>
            <td>{food.name}</td>
            <td>{food.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

```js src/data.js
export function filterItems(items, query) {
  query = query.toLowerCase();
  return items.filter(item =>
    item.name.split(' ').some(word =>
      word.toLowerCase().startsWith(query)
    )
  );
}

export const foods = [{
  id: 0,
  name: 'Sushi',
  description: 'Sushi is a traditional Japanese dish of prepared vinegared rice'
}, {
  id: 1,
  name: 'Dal',
  description: 'The most common way of preparing dal is in the form of a soup to which onions, tomatoes and various spices may be added'
}, {
  id: 2,
  name: 'Pierogi',
  description: 'Pierogi are filled dumplings made by wrapping unleavened dough around a savoury or sweet filling and cooking in boiling water'
}, {
  id: 3,
  name: 'Shish kebab',
  description: 'Shish kebab is a popular meal of skewered and grilled cubes of meat.'
}, {
  id: 4,
  name: 'Dim sum',
  description: 'Dim sum is a large range of small dishes that Cantonese people traditionally enjoy in restaurants for breakfast and lunch'
}];
```

</Sandpack>

<Solution>

ارفع حالة `query` للأعلى إلى الـ component `FilterableList`. استدعِ `filterItems(foods, query)` للحصول على القائمة المصفّاة ومرّرها إلى `List`. الآن ينعكس تغيير حقل الاستعلام على القائمة:

<Sandpack>

```js
import { useState } from 'react';
import { foods, filterItems } from './data.js';

export default function FilterableList() {
  const [query, setQuery] = useState('');
  const results = filterItems(foods, query);

  function handleChange(e) {
    setQuery(e.target.value);
  }

  return (
    <>
      <SearchBar
        query={query}
        onChange={handleChange}
      />
      <hr />
      <List items={results} />
    </>
  );
}

function SearchBar({ query, onChange }) {
  return (
    <label>
      Search:{' '}
      <input
        value={query}
        onChange={onChange}
      />
    </label>
  );
}

function List({ items }) {
  return (
    <table>
      <tbody>
        {items.map(food => (
          <tr key={food.id}>
            <td>{food.name}</td>
            <td>{food.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

```js src/data.js
export function filterItems(items, query) {
  query = query.toLowerCase();
  return items.filter(item =>
    item.name.split(' ').some(word =>
      word.toLowerCase().startsWith(query)
    )
  );
}

export const foods = [{
  id: 0,
  name: 'Sushi',
  description: 'Sushi is a traditional Japanese dish of prepared vinegared rice'
}, {
  id: 1,
  name: 'Dal',
  description: 'The most common way of preparing dal is in the form of a soup to which onions, tomatoes and various spices may be added'
}, {
  id: 2,
  name: 'Pierogi',
  description: 'Pierogi are filled dumplings made by wrapping unleavened dough around a savoury or sweet filling and cooking in boiling water'
}, {
  id: 3,
  name: 'Shish kebab',
  description: 'Shish kebab is a popular meal of skewered and grilled cubes of meat.'
}, {
  id: 4,
  name: 'Dim sum',
  description: 'Dim sum is a large range of small dishes that Cantonese people traditionally enjoy in restaurants for breakfast and lunch'
}];
```

</Sandpack>

</Solution>

</Challenges>
