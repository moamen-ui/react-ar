---
title: التفكير بطريقة React
---

<Intro>

يمكن أن يغيّر React طريقة تفكيرك في التصاميم التي تنظر إليها والتطبيقات التي تبنيها. عندما تبني واجهة مستخدم باستخدام React، ستقسّمها أولًا إلى أجزاء تسمى *components*. ثم ستصف الحالات (state) المرئية المختلفة لكل component لديك. وأخيرًا، ستربط الـ components معًا بحيث تتدفق البيانات عبرها. في هذا الدرس، سنرشدك خلال عملية التفكير في بناء جدول بيانات منتجات قابل للبحث باستخدام React.

</Intro>

## ابدأ بالنموذج التصميمي {/*start-with-the-mockup*/}

تخيّل أن لديك بالفعل JSON API ونموذجًا تصميميًا (mockup) من أحد المصممين.

يُرجع الـ JSON API بيانات تبدو هكذا:

```json
[
  { category: "Fruits", price: "$1", stocked: true, name: "Apple" },
  { category: "Fruits", price: "$1", stocked: true, name: "Dragonfruit" },
  { category: "Fruits", price: "$2", stocked: false, name: "Passionfruit" },
  { category: "Vegetables", price: "$2", stocked: true, name: "Spinach" },
  { category: "Vegetables", price: "$4", stocked: false, name: "Pumpkin" },
  { category: "Vegetables", price: "$1", stocked: true, name: "Peas" }
]
```

ويبدو النموذج التصميمي هكذا:

<img src="/images/docs/s_thinking-in-react_ui.png" width="300" style={{margin: '0 auto'}} />

لتنفيذ واجهة مستخدم في React، ستتبع عادةً الخطوات الخمس نفسها.

## الخطوة 1: قسّم الواجهة إلى تسلسل هرمي من الـ components {/*step-1-break-the-ui-into-a-component-hierarchy*/}

ابدأ برسم مربعات حول كل component وكل component فرعي في النموذج التصميمي وتسميتها. وإذا كنت تعمل مع مصمم، فربما يكون قد سمّى هذه الـ components بالفعل في أداة التصميم التي يستخدمها. اسأله!

بحسب خلفيتك، يمكنك التفكير في تقسيم التصميم إلى components بطرق مختلفة:

* **البرمجة**: استخدم الأساليب نفسها التي تقرر بها ما إذا كان عليك إنشاء دالة (function) أو كائن (object) جديد. أحد هذه الأساليب هو [فصل الاهتمامات (separation of concerns)](https://en.wikipedia.org/wiki/Separation_of_concerns)، أي أن الـ component ينبغي في الوضع المثالي أن يهتم بشيء واحد فقط. وإذا كبر، فينبغي تقسيمه إلى components فرعية أصغر.
* **CSS**: فكّر فيما ستنشئ له محددات أصناف (class selectors). (لكن الـ components أقل تفصيلًا بعض الشيء.)
* **التصميم**: فكّر في كيفية تنظيمك لطبقات التصميم.

إذا كانت بيانات JSON لديك منظّمة جيدًا، فستجد غالبًا أنها تتوافق طبيعيًا مع بنية الـ components في واجهتك. ذلك لأن واجهة المستخدم ونماذج البيانات لها غالبًا بنية المعلومات نفسها، أي الشكل نفسه. قسّم واجهتك إلى components، بحيث يطابق كل component جزءًا واحدًا من نموذج بياناتك.

توجد خمسة components في هذه الشاشة:

<FullWidth>

<CodeDiagram flip>

<img src="/images/docs/s_thinking-in-react_ui_outline.png" width="500" style={{margin: '0 auto'}} />

1. `FilterableProductTable` (الرمادي) يحتوي على التطبيق كله.
2. `SearchBar` (الأزرق) يتلقى مدخلات المستخدم.
3. `ProductTable` (البنفسجي الفاتح) يعرض القائمة ويصفّيها وفقًا لمدخلات المستخدم.
4. `ProductCategoryRow` (الأخضر) يعرض عنوانًا لكل فئة.
5. `ProductRow`	(الأصفر) يعرض صفًا لكل منتج.

</CodeDiagram>

</FullWidth>

إذا نظرت إلى `ProductTable` (البنفسجي الفاتح)، فسترى أن رأس الجدول (الذي يحتوي على التسميتين "Name" و"Price") ليس component مستقلًا. هذه مسألة تفضيل، ويمكنك اختيار أي من الطريقتين. في هذا المثال، هو جزء من `ProductTable` لأنه يظهر داخل قائمة `ProductTable`. لكن إذا ازداد هذا الرأس تعقيدًا (كأن تضيف الفرز)، فيمكنك نقله إلى component `ProductTableHeader` خاص به.

الآن بعد أن حددت الـ components في النموذج التصميمي، رتّبها في تسلسل هرمي. الـ components التي تظهر داخل component آخر في النموذج التصميمي ينبغي أن تظهر كأبناء (child) له في التسلسل الهرمي:

* `FilterableProductTable`
    * `SearchBar`
    * `ProductTable`
        * `ProductCategoryRow`
        * `ProductRow`

## الخطوة 2: ابنِ نسخة ثابتة باستخدام React {/*step-2-build-a-static-version-in-react*/}

الآن بعد أن أصبح لديك تسلسل الـ components الهرمي، حان الوقت لتنفيذ تطبيقك. أبسط نهج هو بناء نسخة تعرض الواجهة من نموذج بياناتك دون إضافة أي تفاعلية... حتى الآن! غالبًا ما يكون من الأسهل بناء النسخة الثابتة أولًا ثم إضافة التفاعلية لاحقًا. يتطلب بناء نسخة ثابتة الكثير من الكتابة ولا يتطلب تفكيرًا، أما إضافة التفاعلية فتتطلب الكثير من التفكير والقليل من الكتابة.

لبناء نسخة ثابتة من تطبيقك تعرض نموذج بياناتك، ستحتاج إلى بناء [components](/learn/your-first-component) تعيد استخدام components أخرى وتمرّر البيانات باستخدام [الـ props.](/learn/passing-props-to-a-component) الـ props طريقة لتمرير البيانات من الأب (parent) إلى الابن (child). (إذا كنت على دراية بمفهوم [الحالة (state)](/learn/state-a-components-memory)، فلا تستخدم الحالة إطلاقًا لبناء هذه النسخة الثابتة. الحالة مخصصة للتفاعلية فقط، أي للبيانات التي تتغير بمرور الوقت. وبما أن هذه نسخة ثابتة من التطبيق، فلست بحاجة إليها.)

يمكنك البناء إما "من الأعلى إلى الأسفل" بأن تبدأ ببناء الـ components الأعلى في التسلسل الهرمي (مثل `FilterableProductTable`)، أو "من الأسفل إلى الأعلى" بأن تعمل بدءًا من الـ components الأدنى (مثل `ProductRow`). في الأمثلة البسيطة، يكون الانتقال من الأعلى إلى الأسفل أسهل عادةً، وفي المشاريع الكبيرة يكون الانتقال من الأسفل إلى الأعلى أسهل.

<Sandpack>

```jsx src/App.js
function ProductCategoryRow({ category }) {
  return (
    <tr>
      <th colSpan="2">
        {category}
      </th>
    </tr>
  );
}

function ProductRow({ product }) {
  const name = product.stocked ? product.name :
    <span style={{ color: 'red' }}>
      {product.name}
    </span>;

  return (
    <tr>
      <td>{name}</td>
      <td>{product.price}</td>
    </tr>
  );
}

function ProductTable({ products }) {
  const rows = [];
  let lastCategory = null;

  products.forEach((product) => {
    if (product.category !== lastCategory) {
      rows.push(
        <ProductCategoryRow
          category={product.category}
          key={product.category} />
      );
    }
    rows.push(
      <ProductRow
        product={product}
        key={product.name} />
    );
    lastCategory = product.category;
  });

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function SearchBar() {
  return (
    <form>
      <input type="text" placeholder="Search..." />
      <label>
        <input type="checkbox" />
        {' '}
        Only show products in stock
      </label>
    </form>
  );
}

function FilterableProductTable({ products }) {
  return (
    <div>
      <SearchBar />
      <ProductTable products={products} />
    </div>
  );
}

const PRODUCTS = [
  {category: "Fruits", price: "$1", stocked: true, name: "Apple"},
  {category: "Fruits", price: "$1", stocked: true, name: "Dragonfruit"},
  {category: "Fruits", price: "$2", stocked: false, name: "Passionfruit"},
  {category: "Vegetables", price: "$2", stocked: true, name: "Spinach"},
  {category: "Vegetables", price: "$4", stocked: false, name: "Pumpkin"},
  {category: "Vegetables", price: "$1", stocked: true, name: "Peas"}
];

export default function App() {
  return <FilterableProductTable products={PRODUCTS} />;
}
```

```css
body {
  padding: 5px
}
label {
  display: block;
  margin-top: 5px;
  margin-bottom: 5px;
}
th {
  padding-top: 10px;
}
td {
  padding: 2px;
  padding-right: 40px;
}
```

</Sandpack>

(إذا بدت لك هذه الشيفرة صعبة، فاطّلع على [البداية السريعة](/learn/) أولًا!)

بعد بناء الـ components، ستكون لديك مكتبة من الـ components القابلة لإعادة الاستخدام التي تعرض نموذج بياناتك. ولأن هذا تطبيق ثابت، فلن تُرجع الـ components سوى JSX. سيأخذ الـ component الموجود في أعلى التسلسل الهرمي (`FilterableProductTable`) نموذج بياناتك كـ prop. يسمى هذا _تدفق البيانات في اتجاه واحد (one-way data flow)_ لأن البيانات تتدفق نزولًا من الـ component الموجود في المستوى الأعلى إلى الـ components الموجودة في أسفل الشجرة (tree).

<Pitfall>

في هذه المرحلة، ينبغي ألا تستخدم أي قيم حالة. فهذا للخطوة التالية!

</Pitfall>

## الخطوة 3: اعثر على التمثيل الأدنى والكامل لحالة الواجهة {/*step-3-find-the-minimal-but-complete-representation-of-ui-state*/}

لجعل الواجهة تفاعلية، تحتاج إلى السماح للمستخدمين بتغيير نموذج البيانات الأساسي. ستستخدم *الحالة (state)* لذلك.

فكّر في الحالة على أنها أصغر مجموعة من البيانات المتغيرة التي يحتاج تطبيقك إلى تذكّرها. أهم مبدأ في تنظيم الحالة هو إبقاؤها [بلا تكرار (DRY: Don't Repeat Yourself).](https://en.wikipedia.org/wiki/Don%27t_repeat_yourself) حدّد أصغر تمثيل ممكن للحالة التي يحتاج إليها تطبيقك، واحسب كل ما عداها عند الطلب. على سبيل المثال، إذا كنت تبني قائمة تسوق، فيمكنك تخزين العناصر كمصفوفة (array) في الحالة. وإذا أردت أيضًا عرض عدد العناصر في القائمة، فلا تخزّن العدد كقيمة حالة أخرى، بل اقرأ طول المصفوفة.

فكّر الآن في كل أجزاء البيانات في هذا التطبيق:

1. قائمة المنتجات الأصلية
2. نص البحث الذي أدخله المستخدم
3. قيمة مربع الاختيار
4. قائمة المنتجات المصفّاة

أي هذه الأجزاء حالة؟ حدّد ما ليس كذلك:

* هل **يبقى دون تغيير** بمرور الوقت؟ إذن فهو ليس حالة.
* هل **يُمرَّر من component أب (parent)** عبر الـ props؟ إذن فهو ليس حالة.
* **هل يمكنك حسابه** بناءً على حالة أو props موجودة في الـ component لديك؟ إذن فهو ليس حالة *قطعًا*!

وما يتبقى فهو على الأرجح حالة.

لنستعرضها واحدًا تلو الآخر مجددًا:

1. قائمة المنتجات الأصلية **تُمرَّر كـ props، لذا فهي ليست حالة.**
2. يبدو أن نص البحث حالة لأنه يتغير بمرور الوقت ولا يمكن حسابه من أي شيء.
3. يبدو أن قيمة مربع الاختيار حالة لأنها تتغير بمرور الوقت ولا يمكن حسابها من أي شيء.
4. قائمة المنتجات المصفّاة **ليست حالة لأنه يمكن حسابها** بأخذ قائمة المنتجات الأصلية وتصفيتها وفقًا لنص البحث وقيمة مربع الاختيار.

هذا يعني أن نص البحث وقيمة مربع الاختيار هما الحالة الوحيدة هنا! أحسنت!

<DeepDive>

#### الـ props مقابل الحالة {/*props-vs-state*/}

هناك نوعان من بيانات "النموذج" في React: الـ props والحالة (state). وهما مختلفان جدًا:

* [**الـ props** تشبه الوسائط (argument) التي تمرّرها](/learn/passing-props-to-a-component) إلى دالة (function). فهي تتيح لـ component أب (parent) تمرير البيانات إلى component ابن (child) وتخصيص مظهره. على سبيل المثال، يمكن لـ `Form` تمرير الـ prop `color` إلى `Button`.
* [**الحالة** تشبه ذاكرة الـ component.](/learn/state-a-components-memory) فهي تتيح للـ component تتبّع بعض المعلومات وتغييرها استجابةً للتفاعلات. على سبيل المثال، قد يتتبّع `Button` حالة `isHovered`.

الـ props والحالة مختلفتان، لكنهما تعملان معًا. غالبًا ما يحتفظ الـ component الأب ببعض المعلومات في الحالة (ليتمكن من تغييرها)، و*يمرّرها* إلى الـ components الأبناء كـ props لها. لا بأس إن ظل الفرق غير واضح لك بعد القراءة الأولى. يحتاج ترسيخه إلى بعض الممارسة!

</DeepDive>

## الخطوة 4: حدّد أين ينبغي أن توجد حالتك {/*step-4-identify-where-your-state-should-live*/}

بعد تحديد الحد الأدنى من بيانات الحالة (state) في تطبيقك، تحتاج إلى تحديد الـ component المسؤول عن تغيير هذه الحالة، أي الذي *يملك* الحالة. تذكّر أن React يستخدم تدفق البيانات في اتجاه واحد، فيمرّر البيانات نزولًا في التسلسل الهرمي من الـ component الأب (parent) إلى الـ component الابن (child). قد لا يتضح لك فورًا أي component ينبغي أن يملك أي حالة. وقد يكون هذا صعبًا إذا كان المفهوم جديدًا عليك، لكن يمكنك معرفة ذلك باتباع هذه الخطوات!

لكل جزء من الحالة في تطبيقك:

1. حدّد *كل* component يعرض شيئًا بناءً على تلك الحالة.
2. اعثر على أقرب component أب مشترك بينها، أي component يقع فوقها جميعًا في التسلسل الهرمي.
3. قرّر أين ينبغي أن توجد الحالة:
    1. يمكنك غالبًا وضع الحالة مباشرةً في الأب المشترك بينها.
    2. يمكنك أيضًا وضع الحالة في component يقع فوق الأب المشترك بينها.
    3. إذا لم تجد component يكون من المنطقي أن يملك الحالة، فأنشئ component جديدًا لغرض حفظ الحالة فقط، وأضفه في مكان ما من التسلسل الهرمي فوق الـ component الأب المشترك.

في الخطوة السابقة، وجدت جزأين من الحالة في هذا التطبيق: نص البحث المُدخل، وقيمة مربع الاختيار. وهما يظهران معًا دائمًا في هذا المثال، لذا من المنطقي وضعهما في المكان نفسه.

لنطبّق الآن استراتيجيتنا عليهما:

1. **حدّد الـ components التي تستخدم الحالة:**
    * يحتاج `ProductTable` إلى تصفية قائمة المنتجات بناءً على تلك الحالة (نص البحث وقيمة مربع الاختيار).
    * يحتاج `SearchBar` إلى عرض تلك الحالة (نص البحث وقيمة مربع الاختيار).
2. **اعثر على الأب المشترك بينهما:** أول component أب يشترك فيه كلا الـ components هو `FilterableProductTable`.
3. **قرّر أين توجد الحالة**: سنحتفظ بنص التصفية وقيمة مربع الاختيار في `FilterableProductTable`.

إذن ستوجد قيم الحالة في `FilterableProductTable`.

أضف الحالة إلى الـ component باستخدام [الـ Hook `useState()`.](/reference/react/useState) الـ Hooks دوال (function) خاصة تتيح لك "الارتباط" بـ React. أضف متغيرَي حالة (state variable) في أعلى `FilterableProductTable` وحدّد حالتهما الأولية:

```js
function FilterableProductTable({ products }) {
  const [filterText, setFilterText] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
```

ثم مرّر `filterText` و`inStockOnly` إلى `ProductTable` و`SearchBar` كـ props:

```js
<div>
  <SearchBar
    filterText={filterText}
    inStockOnly={inStockOnly} />
  <ProductTable
    products={products}
    filterText={filterText}
    inStockOnly={inStockOnly} />
</div>
```

يمكنك أن تبدأ برؤية كيف سيتصرف تطبيقك. غيّر القيمة الأولية لـ `filterText` من `useState('')` إلى `useState('fruit')` في شيفرة الـ sandbox أدناه. سترى أن كلًا من نص البحث المُدخل والجدول يتحدّثان:

<Sandpack>

```jsx src/App.js
import { useState } from 'react';

function FilterableProductTable({ products }) {
  const [filterText, setFilterText] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  return (
    <div>
      <SearchBar
        filterText={filterText}
        inStockOnly={inStockOnly} />
      <ProductTable
        products={products}
        filterText={filterText}
        inStockOnly={inStockOnly} />
    </div>
  );
}

function ProductCategoryRow({ category }) {
  return (
    <tr>
      <th colSpan="2">
        {category}
      </th>
    </tr>
  );
}

function ProductRow({ product }) {
  const name = product.stocked ? product.name :
    <span style={{ color: 'red' }}>
      {product.name}
    </span>;

  return (
    <tr>
      <td>{name}</td>
      <td>{product.price}</td>
    </tr>
  );
}

function ProductTable({ products, filterText, inStockOnly }) {
  const rows = [];
  let lastCategory = null;

  products.forEach((product) => {
    if (
      product.name.toLowerCase().indexOf(
        filterText.toLowerCase()
      ) === -1
    ) {
      return;
    }
    if (inStockOnly && !product.stocked) {
      return;
    }
    if (product.category !== lastCategory) {
      rows.push(
        <ProductCategoryRow
          category={product.category}
          key={product.category} />
      );
    }
    rows.push(
      <ProductRow
        product={product}
        key={product.name} />
    );
    lastCategory = product.category;
  });

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function SearchBar({ filterText, inStockOnly }) {
  return (
    <form>
      <input
        type="text"
        value={filterText}
        placeholder="Search..."/>
      <label>
        <input
          type="checkbox"
          checked={inStockOnly} />
        {' '}
        Only show products in stock
      </label>
    </form>
  );
}

const PRODUCTS = [
  {category: "Fruits", price: "$1", stocked: true, name: "Apple"},
  {category: "Fruits", price: "$1", stocked: true, name: "Dragonfruit"},
  {category: "Fruits", price: "$2", stocked: false, name: "Passionfruit"},
  {category: "Vegetables", price: "$2", stocked: true, name: "Spinach"},
  {category: "Vegetables", price: "$4", stocked: false, name: "Pumpkin"},
  {category: "Vegetables", price: "$1", stocked: true, name: "Peas"}
];

export default function App() {
  return <FilterableProductTable products={PRODUCTS} />;
}
```

```css
body {
  padding: 5px
}
label {
  display: block;
  margin-top: 5px;
  margin-bottom: 5px;
}
th {
  padding-top: 5px;
}
td {
  padding: 2px;
}
```

</Sandpack>

لاحظ أن تعديل النموذج لا يعمل بعد. هناك خطأ في وحدة التحكم (console) في الـ sandbox أعلاه يوضح السبب:

<ConsoleBlock level="error">

You provided a \`value\` prop to a form field without an \`onChange\` handler. This will render a read-only field.

</ConsoleBlock>

في الـ sandbox أعلاه، يقرأ `ProductTable` و`SearchBar` الـ props `filterText` و`inStockOnly` لعرض الجدول وحقل الإدخال ومربع الاختيار. على سبيل المثال، إليك كيف يملأ `SearchBar` قيمة حقل الإدخال:

```js {1,6}
function SearchBar({ filterText, inStockOnly }) {
  return (
    <form>
      <input
        type="text"
        value={filterText}
        placeholder="Search..."/>
```

لكنك لم تضف بعد أي شيفرة للاستجابة لأفعال المستخدم مثل الكتابة. ستكون هذه خطوتك الأخيرة.


## الخطوة 5: أضف تدفق البيانات العكسي {/*step-5-add-inverse-data-flow*/}

يُعرض تطبيقك حاليًا بشكل صحيح، وتتدفق الـ props والحالة (state) نزولًا في التسلسل الهرمي. لكن لتغيير الحالة وفقًا لمدخلات المستخدم، ستحتاج إلى دعم تدفق البيانات في الاتجاه الآخر: تحتاج الـ components الخاصة بالنموذج، الواقعة في عمق التسلسل الهرمي إلى تحديث الحالة في `FilterableProductTable`.

يجعل React تدفق البيانات هذا صريحًا، لكنه يتطلب كتابة أكثر قليلًا من ربط البيانات ثنائي الاتجاه (two-way data binding). إذا حاولت الكتابة أو تحديد المربع في المثال أعلاه، فسترى أن React يتجاهل مدخلاتك. وهذا مقصود. فعندما كتبت `<input value={filterText} />`، جعلت الـ prop `value` للعنصر `input` مساويًا دائمًا للحالة `filterText` الممرّرة من `FilterableProductTable`. وبما أن الحالة `filterText` لا تُضبط أبدًا، فإن حقل الإدخال لا يتغير أبدًا.

تريد أنه كلما غيّر المستخدم مدخلات النموذج، تتحدّث الحالة لتعكس تلك التغييرات. الحالة مملوكة لـ `FilterableProductTable`، لذا فهو وحده من يمكنه استدعاء `setFilterText` و`setInStockOnly`. وللسماح لـ `SearchBar` بتحديث حالة `FilterableProductTable`، عليك تمرير هاتين الدالتين (function) إلى `SearchBar`:

```js {2,3,10,11}
function FilterableProductTable({ products }) {
  const [filterText, setFilterText] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  return (
    <div>
      <SearchBar
        filterText={filterText}
        inStockOnly={inStockOnly}
        onFilterTextChange={setFilterText}
        onInStockOnlyChange={setInStockOnly} />
```

داخل `SearchBar`، ستضيف معالجات الأحداث (event handler) `onChange` وتضبط حالة الأب (parent) منها:

```js {4,5,13,19}
function SearchBar({
  filterText,
  inStockOnly,
  onFilterTextChange,
  onInStockOnlyChange
}) {
  return (
    <form>
      <input
        type="text"
        value={filterText}
        placeholder="Search..."
        onChange={(e) => onFilterTextChange(e.target.value)}
      />
      <label>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => onInStockOnlyChange(e.target.checked)}
```

الآن يعمل التطبيق بالكامل!

<Sandpack>

```jsx src/App.js
import { useState } from 'react';

function FilterableProductTable({ products }) {
  const [filterText, setFilterText] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  return (
    <div>
      <SearchBar
        filterText={filterText}
        inStockOnly={inStockOnly}
        onFilterTextChange={setFilterText}
        onInStockOnlyChange={setInStockOnly} />
      <ProductTable
        products={products}
        filterText={filterText}
        inStockOnly={inStockOnly} />
    </div>
  );
}

function ProductCategoryRow({ category }) {
  return (
    <tr>
      <th colSpan="2">
        {category}
      </th>
    </tr>
  );
}

function ProductRow({ product }) {
  const name = product.stocked ? product.name :
    <span style={{ color: 'red' }}>
      {product.name}
    </span>;

  return (
    <tr>
      <td>{name}</td>
      <td>{product.price}</td>
    </tr>
  );
}

function ProductTable({ products, filterText, inStockOnly }) {
  const rows = [];
  let lastCategory = null;

  products.forEach((product) => {
    if (
      product.name.toLowerCase().indexOf(
        filterText.toLowerCase()
      ) === -1
    ) {
      return;
    }
    if (inStockOnly && !product.stocked) {
      return;
    }
    if (product.category !== lastCategory) {
      rows.push(
        <ProductCategoryRow
          category={product.category}
          key={product.category} />
      );
    }
    rows.push(
      <ProductRow
        product={product}
        key={product.name} />
    );
    lastCategory = product.category;
  });

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function SearchBar({
  filterText,
  inStockOnly,
  onFilterTextChange,
  onInStockOnlyChange
}) {
  return (
    <form>
      <input
        type="text"
        value={filterText} placeholder="Search..."
        onChange={(e) => onFilterTextChange(e.target.value)} />
      <label>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => onInStockOnlyChange(e.target.checked)} />
        {' '}
        Only show products in stock
      </label>
    </form>
  );
}

const PRODUCTS = [
  {category: "Fruits", price: "$1", stocked: true, name: "Apple"},
  {category: "Fruits", price: "$1", stocked: true, name: "Dragonfruit"},
  {category: "Fruits", price: "$2", stocked: false, name: "Passionfruit"},
  {category: "Vegetables", price: "$2", stocked: true, name: "Spinach"},
  {category: "Vegetables", price: "$4", stocked: false, name: "Pumpkin"},
  {category: "Vegetables", price: "$1", stocked: true, name: "Peas"}
];

export default function App() {
  return <FilterableProductTable products={PRODUCTS} />;
}
```

```css
body {
  padding: 5px
}
label {
  display: block;
  margin-top: 5px;
  margin-bottom: 5px;
}
th {
  padding: 4px;
}
td {
  padding: 2px;
}
```

</Sandpack>

يمكنك تعلّم كل شيء عن معالجة الأحداث (event) وتحديث الحالة في قسم [إضافة التفاعلية](/learn/adding-interactivity).

## إلى أين تتجه من هنا {/*where-to-go-from-here*/}

كانت هذه مقدمة موجزة جدًا عن كيفية التفكير في بناء الـ components والتطبيقات باستخدام React. يمكنك [بدء مشروع React](/learn/installation) الآن أو [التعمق أكثر في كل الصياغة](/learn/describing-the-ui) المستخدمة في هذا الدرس.
