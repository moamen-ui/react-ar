---
title: تمرير الـ props إلى الـ component
---

<Intro>

تستخدم الـ components في React *الـ props* للتواصل فيما بينها. يمكن لكل component أب (parent) تمرير بعض المعلومات إلى الـ components الأبناء (child) بإعطائها props. قد تذكّرك الـ props بسمات (attribute) HTML، لكن يمكنك تمرير أي قيمة JavaScript من خلالها، بما في ذلك الكائنات (object) والمصفوفات (array) والدوال (function).

</Intro>

<YouWillLearn>

* كيفية تمرير الـ props إلى الـ component
* كيفية قراءة الـ props من الـ component
* كيفية تحديد قيم افتراضية للـ props
* كيفية تمرير بعض JSX إلى الـ component
* كيف تتغير الـ props مع مرور الوقت

</YouWillLearn>

## الـ props المألوفة {/*familiar-props*/}

الـ props هي المعلومات التي تمرّرها إلى وسم JSX. على سبيل المثال، `className` و`src` و`alt` و`width` و`height` هي بعض الـ props التي يمكنك تمريرها إلى `<img>`:

<Sandpack>

```js
function Avatar() {
  return (
    <img
      className="avatar"
      src="https://react.dev/images/docs/scientists/1bX5QH6.jpg"
      alt="Lin Lanying"
      width={100}
      height={100}
    />
  );
}

export default function Profile() {
  return (
    <Avatar />
  );
}
```

```css
body { min-height: 120px; }
.avatar { margin: 20px; border-radius: 50%; }
```

</Sandpack>

الـ props التي يمكنك تمريرها إلى وسم `<img>` محددة مسبقًا (يلتزم ReactDOM بـ[معيار HTML](https://www.w3.org/TR/html52/semantics-embedded-content.html#the-img-element)). لكن يمكنك تمرير أي props إلى الـ components *الخاصة*، مثل `<Avatar>`، لتخصيصها. إليك الطريقة!

## تمرير الـ props إلى الـ component {/*passing-props-to-a-component*/}

في هذه الشيفرة، لا يمرّر الـ component `Profile` أي props إلى الـ component الابن (child) `Avatar`:

```js
export default function Profile() {
  return (
    <Avatar />
  );
}
```

يمكنك إعطاء `Avatar` بعض الـ props في خطوتين.

### الخطوة 1: تمرير الـ props إلى الـ component الابن {/*step-1-pass-props-to-the-child-component*/}

أولًا، مرّر بعض الـ props إلى `Avatar`. على سبيل المثال، لنمرّر اثنين من الـ props: `person` وهو كائن (object)، و`size` وهو رقم:

```js
export default function Profile() {
  return (
    <Avatar
      person={{ name: 'Lin Lanying', imageId: '1bX5QH6' }}
      size={100}
    />
  );
}
```

<Note>

إذا أربكتك الأقواس المنحنية المزدوجة بعد `person=`، فتذكّر [أنها مجرد كائن](/learn/javascript-in-jsx-with-curly-braces#using-double-curlies-css-and-other-objects-in-jsx) داخل أقواس JSX المنحنية.

</Note>

يمكنك الآن قراءة هذه الـ props داخل الـ component `Avatar`.

### الخطوة 2: قراءة الـ props داخل الـ component الابن {/*step-2-read-props-inside-the-child-component*/}

يمكنك قراءة هذه الـ props بسرد أسمائها `person, size` مفصولة بفواصل داخل `({` و`})` مباشرةً بعد `function Avatar`. يتيح لك هذا استخدامها داخل شيفرة `Avatar`، كما تفعل مع أي متغير (variable).

```js
function Avatar({ person, size }) {
  // person and size are available here
}
```

أضف بعض المنطق إلى `Avatar` يستخدم الـ props `person` و`size` للـ render، وبذلك تكون قد انتهيت.

يمكنك الآن تهيئة `Avatar` ليظهر بطرق مختلفة كثيرة باستخدام props مختلفة. جرّب تعديل القيم!

<Sandpack>

```js src/App.js
import { getImageUrl } from './utils.js';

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

export default function Profile() {
  return (
    <div>
      <Avatar
        size={100}
        person={{
          name: 'Katsuko Saruhashi',
          imageId: 'YfeOqp2'
        }}
      />
      <Avatar
        size={80}
        person={{
          name: 'Aklilu Lemma',
          imageId: 'OKS67lh'
        }}
      />
      <Avatar
        size={50}
        person={{
          name: 'Lin Lanying',
          imageId: '1bX5QH6'
        }}
      />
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
body { min-height: 120px; }
.avatar { margin: 10px; border-radius: 50%; }
```

</Sandpack>

تتيح لك الـ props التفكير في الـ components الآباء (parent) والأبناء (child) بشكل مستقل. على سبيل المثال، يمكنك تغيير الـ props `person` أو `size` داخل `Profile` دون الحاجة إلى التفكير في كيفية استخدام `Avatar` لها. وبالمثل، يمكنك تغيير كيفية استخدام `Avatar` لهذه الـ props دون النظر إلى `Profile`.

يمكنك التفكير في الـ props على أنها "مقابض" يمكنك ضبطها. وهي تؤدي الدور نفسه الذي تؤديه الوسائط (argument) للدوال (function)؛ بل إن الـ props _هي_ الوسيط الوحيد للـ component! تقبل دوال الـ components في React وسيطًا واحدًا، هو كائن (object) `props`:

```js
function Avatar(props) {
  let person = props.person;
  let size = props.size;
  // ...
}
```

عادةً لا تحتاج إلى كائن `props` بأكمله، لذا تفكّكه إلى props فردية.

<Pitfall>

**لا تنسَ زوج الأقواس المنحنية `{` و`}`** داخل `(` و`)` عند التصريح عن الـ props:

```js
function Avatar({ person, size }) {
  // ...
}
```

تسمى هذه الصياغة (syntax) ["التفكيك" (destructuring)](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment#Unpacking_fields_from_objects_passed_as_a_function_parameter) وهي مكافئة لقراءة الخصائص (property) من معامل (parameter) دالة:

```js
function Avatar(props) {
  let person = props.person;
  let size = props.size;
  // ...
}
```

</Pitfall>

## تحديد قيمة افتراضية لـ prop {/*specifying-a-default-value-for-a-prop*/}

إذا أردت إعطاء prop قيمة افتراضية تُستخدم عند عدم تحديد أي قيمة، فيمكنك فعل ذلك باستخدام التفكيك بوضع `=` والقيمة الافتراضية مباشرةً بعد المعامل (parameter):

```js
function Avatar({ person, size = 100 }) {
  // ...
}
```

الآن، إذا عمل React render لـ `<Avatar person={...} />` دون prop باسم `size`، فسيُضبط `size` على `100`.

لا تُستخدم القيمة الافتراضية إلا إذا كان الـ prop `size` مفقودًا أو إذا مرّرت `size={undefined}`. لكن إذا مرّرت `size={null}` أو `size={0}`، **فلن** تُستخدم القيمة الافتراضية.

## تمرير الـ props باستخدام صياغة النشر في JSX {/*forwarding-props-with-the-jsx-spread-syntax*/}

في بعض الأحيان، يصبح تمرير الـ props متكررًا جدًا:

```js
function Profile({ person, size, isSepia, thickBorder }) {
  return (
    <div className="card">
      <Avatar
        person={person}
        size={size}
        isSepia={isSepia}
        thickBorder={thickBorder}
      />
    </div>
  );
}
```

لا عيب في الشيفرة المتكررة، فقد تكون أسهل قراءةً. لكنك قد تفضّل الإيجاز أحيانًا. تمرّر بعض الـ components جميع الـ props الخاصة بها إلى أبنائها (child)، كما يفعل `Profile` هذا مع `Avatar`. ولأنها لا تستخدم أيًا من الـ props الخاصة بها مباشرةً، فقد يكون من المنطقي استخدام صياغة (syntax) "النشر" (spread) الأكثر إيجازًا:

```js
function Profile(props) {
  return (
    <div className="card">
      <Avatar {...props} />
    </div>
  );
}
```

يمرّر هذا جميع الـ props الخاصة بـ `Profile` إلى `Avatar` دون سرد أسمائها واحدًا واحدًا.

**استخدم صياغة النشر باعتدال.** إذا كنت تستخدمها في كل component تقريبًا، فهناك خطأ ما. غالبًا ما يشير ذلك إلى أنه ينبغي لك تقسيم الـ components وتمرير الـ children كـ JSX. المزيد عن ذلك فيما يلي!

## تمرير JSX كـ children {/*passing-jsx-as-children*/}

من الشائع تضمين وسوم المتصفح المدمجة داخل بعضها:

```js
<div>
  <img />
</div>
```

في بعض الأحيان، ستريد تضمين الـ components الخاصة بك بالطريقة نفسها:

```js
<Card>
  <Avatar />
</Card>
```

عندما تضمّن محتوى داخل وسم JSX، سيتلقى الـ component الأب (parent) هذا المحتوى في prop يسمى `children`. على سبيل المثال، سيتلقى الـ component `Card` أدناه prop `children` مضبوطًا على `<Avatar />` ويعرضه داخل عنصر (element) div من نوع wrapper:

<Sandpack>

```js src/App.js
import Avatar from './Avatar.js';

function Card({ children }) {
  return (
    <div className="card">
      {children}
    </div>
  );
}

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
```

```js src/Avatar.js
import { getImageUrl } from './utils.js';

export default function Avatar({ person, size }) {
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

جرّب وضع نص ما مكان `<Avatar>` داخل `<Card>` لترى كيف يمكن للـ component `Card` تغليف أي محتوى متداخل (nested). فهو لا يحتاج إلى "معرفة" ما يُعرض داخله. سترى هذا النمط المرن في أماكن كثيرة.

يمكنك التفكير في الـ component الذي له prop `children` على أن فيه "فراغًا" يمكن للـ components الآباء "ملؤه" بأي JSX. ستستخدم الـ prop `children` كثيرًا للـ wrappers المرئية: اللوحات والشبكات وغيرها.

<Illustration src="/images/docs/illustrations/i_children-prop.png" alt='بطاقة Card تشبه قطعة أحجية فيها فراغ لقطع "children" مثل النص وAvatar' />

## كيف تتغير الـ props مع مرور الوقت {/*how-props-change-over-time*/}

يتلقى الـ component `Clock` أدناه اثنين من الـ props من الـ component الأب (parent) الخاص به: `color` و`time`. (حُذفت شيفرة الـ component الأب لأنها تستخدم [الحالة (state)](/learn/state-a-components-memory)، التي لن نتعمق فيها الآن.)

جرّب تغيير اللون في مربع الاختيار أدناه:

<Sandpack>

```js src/Clock.js active
export default function Clock({ color, time }) {
  return (
    <h1 style={{ color: color }}>
      {time}
    </h1>
  );
}
```

```js src/App.js hidden
import { useState, useEffect } from 'react';
import Clock from './Clock.js';

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function App() {
  const time = useTime();
  const [color, setColor] = useState('lightcoral');
  return (
    <div>
      <p>
        Pick a color:{' '}
        <select value={color} onChange={e => setColor(e.target.value)}>
          <option value="lightcoral">lightcoral</option>
          <option value="midnightblue">midnightblue</option>
          <option value="rebeccapurple">rebeccapurple</option>
        </select>
      </p>
      <Clock color={color} time={time.toLocaleTimeString()} />
    </div>
  );
}
```

</Sandpack>

يوضح هذا المثال أن **الـ component قد يتلقى props مختلفة مع مرور الوقت.** ليست الـ props ثابتة دائمًا! هنا، يتغير الـ prop `time` كل ثانية، ويتغير الـ prop `color` عندما تختار لونًا آخر. تعكس الـ props بيانات الـ component في أي لحظة زمنية، وليس في البداية فقط.

لكن الـ props [immutable](https://en.wikipedia.org/wiki/Immutable_object)، وهو مصطلح من علوم الحاسوب يعني "لا يمكن تغييره". عندما يحتاج component إلى تغيير الـ props الخاصة به (مثلًا، استجابةً لتفاعل المستخدم أو لبيانات جديدة)، سيتعين عليه أن "يطلب" من الـ component الأب الخاص به أن يمرّر إليه _props مختلفة_، أي كائنًا (object) جديدًا! عندها ستُهمَل الـ props القديمة، وفي النهاية سيستعيد محرك JavaScript الذاكرة التي شغلتها.

**لا تحاول "تغيير الـ props".** عندما تحتاج إلى الاستجابة لمدخلات المستخدم (مثل تغيير اللون المختار)، ستحتاج إلى "ضبط الحالة"، ويمكنك التعرف على ذلك في [الحالة: ذاكرة الـ component.](/learn/state-a-components-memory)

<Recap>

* لتمرير الـ props، أضفها إلى JSX، تمامًا كما تفعل مع سمات (attribute) HTML.
* لقراءة الـ props، استخدم صياغة (syntax) التفكيك `function Avatar({ person, size })`.
* يمكنك تحديد قيمة افتراضية مثل `size = 100`، تُستخدم للـ props المفقودة والـ props التي قيمتها `undefined`.
* يمكنك تمرير جميع الـ props باستخدام صياغة النشر في JSX `<Avatar {...props} />`، لكن لا تفرط في استخدامها!
* سيظهر JSX المتداخل (nested) مثل `<Card><Avatar /></Card>` كـ prop `children` للـ component `Card`.
* الـ props لقطات (snapshot) للقراءة فقط في لحظة زمنية: يتلقى كل render نسخة جديدة من الـ props.
* لا يمكنك تغيير الـ props. عندما تحتاج إلى التفاعلية، ستحتاج إلى ضبط الحالة.

</Recap>



<Challenges>

#### استخراج الـ component {/*extract-a-component*/}

يحتوي الـ component `Gallery` هذا على ترميز (markup) متشابه جدًا لملفين شخصيين. استخرج منه الـ component `Profile` لتقليل التكرار. ستحتاج إلى اختيار الـ props التي ستمرّرها إليه.

<Sandpack>

```js src/App.js
import { getImageUrl } from './utils.js';

export default function Gallery() {
  return (
    <div>
      <h1>Notable Scientists</h1>
      <section className="profile">
        <h2>Maria Skłodowska-Curie</h2>
        <img
          className="avatar"
          src={getImageUrl('szV5sdG')}
          alt="Maria Skłodowska-Curie"
          width={70}
          height={70}
        />
        <ul>
          <li>
            <b>Profession: </b>
            physicist and chemist
          </li>
          <li>
            <b>Awards: 4 </b>
            (Nobel Prize in Physics, Nobel Prize in Chemistry, Davy Medal, Matteucci Medal)
          </li>
          <li>
            <b>Discovered: </b>
            polonium (chemical element)
          </li>
        </ul>
      </section>
      <section className="profile">
        <h2>Katsuko Saruhashi</h2>
        <img
          className="avatar"
          src={getImageUrl('YfeOqp2')}
          alt="Katsuko Saruhashi"
          width={70}
          height={70}
        />
        <ul>
          <li>
            <b>Profession: </b>
            geochemist
          </li>
          <li>
            <b>Awards: 2 </b>
            (Miyake Prize for geochemistry, Tanaka Prize)
          </li>
          <li>
            <b>Discovered: </b>
            a method for measuring carbon dioxide in seawater
          </li>
        </ul>
      </section>
    </div>
  );
}
```

```js src/utils.js
export function getImageUrl(imageId, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 5px; border-radius: 50%; min-height: 70px; }
.profile {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}
h1, h2 { margin: 5px; }
h1 { margin-bottom: 10px; }
ul { padding: 0px 10px 0px 20px; }
li { margin: 5px; }
```

</Sandpack>

<Hint>

ابدأ باستخراج الترميز الخاص بإحدى العالمتين. ثم ابحث عن الأجزاء التي لا تطابقه في المثال الثاني، واجعلها قابلة للتهيئة باستخدام الـ props.

</Hint>

<Solution>

في هذا الحل، يقبل الـ component `Profile` عدة props: `imageId` وهو سلسلة نصية (string)، و`name` (سلسلة نصية)، و`profession` (سلسلة نصية)، و`awards` وهو مصفوفة (array) من السلاسل النصية، و`discovery` (سلسلة نصية)، و`imageSize` (رقم).

لاحظ أن لـ prop `imageSize` قيمة افتراضية، ولهذا لا نمرّره إلى الـ component.

<Sandpack>

```js src/App.js
import { getImageUrl } from './utils.js';

function Profile({
  imageId,
  name,
  profession,
  awards,
  discovery,
  imageSize = 70
}) {
  return (
    <section className="profile">
      <h2>{name}</h2>
      <img
        className="avatar"
        src={getImageUrl(imageId)}
        alt={name}
        width={imageSize}
        height={imageSize}
      />
      <ul>
        <li><b>Profession:</b> {profession}</li>
        <li>
          <b>Awards: {awards.length} </b>
          ({awards.join(', ')})
        </li>
        <li>
          <b>Discovered: </b>
          {discovery}
        </li>
      </ul>
    </section>
  );
}

export default function Gallery() {
  return (
    <div>
      <h1>Notable Scientists</h1>
      <Profile
        imageId="szV5sdG"
        name="Maria Skłodowska-Curie"
        profession="physicist and chemist"
        discovery="polonium (chemical element)"
        awards={[
          'Nobel Prize in Physics',
          'Nobel Prize in Chemistry',
          'Davy Medal',
          'Matteucci Medal'
        ]}
      />
      <Profile
        imageId='YfeOqp2'
        name='Katsuko Saruhashi'
        profession='geochemist'
        discovery="a method for measuring carbon dioxide in seawater"
        awards={[
          'Miyake Prize for geochemistry',
          'Tanaka Prize'
        ]}
      />
    </div>
  );
}
```

```js src/utils.js
export function getImageUrl(imageId, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 5px; border-radius: 50%; min-height: 70px; }
.profile {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}
h1, h2 { margin: 5px; }
h1 { margin-bottom: 10px; }
ul { padding: 0px 10px 0px 20px; }
li { margin: 5px; }
```

</Sandpack>

لاحظ أنك لا تحتاج إلى prop `awardCount` منفصل إذا كان `awards` مصفوفة. عندها يمكنك استخدام `awards.length` لحساب عدد الجوائز. تذكّر أن الـ props يمكن أن تأخذ أي قيم، وهذا يشمل المصفوفات أيضًا!

هناك حل آخر أكثر شبهًا بالأمثلة السابقة في هذه الصفحة، وهو تجميع كل المعلومات عن الشخص في كائن (object) واحد، وتمرير هذا الكائن كـ prop واحد:

<Sandpack>

```js src/App.js
import { getImageUrl } from './utils.js';

function Profile({ person, imageSize = 70 }) {
  const imageSrc = getImageUrl(person)

  return (
    <section className="profile">
      <h2>{person.name}</h2>
      <img
        className="avatar"
        src={imageSrc}
        alt={person.name}
        width={imageSize}
        height={imageSize}
      />
      <ul>
        <li>
          <b>Profession:</b> {person.profession}
        </li>
        <li>
          <b>Awards: {person.awards.length} </b>
          ({person.awards.join(', ')})
        </li>
        <li>
          <b>Discovered: </b>
          {person.discovery}
        </li>
      </ul>
    </section>
  )
}

export default function Gallery() {
  return (
    <div>
      <h1>Notable Scientists</h1>
      <Profile person={{
        imageId: 'szV5sdG',
        name: 'Maria Skłodowska-Curie',
        profession: 'physicist and chemist',
        discovery: 'polonium (chemical element)',
        awards: [
          'Nobel Prize in Physics',
          'Nobel Prize in Chemistry',
          'Davy Medal',
          'Matteucci Medal'
        ],
      }} />
      <Profile person={{
        imageId: 'YfeOqp2',
        name: 'Katsuko Saruhashi',
        profession: 'geochemist',
        discovery: 'a method for measuring carbon dioxide in seawater',
        awards: [
          'Miyake Prize for geochemistry',
          'Tanaka Prize'
        ],
      }} />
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
.avatar { margin: 5px; border-radius: 50%; min-height: 70px; }
.profile {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}
h1, h2 { margin: 5px; }
h1 { margin-bottom: 10px; }
ul { padding: 0px 10px 0px 20px; }
li { margin: 5px; }
```

</Sandpack>

رغم أن الصياغة (syntax) تبدو مختلفة قليلًا لأنك تصف خصائص (property) كائن JavaScript بدلًا من مجموعة من سمات (attribute) JSX، فإن هذه الأمثلة متكافئة إلى حد كبير، ويمكنك اختيار أيٍّ من الطريقتين.

</Solution>

#### ضبط حجم الصورة بناءً على prop {/*adjust-the-image-size-based-on-a-prop*/}

في هذا المثال، يتلقى `Avatar` prop رقميًا اسمه `size` يحدد عرض `<img>` وارتفاعها. الـ prop `size` مضبوط على `40` في هذا المثال. لكن إذا فتحت الصورة في علامة تبويب جديدة، فستلاحظ أن الصورة نفسها أكبر (`160` بكسل). يتحدد حجم الصورة الفعلي بحجم الصورة المصغّرة الذي تطلبه.

غيّر الـ component `Avatar` ليطلب أقرب حجم للصورة بناءً على الـ prop `size`. وعلى وجه التحديد، إذا كان `size` أقل من `90`، فمرّر `'s'` ("small" أي صغير) بدلًا من `'b'` ("big" أي كبير) إلى الدالة `getImageUrl`. تحقق من أن تغييراتك تعمل بعرض صور رمزية بقيم مختلفة للـ prop `size` وفتح الصور في علامة تبويب جديدة.

<Sandpack>

```js src/App.js
import { getImageUrl } from './utils.js';

function Avatar({ person, size }) {
  return (
    <img
      className="avatar"
      src={getImageUrl(person, 'b')}
      alt={person.name}
      width={size}
      height={size}
    />
  );
}

export default function Profile() {
  return (
    <Avatar
      size={40}
      person={{
        name: 'Gregorio Y. Zara',
        imageId: '7vQD0fP'
      }}
    />
  );
}
```

```js src/utils.js
export function getImageUrl(person, size) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 20px; border-radius: 50%; }
```

</Sandpack>

<Solution>

إليك كيف يمكنك فعل ذلك:

<Sandpack>

```js src/App.js
import { getImageUrl } from './utils.js';

function Avatar({ person, size }) {
  let thumbnailSize = 's';
  if (size > 90) {
    thumbnailSize = 'b';
  }
  return (
    <img
      className="avatar"
      src={getImageUrl(person, thumbnailSize)}
      alt={person.name}
      width={size}
      height={size}
    />
  );
}

export default function Profile() {
  return (
    <>
      <Avatar
        size={40}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
      <Avatar
        size={120}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
    </>
  );
}
```

```js src/utils.js
export function getImageUrl(person, size) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 20px; border-radius: 50%; }
```

</Sandpack>

يمكنك أيضًا عرض صورة أكثر وضوحًا للشاشات عالية الكثافة (high DPI) بأخذ [`window.devicePixelRatio`](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio) في الحسبان:

<Sandpack>

```js src/App.js
import { getImageUrl } from './utils.js';

const ratio = window.devicePixelRatio;

function Avatar({ person, size }) {
  let thumbnailSize = 's';
  if (size * ratio > 90) {
    thumbnailSize = 'b';
  }
  return (
    <img
      className="avatar"
      src={getImageUrl(person, thumbnailSize)}
      alt={person.name}
      width={size}
      height={size}
    />
  );
}

export default function Profile() {
  return (
    <>
      <Avatar
        size={40}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
      <Avatar
        size={70}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
      <Avatar
        size={120}
        person={{
          name: 'Gregorio Y. Zara',
          imageId: '7vQD0fP'
        }}
      />
    </>
  );
}
```

```js src/utils.js
export function getImageUrl(person, size) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

```css
.avatar { margin: 20px; border-radius: 50%; }
```

</Sandpack>

تتيح لك الـ props تغليف منطق كهذا داخل الـ component `Avatar` (وتغييره لاحقًا إذا لزم الأمر) حتى يتمكن الجميع من استخدام الـ component `<Avatar>` دون التفكير في كيفية طلب الصور وتغيير حجمها.

</Solution>

#### تمرير JSX في prop `children` {/*passing-jsx-in-a-children-prop*/}

استخرج الـ component `Card` من الترميز (markup) أدناه، واستخدم الـ prop `children` لتمرير JSX مختلف إليه:

<Sandpack>

```js
export default function Profile() {
  return (
    <div>
      <div className="card">
        <div className="card-content">
          <h1>Photo</h1>
          <img
            className="avatar"
            src="https://react.dev/images/docs/scientists/OKS67lhm.jpg"
            alt="Aklilu Lemma"
            width={70}
            height={70}
          />
        </div>
      </div>
      <div className="card">
        <div className="card-content">
          <h1>About</h1>
          <p>Aklilu Lemma was a distinguished Ethiopian scientist who discovered a natural treatment to schistosomiasis.</p>
        </div>
      </div>
    </div>
  );
}
```

```css
.card {
  width: fit-content;
  margin: 20px;
  padding: 20px;
  border: 1px solid #aaa;
  border-radius: 20px;
  background: #fff;
}
.card-content {
  text-align: center;
}
.avatar {
  margin: 10px;
  border-radius: 50%;
}
h1 {
  margin: 5px;
  padding: 0;
  font-size: 24px;
}
```

</Sandpack>

<Hint>

أي JSX تضعه داخل وسم component سيُمرَّر إلى ذلك الـ component كـ prop `children`.

</Hint>

<Solution>

هكذا يمكنك استخدام الـ component `Card` في كلا الموضعين:

<Sandpack>

```js
function Card({ children }) {
  return (
    <div className="card">
      <div className="card-content">
        {children}
      </div>
    </div>
  );
}

export default function Profile() {
  return (
    <div>
      <Card>
        <h1>Photo</h1>
        <img
          className="avatar"
          src="https://react.dev/images/docs/scientists/OKS67lhm.jpg"
          alt="Aklilu Lemma"
          width={100}
          height={100}
        />
      </Card>
      <Card>
        <h1>About</h1>
        <p>Aklilu Lemma was a distinguished Ethiopian scientist who discovered a natural treatment to schistosomiasis.</p>
      </Card>
    </div>
  );
}
```

```css
.card {
  width: fit-content;
  margin: 20px;
  padding: 20px;
  border: 1px solid #aaa;
  border-radius: 20px;
  background: #fff;
}
.card-content {
  text-align: center;
}
.avatar {
  margin: 10px;
  border-radius: 50%;
}
h1 {
  margin: 5px;
  padding: 0;
  font-size: 24px;
}
```

</Sandpack>

يمكنك أيضًا جعل `title` prop منفصلًا إذا أردت أن يكون لكل `Card` عنوان دائمًا:

<Sandpack>

```js
function Card({ children, title }) {
  return (
    <div className="card">
      <div className="card-content">
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}

export default function Profile() {
  return (
    <div>
      <Card title="Photo">
        <img
          className="avatar"
          src="https://react.dev/images/docs/scientists/OKS67lhm.jpg"
          alt="Aklilu Lemma"
          width={100}
          height={100}
        />
      </Card>
      <Card title="About">
        <p>Aklilu Lemma was a distinguished Ethiopian scientist who discovered a natural treatment to schistosomiasis.</p>
      </Card>
    </div>
  );
}
```

```css
.card {
  width: fit-content;
  margin: 20px;
  padding: 20px;
  border: 1px solid #aaa;
  border-radius: 20px;
  background: #fff;
}
.card-content {
  text-align: center;
}
.avatar {
  margin: 10px;
  border-radius: 50%;
}
h1 {
  margin: 5px;
  padding: 0;
  font-size: 24px;
}
```

</Sandpack>

</Solution>

</Challenges>
