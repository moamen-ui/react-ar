---
title: وصف واجهة المستخدم
---

<Intro>

React مكتبة JavaScript لعرض واجهات المستخدم (UI). تُبنى واجهة المستخدم من وحدات صغيرة مثل الأزرار والنصوص والصور. ويتيح لك React جمعها في *components* قابلة لإعادة الاستخدام والتداخل. من مواقع الويب إلى تطبيقات الهاتف، يمكن تقسيم كل ما يظهر على الشاشة إلى components. ستتعلم في هذا الفصل إنشاء الـ components في React وتخصيصها وعرضها شرطيًا.

</Intro>

<YouWillLearn isChapter={true}>

* [كيفية كتابة أول component لك في React](/learn/your-first-component)
* [متى وكيف تنشئ ملفات متعددة الـ components](/learn/importing-and-exporting-components)
* [كيفية إضافة الترميز (markup) إلى JavaScript باستخدام JSX](/learn/writing-markup-with-jsx)
* [كيفية استخدام الأقواس المعقوفة في JSX للوصول إلى إمكانات JavaScript من الـ components](/learn/javascript-in-jsx-with-curly-braces)
* [كيفية ضبط الـ components باستخدام الـ props](/learn/passing-props-to-a-component)
* [كيفية عرض الـ components شرطيًا](/learn/conditional-rendering)
* [كيفية عرض عدة components في الوقت نفسه](/learn/rendering-lists)
* [كيفية تجنّب الأخطاء المربكة بالحفاظ على نقاء الـ components](/learn/keeping-components-pure)
* [لماذا يفيدك فهم واجهتك كأشجار (tree)](/learn/understanding-your-ui-as-a-tree)

</YouWillLearn>

## الـ component الأول {/*your-first-component*/}

تُبنى تطبيقات React من قطع معزولة من واجهة المستخدم تسمى *components*. الـ component في React هو دالة (function) JavaScript يمكنك أن تضيف إليها الترميز (markup). قد تكون الـ components صغيرة كزر، أو كبيرة كصفحة كاملة. إليك component اسمه `Gallery` يعرض ثلاثة components `Profile`:

<Sandpack>

```js
function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/MK3eW3As.jpg"
      alt="Katherine Johnson"
    />
  );
}

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

</Sandpack>

<LearnMore path="/learn/your-first-component">

اقرأ **[الـ component الأول](/learn/your-first-component)** لتتعلم كيفية تعريف الـ components في React واستخدامها.

</LearnMore>

## استيراد الـ components وتصديرها {/*importing-and-exporting-components*/}

يمكنك تعريف components كثيرة في ملف واحد، لكن الملفات الكبيرة قد يصعب التنقل فيها. لحل ذلك، يمكنك *تصدير (export)* component إلى ملف خاص به، ثم *استيراد (import)* ذلك الـ component من ملف آخر:


<Sandpack>

```js src/App.js hidden
import Gallery from './Gallery.js';

export default function App() {
  return (
    <Gallery />
  );
}
```

```js src/Gallery.js active
import Profile from './Profile.js';

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```js src/Profile.js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}
```

```css
img { margin: 0 10px 10px 0; }
```

</Sandpack>

<LearnMore path="/learn/importing-and-exporting-components">

اقرأ **[استيراد الـ components وتصديرها](/learn/importing-and-exporting-components)** لتتعلم كيفية تقسيم الـ components إلى ملفات خاصة بها.

</LearnMore>

## كتابة الترميز باستخدام JSX {/*writing-markup-with-jsx*/}

كل component في React هو دالة (function) JavaScript قد تحتوي على بعض الترميز (markup) الذي يعرضه React في المتصفح. تستخدم الـ components في React امتدادًا للصياغة (syntax) يسمى JSX لتمثيل ذلك الترميز. يشبه JSX لغة HTML كثيرًا، لكنه أكثر صرامة قليلًا ويمكنه عرض معلومات ديناميكية.

إذا لصقنا ترميز HTML موجودًا داخل component في React، فلن يعمل دائمًا:

<Sandpack>

```js
export default function TodoList() {
  return (
    // This doesn't quite work!
    <h1>Hedy Lamarr's Todos</h1>
    <img
      src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
      alt="Hedy Lamarr"
      class="photo"
    >
    <ul>
      <li>Invent new traffic lights
      <li>Rehearse a movie scene
      <li>Improve spectrum technology
    </ul>
  );
}
```

```css
img { height: 90px; }
```

</Sandpack>

إذا كان لديك HTML موجود كهذا، فيمكنك إصلاحه باستخدام [محوّل](https://transform.tools/html-to-jsx):

<Sandpack>

```js
export default function TodoList() {
  return (
    <>
      <h1>Hedy Lamarr's Todos</h1>
      <img
        src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
        alt="Hedy Lamarr"
        className="photo"
      />
      <ul>
        <li>Invent new traffic lights</li>
        <li>Rehearse a movie scene</li>
        <li>Improve spectrum technology</li>
      </ul>
    </>
  );
}
```

```css
img { height: 90px; }
```

</Sandpack>

<LearnMore path="/learn/writing-markup-with-jsx">

اقرأ **[كتابة الترميز باستخدام JSX](/learn/writing-markup-with-jsx)** لتتعلم كيفية كتابة JSX صحيح.

</LearnMore>

## JavaScript في JSX باستخدام الأقواس المعقوفة {/*javascript-in-jsx-with-curly-braces*/}

يتيح لك JSX كتابة ترميز (markup) شبيه بـ HTML داخل ملف JavaScript، فيبقى منطق الـ render والمحتوى في المكان نفسه. قد ترغب أحيانًا في إضافة القليل من منطق JavaScript أو الإشارة إلى خاصية (property) ديناميكية داخل ذلك الترميز. في هذه الحالة، يمكنك استخدام الأقواس المعقوفة في JSX "لفتح نافذة" على JavaScript:

<Sandpack>

```js
const person = {
  name: 'Gregorio Y. Zara',
  theme: {
    backgroundColor: 'black',
    color: 'pink'
  }
};

export default function TodoList() {
  return (
    <div style={person.theme}>
      <h1>{person.name}'s Todos</h1>
      <img
        className="avatar"
        src="https://react.dev/images/docs/scientists/7vQD0fPs.jpg"
        alt="Gregorio Y. Zara"
      />
      <ul>
        <li>Improve the videophone</li>
        <li>Prepare aeronautics lectures</li>
        <li>Work on the alcohol-fuelled engine</li>
      </ul>
    </div>
  );
}
```

```css
body { padding: 0; margin: 0 }
body > div > div { padding: 20px; }
.avatar { border-radius: 50%; height: 90px; }
```

</Sandpack>

<LearnMore path="/learn/javascript-in-jsx-with-curly-braces">

اقرأ **[JavaScript في JSX باستخدام الأقواس المعقوفة](/learn/javascript-in-jsx-with-curly-braces)** لتتعلم كيفية الوصول إلى بيانات JavaScript من JSX.

</LearnMore>

## تمرير الـ props إلى الـ component {/*passing-props-to-a-component*/}

تستخدم الـ components في React *الـ props* للتواصل فيما بينها. يمكن لكل component أب (parent) تمرير بعض المعلومات إلى الـ components الأبناء (child) الخاصة به بإعطائها props. قد تذكّرك الـ props بسمات (attribute) HTML، لكن يمكنك أن تمرّر عبرها أي قيمة JavaScript، بما في ذلك الكائنات (object) والمصفوفات (array) والدوال (function)، وحتى JSX!

<Sandpack>

```js
import { getImageUrl } from './utils.js'

export default function Profile() {
  return (
    <Card>
      <Avatar
        size={100}
        person={{
          name: 'Katsuko Saruhashi',
          imageId: 'YfeOqp2'
        }}
      />
    </Card>
  );
}

function Avatar({ person, size }) {
  return (
    <img
      className="avatar"
      src={getImageUrl(person)}
      alt={person.name}
      width={size}
      height={size}
    />
  );
}

function Card({ children }) {
  return (
    <div className="card">
      {children}
    </div>
  );
}

```

```js src/utils.js
export function getImageUrl(person, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.card {
  width: fit-content;
  margin: 5px;
  padding: 5px;
  font-size: 20px;
  text-align: center;
  border: 1px solid #aaa;
  border-radius: 20px;
  background: #fff;
}
.avatar {
  margin: 20px;
  border-radius: 50%;
}
```

</Sandpack>

<LearnMore path="/learn/passing-props-to-a-component">

اقرأ **[تمرير الـ props إلى الـ component](/learn/passing-props-to-a-component)** لتتعلم كيفية تمرير الـ props وقراءتها.

</LearnMore>

## العرض الشرطي {/*conditional-rendering*/}

ستحتاج الـ components غالبًا إلى عرض أشياء مختلفة بحسب شروط مختلفة. في React، يمكنك عرض JSX شرطيًا باستخدام صياغة (syntax) JavaScript مثل عبارات `if` والعاملين `&&` و`? :`.

في هذا المثال، يُستخدم العامل `&&` في JavaScript لعرض علامة صح شرطيًا:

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

<LearnMore path="/learn/conditional-rendering">

اقرأ **[العرض الشرطي](/learn/conditional-rendering)** لتتعلم الطرق المختلفة لعرض المحتوى شرطيًا.

</LearnMore>

## عرض القوائم {/*rendering-lists*/}

ستحتاج غالبًا إلى عرض عدة components متشابهة من مجموعة بيانات. يمكنك استخدام `filter()` و`map()` في JavaScript مع React لتصفية مصفوفة (array) بياناتك وتحويلها إلى مصفوفة من الـ components.

ستحتاج إلى تحديد مفتاح `key` لكل عنصر في المصفوفة. وعادةً ما تستخدم معرّفًا (ID) من قاعدة البيانات بوصفه `key`. تتيح المفاتيح (key) لـ React تتبّع مكان كل عنصر في القائمة حتى إذا تغيّرت القائمة.

<Sandpack>

```js src/App.js
import { people } from './data.js';
import { getImageUrl } from './utils.js';

export default function List() {
  const listItems = people.map(person =>
    <li key={person.id}>
      <img
        src={getImageUrl(person)}
        alt={person.name}
      />
      <p>
        <b>{person.name}:</b>
        {' ' + person.profession + ' '}
        known for {person.accomplishment}
      </p>
    </li>
  );
  return (
    <article>
      <h1>Scientists</h1>
      <ul>{listItems}</ul>
    </article>
  );
}
```

```js src/data.js
export const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
  accomplishment: 'spaceflight calculations',
  imageId: 'MK3eW3A'
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
  accomplishment: 'discovery of Arctic ozone hole',
  imageId: 'mynHUSa'
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
  accomplishment: 'electromagnetism theory',
  imageId: 'bE7W1ji'
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
  accomplishment: 'pioneering cortisone drugs, steroids and birth control pills',
  imageId: 'IOjWm71'
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
  accomplishment: 'white dwarf star mass calculations',
  imageId: 'lrWQx8l'
}];
```

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    's.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
}
img { width: 100px; height: 100px; border-radius: 50%; }
h1 { font-size: 22px; }
h2 { font-size: 20px; }
```

</Sandpack>

<LearnMore path="/learn/rendering-lists">

اقرأ **[عرض القوائم](/learn/rendering-lists)** لتتعلم كيفية عرض قائمة من الـ components، وكيفية اختيار مفتاح.

</LearnMore>

## الحفاظ على نقاء الـ components {/*keeping-components-pure*/}

بعض دوال (function) JavaScript *نقية (pure).* والدالة النقية:

* **لا تتدخل فيما لا يعنيها.** فهي لا تغيّر أي كائنات (object) أو متغيرات (variable) كانت موجودة قبل استدعائها.
* **المدخلات نفسها تعطي المخرجات نفسها.** عند إعطائها المدخلات نفسها، ينبغي أن تُرجع الدالة النقية النتيجة نفسها دائمًا.

إذا التزمت بكتابة الـ components كدوال نقية فقط، فستتجنّب فئة كاملة من الأخطاء المحيّرة والسلوك غير المتوقع مع نمو قاعدة الشيفرة لديك. إليك مثالًا على component غير نقي (impure):

<Sandpack>

```js {expectedErrors: {'react-compiler': [5]}}
let guest = 0;

function Cup() {
  // Bad: changing a preexisting variable!
  guest = guest + 1;
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup />
      <Cup />
      <Cup />
    </>
  );
}
```

</Sandpack>

يمكنك جعل هذا الـ component نقيًا بتمرير prop بدلًا من تعديل متغير موجود مسبقًا:

<Sandpack>

```js
function Cup({ guest }) {
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup guest={1} />
      <Cup guest={2} />
      <Cup guest={3} />
    </>
  );
}
```

</Sandpack>

<LearnMore path="/learn/keeping-components-pure">

اقرأ **[الحفاظ على نقاء الـ components](/learn/keeping-components-pure)** لتتعلم كيفية كتابة الـ components كدوال نقية يمكن توقّع سلوكها.

</LearnMore>

## واجهتك كشجرة {/*your-ui-as-a-tree*/}

يستخدم React الأشجار (tree) لنمذجة العلاقات بين الـ components والـ modules.

شجرة الـ render في React هي تمثيل لعلاقة الأب (parent) والابن (child) بين الـ components.

<Diagram name="generic_render_tree" height={250} width={500} alt="رسم بياني شجري من خمس عقد (node)، تمثل كل عقدة منها component. تقع العقدة الجذر في أعلى الرسم الشجري وتحمل التسمية 'Root Component'. يمتد منها سهمان إلى الأسفل نحو عقدتين تحملان التسميتين 'Component A' و'Component C'. ويحمل كل سهم التسمية 'renders'. يمتد من 'Component A' سهم 'renders' واحد إلى عقدة تحمل التسمية 'Component B'. ويمتد من 'Component C' سهم 'renders' واحد إلى عقدة تحمل التسمية 'Component D'.">

مثال على شجرة الـ render في React.

</Diagram>

تُعد الـ components القريبة من أعلى الشجرة، بالقرب من الـ root component، components من المستوى الأعلى. أما الـ components التي ليس لها components أبناء فهي components أوراق. هذا التصنيف للـ components مفيد لفهم تدفق البيانات وأداء الـ render.

نمذجة العلاقة بين الـ modules في JavaScript طريقة مفيدة أخرى لفهم تطبيقك. ونسميها شجرة الـ dependencies الخاصة بالـ modules.

<Diagram name="generic_dependency_tree" height={250} width={500} alt="رسم بياني شجري من خمس عقد. تمثل كل عقدة module في JavaScript. تحمل العقدة العليا التسمية 'RootModule.js'. تمتد منها ثلاثة أسهم إلى العقد: 'ModuleA.js' و'ModuleB.js' و'ModuleC.js'. ويحمل كل سهم التسمية 'imports'. ويمتد من العقدة 'ModuleC.js' سهم 'imports' واحد يشير إلى عقدة تحمل التسمية 'ModuleD.js'.">

مثال على شجرة الـ dependencies الخاصة بالـ modules.

</Diagram>

كثيرًا ما تستخدم أدوات البناء شجرة الـ dependencies لعمل bundle لكل شيفرة JavaScript ذات الصلة كي ينزّلها العميل (client) ويعمل render لها. ويؤدي كبر حجم الـ bundle إلى تراجع تجربة المستخدم في تطبيقات React. لذا يساعد فهم شجرة الـ dependencies الخاصة بالـ modules على تصحيح مثل هذه المشكلات.

<LearnMore path="/learn/understanding-your-ui-as-a-tree">

اقرأ **[واجهتك كشجرة](/learn/understanding-your-ui-as-a-tree)** لتتعلم كيفية إنشاء شجرة الـ render وشجرة الـ dependencies الخاصة بالـ modules لتطبيق React، وكيف تفيدان بوصفهما نموذجين ذهنيين لتحسين تجربة المستخدم والأداء.

</LearnMore>


## ما التالي؟ {/*whats-next*/}

انتقل إلى [الـ component الأول](/learn/your-first-component) لتبدأ قراءة هذا الفصل صفحة بصفحة!

أو، إذا كنت على دراية بهذه المواضيع بالفعل، فلمَ لا تقرأ عن [إضافة التفاعلية](/learn/adding-interactivity)؟
