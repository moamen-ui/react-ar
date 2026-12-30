---
title: JavaScript في JSX باستخدام الأقواس المنحنية
---

<Intro>

يتيح لك JSX كتابة ترميز (markup) شبيه بـ HTML داخل ملف JavaScript، مما يُبقي منطق الـ render والمحتوى في المكان نفسه. قد ترغب أحيانًا في إضافة القليل من منطق JavaScript أو الإشارة إلى خاصية (property) ديناميكية داخل هذا الترميز. في هذه الحالة، يمكنك استخدام الأقواس المنحنية (curly braces) في JSX لفتح نافذة على JavaScript.

</Intro>

<YouWillLearn>

* كيفية تمرير السلاسل النصية (strings) باستخدام علامات الاقتباس
* كيفية الإشارة إلى متغير (variable) JavaScript داخل JSX باستخدام الأقواس المنحنية
* كيفية استدعاء دالة (function) JavaScript داخل JSX باستخدام الأقواس المنحنية
* كيفية استخدام كائن (object) JavaScript داخل JSX باستخدام الأقواس المنحنية

</YouWillLearn>

## تمرير السلاسل النصية باستخدام علامات الاقتباس {/*passing-strings-with-quotes*/}

عندما تريد تمرير سمة (attribute) نصية إلى JSX، ضعها بين علامتي اقتباس مفردتين أو مزدوجتين:

<Sandpack>

```js
export default function Avatar() {
  return (
    <img
      className="avatar"
      src="https://react.dev/images/docs/scientists/7vQD0fPs.jpg"
      alt="Gregorio Y. Zara"
    />
  );
}
```

```css
.avatar { border-radius: 50%; height: 90px; }
```

</Sandpack>

هنا، يُمرَّر `"https://react.dev/images/docs/scientists/7vQD0fPs.jpg"` و`"Gregorio Y. Zara"` كسلسلتين نصيتين (string).

ولكن ماذا لو أردت تحديد نص `src` أو `alt` ديناميكيًا؟ يمكنك **استخدام قيمة من JavaScript بوضع `{` و`}` مكان `"` و`"`**:

<Sandpack>

```js
export default function Avatar() {
  const avatar = 'https://react.dev/images/docs/scientists/7vQD0fPs.jpg';
  const description = 'Gregorio Y. Zara';
  return (
    <img
      className="avatar"
      src={avatar}
      alt={description}
    />
  );
}
```

```css
.avatar { border-radius: 50%; height: 90px; }
```

</Sandpack>

لاحظ الفرق بين `className="avatar"`، الذي يحدد صنف (class) CSS المسمى `"avatar"` الذي يجعل الصورة دائرية، و`src={avatar}` الذي يقرأ قيمة متغير (variable) JavaScript المسمى `avatar`. هذا لأن الأقواس المنحنية تتيح لك العمل مع JavaScript مباشرةً داخل ترميزك (markup)!

## استخدام الأقواس المنحنية: نافذة على عالم JavaScript {/*using-curly-braces-a-window-into-the-javascript-world*/}

يُعدّ JSX طريقة خاصة لكتابة JavaScript. وهذا يعني أنه يمكن استخدام JavaScript داخله، باستخدام الأقواس المنحنية `{ }`. يعرّف المثال أدناه أولًا اسمًا للعالِم، `name`، ثم يضمّنه باستخدام الأقواس المنحنية داخل `<h1>`:

<Sandpack>

```js
export default function TodoList() {
  const name = 'Gregorio Y. Zara';
  return (
    <h1>{name}'s To Do List</h1>
  );
}
```

</Sandpack>

جرّب تغيير قيمة `name` من `'Gregorio Y. Zara'` إلى `'Hedy Lamarr'`. هل ترى كيف يتغير عنوان القائمة؟

سيعمل أي تعبير JavaScript بين الأقواس المنحنية، بما في ذلك استدعاءات الدوال (function) مثل `formatDate()`:

<Sandpack>

```js
const today = new Date();

function formatDate(date) {
  return new Intl.DateTimeFormat(
    'en-US',
    { weekday: 'long' }
  ).format(date);
}

export default function TodoList() {
  return (
    <h1>To Do List for {formatDate(today)}</h1>
  );
}
```

</Sandpack>

### أين تستخدم الأقواس المنحنية {/*where-to-use-curly-braces*/}

لا يمكنك استخدام الأقواس المنحنية داخل JSX إلا بطريقتين:

1. **كنص** مباشرةً داخل وسم JSX: يعمل `<h1>{name}'s To Do List</h1>`، لكن `<{tag}>Gregorio Y. Zara's To Do List</{tag}>` لن يعمل.
2. **كسمات (attribute)** تأتي مباشرةً بعد علامة `=`: سيقرأ `src={avatar}` المتغير `avatar`، لكن `src="{avatar}"` سيمرّر السلسلة النصية (string) `"{avatar}"`.

## استخدام "الأقواس المنحنية المزدوجة": CSS وكائنات أخرى في JSX {/*using-double-curlies-css-and-other-objects-in-jsx*/}

بالإضافة إلى السلاسل النصية (string) والأرقام وتعابير JavaScript الأخرى، يمكنك حتى تمرير كائنات (object) في JSX. تُكتب الكائنات أيضًا بأقواس منحنية، مثل `{ name: "Hedy Lamarr", inventions: 5 }`. لذلك، لتمرير كائن JavaScript في JSX، يجب أن تغلّف الكائن بزوج آخر من الأقواس المنحنية: `person={{ name: "Hedy Lamarr", inventions: 5 }}`.

قد ترى ذلك مع أنماط CSS المضمّنة (inline) في JSX. لا يلزمك React باستخدام الأنماط المضمّنة (تعمل أصناف (class) CSS بشكل ممتاز في معظم الحالات). ولكن عندما تحتاج إلى نمط مضمّن، تمرّر كائنًا إلى السمة `style`:

<Sandpack>

```js
export default function TodoList() {
  return (
    <ul style={{
      backgroundColor: 'black',
      color: 'pink'
    }}>
      <li>Improve the videophone</li>
      <li>Prepare aeronautics lectures</li>
      <li>Work on the alcohol-fuelled engine</li>
    </ul>
  );
}
```

```css
body { padding: 0; margin: 0 }
ul { padding: 20px 20px 20px 40px; margin: 0; }
```

</Sandpack>

جرّب تغيير قيمتي `backgroundColor` و`color`.

يمكنك رؤية كائن JavaScript بوضوح داخل الأقواس المنحنية عندما تكتبه بهذا الشكل:

```js {2-5}
<ul style={
  {
    backgroundColor: 'black',
    color: 'pink'
  }
}>
```

في المرة القادمة التي ترى فيها `{{` و`}}` في JSX، اعلم أن ذلك ليس سوى كائن داخل أقواس JSX المنحنية!

<Pitfall>

تُكتب خصائص `style` المضمّنة بصيغة camelCase. على سبيل المثال، تُكتب شيفرة HTML التالية `<ul style="background-color: black">` في الـ component على الشكل `<ul style={{ backgroundColor: 'black' }}>`.

</Pitfall>

## المزيد من المرح مع كائنات JavaScript والأقواس المنحنية {/*more-fun-with-javascript-objects-and-curly-braces*/}

يمكنك نقل عدة تعابير إلى كائن (object) واحد، والإشارة إليها في JSX داخل الأقواس المنحنية:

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

في هذا المثال، يحتوي كائن JavaScript المسمى `person` على سلسلة نصية `name` وكائن `theme`:

```js
const person = {
  name: 'Gregorio Y. Zara',
  theme: {
    backgroundColor: 'black',
    color: 'pink'
  }
};
```

يمكن للـ component استخدام هذه القيم من `person` كما يلي:

```js
<div style={person.theme}>
  <h1>{person.name}'s Todos</h1>
```

يُعدّ JSX لغة قوالب بسيطة جدًا لأنه يتيح لك تنظيم البيانات والمنطق باستخدام JavaScript.

<Recap>

الآن تعرف كل شيء تقريبًا عن JSX:

* تُمرَّر سمات (attribute) JSX الموضوعة بين علامات الاقتباس كسلاسل نصية (string).
* تتيح لك الأقواس المنحنية إدخال منطق JavaScript ومتغيراتها (variable) إلى ترميزك (markup).
* تعمل الأقواس المنحنية داخل محتوى وسم JSX أو مباشرةً بعد `=` في السمات.
* `{{` و`}}` ليست صياغة (syntax) خاصة: إنها كائن JavaScript موضوع داخل أقواس JSX المنحنية.

</Recap>

<Challenges>

#### أصلح الخطأ {/*fix-the-mistake*/}

تتعطل هذه الشيفرة مع خطأ يقول `Objects are not valid as a React child`:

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
      <h1>{person}'s Todos</h1>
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

هل يمكنك إيجاد المشكلة؟

<Hint>ابحث عمّا يوجد داخل الأقواس المنحنية. هل نضع الشيء الصحيح هناك؟</Hint>

<Solution>

يحدث هذا لأن هذا المثال يعرض *كائنًا (object) بذاته* في الترميز (markup) بدلًا من سلسلة نصية (string): يحاول `<h1>{person}'s Todos</h1>` عمل render لكائن `person` بأكمله! يؤدي تضمين الكائنات الخام كمحتوى نصي إلى رمي خطأ لأن React لا يعرف كيف تريد عرضها.

لإصلاح ذلك، ضع `<h1>{person.name}'s Todos</h1>` مكان `<h1>{person}'s Todos</h1>`:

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

</Solution>

#### استخرج المعلومات إلى كائن {/*extract-information-into-an-object*/}

استخرج عنوان URL للصورة إلى الكائن `person`.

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

<Solution>

انقل عنوان URL للصورة إلى خاصية (property) تُسمّى `person.imageUrl` واقرأها من وسم `<img>` باستخدام الأقواس المنحنية:

<Sandpack>

```js
const person = {
  name: 'Gregorio Y. Zara',
  imageUrl: "https://react.dev/images/docs/scientists/7vQD0fPs.jpg",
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
        src={person.imageUrl}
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

</Solution>

#### اكتب تعبيرًا داخل أقواس JSX المنحنية {/*write-an-expression-inside-jsx-curly-braces*/}

في الكائن (object) أدناه، ينقسم عنوان URL الكامل للصورة إلى أربعة أجزاء: عنوان URL الأساسي و`imageId` و`imageSize` وامتداد الملف.

نريد أن يجمع عنوان URL للصورة هذه السمات (attribute) معًا: عنوان URL الأساسي (دائمًا `'https://react.dev/images/docs/scientists/'`)، و`imageId` (`'7vQD0fP'`)، و`imageSize` (`'s'`)، وامتداد الملف (دائمًا `'.jpg'`). لكن هناك خطأ في الطريقة التي يحدد بها وسم `<img>` قيمة `src`.

هل يمكنك إصلاحه؟

<Sandpack>

```js

const baseUrl = 'https://react.dev/images/docs/scientists/';
const person = {
  name: 'Gregorio Y. Zara',
  imageId: '7vQD0fP',
  imageSize: 's',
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
        src="{baseUrl}{person.imageId}{person.imageSize}.jpg"
        alt={person.name}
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
.avatar { border-radius: 50%; }
```

</Sandpack>

للتحقق من نجاح إصلاحك، جرّب تغيير قيمة `imageSize` إلى `'b'`. ينبغي أن يتغير حجم الصورة بعد تعديلك.

<Solution>

يمكنك كتابته على الشكل `src={baseUrl + person.imageId + person.imageSize + '.jpg'}`.

1. `{` يفتح تعبير JavaScript
2. `baseUrl + person.imageId + person.imageSize + '.jpg'` ينتج السلسلة النصية (string) الصحيحة لعنوان URL
3. `}` يغلق تعبير JavaScript

<Sandpack>

```js
const baseUrl = 'https://react.dev/images/docs/scientists/';
const person = {
  name: 'Gregorio Y. Zara',
  imageId: '7vQD0fP',
  imageSize: 's',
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
        src={baseUrl + person.imageId + person.imageSize + '.jpg'}
        alt={person.name}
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
.avatar { border-radius: 50%; }
```

</Sandpack>

يمكنك أيضًا نقل هذا التعبير إلى دالة (function) منفصلة مثل `getImageUrl` أدناه:

<Sandpack>

```js src/App.js
import { getImageUrl } from './utils.js'

const person = {
  name: 'Gregorio Y. Zara',
  imageId: '7vQD0fP',
  imageSize: 's',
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
        src={getImageUrl(person)}
        alt={person.name}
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

```js src/utils.js
export function getImageUrl(person) {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    person.imageSize +
    '.jpg'
  );
}
```

```css
body { padding: 0; margin: 0 }
body > div > div { padding: 20px; }
.avatar { border-radius: 50%; }
```

</Sandpack>

يمكن للمتغيرات (variable) والدوال أن تساعدك على إبقاء الترميز (markup) بسيطًا!

</Solution>

</Challenges>
