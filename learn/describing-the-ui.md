---
title: وصف واجهة المستخدم
---

<Intro>

React مكتبة JavaScript لتصيير واجهات المستخدم (UI). تُبنى واجهة المستخدم من وحدات صغيرة مثل الأزرار والنصوص والصور. ويتيح لك React جمعها في *مكوّنات (components)* قابلة لإعادة الاستخدام والتداخل. من مواقع الويب إلى تطبيقات الهاتف، يمكن تقسيم كل ما يظهر على الشاشة إلى مكوّنات. ستتعلم في هذا الفصل إنشاء مكوّنات React وتخصيصها وعرضها شرطيًا.

</Intro>

<YouWillLearn isChapter={true}>

* [كيفية كتابة أول مكوّن React لك](/learn/your-first-component)
* [متى وكيف تنشئ ملفات متعددة المكوّنات](/learn/importing-and-exporting-components)
* [كيفية إضافة الترميز إلى JavaScript باستخدام JSX](/learn/writing-markup-with-jsx)
* [كيفية استخدام الأقواس المعقوفة في JSX للوصول إلى إمكانات JavaScript من مكوّناتك](/learn/javascript-in-jsx-with-curly-braces)
* [كيفية ضبط المكوّنات باستخدام الخصائص (props)](/learn/passing-props-to-a-component)
* [كيفية تصيير المكوّنات شرطيًا](/learn/conditional-rendering)
* [كيفية تصيير عدة مكوّنات في الوقت نفسه](/learn/rendering-lists)
* [كيفية تجنّب الأخطاء المربكة بالحفاظ على نقاء المكوّنات](/learn/keeping-components-pure)
* [لماذا يفيدك فهم واجهتك كأشجار](/learn/understanding-your-ui-as-a-tree)

</YouWillLearn>

## مكوّنك الأول {/*your-first-component*/}

تُبنى تطبيقات React من قطع معزولة من واجهة المستخدم تسمى *مكوّنات*. مكوّن React هو دالة JavaScript يمكنك أن تضيف إليها الترميز. قد تكون المكوّنات صغيرة كزر، أو كبيرة كصفحة كاملة. إليك مكوّن `Gallery` يصيّر ثلاثة مكوّنات `Profile`:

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

اقرأ **[مكوّنك الأول](/learn/your-first-component)** لتتعلم كيفية تعريف مكوّنات React واستخدامها.

</LearnMore>

## استيراد المكوّنات وتصديرها {/*importing-and-exporting-components*/}

يمكنك تعريف مكوّنات كثيرة في ملف واحد، لكن الملفات الكبيرة قد يصعب التنقل فيها. لحل ذلك، يمكنك *تصدير (export)* مكوّن إلى ملف خاص به، ثم *استيراد (import)* ذلك المكوّن من ملف آخر:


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

اقرأ **[استيراد المكوّنات وتصديرها](/learn/importing-and-exporting-components)** لتتعلم كيفية تقسيم المكوّنات إلى ملفات خاصة بها.

</LearnMore>

## كتابة الترميز باستخدام JSX {/*writing-markup-with-jsx*/}

كل مكوّن React هو دالة JavaScript قد تحتوي على بعض الترميز الذي يصيّره React في المتصفح. تستخدم مكوّنات React امتدادًا للصياغة يسمى JSX لتمثيل ذلك الترميز. يشبه JSX لغة HTML كثيرًا، لكنه أكثر صرامة قليلًا ويمكنه عرض معلومات ديناميكية.

إذا لصقنا ترميز HTML موجودًا في مكوّن React، فلن يعمل دائمًا:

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

يتيح لك JSX كتابة ترميز شبيه بـ HTML داخل ملف JavaScript، فيبقى منطق التصيير والمحتوى في المكان نفسه. قد ترغب أحيانًا في إضافة القليل من منطق JavaScript أو الإشارة إلى خاصية ديناميكية داخل ذلك الترميز. في هذه الحالة، يمكنك استخدام الأقواس المعقوفة في JSX "لفتح نافذة" على JavaScript:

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

## تمرير الخصائص إلى مكوّن {/*passing-props-to-a-component*/}

تستخدم مكوّنات React *الخصائص (props)* للتواصل فيما بينها. يمكن لكل مكوّن أب تمرير بعض المعلومات إلى مكوّناته الأبناء بإعطائها خصائص. قد تذكّرك الخصائص بسمات HTML، لكن يمكنك أن تمرّر عبرها أي قيمة JavaScript، بما في ذلك الكائنات والمصفوفات والدوال، وحتى JSX!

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

اقرأ **[تمرير الخصائص إلى مكوّن](/learn/passing-props-to-a-component)** لتتعلم كيفية تمرير الخصائص وقراءتها.

</LearnMore>

## التصيير الشرطي {/*conditional-rendering*/}

ستحتاج مكوّناتك غالبًا إلى عرض أشياء مختلفة بحسب شروط مختلفة. في React، يمكنك تصيير JSX شرطيًا باستخدام صياغة JavaScript مثل عبارات `if` والعاملين `&&` و`? :`.

في هذا المثال، يُستخدم العامل `&&` في JavaScript لتصيير علامة صح شرطيًا:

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

اقرأ **[التصيير الشرطي](/learn/conditional-rendering)** لتتعلم الطرق المختلفة لتصيير المحتوى شرطيًا.

</LearnMore>

## تصيير القوائم {/*rendering-lists*/}

ستحتاج غالبًا إلى عرض عدة مكوّنات متشابهة من مجموعة بيانات. يمكنك استخدام `filter()` و`map()` في JavaScript مع React لتصفية مصفوفة بياناتك وتحويلها إلى مصفوفة من المكوّنات.

ستحتاج إلى تحديد مفتاح `key` لكل عنصر في المصفوفة. وعادةً ما تستخدم معرّفًا (ID) من قاعدة البيانات بوصفه `key`. تتيح المفاتيح لـ React تتبّع مكان كل عنصر في القائمة حتى إذا تغيّرت القائمة.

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

اقرأ **[تصيير القوائم](/learn/rendering-lists)** لتتعلم كيفية تصيير قائمة من المكوّنات، وكيفية اختيار مفتاح.

</LearnMore>

## الحفاظ على نقاء المكوّنات {/*keeping-components-pure*/}

بعض دوال JavaScript *نقية (pure).* والدالة النقية:

* **لا تتدخل فيما لا يعنيها.** فهي لا تغيّر أي كائنات أو متغيرات كانت موجودة قبل استدعائها.
* **المدخلات نفسها تعطي المخرجات نفسها.** عند إعطائها المدخلات نفسها، ينبغي أن تُرجع الدالة النقية النتيجة نفسها دائمًا.

إذا التزمت بكتابة مكوّناتك كدوال نقية فقط، فستتجنّب فئة كاملة من الأخطاء المحيّرة والسلوك غير المتوقع مع نمو قاعدة الشيفرة لديك. إليك مثالًا على مكوّن غير نقي:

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

يمكنك جعل هذا المكوّن نقيًا بتمرير خاصية بدلًا من تعديل متغير موجود مسبقًا:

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

اقرأ **[الحفاظ على نقاء المكوّنات](/learn/keeping-components-pure)** لتتعلم كيفية كتابة المكوّنات كدوال نقية يمكن توقّع سلوكها.

</LearnMore>

## واجهتك كشجرة {/*your-ui-as-a-tree*/}

يستخدم React الأشجار لنمذجة العلاقات بين المكوّنات والوحدات.

شجرة التصيير في React هي تمثيل لعلاقة الأب والابن بين المكوّنات.

<Diagram name="generic_render_tree" height={250} width={500} alt="رسم بياني شجري من خمس عقد، تمثل كل عقدة منها مكوّنًا. تقع العقدة الجذر في أعلى الرسم الشجري وتحمل التسمية 'Root Component'. يمتد منها سهمان إلى الأسفل نحو عقدتين تحملان التسميتين 'Component A' و'Component C'. ويحمل كل سهم التسمية 'renders'. يمتد من 'Component A' سهم 'renders' واحد إلى عقدة تحمل التسمية 'Component B'. ويمتد من 'Component C' سهم 'renders' واحد إلى عقدة تحمل التسمية 'Component D'.">

مثال على شجرة تصيير في React.

</Diagram>

تُعد المكوّنات القريبة من أعلى الشجرة، بالقرب من المكوّن الجذر، مكوّنات المستوى الأعلى. أما المكوّنات التي ليس لها مكوّنات أبناء فهي مكوّنات أوراق. هذا التصنيف للمكوّنات مفيد لفهم تدفق البيانات وأداء التصيير.

نمذجة العلاقة بين وحدات JavaScript طريقة مفيدة أخرى لفهم تطبيقك. ونسميها شجرة تبعيات الوحدات.

<Diagram name="generic_dependency_tree" height={250} width={500} alt="رسم بياني شجري من خمس عقد. تمثل كل عقدة وحدة JavaScript. تحمل العقدة العليا التسمية 'RootModule.js'. تمتد منها ثلاثة أسهم إلى العقد: 'ModuleA.js' و'ModuleB.js' و'ModuleC.js'. ويحمل كل سهم التسمية 'imports'. ويمتد من العقدة 'ModuleC.js' سهم 'imports' واحد يشير إلى عقدة تحمل التسمية 'ModuleD.js'.">

مثال على شجرة تبعيات الوحدات.

</Diagram>

كثيرًا ما تستخدم أدوات البناء شجرة التبعيات لتحزيم كل شيفرة JavaScript ذات الصلة كي ينزّلها العميل ويصيّرها. ويؤدي كبر حجم الحزمة إلى تراجع تجربة المستخدم في تطبيقات React. لذا يساعد فهم شجرة تبعيات الوحدات على تصحيح مثل هذه المشكلات.

<LearnMore path="/learn/understanding-your-ui-as-a-tree">

اقرأ **[واجهتك كشجرة](/learn/understanding-your-ui-as-a-tree)** لتتعلم كيفية إنشاء شجرة التصيير وشجرة تبعيات الوحدات لتطبيق React، وكيف تفيدان بوصفهما نموذجين ذهنيين لتحسين تجربة المستخدم والأداء.

</LearnMore>


## ما التالي؟ {/*whats-next*/}

انتقل إلى [مكوّنك الأول](/learn/your-first-component) لتبدأ قراءة هذا الفصل صفحة بصفحة!

أو، إذا كنت على دراية بهذه المواضيع بالفعل، فلمَ لا تقرأ عن [إضافة التفاعلية](/learn/adding-interactivity)؟
