---
title: إضافة التفاعلية
---

<Intro>

تُحدَّث بعض الأشياء على الشاشة استجابةً لمدخلات المستخدم. على سبيل المثال، يؤدي النقر على معرض صور إلى تبديل الصورة النشطة. في React، تسمى البيانات التي تتغير مع مرور الوقت *الحالة (state).* يمكنك إضافة حالة إلى أي component، وتحديثها حسب الحاجة. في هذا الفصل، ستتعلم كيفية كتابة components تتعامل مع التفاعلات، وتحدّث حالتها، وتعرض مخرجات مختلفة مع مرور الوقت.

</Intro>

<YouWillLearn isChapter={true}>

* [كيفية التعامل مع الأحداث (event) التي يبدؤها المستخدم](/learn/responding-to-events)
* [كيفية جعل الـ components "تتذكر" المعلومات باستخدام الحالة](/learn/state-a-components-memory)
* [كيف يحدّث React واجهة المستخدم على مرحلتين](/learn/render-and-commit)
* [لماذا لا تُحدَّث الحالة مباشرةً بعد تغييرها](/learn/state-as-a-snapshot)
* [كيفية وضع عدة تحديثات للحالة في قائمة الانتظار (queue)](/learn/queueing-a-series-of-state-updates)
* [كيفية تحديث كائن (object) في الحالة](/learn/updating-objects-in-state)
* [كيفية تحديث مصفوفة (array) في الحالة](/learn/updating-arrays-in-state)

</YouWillLearn>

## الاستجابة للأحداث {/*responding-to-events*/}

يتيح لك React إضافة *معالجات الأحداث (event handler)* إلى JSX. معالجات الأحداث هي دوالك (function) الخاصة التي ستُشغَّل استجابةً لتفاعلات المستخدم مثل النقر، وتمرير المؤشر، والتركيز على حقول الإدخال في النماذج، وما إلى ذلك.

لا تدعم الـ components المدمجة مثل `<button>` إلا أحداث المتصفح المدمجة مثل `onClick`. لكن يمكنك أيضًا إنشاء components خاصة بك، وإعطاء الـ props الخاصة بمعالجات الأحداث فيها أي أسماء تناسب تطبيقك.

<Sandpack>

```js
export default function App() {
  return (
    <Toolbar
      onPlayMovie={() => alert('Playing!')}
      onUploadImage={() => alert('Uploading!')}
    />
  );
}

function Toolbar({ onPlayMovie, onUploadImage }) {
  return (
    <div>
      <Button onClick={onPlayMovie}>
        Play Movie
      </Button>
      <Button onClick={onUploadImage}>
        Upload Image
      </Button>
    </div>
  );
}

function Button({ onClick, children }) {
  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```css
button { margin-right: 10px; }
```

</Sandpack>

<LearnMore path="/learn/responding-to-events">

اقرأ **[الاستجابة للأحداث](/learn/responding-to-events)** لتتعلم كيفية إضافة معالجات الأحداث.

</LearnMore>

## الحالة: ذاكرة الـ component {/*state-a-components-memory*/}

تحتاج الـ components غالبًا إلى تغيير ما يظهر على الشاشة نتيجةً لتفاعل ما. فالكتابة في النموذج ينبغي أن تحدّث حقل الإدخال، والنقر على "التالي" في عارض صور ينبغي أن يغيّر الصورة المعروضة، والنقر على "شراء" يضع منتجًا في سلة التسوق. تحتاج الـ components إلى "تذكّر" أشياء: قيمة الإدخال الحالية، والصورة الحالية، وسلة التسوق. في React، يسمى هذا النوع من الذاكرة الخاصة بالـ component *الحالة (state).*

يمكنك إضافة حالة إلى component باستخدام الـ Hook [`useState`](/reference/react/useState). *الـ Hooks* دوال (function) خاصة تتيح للـ components استخدام ميزات React (والحالة إحدى هذه الميزات). يتيح لك الـ Hook `useState` تعريف متغير حالة (state variable). وهو يأخذ الحالة الابتدائية ويُرجع زوجًا من القيم: الحالة الحالية، ودالة الضبط (set function) التي تتيح لك تحديثها.

```js
const [index, setIndex] = useState(0);
const [showMore, setShowMore] = useState(false);
```

إليك كيف يستخدم معرض صور الحالة ويحدّثها عند النقر:

<Sandpack>

```js
import { useState } from 'react';
import { sculptureList } from './data.js';

export default function Gallery() {
  const [index, setIndex] = useState(0);
  const [showMore, setShowMore] = useState(false);
  const hasNext = index < sculptureList.length - 1;

  function handleNextClick() {
    if (hasNext) {
      setIndex(index + 1);
    } else {
      setIndex(0);
    }
  }

  function handleMoreClick() {
    setShowMore(!showMore);
  }

  let sculpture = sculptureList[index];
  return (
    <>
      <button onClick={handleNextClick}>
        Next
      </button>
      <h2>
        <i>{sculpture.name} </i>
        by {sculpture.artist}
      </h2>
      <h3>
        ({index + 1} of {sculptureList.length})
      </h3>
      <button onClick={handleMoreClick}>
        {showMore ? 'Hide' : 'Show'} details
      </button>
      {showMore && <p>{sculpture.description}</p>}
      <img
        src={sculpture.url}
        alt={sculpture.alt}
      />
    </>
  );
}
```

```js src/data.js
export const sculptureList = [{
  name: 'Homenaje a la Neurocirugía',
  artist: 'Marta Colvin Andrade',
  description: 'Although Colvin is predominantly known for abstract themes that allude to pre-Hispanic symbols, this gigantic sculpture, an homage to neurosurgery, is one of her most recognizable public art pieces.',
  url: 'https://react.dev/images/docs/scientists/Mx7dA2Y.jpg',
  alt: 'A bronze statue of two crossed hands delicately holding a human brain in their fingertips.'
}, {
  name: 'Floralis Genérica',
  artist: 'Eduardo Catalano',
  description: 'This enormous (75 ft. or 23m) silver flower is located in Buenos Aires. It is designed to move, closing its petals in the evening or when strong winds blow and opening them in the morning.',
  url: 'https://react.dev/images/docs/scientists/ZF6s192m.jpg',
  alt: 'A gigantic metallic flower sculpture with reflective mirror-like petals and strong stamens.'
}, {
  name: 'Eternal Presence',
  artist: 'John Woodrow Wilson',
  description: 'Wilson was known for his preoccupation with equality, social justice, as well as the essential and spiritual qualities of humankind. This massive (7ft. or 2,13m) bronze represents what he described as "a symbolic Black presence infused with a sense of universal humanity."',
  url: 'https://react.dev/images/docs/scientists/aTtVpES.jpg',
  alt: 'The sculpture depicting a human head seems ever-present and solemn. It radiates calm and serenity.'
}, {
  name: 'Moai',
  artist: 'Unknown Artist',
  description: 'Located on the Easter Island, there are 1,000 moai, or extant monumental statues, created by the early Rapa Nui people, which some believe represented deified ancestors.',
  url: 'https://react.dev/images/docs/scientists/RCwLEoQm.jpg',
  alt: 'Three monumental stone busts with the heads that are disproportionately large with somber faces.'
}, {
  name: 'Blue Nana',
  artist: 'Niki de Saint Phalle',
  description: 'The Nanas are triumphant creatures, symbols of femininity and maternity. Initially, Saint Phalle used fabric and found objects for the Nanas, and later on introduced polyester to achieve a more vibrant effect.',
  url: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
  alt: 'A large mosaic sculpture of a whimsical dancing female figure in a colorful costume emanating joy.'
}, {
  name: 'Ultimate Form',
  artist: 'Barbara Hepworth',
  description: 'This abstract bronze sculpture is a part of The Family of Man series located at Yorkshire Sculpture Park. Hepworth chose not to create literal representations of the world but developed abstract forms inspired by people and landscapes.',
  url: 'https://react.dev/images/docs/scientists/2heNQDcm.jpg',
  alt: 'A tall sculpture made of three elements stacked on each other reminding of a human figure.'
}, {
  name: 'Cavaliere',
  artist: 'Lamidi Olonade Fakeye',
  description: "Descended from four generations of woodcarvers, Fakeye's work blended traditional and contemporary Yoruba themes.",
  url: 'https://react.dev/images/docs/scientists/wIdGuZwm.png',
  alt: 'An intricate wood sculpture of a warrior with a focused face on a horse adorned with patterns.'
}, {
  name: 'Big Bellies',
  artist: 'Alina Szapocznikow',
  description: "Szapocznikow is known for her sculptures of the fragmented body as a metaphor for the fragility and impermanence of youth and beauty. This sculpture depicts two very realistic large bellies stacked on top of each other, each around five feet (1,5m) tall.",
  url: 'https://react.dev/images/docs/scientists/AlHTAdDm.jpg',
  alt: 'The sculpture reminds a cascade of folds, quite different from bellies in classical sculptures.'
}, {
  name: 'Terracotta Army',
  artist: 'Unknown Artist',
  description: 'The Terracotta Army is a collection of terracotta sculptures depicting the armies of Qin Shi Huang, the first Emperor of China. The army consisted of more than 8,000 soldiers, 130 chariots with 520 horses, and 150 cavalry horses.',
  url: 'https://react.dev/images/docs/scientists/HMFmH6m.jpg',
  alt: '12 terracotta sculptures of solemn warriors, each with a unique facial expression and armor.'
}, {
  name: 'Lunar Landscape',
  artist: 'Louise Nevelson',
  description: 'Nevelson was known for scavenging objects from New York City debris, which she would later assemble into monumental constructions. In this one, she used disparate parts like a bedpost, juggling pin, and seat fragment, nailing and gluing them into boxes that reflect the influence of Cubism’s geometric abstraction of space and form.',
  url: 'https://react.dev/images/docs/scientists/rN7hY6om.jpg',
  alt: 'A black matte sculpture where the individual elements are initially indistinguishable.'
}, {
  name: 'Aureole',
  artist: 'Ranjani Shettar',
  description: 'Shettar merges the traditional and the modern, the natural and the industrial. Her art focuses on the relationship between man and nature. Her work was described as compelling both abstractly and figuratively, gravity defying, and a "fine synthesis of unlikely materials."',
  url: 'https://react.dev/images/docs/scientists/okTpbHhm.jpg',
  alt: 'A pale wire-like sculpture mounted on concrete wall and descending on the floor. It appears light.'
}, {
  name: 'Hippos',
  artist: 'Taipei Zoo',
  description: 'The Taipei Zoo commissioned a Hippo Square featuring submerged hippos at play.',
  url: 'https://react.dev/images/docs/scientists/6o5Vuyu.jpg',
  alt: 'A group of bronze hippo sculptures emerging from the sett sidewalk as if they were swimming.'
}];
```

```css
h2 { margin-top: 10px; margin-bottom: 0; }
h3 {
 margin-top: 5px;
 font-weight: normal;
 font-size: 100%;
}
img { width: 120px; height: 120px; }
button {
  display: block;
  margin-top: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

<LearnMore path="/learn/state-a-components-memory">

اقرأ **[الحالة: ذاكرة الـ component](/learn/state-a-components-memory)** لتتعلم كيفية تذكّر قيمة وتحديثها عند التفاعل.

</LearnMore>

## الـ render والـ commit {/*render-and-commit*/}

قبل عرض الـ components على الشاشة، يجب أن يعمل React render لها. سيساعدك فهم خطوات هذه العملية على التفكير في كيفية تنفيذ شيفرتك وتفسير سلوكها.

تخيّل أن الـ components طهاة في المطبخ، يُعدّون أطباقًا شهية من المواد الغذائية. في هذا السيناريو، React هو النادل الذي ينقل طلبات الزبائن ويحضر لهم ما طلبوه. تتكون عملية طلب واجهة المستخدم وتقديمها من ثلاث خطوات:

1. **تحفيز** الـ render (توصيل طلب الزبون إلى المطبخ)
2. **عمل render** للـ component (إعداد الطلب في المطبخ)
3. **عمل commit** للتغييرات في الـ DOM (وضع الطلب على الطاولة)

<IllustrationBlock sequential>
  <Illustration caption="التحفيز" alt="React كنادل في مطعم، يأخذ الطلبات من المستخدمين ويوصلها إلى مطبخ الـ components." src="/images/docs/illustrations/i_render-and-commit1.png" />
  <Illustration caption="الـ render" alt="طاهي Card يعطي React component Card طازجًا." src="/images/docs/illustrations/i_render-and-commit2.png" />
  <Illustration caption="الـ commit" alt="React يوصل Card إلى المستخدم على طاولته." src="/images/docs/illustrations/i_render-and-commit3.png" />
</IllustrationBlock>

<LearnMore path="/learn/render-and-commit">

اقرأ **[الـ render والـ commit](/learn/render-and-commit)** لتتعلم دورة حياة (lifecycle) تحديث واجهة المستخدم.

</LearnMore>

## الحالة كلقطة {/*state-as-a-snapshot*/}

على عكس متغيرات (variable) JavaScript العادية، تتصرف الحالة (state) في React على نحو أشبه باللقطة (snapshot). لا يؤدي ضبطها إلى تغيير متغير الحالة (state variable) الموجود لديك بالفعل، بل يؤدي إلى re-render. قد يكون هذا مفاجئًا في البداية!

```js
console.log(count);  // 0
setCount(count + 1); // Request a re-render with 1
console.log(count);  // Still 0!
```

يساعدك هذا السلوك على تجنب الأخطاء الخفية. إليك تطبيق دردشة صغيرًا. حاول تخمين ما يحدث إذا ضغطت على "Send" أولًا *ثم* غيّرت المستلم إلى Bob. اسم مَن سيظهر في `alert` بعد خمس ثوانٍ؟

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [to, setTo] = useState('Alice');
  const [message, setMessage] = useState('Hello');

  function handleSubmit(e) {
    e.preventDefault();
    setTimeout(() => {
      alert(`You said ${message} to ${to}`);
    }, 5000);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        To:{' '}
        <select
          value={to}
          onChange={e => setTo(e.target.value)}>
          <option value="Alice">Alice</option>
          <option value="Bob">Bob</option>
        </select>
      </label>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit">Send</button>
    </form>
  );
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

</Sandpack>


<LearnMore path="/learn/state-as-a-snapshot">

اقرأ **[الحالة كلقطة](/learn/state-as-a-snapshot)** لتتعلم لماذا تبدو الحالة "ثابتة" ولا تتغير داخل معالجات الأحداث (event handler).

</LearnMore>

## وضع سلسلة من تحديثات الحالة في قائمة الانتظار {/*queueing-a-series-of-state-updates*/}

في هذا الـ component خطأ: النقر على "+3" يزيد النتيجة مرة واحدة فقط.

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [score, setScore] = useState(0);

  function increment() {
    setScore(score + 1);
  }

  return (
    <>
      <button onClick={() => increment()}>+1</button>
      <button onClick={() => {
        increment();
        increment();
        increment();
      }}>+3</button>
      <h1>Score: {score}</h1>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
```

</Sandpack>

تشرح صفحة [الحالة كلقطة](/learn/state-as-a-snapshot) سبب حدوث ذلك. يطلب ضبط الحالة (state) re-render جديدًا، لكنه لا يغيّر الحالة في الشيفرة التي تعمل بالفعل. لذا تظل `score` هي `0` مباشرةً بعد استدعاء `setScore(score + 1)`.

```js
console.log(score);  // 0
setScore(score + 1); // setScore(0 + 1);
console.log(score);  // 0
setScore(score + 1); // setScore(0 + 1);
console.log(score);  // 0
setScore(score + 1); // setScore(0 + 1);
console.log(score);  // 0
```

يمكنك إصلاح ذلك بتمرير *الـ updater function* عند ضبط الحالة. لاحظ كيف يؤدي وضع `setScore(s => s + 1)` مكان `setScore(score + 1)` إلى إصلاح زر "+3". يتيح لك هذا وضع عدة تحديثات للحالة في قائمة الانتظار (queue).

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [score, setScore] = useState(0);

  function increment() {
    setScore(s => s + 1);
  }

  return (
    <>
      <button onClick={() => increment()}>+1</button>
      <button onClick={() => {
        increment();
        increment();
        increment();
      }}>+3</button>
      <h1>Score: {score}</h1>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
```

</Sandpack>

<LearnMore path="/learn/queueing-a-series-of-state-updates">

اقرأ **[وضع سلسلة من تحديثات الحالة في قائمة الانتظار](/learn/queueing-a-series-of-state-updates)** لتتعلم كيفية وضع تحديثات متتالية للحالة في قائمة الانتظار.

</LearnMore>

## تحديث الكائنات في الحالة {/*updating-objects-in-state*/}

يمكن للحالة (state) أن تحتوي على أي نوع من قيم JavaScript، بما في ذلك الكائنات (object). لكن لا ينبغي لك تغيير الكائنات والمصفوفات (array) التي تحتفظ بها في حالة React مباشرةً. بدلًا من ذلك، عندما تريد تحديث كائن أو مصفوفة، تحتاج إلى إنشاء كائن جديد أو مصفوفة جديدة (أو إنشاء نسخة من الموجود)، ثم تحديث الحالة لاستخدام تلك النسخة.

عادةً ما ستستخدم صياغة النشر (spread) `...` لنسخ الكائنات والمصفوفات التي تريد تغييرها. على سبيل المثال، قد يبدو تحديث كائن متداخل (nested) هكذا:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    name: 'Niki de Saint Phalle',
    artwork: {
      title: 'Blue Nana',
      city: 'Hamburg',
      image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
    }
  });

  function handleNameChange(e) {
    setPerson({
      ...person,
      name: e.target.value
    });
  }

  function handleTitleChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        title: e.target.value
      }
    });
  }

  function handleCityChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        city: e.target.value
      }
    });
  }

  function handleImageChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        image: e.target.value
      }
    });
  }

  return (
    <>
      <label>
        Name:
        <input
          value={person.name}
          onChange={handleNameChange}
        />
      </label>
      <label>
        Title:
        <input
          value={person.artwork.title}
          onChange={handleTitleChange}
        />
      </label>
      <label>
        City:
        <input
          value={person.artwork.city}
          onChange={handleCityChange}
        />
      </label>
      <label>
        Image:
        <input
          value={person.artwork.image}
          onChange={handleImageChange}
        />
      </label>
      <p>
        <i>{person.artwork.title}</i>
        {' by '}
        {person.name}
        <br />
        (located in {person.artwork.city})
      </p>
      <img
        src={person.artwork.image}
        alt={person.artwork.title}
      />
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
img { width: 200px; height: 200px; }
```

</Sandpack>

إذا أصبح نسخ الكائنات في الشيفرة مملًا، فيمكنك استخدام مكتبة مثل [Immer](https://github.com/immerjs/use-immer) لتقليل الشيفرة المتكررة:

<Sandpack>

```js
import { useImmer } from 'use-immer';

export default function Form() {
  const [person, updatePerson] = useImmer({
    name: 'Niki de Saint Phalle',
    artwork: {
      title: 'Blue Nana',
      city: 'Hamburg',
      image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
    }
  });

  function handleNameChange(e) {
    updatePerson(draft => {
      draft.name = e.target.value;
    });
  }

  function handleTitleChange(e) {
    updatePerson(draft => {
      draft.artwork.title = e.target.value;
    });
  }

  function handleCityChange(e) {
    updatePerson(draft => {
      draft.artwork.city = e.target.value;
    });
  }

  function handleImageChange(e) {
    updatePerson(draft => {
      draft.artwork.image = e.target.value;
    });
  }

  return (
    <>
      <label>
        Name:
        <input
          value={person.name}
          onChange={handleNameChange}
        />
      </label>
      <label>
        Title:
        <input
          value={person.artwork.title}
          onChange={handleTitleChange}
        />
      </label>
      <label>
        City:
        <input
          value={person.artwork.city}
          onChange={handleCityChange}
        />
      </label>
      <label>
        Image:
        <input
          value={person.artwork.image}
          onChange={handleImageChange}
        />
      </label>
      <p>
        <i>{person.artwork.title}</i>
        {' by '}
        {person.name}
        <br />
        (located in {person.artwork.city})
      </p>
      <img
        src={person.artwork.image}
        alt={person.artwork.title}
      />
    </>
  );
}
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
img { width: 200px; height: 200px; }
```

</Sandpack>

<LearnMore path="/learn/updating-objects-in-state">

اقرأ **[تحديث الكائنات في الحالة](/learn/updating-objects-in-state)** لتتعلم كيفية تحديث الكائنات بشكل صحيح.

</LearnMore>

## تحديث المصفوفات في الحالة {/*updating-arrays-in-state*/}

المصفوفات (array) نوع آخر من كائنات (object) JavaScript القابلة للتغيير التي يمكنك تخزينها في الحالة (state)، وينبغي أن تتعامل معها على أنها للقراءة فقط. تمامًا كما هو الحال مع الكائنات، عندما تريد تحديث مصفوفة مخزّنة في الحالة، تحتاج إلى إنشاء مصفوفة جديدة (أو إنشاء نسخة من مصفوفة موجودة)، ثم ضبط الحالة لاستخدام المصفوفة الجديدة:

<Sandpack>

```js
import { useState } from 'react';

const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [list, setList] = useState(
    initialList
  );

  function handleToggle(artworkId, nextSeen) {
    setList(list.map(artwork => {
      if (artwork.id === artworkId) {
        return { ...artwork, seen: nextSeen };
      } else {
        return artwork;
      }
    }));
  }

  return (
    <>
      <h1>Art Bucket List</h1>
      <h2>My list of art to see:</h2>
      <ItemList
        artworks={list}
        onToggle={handleToggle} />
    </>
  );
}

function ItemList({ artworks, onToggle }) {
  return (
    <ul>
      {artworks.map(artwork => (
        <li key={artwork.id}>
          <label>
            <input
              type="checkbox"
              checked={artwork.seen}
              onChange={e => {
                onToggle(
                  artwork.id,
                  e.target.checked
                );
              }}
            />
            {artwork.title}
          </label>
        </li>
      ))}
    </ul>
  );
}
```

</Sandpack>

إذا أصبح نسخ المصفوفات في الشيفرة مملًا، فيمكنك استخدام مكتبة مثل [Immer](https://github.com/immerjs/use-immer) لتقليل الشيفرة المتكررة:

<Sandpack>

```js
import { useState } from 'react';
import { useImmer } from 'use-immer';

const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [list, updateList] = useImmer(initialList);

  function handleToggle(artworkId, nextSeen) {
    updateList(draft => {
      const artwork = draft.find(a =>
        a.id === artworkId
      );
      artwork.seen = nextSeen;
    });
  }

  return (
    <>
      <h1>Art Bucket List</h1>
      <h2>My list of art to see:</h2>
      <ItemList
        artworks={list}
        onToggle={handleToggle} />
    </>
  );
}

function ItemList({ artworks, onToggle }) {
  return (
    <ul>
      {artworks.map(artwork => (
        <li key={artwork.id}>
          <label>
            <input
              type="checkbox"
              checked={artwork.seen}
              onChange={e => {
                onToggle(
                  artwork.id,
                  e.target.checked
                );
              }}
            />
            {artwork.title}
          </label>
        </li>
      ))}
    </ul>
  );
}
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

</Sandpack>

<LearnMore path="/learn/updating-arrays-in-state">

اقرأ **[تحديث المصفوفات في الحالة](/learn/updating-arrays-in-state)** لتتعلم كيفية تحديث المصفوفات بشكل صحيح.

</LearnMore>

## ماذا بعد؟ {/*whats-next*/}

انتقل إلى [الاستجابة للأحداث](/learn/responding-to-events) لتبدأ قراءة هذا الفصل صفحةً صفحة!

أو، إذا كنت على دراية بهذه المواضيع بالفعل، فلمَ لا تقرأ عن [إدارة الحالة](/learn/managing-state)؟
